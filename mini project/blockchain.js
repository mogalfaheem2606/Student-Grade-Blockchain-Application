class Block {
    constructor(index, timestamp, studentId, studentName, subject, grade, previousHash = '') {
        this.index = index;
        this.timestamp = timestamp;
        this.studentId = studentId;
        this.studentName = studentName;
        this.subject = subject;
        this.grade = grade;
        this.previousHash = previousHash;
        this.hash = this.calculateHash();
    }

    calculateHash() {
        return CryptoJS.SHA256(
            this.index + this.timestamp + this.studentId + this.studentName + this.subject + this.grade + this.previousHash
        ).toString();
    }
}

class Blockchain {
    constructor() {
        this.chain = [this.createGenesisBlock()];
        this.tamperedBlocks = [];
        this.isValid = true;
        this.lastValidated = new Date().toLocaleTimeString();
        this.updateInfoPanel();
        this.saveToStorage();
    }

    createGenesisBlock() {
        return new Block(0, new Date().toISOString(), "0000", "Genesis", "None", "N/A", "0");
    }

    getLatestBlock() {
        return this.chain[this.chain.length - 1];
    }

    addBlock(newBlock) {
        newBlock.previousHash = this.getLatestBlock().hash;
        newBlock.hash = newBlock.calculateHash();
        this.chain.push(newBlock);
        
        // Save to localStorage
        this.saveToStorage();
        this.updateInfoPanel();
    }

    deleteLastBlock() {
        if (this.chain.length > 1) {
            this.chain.pop();
            this.saveToStorage();
            this.updateInfoPanel();
        }
    }

    isChainValid() {
        this.tamperedBlocks = [];
        this.isValid = true;
        
        for (let i = 1; i < this.chain.length; i++) {
            const currentBlock = this.chain[i];
            const previousBlock = this.chain[i - 1];
            
            // Check if current block's hash is correct
            if (currentBlock.hash !== currentBlock.calculateHash()) {
                this.tamperedBlocks.push(i);
                this.isValid = false;
            }
            
            // Check if previous hash matches the previous block's hash
            if (currentBlock.previousHash !== previousBlock.hash) {
                this.tamperedBlocks.push(i);
                this.isValid = false;
            }
        }
        
        this.lastValidated = new Date().toLocaleTimeString();
        this.updateInfoPanel();
        return this.isValid;
    }

    updateInfoPanel() {
        document.getElementById('totalBlocks').textContent = this.chain.length - 1; // Subtract genesis block
        document.getElementById('latestBlock').textContent = this.getLatestBlock().studentName;
        document.getElementById('lastModified').textContent = this.lastValidated;
        
        if (this.isValid) {
            document.getElementById('chainStatus').textContent = "Valid";
            document.getElementById('chainStatus').className = "info-value valid";
        } else {
            document.getElementById('chainStatus').textContent = "Tampered";
            document.getElementById('chainStatus').className = "info-value invalid";
        }
    }
    
    saveToStorage() {
        localStorage.setItem('gradeBlockchain', JSON.stringify(this.chain));
    }
    
    loadFromStorage() {
        const chainData = localStorage.getItem('gradeBlockchain');
        if (chainData) {
            this.chain = JSON.parse(chainData);
            this.updateInfoPanel();
        }
    }
    
    exportToJSON() {
        const data = JSON.stringify(this.chain, null, 2);
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'grade-blockchain.json';
        a.click();
        URL.revokeObjectURL(url);
    }
}

const gradeBlockchain = new Blockchain();
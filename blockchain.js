/**
 * Blockchain implementation for Student Grade management
 * Contains Block and Blockchain classes with core functionality
 */

// Block class representing a single block in the blockchain
class Block {
    /**
     * Creates a new Block instance
     * @param {number} index - Position of the block in the chain
     * @param {string} timestamp - When the block was created
     * @param {string} studentId - Student identifier
     * @param {string} studentName - Full name of the student
     * @param {string} subject - Course or subject name
     * @param {string} grade - Letter grade (A-F with optional modifiers)
     * @param {string} previousHash - Hash of the previous block in the chain
     */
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

    /**
     * Calculates the SHA256 hash of the block's contents
     * @returns {string} The calculated hash
     */
    calculateHash() {
        return CryptoJS.SHA256(
            this.index + 
            this.timestamp + 
            this.studentId + 
            this.studentName + 
            this.subject + 
            this.grade + 
            this.previousHash
        ).toString();
    }
}

// Blockchain class managing the chain of blocks
class Blockchain {
    /**
     * Creates a new Blockchain with a genesis block
     */
    constructor() {
        this.chain = [this.createGenesisBlock()];
        this.tamperedBlocks = [];
        this.isValid = true;
        this.lastValidated = new Date().toLocaleTimeString();
        this.updateInfoPanel();
        this.saveToStorage();
    }

    /**
     * Creates the first block in the blockchain (genesis block)
     * @returns {Block} The genesis block
     */
    createGenesisBlock() {
        return new Block(0, new Date().toISOString(), "0000", "Genesis", "None", "N/A", "0");
    }

    /**
     * Gets the most recently added block
     * @returns {Block} The latest block in the chain
     */
    getLatestBlock() {
        return this.chain[this.chain.length - 1];
    }

    /**
     * Adds a new block to the blockchain
     * @param {Block} newBlock - The block to add to the chain
     */
    addBlock(newBlock) {
        newBlock.previousHash = this.getLatestBlock().hash;
        newBlock.hash = newBlock.calculateHash();
        this.chain.push(newBlock);
        
        // Save to localStorage and update UI
        this.saveToStorage();
        this.updateInfoPanel();
    }

    /**
     * Removes the last block from the blockchain (except genesis)
     */
    deleteLastBlock() {
        if (this.chain.length > 1) {
            this.chain.pop();
            this.saveToStorage();
            this.updateInfoPanel();
        }
    }

    /**
     * Validates the integrity of the blockchain
     * @returns {boolean} True if the chain is valid, false otherwise
     */
    isChainValid() {
        this.tamperedBlocks = [];
        this.isValid = true;
        
        // Start from 1 to skip genesis block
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

    /**
     * Updates the information panel with current blockchain stats
     */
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
    
    /**
     * Saves the current blockchain to localStorage
     */
    saveToStorage() {
        localStorage.setItem('gradeBlockchain', JSON.stringify(this.chain));
    }
    
    /**
     * Loads the blockchain from localStorage if available
     */
    loadFromStorage() {
        const chainData = localStorage.getItem('gradeBlockchain');
        if (chainData) {
            this.chain = JSON.parse(chainData);
            this.updateInfoPanel();
        }
    }
    
    /**
     * Exports the blockchain data as a JSON file
     */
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

// Create a global instance of the Blockchain
const gradeBlockchain = new Blockchain();
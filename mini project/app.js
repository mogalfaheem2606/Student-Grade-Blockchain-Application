function addGrade() {
    const studentId = document.getElementById('studentId').value.trim();
    const studentName = document.getElementById('studentName').value.trim();
    const subject = document.getElementById('subject').value.trim();
    const grade = document.getElementById('grade').value.trim().toUpperCase();

    if (!studentId || !studentName || !subject || !grade) {
        alert("Please fill in all fields.");
        return;
    }
    
    // Simple grade validation
    const validGrades = ['A', 'B', 'C', 'D', 'F', 'A+', 'B+', 'C+', 'D+', 'A-', 'B-', 'C-', 'D-'];
    if (!validGrades.includes(grade)) {
        alert("Please enter a valid grade (A-F with optional + or -)");
        return;
    }

    const newBlock = new Block(
        gradeBlockchain.chain.length,
        new Date().toISOString(),
        studentId,
        studentName,
        subject,
        grade
    );

    gradeBlockchain.addBlock(newBlock);
    document.getElementById('studentId').value = "";
    document.getElementById('studentName').value = "";
    document.getElementById('subject').value = "";
    document.getElementById('grade').value = "";
    renderBlockchain();
}

function deleteLastBlock() {
    gradeBlockchain.deleteLastBlock();
    renderBlockchain();
}

function resetBlockchain() {
    if (confirm("Are you sure you want to reset all records? This cannot be undone.")) {
        // Create a new blockchain instance
        gradeBlockchain.chain = [gradeBlockchain.createGenesisBlock()];
        gradeBlockchain.tamperedBlocks = [];
        gradeBlockchain.isValid = true;
        gradeBlockchain.lastValidated = new Date().toLocaleTimeString();
        localStorage.removeItem('gradeBlockchain');
        gradeBlockchain.updateInfoPanel();
        renderBlockchain();
    }
}

function validateChain() {
    gradeBlockchain.isChainValid();
    renderBlockchain();
}

function exportData() {
    gradeBlockchain.exportToJSON();
}

function renderBlockchain() {
    const blockchainDiv = document.getElementById('blockchain');
    const status = document.getElementById('status');

    blockchainDiv.innerHTML = "";

    gradeBlockchain.chain.forEach((block, index) => {
        const isTampered = gradeBlockchain.tamperedBlocks.includes(index);
        blockchainDiv.innerHTML += `
            <div class="block ${isTampered ? 'invalid' : ''}">
                <div class="block-header">
                    <span class="block-index">Block #${block.index}</span>
                    <span class="block-timestamp">${new Date(block.timestamp).toLocaleString()}</span>
                </div>
                <div class="block-data">
                    <div class="data-item">
                        <span class="data-label">Student ID</span>
                        <span class="data-value">${block.studentId}</span>
                    </div>
                    <div class="data-item">
                        <span class="data-label">Name</span>
                        <span class="data-value">${block.studentName}</span>
                    </div>
                    <div class="data-item">
                        <span class="data-label">Subject</span>
                        <span class="data-value">${block.subject}</span>
                    </div>
                    <div class="data-item">
                        <span class="data-label">Grade</span>
                        <span class="data-value">
                            <input type="text" value="${block.grade}" onchange="editBlock(${index}, this.value)" ${block.index === 0 ? "readonly" : ""} />
                        </span>
                    </div>
                </div>
                <div class="hash-display">
                    <div class="hash-label">Previous Hash:</div>
                    <div>${block.previousHash}</div>
                </div>
                <div class="hash-display">
                    <div class="hash-label">Hash:</div>
                    <div>${block.hash}</div>
                </div>
            </div>
            ${index < gradeBlockchain.chain.length - 1 ? '<div class="chain-link">⛓️</div>' : ''}
        `;
    });

    if (gradeBlockchain.isValid) {
        status.innerHTML = `
            <div class="status-icon">✅</div>
            <div class="status-message valid">Blockchain is valid</div>
        `;
    } else {
        status.innerHTML = `
            <div class="status-icon">❌</div>
            <div class="status-message invalid">Blockchain is tampered</div>
        `;
    }
}

function editBlock(index, newGrade) {
    if (index === 0) return; // Genesis block can't be edited
    
    // Simple grade validation
    const validGrades = ['A', 'B', 'C', 'D', 'F', 'A+', 'B+', 'C+', 'D+', 'A-', 'B-', 'C-', 'D-'];
    if (!validGrades.includes(newGrade.toUpperCase())) {
        alert("Please enter a valid grade (A-F with optional + or -)");
        renderBlockchain(); // Reset to original value
        return;
    }
    
    gradeBlockchain.chain[index].grade = newGrade.toUpperCase();
    gradeBlockchain.chain[index].hash = gradeBlockchain.chain[index].calculateHash();
    gradeBlockchain.saveToStorage();
    
    // After editing, the chain might be tampered
    gradeBlockchain.isChainValid();
    renderBlockchain();
}

// Load blockchain from storage on page load
gradeBlockchain.loadFromStorage();

// Initial render
renderBlockchain();
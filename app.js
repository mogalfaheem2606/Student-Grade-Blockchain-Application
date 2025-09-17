/**
 * Application logic for Student Grade Blockchain UI
 * Handles user interactions and UI updates
 */

// DOM Elements
const studentIdInput = document.getElementById('studentId');
const studentNameInput = document.getElementById('studentName');
const subjectInput = document.getElementById('subject');
const gradeInput = document.getElementById('grade');
const addGradeBtn = document.getElementById('addGradeBtn');
const deleteLastBtn = document.getElementById('deleteLastBtn');
const validateBtn = document.getElementById('validateBtn');
const resetBtn = document.getElementById('resetBtn');
const exportBtn = document.getElementById('exportBtn');

// Event Listeners
document.addEventListener('DOMContentLoaded', initApp);

/**
 * Initializes the application
 */
function initApp() {
    addGradeBtn.addEventListener('click', addGrade);
    deleteLastBtn.addEventListener('click', deleteLastBlock);
    validateBtn.addEventListener('click', validateChain);
    resetBtn.addEventListener('click', resetBlockchain);
    exportBtn.addEventListener('click', exportData);
    
    // Load blockchain from storage and render
    gradeBlockchain.loadFromStorage();
    renderBlockchain();
}

/**
 * Adds a new grade block to the blockchain after validation
 */
function addGrade() {
    const studentId = studentIdInput.value.trim();
    const studentName = studentNameInput.value.trim();
    const subject = subjectInput.value.trim();
    const grade = gradeInput.value.trim().toUpperCase();

    if (!validateInputs(studentId, studentName, subject, grade)) {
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
    clearInputs();
    renderBlockchain();
}

/**
 * Validates user inputs before creating a block
 * @param {string} studentId - Student ID input
 * @param {string} studentName - Student name input
 * @param {string} subject - Subject input
 * @param {string} grade - Grade input
 * @returns {boolean} True if all inputs are valid
 */
function validateInputs(studentId, studentName, subject, grade) {
    if (!studentId || !studentName || !subject || !grade) {
        alert("Please fill in all fields.");
        return false;
    }
    
    // Validate grade format (A-F with optional + or -)
    const validGrades = ['A', 'B', 'C', 'D', 'F', 'A+', 'B+', 'C+', 'D+', 'A-', 'B-', 'C-', 'D-'];
    if (!validGrades.includes(grade)) {
        alert("Please enter a valid grade (A-F with optional + or -)");
        return false;
    }
    
    return true;
}

/**
 * Clears all input fields
 */
function clearInputs() {
    studentIdInput.value = "";
    studentNameInput.value = "";
    subjectInput.value = "";
    gradeInput.value = "";
}

/**
 * Deletes the last block from the blockchain
 */
function deleteLastBlock() {
    gradeBlockchain.deleteLastBlock();
    renderBlockchain();
}

/**
 * Resets the blockchain after user confirmation
 */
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

/**
 * Validates the blockchain integrity
 */
function validateChain() {
    gradeBlockchain.isChainValid();
    renderBlockchain();
}

/**
 * Exports the blockchain data as JSON
 */
function exportData() {
    gradeBlockchain.exportToJSON();
}

/**
 * Renders the blockchain to the UI
 */
function renderBlockchain() {
    const blockchainDiv = document.getElementById('blockchain');
    const status = document.getElementById('status');

    blockchainDiv.innerHTML = "";

    gradeBlockchain.chain.forEach((block, index) => {
        const isTampered = gradeBlockchain.tamperedBlocks.includes(index);
        blockchainDiv.innerHTML += createBlockHTML(block, index, isTampered);
    });

    updateStatusDisplay(status);
}

/**
 * Creates HTML for a block element
 * @param {Block} block - The block to render
 * @param {number} index - Index of the block in the chain
 * @param {boolean} isTampered - Whether the block has been tampered with
 * @returns {string} HTML string for the block
 */
function createBlockHTML(block, index, isTampered) {
    return `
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
}

/**
 * Updates the status display based on blockchain validity
 * @param {HTMLElement} status - The status element to update
 */
function updateStatusDisplay(status) {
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

/**
 * Edits a block's grade and updates the blockchain
 * @param {number} index - Index of the block to edit
 * @param {string} newGrade - New grade value
 */
function editBlock(index, newGrade) {
    if (index === 0) return; // Genesis block can't be edited
    
    // Validate the new grade
    const validGrades = ['A', 'B', 'C', 'D', 'F', 'A+', 'B+', 'C+', 'D+', 'A-', 'B-', 'C-', 'D-'];
    if (!validGrades.includes(newGrade.toUpperCase())) {
        alert("Please enter a valid grade (A-F with optional + or -)");
        renderBlockchain(); // Reset to original value
        return;
    }
    
    // Update the block and recalculate its hash
    gradeBlockchain.chain[index].grade = newGrade.toUpperCase();
    gradeBlockchain.chain[index].hash = gradeBlockchain.chain[index].calculateHash();
    gradeBlockchain.saveToStorage();
    
    // After editing, validate the chain
    gradeBlockchain.isChainValid();
    renderBlockchain();
}
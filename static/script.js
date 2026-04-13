let expression = '';
let resultDisplay = document.getElementById('result');
let expressionInput = document.getElementById('expression');
let errorMessage = document.getElementById('errorMessage');

function appendToDisplay(value) {
    // Handle operator replacement
    if (['+', '-', '*', '/', '%'].includes(value) && expression && ['+', '-', '*', '/', '%'].includes(expression.slice(-1))) {
        expression = expression.slice(0, -1) + value;
    } else {
        expression += value;
    }
    updateDisplay();
}

function clearDisplay() {
    expression = '';
    resultDisplay.textContent = '0';
    expressionInput.value = '';
    errorMessage.textContent = '';
}

function deleteLast() {
    expression = expression.slice(0, -1);
    updateDisplay();
}

function toggleSign() {
    if (expression && !isNaN(expression)) {
        expression = expression.startsWith('-') ? expression.slice(1) : '-' + expression;
        updateDisplay();
    }
}

function updateDisplay() {
    expressionInput.value = expression;
    if (!expression || expression === '') {
        resultDisplay.textContent = '0';
        errorMessage.textContent = '';
    }
}

async function calculate() {
    if (!expression) return;

    // Validate expression before sending
    if (!expression.trim()) {
        errorMessage.textContent = 'Please enter an expression';
        return;
    }

    try {
        // Send request to backend
        const response = await fetch('/api/calc', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ expression: expression })
        });

        const data = await response.json();

        if (data.error) {
            errorMessage.textContent = data.error;
            resultDisplay.textContent = '0';
        } else {
            // Format result
            let result = data.result;
            
            // Handle floating point precision
            if (Number.isInteger(result)) {
                resultDisplay.textContent = result.toString();
            } else {
                // Display with appropriate decimal places
                let formattedResult = parseFloat(result.toFixed(10)).toString();
                resultDisplay.textContent = formattedResult;
            }
            
            errorMessage.textContent = '';
            expression = resultDisplay.textContent;
            expressionInput.value = expression;
        }
    } catch (error) {
        errorMessage.textContent = 'Connection error: ' + error.message;
        resultDisplay.textContent = '0';
    }
}

// Allow Enter key to calculate
document.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        calculate();
    } else if (e.key === 'Backspace') {
        deleteLast();
    } else if (e.key === 'Escape') {
        clearDisplay();
    } else if (/[0-9+\-*/.%()]/.test(e.key)) {
        appendToDisplay(e.key);
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Backspace') {
        e.preventDefault();
        deleteLast();
    }
});

// Initialize display
updateDisplay();

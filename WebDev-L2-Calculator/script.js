
/* =====================================
   NEONIX - SMART CALCULATOR
   ===================================== */

// ELEMENTS

const expressionDisplay = document.getElementById("expression");
const resultDisplay = document.getElementById("result");
const displayStatus = document.getElementById("displayStatus");

const keypad = document.querySelector(".keypad");
const historyList = document.getElementById("historyList");
const historyCount = document.getElementById("historyCount");

const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const themeLabel = document.getElementById("themeLabel");

const clearHistoryButton = document.getElementById("clearHistory");

// CALCULATOR STATE

let expression = "";
let justCalculated = false;
let history = [];

// LOAD SAVED THEME

const savedTheme = localStorage.getItem("neonixTheme");

if (savedTheme === "light") {
    document.body.classList.add("light-theme");
}

updateTheme();

// THEME SWITCH

themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("light-theme");

    const isLight = document.body.classList.contains("light-theme");

    localStorage.setItem(
        "neonixTheme",
        isLight ? "light" : "dark"
    );

    updateTheme();
});

function updateTheme() {

    const isLight = document.body.classList.contains("light-theme");

    themeIcon.textContent = isLight ? "☾" : "☀";

    themeLabel.textContent = isLight
        ? "LIGHT MODE"
        : "DARK MODE";
}

// FORMAT NUMBERS

function formatNumber(number) {

    if (!Number.isFinite(number)) {
        throw new Error("Invalid result");
    }

    if (Object.is(number, -0)) {
        number = 0;
    }

    return String(Number(number.toPrecision(12)));
}

// UPDATE DISPLAY

function updateDisplay() {

    expressionDisplay.textContent = expression || "0";

    if (expression === "") {
        resultDisplay.textContent = "0";
        displayStatus.textContent = "READY";
        return;
    }

    try {

        const answer = calculateExpression(expression);

        resultDisplay.textContent = formatNumber(answer);
        displayStatus.textContent = "LIVE PREVIEW";

    } catch (error) {

        resultDisplay.textContent = "—";
        displayStatus.textContent = "ENTER EXPRESSION";
    }
}

// KEYPAD EVENT LISTENER

keypad.addEventListener("click", (event) => {

    const button = event.target.closest("button");

    if (!button) return;

    const action = button.dataset.action;
    const value = button.dataset.value;

    if (action === "clear") {
        clearCalculator();
        return;
    }

    if (action === "delete") {
        deleteLastCharacter();
        return;
    }

    if (action === "calculate") {
        calculateFinalResult();
        return;
    }

    if (action === "bracket") {
        addBracket();
        return;
    }

    if (value !== undefined) {
        addInput(value);
    }
});

// ADD BRACKET

function addBracket() {

    if (justCalculated) {
        expression = "";
        justCalculated = false;
    }

    const opening = (expression.match(/\(/g) || []).length;
    const closing = (expression.match(/\)/g) || []).length;

    if (
        expression === "" ||
        /[+\-×÷(]$/.test(expression)
    ) {
        expression += "(";
    } else if (
        /[\d.)%]$/.test(expression) &&
        opening > closing
    ) {
        expression += ")";
    } else if (/[\d.)%]$/.test(expression)) {
        expression += "×(";
    } else {
        expression += "(";
    }

    updateDisplay();
}

// ADD INPUT

function addInput(value) {

    // Continue from previous answer
    // when an operator is selected.

    if (justCalculated) {

        if (/^[0-9.]$/.test(value) || value === "(") {
            expression = "";
        }

        justCalculated = false;
    }

    // DECIMAL POINT

    if (value === ".") {

        const currentPart = expression.split(/[+\-×÷()%]/).pop();

        if (currentPart.includes(".")) return;

        if (
            currentPart === "" ||
            /[+\-×÷(]$/.test(expression)
        ) {
            expression += "0";
        }
    }

    // PERCENTAGE

    if (value === "%") {

        if (!/[\d.)]$/.test(expression)) return;

        if (expression.endsWith("%")) return;

        expression += "%";

        updateDisplay();
        return;
    }

    // OPERATORS

    if (["+", "−", "×", "÷"].includes(value)) {

        if (expression === "" && value !== "−") return;

        if (/[+\-×÷]$/.test(expression)) {

            expression = expression.slice(0, -1);
        }

        if (expression.endsWith("(") && value !== "−") {
            return;
        }
    }

    // OPENING BRACKET

    if (value === "(") {

        if (/[\d.)%]$/.test(expression)) {
            expression += "×";
        }
    }

    // CLOSING BRACKET

    if (value === ")") {

        const opening = (expression.match(/\(/g) || []).length;
        const closing = (expression.match(/\)/g) || []).length;

        if (
            opening <= closing ||
            !/[\d.)%]$/.test(expression)
        ) {
            return;
        }
    }

    expression += value;

    updateDisplay();
}

// CLEAR CALCULATOR

function clearCalculator() {

    expression = "";
    justCalculated = false;

    updateDisplay();
}

// DELETE LAST CHARACTER

function deleteLastCharacter() {

    if (justCalculated) {
        clearCalculator();
        return;
    }

    expression = expression.slice(0, -1);

    updateDisplay();
}

// =====================================
// MATHEMATICAL PARSER
// No eval() used
// =====================================

function calculateExpression(input) {

    const tokens = input.match(
        /(?:\d+(?:\.\d*)?|\.\d+)|[+\-×÷()%]/g
    ) || [];

    const cleanedInput = input.replace(/\s/g, "");

    if (tokens.join("") !== cleanedInput || tokens.length === 0) {
        throw new Error("Invalid expression");
    }

    let position = 0;

    function peek() {
        return tokens[position];
    }

    function consume() {
        return tokens[position++];
    }

    // Addition and subtraction

    function parseExpression() {

        let value = parseTerm();

        while (peek() === "+" || peek() === "−") {

            const operator = consume();
            const right = parseTerm();

            if (operator === "+") {
                value += right;
            } else {
                value -= right;
            }
        }

        return value;
    }

    // Multiplication and division

    function parseTerm() {

        let value = parseUnary();

        while (peek() === "×" || peek() === "÷") {

            const operator = consume();
            const right = parseUnary();

            if (operator === "×") {

                value *= right;

            } else {

                if (right === 0) {
                    throw new Error("Cannot divide by zero");
                }

                value /= right;
            }
        }

        return value;
    }

    // Positive and negative numbers

    function parseUnary() {

        if (peek() === "−") {
            consume();
            return -parseUnary();
        }

        if (peek() === "+") {
            consume();
            return parseUnary();
        }

        return parsePrimary();
    }

    // Numbers and brackets

    function parsePrimary() {

        let value;

        if (peek() === "(") {

            consume();

            value = parseExpression();

            if (consume() !== ")") {
                throw new Error("Missing bracket");
            }

        } else {

            const token = consume();

            if (
                token === undefined ||
                !/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(token)
            ) {
                throw new Error("Invalid number");
            }

            value = Number(token);
        }

        // Percentage support

        while (peek() === "%") {
            consume();
            value /= 100;
        }

        return value;
    }

    const answer = parseExpression();

    if (position !== tokens.length) {
        throw new Error("Invalid expression");
    }

    if (!Number.isFinite(answer)) {
        throw new Error("Invalid result");
    }

    return answer;
}

// FINAL CALCULATION

function calculateFinalResult() {

    if (!expression) return;

    try {

        const answer = calculateExpression(expression);

        const formattedAnswer = formatNumber(answer);

        addToHistory(expression, formattedAnswer);

        expression = formattedAnswer;

        justCalculated = true;

        expressionDisplay.textContent = formattedAnswer;
        resultDisplay.textContent = formattedAnswer;

        displayStatus.textContent = "CALCULATED";

    } catch (error) {

        if (error.message === "Cannot divide by zero") {

            resultDisplay.textContent = "Cannot divide by zero";

        } else {

            resultDisplay.textContent = "Invalid expression";
        }

        displayStatus.textContent = "ERROR";
    }
}

// =====================================
// CALCULATION HISTORY
// =====================================

// Load previous history

try {

    const savedHistory = localStorage.getItem("neonixHistory");

    if (savedHistory) {

        const parsedHistory = JSON.parse(savedHistory);

        if (Array.isArray(parsedHistory)) {
            history = parsedHistory.slice(0, 10);
        }
    }

} catch (error) {

    history = [];
}

// Save history

function saveHistory() {

    localStorage.setItem(
        "neonixHistory",
        JSON.stringify(history)
    );
}

// Add calculation

function addToHistory(oldExpression, answer) {

    history.unshift({
        expression: oldExpression,
        result: answer
    });

    if (history.length > 10) {
        history.pop();
    }

    saveHistory();

    renderHistory();
}

// Display history

function renderHistory() {

    historyList.innerHTML = "";

    historyCount.textContent = String(history.length).padStart(2, "0");

    if (history.length === 0) {

        const empty = document.createElement("div");

        empty.className = "empty-history";

        const icon = document.createElement("div");
        icon.className = "empty-symbol";
        icon.textContent = "◷";

        const heading = document.createElement("h3");
        heading.textContent = "Nothing here yet";

        const paragraph = document.createElement("p");
        paragraph.textContent =
            "Your calculations will appear here once you start.";

        empty.append(icon, heading, paragraph);

        historyList.appendChild(empty);

        return;
    }

    history.forEach((item) => {

        const card = document.createElement("div");
        card.className = "history-item";

        const oldExpression = document.createElement("div");
        oldExpression.className = "history-expression";
        oldExpression.textContent = item.expression;

        const oldResult = document.createElement("div");
        oldResult.className = "history-result";
        oldResult.textContent = "= " + item.result;

        card.append(oldExpression, oldResult);

        // Click history item to reuse result

        card.addEventListener("click", () => {

            expression = item.result;

            justCalculated = true;

            updateDisplay();

        });

        historyList.appendChild(card);
    });
}

// CLEAR HISTORY

clearHistoryButton.addEventListener("click", () => {

    history = [];

    saveHistory();

    renderHistory();
});

// =====================================
// KEYBOARD SUPPORT
// =====================================

document.addEventListener("keydown", (event) => {

    const key = event.key;

    if (/^[0-9.]$/.test(key)) {

        addInput(key);

    } else if (key === "+") {

        addInput("+");

    } else if (key === "-") {

        addInput("−");

    } else if (key === "*") {

        addInput("×");

    } else if (key === "/") {

        event.preventDefault();
        addInput("÷");

    } else if (key === "%") {

        addInput("%");

    } else if (key === "(" || key === ")") {

        addInput(key);

    } else if (key === "Enter" || key === "=") {

        event.preventDefault();
        calculateFinalResult();

    } else if (key === "Backspace") {

        deleteLastCharacter();

    } else if (key === "Escape") {

        clearCalculator();
    }
});

// INITIALIZE

updateDisplay();
renderHistory();

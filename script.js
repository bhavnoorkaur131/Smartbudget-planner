const balance = document.getElementById('balance');
const money_plus = document.getElementById('money-plus');
const money_minus = document.getElementById('money-minus');
const list = document.getElementById('list');
const form = document.getElementById('form');
const text = document.getElementById('text');
const amount = document.getElementById('amount');

let transactions = JSON.parse(localStorage.getItem('transactions')) || [];

// ======================
// ADD TRANSACTION
// ======================
function addTransaction(e) {
    e.preventDefault();

    if (text.value === '' || amount.value === '') {
        alert('Enter details');
        return;
    }

    const transaction = {
        id: Date.now(),
        text: text.value,
        amount: +amount.value
    };

    transactions.push(transaction);
    updateLocalStorage();
    init();

    text.value = '';
    amount.value = '';
}

form.addEventListener('submit', addTransaction);

// ======================
// DOM
// ======================
function addTransactionDOM(t) {
    const li = document.createElement('li');
    li.classList.add(t.amount < 0 ? 'minus' : 'plus');

    li.innerHTML = `
        ${t.text}
        <span>${t.amount}</span>
        <button class="delete-btn" onclick="removeTransaction(${t.id})">x</button>
    `;

    list.appendChild(li);
}

// ======================
// VALUES
// ======================
function updateValues() {
    const amounts = transactions.map(t => t.amount);

    const total = amounts.reduce((a, b) => a + b, 0);
    const income = amounts.filter(a => a > 0).reduce((a, b) => a + b, 0);
    const expense = amounts.filter(a => a < 0).reduce((a, b) => a + b, 0);

    balance.innerText = `$${total}`;
    money_plus.innerText = `+$${income}`;
    money_minus.innerText = `$${expense}`;

    generateInsights();
    updateChart(income, Math.abs(expense));
}

// ======================
// REMOVE
// ======================
function removeTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);
    updateLocalStorage();
    init();
}

// ======================
// LOCAL STORAGE
// ======================
function updateLocalStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

// ======================
// INIT
// ======================
function init() {
    list.innerHTML = '';
    transactions.forEach(addTransactionDOM);
    updateValues();
}

// ======================
// THEME
// ======================
const toggleBtn = document.getElementById("theme-toggle");
const icon = toggleBtn.querySelector("i");

if (localStorage.getItem("theme") === "light") {
    document.body.classList.add("light-mode");
    icon.classList.replace("fa-moon", "fa-sun");
}

toggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("light-mode");

    if (document.body.classList.contains("light-mode")) {
        localStorage.setItem("theme", "light");
        icon.classList.replace("fa-moon", "fa-sun");
    } else {
        localStorage.setItem("theme", "dark");
        icon.classList.replace("fa-sun", "fa-moon");
    }
});

// ======================
// INSIGHTS
// ======================
function generateInsights() {
    const insight = document.getElementById("insight-text");

    if (transactions.length === 0) {
        insight.innerText = "Start adding transactions!";
        return;
    }

    const expenses = transactions.filter(t => t.amount < 0);

    if (expenses.length === 0) {
        insight.innerText = "No expenses yet 🎉";
        return;
    }

    const total = expenses.reduce((a, b) => a + b.amount, 0);

    if (total < -200) {
        insight.innerText = "⚠️ High spending detected!";
    } else {
        insight.innerText = "✅ Spending looks balanced.";
    }
}

// ======================
// CHART
// ======================
let chart;

function updateChart(income, expense) {
    const ctx = document.getElementById("expenseChart");

    if (!ctx) return;

    if (chart) chart.destroy();

    chart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Income', 'Expense'],
            datasets: [{
                data: [income, expense],
                backgroundColor: ['#34d399', '#f87171']
            }]
        }
    });
}

// =====================================
// ✅ GENERATE PDF INVOICE FEATURE
// =====================================
// =====================================
// ✅ FIXED GENERATE PDF INVOICE FEATURE
// =====================================
// =====================================
// ✅ SIMPLE BLACK & WHITE PDF INVOICE
// =====================================
function generatePDF() {
    if (transactions.length === 0) {
        alert("No transactions found to download!");
        return;
    }

    // 1. Create a clean, simple black and white layout string
    let invoiceHTML = `
        <div style="padding: 20px; font-family: Arial, sans-serif; color: #000000; background: #ffffff;">
            
            <div style="margin-bottom: 20px; border-bottom: 2px solid #000000; padding-bottom: 10px;">
                <h1 style="margin: 0; font-size: 22px; text-transform: uppercase;">Transaction Statement</h1>
                <p style="margin: 5px 0 0 0; font-size: 12px; color: #555555;">Smart Budget Planner</p>
                <p style="margin: 2px 0 0 0; font-size: 12px; color: #555555;">Date Generated: ${new Date().toLocaleDateString()}</p>
            </div>

            <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
                <thead>
                    <tr style="border-bottom: 1px solid #000000;">
                        <th style="text-align: left; padding: 8px; font-size: 14px;">Description</th>
                        <th style="text-align: right; padding: 8px; font-size: 14px;">Amount</th>
                    </tr>
                </thead>
                <tbody>
    `;

    // 2. Loop through your live transactions array to add row items
    transactions.forEach(t => {
        let displayAmount = t.amount > 0 ? `+$${t.amount}` : `-$${Math.abs(t.amount)}`;
        
        invoiceHTML += `
            <tr style="border-bottom: 1px solid #dddddd;">
                <td style="padding: 10px 8px; font-size: 13px;">${t.text}</td>
                <td style="padding: 10px 8px; text-align: right; font-size: 13px;">${displayAmount}</td>
            </tr>
        `;
    });

    // 3. Close the HTML layout structure
    invoiceHTML += `
                </tbody>
            </table>

            <div style="margin-top: 30px; text-align: center; border-top: 1px solid #000000; padding-top: 10px;">
                <p style="margin: 0; font-size: 11px; color: #777777;">End of Statement.</p>
            </div>
        </div>
    `;

    // 4. Put the string into a basic temporary container element
    const workerElement = document.createElement('div');
    workerElement.innerHTML = invoiceHTML;

    // 5. Normal paper print options
    const opt = {
        margin:       15,
        filename:     'Budget_Statement.pdf',
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, backgroundColor: '#ffffff' }, 
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    // 6. Call the library directly using the clean element
    html2pdf().set(opt).from(workerElement).save();
}

// Link button click to our PDF generator function
document.getElementById('download-invoice').addEventListener('click', generatePDF);

// START
init();
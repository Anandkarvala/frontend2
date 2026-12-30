"use strict";
const categories = ['Food', 'Travel', 'Shopping', 'Bills', 'Education', 'Other'];
const payments = ['Cash', 'Card', 'UPI'];
const key = 'pennypilot-expenses-v1';
const $ = (id) => { const x = document.getElementById(id); if (!x)
    throw Error('Missing ' + id); return x; };
const input = (id) => $(id);
const select = (id) => $(id);
const money = (n) => '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 });
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
function isExpense(x) { if (typeof x !== 'object' || x === null)
    return false; const a = x; return Number.isSafeInteger(a.id) && typeof a.title === 'string' && a.title.trim().length > 0 && typeof a.amount === 'number' && Number.isFinite(a.amount) && a.amount > 0 && categories.includes(a.category) && typeof a.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(a.date) && !Number.isNaN(Date.parse(a.date)) && payments.includes(a.paymentMethod); }
const samples = [{ id: 1, title: 'Groceries', amount: 1240, category: 'Food', date: '2026-12-02', paymentMethod: 'UPI' }, { id: 2, title: 'Metro pass', amount: 450, category: 'Travel', date: '2026-12-04', paymentMethod: 'Card' }, { id: 3, title: 'Notebook', amount: 220, category: 'Education', date: '2026-12-06', paymentMethod: 'Cash' }, { id: 4, title: 'Electricity', amount: 1650, category: 'Bills', date: '2026-12-08', paymentMethod: 'UPI' }, { id: 5, title: 'Shoes', amount: 2199, category: 'Shopping', date: '2026-12-10', paymentMethod: 'Card' }, { id: 6, title: 'Lunch', amount: 180, category: 'Food', date: '2026-12-11', paymentMethod: 'UPI' }, { id: 7, title: 'Taxi', amount: 340, category: 'Travel', date: '2026-11-24', paymentMethod: 'Cash' }, { id: 8, title: 'Online course', amount: 899, category: 'Education', date: '2026-11-15', paymentMethod: 'Card' }];
function load() { try {
    const raw = localStorage.getItem(key);
    if (raw === null)
        return samples.map(x => ({ ...x }));
    const value = JSON.parse(raw);
    return Array.isArray(value) ? value.filter(isExpense) : [];
}
catch {
    return [];
} }
let expenses = load();
let editing = null;
function saveData() { try {
    localStorage.setItem(key, JSON.stringify(expenses));
}
catch {
    $('formError').textContent = 'Storage is unavailable. Changes may not persist.';
} }
function getTotalExpenses() { return expenses.reduce((sum, e) => sum + e.amount, 0); }
function getHighestExpense() { return expenses.reduce((max, e) => Math.max(max, e.amount), 0); }
function getTransactionCount() { return expenses.length; }
function resetForm() { $('expenseForm').reset(); input('date').value = today(); editing = null; $('formHeading').textContent = 'Add expense'; $('save').textContent = 'Add expense'; $('cancel').hidden = true; $('formError').textContent = ''; }
function addExpense(e) { expenses.push(e); saveData(); render(); }
function updateExpense(e) { expenses = expenses.map(x => x.id === e.id ? e : x); saveData(); render(); }
function deleteExpense(id) { if (!confirm('Delete this expense?'))
    return; expenses = expenses.filter(e => e.id !== id); if (editing === id)
    resetForm(); saveData(); render(); }
function render() { $('total').textContent = money(getTotalExpenses()); $('count').textContent = String(getTransactionCount()); $('highest').textContent = money(getHighestExpense()); const term = input('search').value.toLowerCase().trim(), cat = select('filter').value, day = input('dateFilter').value; const visible = expenses.filter(e => (e.title.toLowerCase().includes(term) || e.category.toLowerCase().includes(term)) && (!cat || e.category === cat) && (!day || e.date === day)); const sort = select('sort').value; visible.sort((a, b) => sort === 'high' ? b.amount - a.amount : sort === 'low' ? a.amount - b.amount : sort === 'old' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)); const tbody = $('rows'); tbody.replaceChildren(); visible.forEach(e => { const tr = document.createElement('tr'); const title = document.createElement('td'); title.textContent = e.title; const catCell = document.createElement('td'); catCell.textContent = e.category; const date = document.createElement('td'); date.textContent = e.date; const amount = document.createElement('td'); amount.textContent = money(e.amount); const actions = document.createElement('td'); const edit = document.createElement('button'); edit.type = 'button'; edit.className = 'btn btn-outline-primary btn-sm me-1 mb-1'; edit.textContent = 'Edit'; edit.addEventListener('click', () => editExpense(e.id)); const del = document.createElement('button'); del.type = 'button'; del.className = 'btn btn-outline-danger btn-sm mb-1'; del.textContent = 'Delete'; del.addEventListener('click', () => deleteExpense(e.id)); actions.append(edit, del); tr.append(title, catCell, date, amount, actions); tbody.append(tr); }); $('empty').hidden = visible.length !== 0; $('visibleCount').textContent = visible.length + ' shown'; const month = input('month').value; const grouped = expenses.filter(e => e.date.startsWith(month)).reduce((acc, e) => { acc[e.category] = (acc[e.category] ?? 0) + e.amount; return acc; }, {}); const summary = $('summary'); summary.replaceChildren(); for (const [category, total] of Object.entries(grouped)) {
    const line = document.createElement('div');
    line.className = 'd-flex justify-content-between border-bottom py-2';
    const a = document.createElement('span'), b = document.createElement('strong');
    a.textContent = category;
    b.textContent = money(total);
    line.append(a, b);
    summary.append(line);
} if (!summary.childElementCount)
    summary.textContent = 'No expenses for this month.'; }
function editExpense(id) { const e = expenses.find(x => x.id === id); if (!e)
    return; editing = id; input('title').value = e.title; input('amount').value = String(e.amount); select('category').value = e.category; input('date').value = e.date; select('payment').value = e.paymentMethod; $('formHeading').textContent = 'Edit expense'; $('save').textContent = 'Save changes'; $('cancel').hidden = false; $('formError').textContent = ''; $('expenseForm').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
$('expenseForm').addEventListener('submit', (event) => { event.preventDefault(); const title = input('title').value.trim(), amount = Number(input('amount').value), category = select('category').value, date = input('date').value, paymentMethod = select('payment').value; const error = !title ? 'Enter a title.' : !input('amount').value || !Number.isFinite(amount) || amount <= 0 ? 'Enter an amount greater than zero.' : !categories.includes(category) ? 'Choose a category.' : !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) ? 'Choose a valid date.' : !payments.includes(paymentMethod) ? 'Choose a payment method.' : ''; $('formError').textContent = error; if (error)
    return; const expense = { id: editing ?? Math.max(Date.now(), ...expenses.map(e => e.id + 1), 1), title, amount, category, date, paymentMethod }; if (editing === null)
    addExpense(expense);
else
    updateExpense(expense); resetForm(); });
$('cancel').addEventListener('click', resetForm);
['search', 'filter', 'dateFilter', 'sort', 'month'].forEach(id => $(id).addEventListener('input', render));
input('date').value = today();
input('month').value = today().slice(0, 7);
render();

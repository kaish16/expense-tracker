document.addEventListener('DOMContentLoaded', () => {
  // Initial seed dataset
  const initialTransactions = [
    {
      id: '1',
      title: 'Monthly Salary',
      amount: 3500.00,
      category: 'Income',
      type: 'income',
      date: '2026-07-25',
      icon: '💵'
    },
    {
      id: '2',
      title: 'Grocery Store Shopping',
      amount: 145.50,
      category: 'Food',
      type: 'expense',
      date: '2026-07-26',
      icon: '🛒'
    },
    {
      id: '3',
      title: 'Electricity & Utility Bill',
      amount: 85.00,
      category: 'Bills',
      type: 'expense',
      date: '2026-07-27',
      icon: '⚡'
    },
    {
      id: '4',
      title: 'Uber Ride to Airport',
      amount: 32.00,
      category: 'Transport',
      type: 'expense',
      date: '2026-07-28',
      icon: '🚗'
    },
    {
      id: '5',
      title: 'Coffee & Breakfast',
      amount: 14.20,
      category: 'Food',
      type: 'expense',
      date: '2026-07-28',
      icon: '☕'
    }
  ];

  // Initialize LocalStorage
  if (!localStorage.getItem('et_transactions')) {
    localStorage.setItem('et_transactions', JSON.stringify(initialTransactions));
  }

  let transactions = JSON.parse(localStorage.getItem('et_transactions')) || initialTransactions;
  let activeFilter = 'all';

  // DOM Elements
  const totalBalanceAmount = document.getElementById('totalBalanceAmount');
  const totalIncomeAmount = document.getElementById('totalIncomeAmount');
  const totalExpenseAmount = document.getElementById('totalExpenseAmount');
  const transactionList = document.getElementById('transactionList');
  const categoryBreakdown = document.getElementById('categoryBreakdown');

  // Modal Elements
  const addTransactionBtn = document.getElementById('addTransactionBtn');
  const transactionModal = document.getElementById('transactionModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const transactionForm = document.getElementById('transactionForm');
  const toast = document.getElementById('toast');

  // Category Icon Map
  const categoryIcons = {
    'Food': '🍕',
    'Transport': '🚗',
    'Shopping': '🛍️',
    'Bills': '⚡',
    'Entertainment': '🎬',
    'Income': '💵'
  };

  // Initial Calculation & Render
  updateDashboard();

  function updateDashboard() {
    calculateTotals();
    renderCategoryBreakdown();
    renderTransactions();
  }

  // Calculate Balances
  function calculateTotals() {
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const expense = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const balance = income - expense;

    totalBalanceAmount.textContent = `$${balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
    totalIncomeAmount.textContent = `$${income.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
    totalExpenseAmount.textContent = `$${expense.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
  }

  // Render Category Expense Progress Bars
  function renderCategoryBreakdown() {
    const expenseItems = transactions.filter(t => t.type === 'expense');
    const totalExpense = expenseItems.reduce((sum, t) => sum + Number(t.amount), 0);

    const categoryMap = {};
    expenseItems.forEach(t => {
      categoryMap[t.category] = (categoryMap[t.category] || 0) + Number(t.amount);
    });

    if (Object.keys(categoryMap).length === 0) {
      categoryBreakdown.innerHTML = '<p style="color: #636E72; font-size: 13px;">No expenses recorded yet.</p>';
      return;
    }

    categoryBreakdown.innerHTML = Object.entries(categoryMap).map(([cat, amt]) => {
      const percentage = totalExpense > 0 ? Math.round((amt / totalExpense) * 100) : 0;
      const icon = categoryIcons[cat] || '🏷️';
      return `
        <div class="cat-item">
          <div class="cat-info">
            <span>${icon} ${cat}</span>
            <span>$${amt.toLocaleString('en-US', { minimumFractionDigits: 2 })} (${percentage}%)</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" style="width: ${percentage}%"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  // Render Transaction Cards
  function renderTransactions() {
    const filtered = transactions.filter(t => {
      if (activeFilter === 'all') return true;
      return t.type === activeFilter;
    });

    if (filtered.length === 0) {
      transactionList.innerHTML = '<p style="text-align: center; color: #636E72; padding: 20px;">No transactions found.</p>';
      return;
    }

    transactionList.innerHTML = filtered.map(t => {
      const isExpense = t.type === 'expense';
      const icon = categoryIcons[t.category] || (isExpense ? '🛍️' : '💵');
      const amountClass = isExpense ? 'text-red' : 'text-green';
      const sign = isExpense ? '-' : '+';

      return `
        <div class="trans-item">
          <div class="trans-info">
            <div class="trans-icon ${t.type}">${icon}</div>
            <div class="trans-details">
              <h4>${t.title}</h4>
              <span>${t.category} • ${t.date}</span>
            </div>
          </div>
          <div class="trans-amount ${amountClass}">
            <span>${sign}$${Number(t.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
            <button class="delete-btn" data-id="${t.id}" title="Delete">&times;</button>
          </div>
        </div>
      `;
    }).join('');

    // Attach Delete Listeners
    document.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.target.getAttribute('data-id');
        deleteTransaction(id);
      });
    });
  }

  // Add Transaction Form Submission
  transactionForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('transTitle').value;
    const amount = Number(document.getElementById('transAmount').value);
    const category = document.getElementById('transCategory').value;
    const type = document.querySelector('input[name="transType"]:checked').value;
    const today = new Date().toISOString().split('T')[0];

    const newTrans = {
      id: Date.now().toString(),
      title,
      amount,
      category,
      type,
      date: today
    };

    transactions.unshift(newTrans);
    localStorage.setItem('et_transactions', JSON.stringify(transactions));

    transactionForm.reset();
    transactionModal.classList.add('hidden');
    showToast('✅ Transaction added successfully!');
    updateDashboard();
  });

  // Delete Transaction Helper
  function deleteTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);
    localStorage.setItem('et_transactions', JSON.stringify(transactions));
    showToast('🗑️ Transaction removed.');
    updateDashboard();
  }

  // Filter Tabs Event Listeners
  document.querySelectorAll('.tab-btn').forEach(tab => {
    tab.addEventListener('click', (e) => {
      document.querySelectorAll('.tab-btn').forEach(t => t.classList.remove('active'));
      e.target.classList.add('active');
      activeFilter = e.target.getAttribute('data-filter');
      renderTransactions();
    });
  });

  // Modal Control Event Listeners
  addTransactionBtn.addEventListener('click', () => transactionModal.classList.remove('hidden'));
  closeModalBtn.addEventListener('click', () => transactionModal.classList.add('hidden'));

  // Toast Helper
  function showToast(message) {
    toast.textContent = message;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 3000);
  }
});

let transactions = []; 
let sortField = 'date';
let sortDirection = 'desc';

const typeMap = {
    income: 'Доход',
    expense: 'Расход'
};

const categoryMap = {
    scholarship: 'Стипендия',
    food: 'Еда',
    transport: 'Транспорт',
    study: 'Учёба',
    cafe: 'Кафе',
    freelance: 'Фриланс',
    dorm: 'Общежитие',
    shopping: 'Покупки',
    health: 'Здоровье',
    gift: 'Подарок'
};
async function loadData() {
    const statusEl = document.getElementById('status');
    const contentEl = document.getElementById('content');

    try {
        const response = await fetch('Вариант 1.json');

        if (!response.ok) {
            throw new Error(`Не удалось загрузить Вариант 1.json (HTTP ${response.status})`);
        }

          transactions = await response.json();

        if (!Array.isArray(transactions)) {
            throw new Error('Неверный формат данных: ожидался массив JSON');
        }
        statusEl.style.display = 'none';
        contentEl.style.display = 'block';

        populateCategories();
        updateView();
    } catch (error) {
        statusEl.textContent = `Ошибка: ${error.message}. Убедитесь, что запущен локальный сервер (python -m http.server 8000) и файл «Вариант 1.json» лежит в той же папке.`;
        statusEl.classList.add('error');
    }
}
function populateCategories() {
    const categorySelect = document.getElementById('filter-category');
    const uniqueCategories = [...new Set(transactions.map(t => t.category))];

    uniqueCategories.sort((a, b) => {
        const nameA = categoryMap[a] || a;
        const nameB = categoryMap[b] || b;
        return nameA.localeCompare(nameB, 'ru');
    });

    uniqueCategories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = categoryMap[cat] || cat;
        categorySelect.appendChild(option);
    });
}
function getFilteredAndSortedData() {
    const typeVal = document.getElementById('filter-type').value;
    const categoryVal = document.getElementById('filter-category').value;
    const dateFromVal = document.getElementById('filter-date-from').value;
    const dateToVal = document.getElementById('filter-date-to').value;
    const filtered = transactions.filter(item => {
        if (typeVal !== 'all' && item.type !== typeVal) return false;
        if (categoryVal !== 'all' && item.category !== categoryVal) return false;
        if (dateFromVal && item.date < dateFromVal) return false;
        if (dateToVal && item.date > dateToVal) return false;
        return true;
    });

    filtered.sort((a, b) => {
        let valA = a[sortField];
        let valB = b[sortField];

        if (sortField === 'type') {
            valA = typeMap[valA] || valA;
            valB = typeMap[valB] || valB;
        } else if (sortField === 'category') {
            valA = categoryMap[valA] || valA;
            valB = categoryMap[valB] || valB;
        }

        let comparison = 0;
        if (sortField === 'amount') {
            comparison = valA - valB;
        } else {
            comparison = String(valA).localeCompare(String(valB), 'ru');
        }

        return sortDirection === 'asc' ? comparison : -comparison;
    });

    return filtered;
}
function formatDate(dateStr) {
    const [year, month, day] = dateStr.split('-');
    return `${day}.${month}.${year}`;
}

function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

function updateView() {
    const data = getFilteredAndSortedData();
    const tbody = document.getElementById('table-body');
    tbody.innerHTML = '';

    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-row">По заданным фильтрам операций не найдено</td></tr>';
    } else {
        data.forEach(item => {
            const tr = document.createElement('tr');
            const isIncome = item.type === 'income';
            const sign = isIncome ? '+' : '−';
            const amountClass = isIncome ? 'amount-income' : 'amount-expense';

            tr.innerHTML = `
                <td>${formatDate(item.date)}</td>
                <td>${typeMap[item.type] || item.type}</td>
                <td>${categoryMap[item.category] || item.category}</td>
                <td>${item.description}</td>
                <td class="${amountClass}">${sign}${formatNumber(item.amount)} ₽</td>
            `;
            tbody.appendChild(tr);
        });
    }
    let totalIncome = 0;
    let totalExpense = 0;

    data.forEach(item => {
        if (item.type === 'income') {
            totalIncome += item.amount;
        } else {
            totalExpense += item.amount;
        }
    });

    const balance = totalIncome - totalExpense;
    const balanceFormatted = balance < 0 
        ? `-${formatNumber(Math.abs(balance))} ₽` 
        : `${formatNumber(balance)} ₽`;

    const summaryEl = document.getElementById('summary');
    summaryEl.innerHTML = `
        <div><strong>Доходы:</strong> <span class="inc">${formatNumber(totalIncome)} ₽</span></div>
        <div><strong>Расходы:</strong> <span class="exp">${formatNumber(totalExpense)} ₽</span></div>
        <div><strong>Баланс:</strong> ${balanceFormatted}</div>
        <div><strong>Операций:</strong> ${data.length}</div>
    `;
    document.querySelectorAll('.sort-icon').forEach(icon => {
        icon.textContent = '';
    });
    const activeIcon = document.getElementById(`sort-${sortField}`);
    if (activeIcon) {
        activeIcon.textContent = sortDirection === 'asc' ? '▲' : '▼';
    }
}
document.addEventListener('DOMContentLoaded', () => {
    loadData();

    // Фильтры
    document.getElementById('filter-type').addEventListener('change', updateView);
    document.getElementById('filter-category').addEventListener('change', updateView);
    document.getElementById('filter-date-from').addEventListener('change', updateView);
    document.getElementById('filter-date-to').addEventListener('change', updateView);
    document.getElementById('reset-btn').addEventListener('click', () => {
        document.getElementById('filter-type').value = 'all';
        document.getElementById('filter-category').value = 'all';
        document.getElementById('filter-date-from').value = '';
        document.getElementById('filter-date-to').value = '';
        sortField = 'date';
        sortDirection = 'desc';
        updateView();
    });
    document.querySelectorAll('th[data-sort]').forEach(th => {
        th.addEventListener('click', () => {
            const field = th.getAttribute('data-sort');
            if (sortField === field) {
                sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
            } else {
                sortField = field;
                sortDirection = 'asc';
            }
            updateView();
        });
    });
});
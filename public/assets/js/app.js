const API = 'api.php';

const money = value => Number(value || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
});

async function api(action, data = null, query = {}) {
    const params = new URLSearchParams({ action, ...query });
    const options = data === null ? {} : {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    };
    const response = await fetch(`${API}?${params}`, options);
    const payload = await response.json();
    if (!payload.ok) {
        throw new Error(payload.message || 'Erro na operação.');
    }
    return payload.data;
}

function toast(message, type = 'ok') {
    const el = document.querySelector('#toast');
    el.textContent = message;
    el.className = `toast show ${type === 'error' ? 'error' : ''}`;
    window.setTimeout(() => el.className = 'toast', 3200);
}

function formData(form) {
    return Object.fromEntries(new FormData(form).entries());
}

function activateTabs() {
    document.querySelectorAll('.tab').forEach(button => {
        button.addEventListener('click', () => {
            document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
            document.querySelectorAll('.panel').forEach(panel => panel.classList.remove('active'));
            button.classList.add('active');
            document.querySelector(`#${button.dataset.target}`).classList.add('active');
        });
    });
}

function statusBadge(status) {
    const normalized = String(status || '').toLowerCase();
    const cls = normalized.includes('livre') || normalized.includes('pago') || normalized.includes('final')
        ? 'ok'
        : normalized.includes('reserv') || normalized.includes('aberto')
            ? 'warn'
            : 'danger';
    return `<span class="badge ${cls}">${status || 'sem status'}</span>`;
}

function options(rows, valueKey, labelKey, selected = '') {
    return rows.map(row => {
        const value = row[valueKey];
        const label = row[labelKey];
        return `<option value="${value}" ${String(value) === String(selected) ? 'selected' : ''}>${label}</option>`;
    }).join('');
}

function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    }[char]));
}

activateTabs();

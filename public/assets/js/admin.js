let adminState = {};

// ==========================================
// NAVEGAÇÃO POR ABAS (padrão do menu de funcionários)
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    const tabs = document.querySelectorAll('.top-navbar .nav-links .tab');
    const panels = document.querySelectorAll('.layout .panel');

    tabs.forEach(tab => {
        tab.addEventListener('click', (event) => {
            event.preventDefault();

            tabs.forEach(t => t.classList.remove('active'));
            panels.forEach(p => p.classList.remove('active'));

            tab.classList.add('active');

            const targetPanel = document.getElementById(tab.getAttribute('data-target'));
            if (targetPanel) targetPanel.classList.add('active');
        });
    });

    const refreshBtn = document.querySelector('#refresh');
    if (refreshBtn) refreshBtn.addEventListener('click', loadAdmin);

    loadAdmin();
});

async function loadAdmin() {
    try {
        const [dashboard, orders, dishes, tables, employees, clients, finance, reports] = await Promise.all([
            api('dashboard'),
            api('orders'),
            api('dishes'),
            api('tables'),
            api('employees'),
            api('clients'),
            api('finance'),
            api('reports')
        ]);
        adminState = { dashboard, orders, dishes, tables, employees, clients, finance, expenses: finance.despesas, reports };
        renderDashboard();
        renderOrders();
        renderDishes();
        renderTables();
        renderEmployees();
        renderClients();
        renderFinance();
        renderReports();
    } catch (error) {
        toast(error.message, 'error');
    }
}

function renderDashboard() {
    const d = adminState.dashboard;
    document.querySelector('#dashboard').innerHTML = [
        ['Total de pedidos', d.total_pedidos],
        ['Clientes cadastrados', d.total_clientes],
        ['Funcionários', d.total_funcionarios],
        ['Mesas', d.total_mesas],
        ['Faturamento (pago)', money(d.faturamento)],
        ['A receber', money(d.a_receber)],
        ['Despesas', money(d.despesas)],
        ['Lucro operacional', money(d.lucro)]
    ].map(([label, value]) => `<article class="metric"><span>${label}</span><strong>${value}</strong></article>`).join('');
}

function renderOrders() {
    document.querySelector('#orders').innerHTML = `
        <div class="section-title"><h3>Gerenciamento de pedidos</h3></div>
        <table>
            <thead><tr><th>Pedido</th><th>Cliente</th><th>Mesa</th><th>Funcionário</th><th>Data</th><th>Status</th><th>Total</th><th>Ações</th></tr></thead>
            <tbody>${adminState.orders.map(order => `
                <tr>
                    <td>#${order.id_pedido}</td>
                    <td>${escapeHtml(order.nome_cliente)}</td>
                    <td>${order.numero_mesa}</td>
                    <td>${escapeHtml(order.nome_funcionario || '-')}</td>
                    <td>${order.data_pedido}</td>
                    <td>${statusBadge(order.status)}</td>
                    <td>${money(order.total)}</td>
                    <td class="actions">
                        <button class="ghost" onclick="showOrder(${order.id_pedido})">Detalhes</button>
                        <button class="danger" onclick="deleteOrder(${order.id_pedido})">Excluir</button>
                    </td>
                </tr>`).join('')}</tbody>
        </table>
        <div id="order-details" class="details" hidden></div>`;
}

async function showOrder(id) {
    try {
        const order = await api('order', null, { id });
        document.querySelector('#order-details').hidden = false;
        document.querySelector('#order-details').innerHTML = `
            <div class="section-title">
                <h3>Pedido #${order.id_pedido}</h3>
                <form onsubmit="saveOrderStatus(event, ${order.id_pedido})" class="actions">
                    <select name="status">
                        ${['aberto', 'preparando', 'finalizado', 'pago', 'cancelado'].map(s => `<option ${s === order.status ? 'selected' : ''}>${s}</option>`).join('')}
                    </select>
                    <button>Salvar status</button>
                </form>
            </div>
            <table>
                <thead><tr><th>Prato</th><th>Quantidade</th><th>Preço</th><th>Subtotal</th></tr></thead>
                <tbody>${order.items.map(item => `
                    <tr><td>${escapeHtml(item.nome_prato)}</td><td>${item.quantidade}</td><td>${money(item.preco_prato)}</td><td>${money(item.subtotal)}</td></tr>`).join('')}</tbody>
            </table>
            <div class="total-line">Total: ${money(order.total)}</div>`;
    } catch (error) {
        toast(error.message, 'error');
    }
}

async function saveOrderStatus(event, id) {
    event.preventDefault();
    try {
        await api('save_order_status', { id_pedido: id, ...formData(event.target) });
        toast('Status atualizado.');
        await loadAdmin();
        await showOrder(id);
    } catch (error) {
        toast(error.message, 'error');
    }
}

async function deleteOrder(id) {
    if (!confirm('Excluir este pedido e restaurar o estoque dos itens?')) return;
    try {
        await api('delete_order', { id_pedido: id });
        toast('Pedido excluído.');
        await loadAdmin();
    } catch (error) {
        toast(error.message, 'error');
    }
}

function renderDishes() {
    document.querySelector('#dishes').innerHTML = `
        <div class="section-title"><h3>Gerenciamento de pratos</h3></div>
        <form class="form-grid" onsubmit="saveDish(event)">
            <input type="hidden" name="id_prato">
            <label>Nome<input name="nome_prato" required></label>
            <label>Preço<input name="preco_prato" type="number" step="0.01" min="0" required></label>
            <label>Categoria<input name="categoria" required></label>
            <label>Estoque<input name="estoque" type="number" min="0" required></label>
            <button>Salvar prato</button>
        </form>
        ${tableCrud(adminState.dishes, ['nome_prato','categoria','preco_prato','estoque'], 'id_prato', 'editDish', 'deleteDish')}`;
}

async function saveDish(event) {
    event.preventDefault();
    try {
        await api('save_dish', formData(event.target));
        event.target.reset();
        toast('Prato salvo.');
        await loadAdmin();
    } catch (error) {
        toast(error.message, 'error');
    }
}

function editDish(id) {
    fillForm('#dishes form', adminState.dishes.find(item => item.id_prato == id));
}

async function deleteDish(id) {
    if (!confirm('Remover este prato?')) return;
    try {
        await api('delete_dish', { id_prato: id });
        toast('Prato removido.');
        await loadAdmin();
    } catch (error) {
        toast(error.message, 'error');
    }
}

function renderTables() {
    document.querySelector('#tables').innerHTML = `
        <div class="section-title"><h3>Gerenciamento de mesas</h3></div>
        <form class="form-grid" onsubmit="saveTable(event)">
            <input type="hidden" name="id_mesa">
            <label>Número<input name="numero_mesa" type="number" min="1" required></label>
            <label>Capacidade<input name="capacidade" type="number" min="1" required></label>
            <label>Status<select name="status"><option>livre</option><option>ocupada</option><option>reservada</option></select></label>
            <button>Salvar mesa</button>
        </form>
        ${tableCrud(adminState.tables, ['numero_mesa','capacidade','status'], 'id_mesa', 'editTable', 'deleteTable', true)}`;
}

async function saveTable(event) {
    event.preventDefault();
    try {
        await api('save_table', formData(event.target));
        event.target.reset();
        toast('Mesa salva.');
        await loadAdmin();
    } catch (error) {
        toast(error.message, 'error');
    }
}

function editTable(id) {
    fillForm('#tables form', adminState.tables.find(item => item.id_mesa == id));
}

async function deleteTable(id) {
    if (!confirm('Remover esta mesa?')) return;
    try {
        await api('delete_table', { id_mesa: id });
        toast('Mesa removida.');
        await loadAdmin();
    } catch (error) {
        toast(error.message, 'error');
    }
}

function renderEmployees() {
    document.querySelector('#employees').innerHTML = `
        <div class="section-title"><h3>Gerenciamento de funcionários</h3></div>
        <form class="form-grid" onsubmit="saveEmployee(event)">
            <input type="hidden" name="id_funcionario">
            <label>Nome<input name="nome_funcionario" required></label>
            <label>Cargo<input name="cargo" required></label>
            <label>Telefone<input name="telefone" required></label>
            <label>Contratação<input name="data_contratacao" type="date" required></label>
            <label>Salário<input name="salario" type="number" step="0.01" min="0" required></label>
            <button>Salvar funcionário</button>
        </form>
        ${tableCrud(adminState.employees, ['nome_funcionario','cargo','telefone','data_contratacao','salario'], 'id_funcionario', 'editEmployee', 'deleteEmployee')}`;
}

async function saveEmployee(event) {
    event.preventDefault();
    try {
        await api('save_employee', formData(event.target));
        event.target.reset();
        toast('Funcionário salvo.');
        await loadAdmin();
    } catch (error) {
        toast(error.message, 'error');
    }
}

function editEmployee(id) {
    fillForm('#employees form', adminState.employees.find(item => item.id_funcionario == id));
}

async function deleteEmployee(id) {
    if (!confirm('Remover este funcionário?')) return;
    try {
        await api('delete_employee', { id_funcionario: id });
        toast('Funcionário removido.');
        await loadAdmin();
    } catch (error) {
        toast(error.message, 'error');
    }
}

function renderClients() {
    document.querySelector('#clients').innerHTML = `
        <div class="section-title"><h3>Gerenciamento de clientes</h3></div>
        <form class="form-grid" onsubmit="saveClient(event)">
            <input type="hidden" name="id_cliente">
            <label>Nome<input name="nome_cliente" required></label>
            <label>Telefone<input name="telefone"></label>
            <label>Nascimento<input name="data_nascimento" type="date"></label>
            <button>Salvar cliente</button>
        </form>
        ${tableCrud(adminState.clients, ['nome_cliente','telefone','data_nascimento'], 'id_cliente', 'editClient', 'deleteClient', false, 'historyClient')}`;
}

async function saveClient(event) {
    event.preventDefault();
    try {
        await api('save_client', formData(event.target));
        event.target.reset();
        toast('Cliente salvo.');
        await loadAdmin();
    } catch (error) {
        toast(error.message, 'error');
    }
}

function editClient(id) {
    fillForm('#clients form', adminState.clients.find(item => item.id_cliente == id));
}

async function deleteClient(id) {
    if (!confirm('Remover este cliente?')) return;
    try {
        await api('delete_client', { id_cliente: id });
        toast('Cliente removido.');
        await loadAdmin();
    } catch (error) {
        toast(error.message, 'error');
    }
}

async function historyClient(id) {
    try {
        const rows = await api('client_history', null, { id });
        alert(rows.map(row => `Pedido #${row.id_pedido} - ${row.data_pedido} - ${row.status} - ${money(row.total)}`).join('\n') || 'Cliente sem pedidos.');
    } catch (error) {
        toast(error.message, 'error');
    }
}

// ==========================================
// SEÇÃO: SUPERVISÃO DE DINHEIRO (FINANCEIRO)
// ==========================================
function renderFinance() {
    const d = adminState.dashboard;
    const expenses = adminState.expenses || [];
    const totalDespesas = expenses.reduce((sum, e) => sum + Number(e.valor || 0), 0);

    document.querySelector('#finance').innerHTML = `
        <div class="section-title"><h3>Supervisão de dinheiro</h3></div>

        <div class="metrics">
            <article class="metric"><span>Faturamento (pago)</span><strong>${money(d.faturamento)}</strong></article>
            <article class="metric"><span>A receber (em aberto)</span><strong>${money(d.a_receber)}</strong></article>
            <article class="metric"><span>Despesas lançadas</span><strong>${money(d.despesas)}</strong></article>
            <article class="metric"><span>Folha salarial (mensal)</span><strong>${money(d.folha_salarial)}</strong></article>
            <article class="metric"><span>Lucro operacional</span><strong>${money(d.lucro)}</strong></article>
            <article class="metric"><span>Lucro líquido (c/ folha)</span><strong>${money(d.lucro_liquido)}</strong></article>
        </div>

        <div class="section-title"><h3>Recebimentos por forma de pagamento</h3></div>
        <table>
            <thead><tr><th>Forma de pagamento</th><th>Pedidos pagos</th><th>Total recebido</th></tr></thead>
            <tbody>${(adminState.finance?.por_forma_pagamento || []).map(p => `
                <tr>
                    <td>${escapeHtml(p.forma_pagamento)}</td>
                    <td>${p.pedidos}</td>
                    <td>${money(p.total)}</td>
                </tr>`).join('') || '<tr><td colspan="3">Nenhum recebimento registrado.</td></tr>'}</tbody>
        </table>

        <div class="section-title"><h3>Lançar despesa</h3></div>
        <form class="form-grid" onsubmit="saveExpense(event)">
            <input type="hidden" name="id_despesa">
            <label>Descrição<input name="descricao" required></label>
            <label>Valor<input name="valor" type="number" step="0.01" min="0.01" required></label>
            <label>Data<input name="data_despesa" type="date" required></label>
            <button>Salvar despesa</button>
        </form>

        <div class="section-title"><h3>Despesas registradas</h3></div>
        <table>
            <thead><tr><th>Descrição</th><th>Valor</th><th>Data</th><th>Ações</th></tr></thead>
            <tbody>${expenses.map(e => `
                <tr>
                    <td>${escapeHtml(e.descricao)}</td>
                    <td>${money(e.valor)}</td>
                    <td>${escapeHtml(e.data_despesa ?? '-')}</td>
                    <td class="actions">
                        <button class="ghost" onclick="editExpense(${e.id_despesa})">Editar</button>
                        <button class="danger" onclick="deleteExpense(${e.id_despesa})">Remover</button>
                    </td>
                </tr>`).join('')}</tbody>
            <tfoot><tr><th>Total</th><th>${money(totalDespesas)}</th><th colspan="2"></th></tr></tfoot>
        </table>`;
}

async function saveExpense(event) {
    event.preventDefault();
    try {
        await api('save_expense', formData(event.target));
        event.target.reset();
        toast('Despesa salva.');
        await loadAdmin();
    } catch (error) {
        toast(error.message, 'error');
    }
}

function editExpense(id) {
    fillForm('#finance form', adminState.expenses.find(item => item.id_despesa == id));
}

async function deleteExpense(id) {
    if (!confirm('Remover esta despesa?')) return;
    try {
        await api('delete_expense', { id_despesa: id });
        toast('Despesa removida.');
        await loadAdmin();
    } catch (error) {
        toast(error.message, 'error');
    }
}

function renderReports() {
    const r = adminState.reports;
    document.querySelector('#reports').innerHTML = `
        <div class="section-title"><h3>Relatórios</h3></div>
        <form class="form-grid" onsubmit="filterReports(event)">
            <label>De<input type="date" name="from"></label>
            <label>Até<input type="date" name="to"></label>
            <button>Filtrar período</button>
        </form>
        <div class="grid">
            ${reportBlock('Pratos mais vendidos', r.pratos_mais_vendidos, ['nome_prato','quantidade','total'])}
            ${reportBlock('Clientes que mais compraram', r.clientes_mais_compraram, ['nome_cliente','pedidos','total'])}
            ${reportBlock('Pedidos por período', r.pedidos_periodo, ['data_pedido','pedidos','total'])}
        </div>`;
}

async function filterReports(event) {
    event.preventDefault();
    try {
        const data = formData(event.target);
        adminState.reports = await api('reports', null, data);
        renderReports();
    } catch (error) {
        toast(error.message, 'error');
    }
}

function reportBlock(title, rows, keys) {
    return `<div class="form-box"><div class="panel active"><h3>${title}</h3><table><tbody>${rows.map(row => `
        <tr>${keys.map(key => `<td>${key === 'total' ? money(row[key]) : escapeHtml(row[key])}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
}

function tableCrud(rows, keys, idKey, editFn, deleteFn, badgeStatus = false, extraFn = null) {
    return `<table><thead><tr>${keys.map(k => `<th>${k.replace('_', ' ')}</th>`).join('')}<th>Ações</th></tr></thead><tbody>${rows.map(row => `
        <tr>
            ${keys.map(k => `<td>${k.includes('preco') || k === 'salario' ? money(row[k]) : badgeStatus && k === 'status' ? statusBadge(row[k]) : escapeHtml(row[k] ?? '-')}</td>`).join('')}
            <td class="actions">
                <button class="ghost" onclick="${editFn}(${row[idKey]})">Editar</button>
                ${extraFn ? `<button class="secondary" onclick="${extraFn}(${row[idKey]})">Histórico</button>` : ''}
                <button class="danger" onclick="${deleteFn}(${row[idKey]})">Remover</button>
            </td>
        </tr>`).join('')}</tbody></table>`;
}

function fillForm(selector, data) {
    const form = document.querySelector(selector);
    Object.entries(data).forEach(([key, value]) => {
        if (form.elements[key]) form.elements[key].value = value ?? '';
    });
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

let staffState = {};
let currentOrder = null;

// ==========================================
// 1. SISTEMA DE NAVEGAÇÃO E REFRESH
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    const tabs = document.querySelectorAll('.top-navbar .tab');
    const panels = document.querySelectorAll('.layout .tab-panel');

    tabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            e.preventDefault();

            tabs.forEach(t => t.classList.remove('active'));
            panels.forEach(p => p.classList.remove('active'));

            tab.classList.add('active');

            const targetId = tab.getAttribute('data-target');
            const targetPanel = document.getElementById(targetId);

            if (targetPanel) {
                targetPanel.classList.add('active');
            }
        });
    });

    const refreshBtn = document.querySelector('#refresh');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', loadStaff);
    }

    loadStaff();
});

// ==========================================
// 2. CONEXÃO COM A API E CARREGAMENTO DE DADOS
// ==========================================
async function loadStaff() {
    try {
        const [clients, tables, dishes, employees] = await Promise.all([
            api('clients'),
            api('tables'),
            api('dishes'),
            api('employees')
        ]);

        if (currentOrder) {
            currentOrder = await api('order', null, { id: currentOrder.id_pedido });
        }

        staffState = { clients, tables, dishes, employees };
        renderOrderBuilder();
        renderTables();
        renderStock();
        renderClients();
    } catch (error) {
        toast(error.message, 'error');
    }
}

// ==========================================
// 3. SEÇÃO: NOVO PEDIDO (RENDERIZADORES)
// ==========================================
function renderOrderBuilder() {
    const container = document.querySelector('#new-order');
    if (!container) return;
    
    container.innerHTML = `
        <div class="section-title"><h3>Novo Pedido</h3></div>
        <div class="order-builder">
            ${renderOrderForm()}
            ${renderOrderItems()}
        </div>`;
}

function renderOrderForm() {
    if (currentOrder) {
        return `
            <div class="form-box order-summary" style="background:#f0f8ff;border-left:4px solid #0f766e;padding:20px;border-radius:8px;">
                <h3>Pedido #${currentOrder.id_pedido}</h3>
                <div style="margin:15px 0; line-height: 1.6;">
                    <p><strong>Cliente:</strong> ${escapeHtml(currentOrder.nome_cliente)}</p>
                    <p><strong>Mesa:</strong> ${escapeHtml(currentOrder.numero_mesa)}</p>
                    <p><strong>Garçom:</strong> ${escapeHtml(currentOrder.nome_funcionario || 'Não vinculado')}</p>
                    <p><strong>Status:</strong> ${statusBadge(currentOrder.status)}</p>
                </div>
                <button class="warning" style="width:100%;margin-bottom:8px;padding:10px;cursor:pointer;" onclick="openPaymentModal()">💰 Finalizar e Pagar</button>
                <button class="danger" style="width:100%;padding:10px;cursor:pointer;" onclick="cancelOrder()">✕ Cancelar Pedido</button>
            </div>`;
    }

    const freeTables = staffState.tables.filter(table => table.status === 'livre');
    const bodyEl = document.querySelector('body');
    const currentStaffId = bodyEl ? bodyEl.dataset.staffId : '';

    return `
        <div class="form-box" style="padding:20px;background:var(--surface);border:1px solid var(--line);border-radius:8px;">
            <h4 style="margin-bottom:15px;color:#333;">✏️ Dados do Pedido:</h4>
            
            <div style="margin-bottom:15px;">
                <label style="display:block;margin-bottom:8px;font-weight:600;color:#555;">👤 Cliente</label>
                <select id="select-client" style="width:100%;">
                    <option value="">-- Selecione um cliente --</option>
                    ${staffState.clients.map(c => `<option value="${c.id_cliente}">${escapeHtml(c.nome_cliente)}</option>`).join('')}
                </select>
                <button type="button" onclick="showNewClientForm()" style="width:100%;margin-top:8px;padding:8px;background:#f5f5f5;border:1px solid #ddd;border-radius:6px;color:#666;box-shadow:none;">+ Cadastrar novo cliente</button>
            </div>

            <div style="margin-bottom:15px;">
                <label style="display:block;margin-bottom:8px;font-weight:600;color:#555;">🍽️ Prato Inicial</label>
                <select id="select-dish" style="width:100%;">
                    <option value="">-- Selecione um prato --</option>
                    ${staffState.dishes.map(d => `<option value="${d.id_prato}">${escapeHtml(d.nome_prato)} - ${d.estoque} em estoque</option>`).join('')}
                </select>
            </div>

            <div style="margin-bottom:15px;">
                <label style="display:block;margin-bottom:8px;font-weight:600;color:#555;">🪑 Mesa (apenas livres)</label>
                <select id="select-mesa" style="width:100%;">
                    <option value="">-- Selecione uma mesa --</option>
                    ${freeTables.map(t => `<option value="${t.id_mesa}">Mesa ${t.numero_mesa} (${t.capacidade} lugares)</option>`).join('')}
                </select>
                ${freeTables.length === 0 ? '<p style="color:#c33;font-size:12px;margin-top:8px;">⚠ Nenhuma mesa disponível</p>' : ''}
            </div>

            <div style="margin-bottom:15px;">
                <label style="display:block;margin-bottom:8px;font-weight:600;color:#555;">👨‍💼 Funcionário que atendeu</label>
                <select id="select-funcionario" style="width:100%;">
                    <option value="">-- Selecione um funcionário --</option>
                    ${staffState.employees.map(f => `<option value="${f.id_funcionario}" ${f.id_funcionario == currentStaffId ? 'selected' : ''}>${escapeHtml(f.nome_funcionario)}</option>`).join('')}
                </select>
            </div>

            <button type="button" onclick="startNewOrder()" style="width:100%;padding:12px;background:var(--brand);color:white;font-weight:600;">✓ Criar Pedido</button>
            
            <div id="new-client-form" hidden style="margin-top:15px;padding:15px;background:#f9f9f9;border-radius:6px;border:1px solid #ddd;">
                <h5 style="margin-bottom:10px;">Novo Cliente</h5>
                <form onsubmit="createAndSelectClient(event)" style="display:flex;flex-direction:column;gap:10px;">
                    <input type="text" name="nome_cliente" placeholder="Nome completo" required>
                    <input type="text" name="telefone" placeholder="Telefone (opcional)">
                    <input type="date" name="data_nascimento">
                    <div style="display:flex;gap:8px;">
                        <button type="submit" style="flex:1;background:#0f766e;">Cadastrar</button>
                        <button type="button" onclick="hideNewClientForm()" style="flex:1;background:#ddd;color:#666;">Cancelar</button>
                    </div>
                </form>
            </div>
        </div>`;
}

function renderOrderItems() {
    if (!currentOrder) {
        return `
            <div class="details">
                <div class="section-title"><h3>Itens do Pedido</h3></div>
                <p class="empty-state"> Crie um pedido para adicionar pratos.</p>
            </div>`;
    }

    return `
        <div class="details">
            <div class="section-title"><h3>Itens do Pedido</h3></div>
            <div class="dish-row">
                <div>
                    <label style="display:block;margin-bottom:5px;font-size:12px;font-weight:600;color:#666;">Prato</label>
                    <select id="dish-select">
                        ${staffState.dishes.map(dish => {
                            const disabled = dish.estoque <= 0;
                            const label = `${escapeHtml(dish.nome_prato)} - ${dish.estoque} em estoque`;
                            return `<option value="${dish.id_prato}" ${disabled ? 'disabled' : ''}>${label}</option>`;
                        }).join('')}
                    </select>
                </div>
                <div>
                    <label style="display:block;margin-bottom:5px;font-size:12px;font-weight:600;color:#666;">Qtd</label>
                    <input id="dish-qty" type="number" min="1" value="1" style="text-align:center;">
                </div>
                <div>
                    <button type="button" onclick="addDishToOrder()">+ Adicionar</button>
                </div>
            </div>

            <table>
                <thead>
                    <tr>
                        <th>Prato</th>
                        <th style="text-align:center;">Qtd</th>
                        <th style="text-align:right;">Preço</th>
                        <th style="text-align:right;">Subtotal</th>
                        <th style="text-align:center;">Ação</th>
                    </tr>
                </thead>
                <tbody>
                    ${currentOrder.items.map(item => `
                        <tr>
                            <td>${escapeHtml(item.nome_prato)}</td>
                            <td style="text-align:center;">${item.quantidade}</td>
                            <td style="text-align:right;">${money(item.preco_prato)}</td>
                            <td style="text-align:right;font-weight:600;">${money(item.subtotal)}</td>
                            <td style="text-align:center;">
                                <button type="button" class="danger" onclick="removeOrderItem(${item.id_item})" style="padding:4px 8px;font-size:12px;">Remover</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            <div style="padding:15px;background:#f0f8ff;border-top:2px solid #bae6fd;margin-top:10px;border-radius:4px; text-align:right;">
                <div style="font-size:18px;font-weight:700;color:#0369a1;">Total: ${money(currentOrder.total)}</div>
            </div>
        </div>`;
}

// ==========================================
// 4. CONTROLE DO MODAL DE PAGAMENTO
// ==========================================
function openPaymentModal() {
    if (!currentOrder) return;
    if (currentOrder.items.length === 0) {
        toast('Adicione pelo menos um prato antes de finalizar.', 'error');
        return;
    }

    const modal = document.getElementById('payment-modal');
    const totalBox = document.getElementById('modal-total-value');
    
    if (modal && totalBox) {
        totalBox.textContent = money(currentOrder.total);
        modal.style.display = 'flex';
    }
}

function closePaymentModal() {
    const modal = document.getElementById('payment-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

async function processPaymentSubmit() {
    if (!currentOrder) return;

    const methodSelect = document.getElementById('payment-method');
    const formaPagamento = methodSelect ? methodSelect.value : 'dinheiro';

    try {
        // Envia o fechamento do pedido contendo a forma de pagamento selecionada
        await api('finalize_order', { 
            id_pedido: currentOrder.id_pedido, 
            status: 'pago',
            forma_pagamento: formaPagamento
        });

        closePaymentModal();
        currentOrder = null;
        toast('Pagamento processado! Mesa liberada automaticamente.');
        await loadStaff();
    } catch (error) {
        toast(error.message, 'error');
    }
}

// ==========================================
// 5. SEÇÃO: CONTROLE DOS CLIENTES
// ==========================================
function showNewClientForm() {
    const form = document.querySelector('#new-client-form');
    if (form) form.hidden = false;
}

function hideNewClientForm() {
    const form = document.querySelector('#new-client-form');
    if (form) form.hidden = true;
}

async function createAndSelectClient(event) {
    event.preventDefault();
    try {
        const newClient = await api('save_client', formData(event.target));
        toast('Cliente cadastrado com sucesso!');
        event.target.reset();
        hideNewClientForm();
        await loadStaff();
        const selectClient = document.querySelector('#select-client');
        if (selectClient) selectClient.value = newClient.id_cliente;
    } catch (error) {
        toast(error.message, 'error');
    }
}

function renderClients() {
    const container = document.querySelector('#clients');
    if (!container) return;

    container.innerHTML = `
        <div class="section-title"><h3>Lista de Clientes</h3></div>
        <table>
            <thead>
                <tr>
                    <th>Nome</th>
                    <th>Telefone</th>
                </tr>
            </thead>
            <tbody>
                ${staffState.clients.map(c => `
                    <tr>
                        <td>${escapeHtml(c.nome_cliente)}</td>
                        <td>${escapeHtml(c.telefone || 'Não informado')}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>`;
}

// ==========================================
// 6. SEÇÃO: AÇÕES DOS PEDIDOS
// ==========================================
async function startNewOrder() {
    const clientId = document.querySelector('#select-client').value;
    const mesaId = document.querySelector('#select-mesa').value;
    const dishId = document.querySelector('#select-dish').value;
    const funcionarioId = document.querySelector('#select-funcionario').value;

    if (!clientId) { toast('Selecione um cliente', 'error'); return; }
    if (!mesaId) { toast('Selecione uma mesa', 'error'); return; }
    if (!dishId) { toast('Selecione um prato', 'error'); return; }
    if (!funcionarioId) { toast('Selecione qual funcionário atendeu', 'error'); return; }

    const dish = staffState.dishes.find(d => d.id_prato == dishId);
    if (!dish || dish.estoque <= 0) {
        toast('Prato fora de estoque', 'error');
        return;
    }

    try {
        currentOrder = await api('create_order', {
            id_cliente: parseInt(clientId),
            id_mesa: parseInt(mesaId),
            id_funcionario: parseInt(funcionarioId),
            status: 'aberto',
            data_pedido: new Date().toISOString().slice(0, 10)
        });

        currentOrder = await api('add_order_item', {
            id_pedido: currentOrder.id_pedido,
            id_prato: parseInt(dishId),
            quantidade: 1
        });

        toast('Pedido criado com sucesso!');
        await loadStaff();
    } catch (error) {
        toast('X ' + error.message, 'error');
    }
}

async function addDishToOrder() {
    if (!currentOrder) {
        toast('Crie o pedido antes de adicionar pratos.', 'error');
        return;
    }

    const dishId = Number(document.querySelector('#dish-select').value);
    const qty = Number(document.querySelector('#dish-qty').value);
    const dish = staffState.dishes.find(item => Number(item.id_prato) === dishId);

    if (!dish || qty <= 0) {
        toast('Selecione prato e quantidade válidos.', 'error');
        return;
    }
    if (qty > Number(dish.estoque)) {
        toast(`Estoque insuficiente. Disponível: ${dish.estoque}`, 'error');
        return;
    }

    try {
        currentOrder = await api('add_order_item', {
            id_pedido: currentOrder.id_pedido,
            id_prato: dishId,
            quantidade: qty
        });
        document.querySelector('#dish-qty').value = 1;
        toast('Prato adicionado ao pedido.');
        await loadStaff();
    } catch (error) {
        toast(error.message, 'error');
    }
}

async function removeOrderItem(id) {
    try {
        currentOrder = await api('remove_order_item', { id_item: id });
        toast('Prato removido e estoque restaurado.');
        await loadStaff();
    } catch (error) {
        toast(error.message, 'error');
    }
}

async function cancelOrder() {
    if (!currentOrder) return;
    if (!confirm('Tem certeza que deseja cancelar este pedido?')) return;

    try {
        await api('delete_order', { id_pedido: currentOrder.id_pedido });
        currentOrder = null;
        toast('Pedido cancelado e estoque restaurado.');
        await loadStaff();
    } catch (error) {
        toast(error.message, 'error');
    }
}

// ==========================================
// 7. SEÇÃO: MAPA DE MESAS
// ==========================================
function renderTables() {
    const container = document.querySelector('#tables');
    if (!container) return;

    container.innerHTML = `
        <div class="section-title"><h3>Mesas</h3></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:15px;">
            ${staffState.tables.map(table => {
                const isFree = table.status === 'livre';
                const isReserved = table.status === 'reservada';
                const bgColor = isFree ? '#f1f5f9' : isReserved ? '#fef3c7' : '#e0f2fe';
                const borderColor = isFree ? '#cbd5e1' : isReserved ? '#f59e0b' : '#38bdf8';
                
                return `
                    <div style="background:${bgColor};border:2px solid ${borderColor};border-radius:8px;padding:15px;text-align:center;">
                        <div style="font-size:24px;font-weight:700;color:#333;margin-bottom:8px;">Mesa ${table.numero_mesa}</div>
                        <div style="font-size:12px;color:#666;margin-bottom:10px;"><strong>Capacidade:</strong> ${table.capacidade} lugares</div>
                        <div style="font-size:12px;margin-bottom:12px;"><span class="badge ${isFree ? 'ok' : isReserved ? 'warn' : 'danger'}">${table.status.toUpperCase()}</span></div>
                        <button onclick="setTable(${table.id_mesa}, 'reservada')" style="width:100%;padding:8px;font-size:13px;" ${isFree ? '' : 'disabled'}>🔖 Reservar</button>
                    </div>`;
            }).join('')}
        </div>`;
}

async function setTable(id, status) {
    try {
        await api('set_table_status', { id_mesa: id, status });
        toast('Mesa reservada com sucesso.');
        await loadStaff();
    } catch (error) {
        toast(error.message, 'error');
    }
}

// ==========================================
// 8. SEÇÃO: CONSULTA DE ESTOQUE
// ==========================================
function renderStock() {
    const container = document.querySelector('#stock');
    if (!container) return;

    container.innerHTML = `
        <div class="section-title"><h3>Disponibilidade de Pratos (Consulta)</h3></div>
        <table>
            <thead>
                <tr>
                    <th>Prato</th>
                    <th style="text-align:center;">Disponível</th>
                </tr>
            </thead>
            <tbody>
                ${staffState.dishes.map(d => `
                    <tr>
                        <td>${escapeHtml(d.nome_prato)}</td>
                        <td style="text-align:center;font-weight:600;color:${d.estoque > 5 ? '#16a34a' : '#dc2626'};">${d.estoque} unidades</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>`;
}
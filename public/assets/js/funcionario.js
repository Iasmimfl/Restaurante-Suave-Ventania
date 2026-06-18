let staffState = {};
let currentOrder = null;

document.querySelector('#refresh').addEventListener('click', loadStaff);
document.addEventListener('DOMContentLoaded', loadStaff);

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

function renderOrderBuilder() {
    document.querySelector('#new-order').innerHTML = `
        <div class="section-title"><h3>Novo Pedido</h3></div>
        <div class="order-builder">
            ${renderOrderForm()}
            ${renderOrderItems()}
        </div>`;
}

function renderOrderForm() {
    if (currentOrder) {
        return `
            <div class="form-box panel active order-summary" style="background:#f0f8ff;border-left:4px solid #667eea;padding:20px;">
                <h3>Pedido #${currentOrder.id_pedido}</h3>
                <div style="margin:15px 0;">
                    <p><strong>Cliente:</strong> ${escapeHtml(currentOrder.nome_cliente)}</p>
                    <p><strong>Mesa:</strong> ${escapeHtml(currentOrder.numero_mesa)}</p>
                    <p><strong>Garçom:</strong> ${escapeHtml(currentOrder.nome_funcionario || 'Não vinculado')}</p>
                    <p><strong>Status:</strong> ${statusBadge(currentOrder.status)}</p>
                </div>
                <button class="warning" style="width:100%;margin-bottom:8px;" onclick="finalizeOrder()">✓ Finalizar Pedido</button>
                <button class="danger" style="width:100%;" onclick="cancelOrder()">✕ Cancelar Pedido</button>
            </div>`;
    }

    const freeTables = staffState.tables.filter(table => table.status === 'livre');
    const currentStaffId = document.querySelector('body').dataset.staffId;

    return `
        <div class="form-box panel active" style="padding:20px;">
            <h4 style="margin-bottom:15px;color:#333;">✏️ Preencha os dados para criar um novo pedido:</h4>
            
            <div style="margin-bottom:15px;">
                <label style="display:block;margin-bottom:8px;font-weight:600;color:#555;">👤 Cliente</label>
                <select id="select-client" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;font-size:14px;">
                    <option value="">-- Selecione um cliente --</option>
                    ${staffState.clients.map(c => `<option value="${c.id_cliente}">${escapeHtml(c.nome_cliente)}</option>`).join('')}
                </select>
                <button type="button" onclick="showNewClientForm()" style="width:100%;margin-top:8px;padding:8px;background:#f5f5f5;border:1px solid #ddd;border-radius:6px;cursor:pointer;font-size:13px;color:#666;">+ Cadastrar novo cliente</button>
            </div>

            <div style="margin-bottom:15px;">
                <label style="display:block;margin-bottom:8px;font-weight:600;color:#555;">Prato</label>
                <select id="select-dish" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;font-size:14px;">
                    <option value="">-- Selecione um prato --</option>
                    ${staffState.dishes.map(d => `<option value="${d.id_prato}">${escapeHtml(d.nome_prato)} - ${d.estoque} em estoque</option>`).join('')}
                </select>
            </div>

            <div style="margin-bottom:15px;">
                <label style="display:block;margin-bottom:8px;font-weight:600;color:#555;">🪑 Mesa (apenas livres)</label>
                <select id="select-mesa" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;font-size:14px;">
                    <option value="">-- Selecione uma mesa --</option>
                    ${freeTables.map(t => `<option value="${t.id_mesa}">Mesa ${t.numero_mesa} (${t.capacidade} lugares)</option>`).join('')}
                </select>
                ${freeTables.length === 0 ? '<p style="color:#c33;font-size:12px;margin-top:8px;">⚠ Nenhuma mesa disponível</p>' : ''}
            </div>

            <div style="margin-bottom:15px;">
                <label style="display:block;margin-bottom:8px;font-weight:600;color:#555;">👨‍💼 Funcionário que atendeu</label>
                <select id="select-funcionario" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;font-size:14px;">
                    <option value="">-- Selecione um funcionário --</option>
                    ${staffState.employees.map(f => `<option value="${f.id_funcionario}" ${f.id_funcionario == currentStaffId ? 'selected' : ''}>${escapeHtml(f.nome_funcionario)}</option>`).join('')}
                </select>
            </div>

            <button type="button" onclick="startNewOrder()" style="width:100%;padding:12px;background:linear-gradient(135deg,#667eea,#764ba2);color:white;border:none;border-radius:6px;font-weight:600;cursor:pointer;font-size:14px;">✓ Criar Pedido</button>
            
            <div id="new-client-form" hidden style="margin-top:15px;padding:15px;background:#f9f9f9;border-radius:6px;border:1px solid #ddd;">
                <h5>Novo Cliente</h5>
                <form onsubmit="createAndSelectClient(event)" style="display:flex;flex-direction:column;gap:10px;">
                    <input type="text" name="nome_cliente" placeholder="Nome completo" required style="padding:8px;border:1px solid #ddd;border-radius:4px;">
                    <input type="text" name="telefone" placeholder="Telefone (opcional)" style="padding:8px;border:1px solid #ddd;border-radius:4px;">
                    <input type="date" name="data_nascimento" placeholder="Data de nascimento (opcional)" style="padding:8px;border:1px solid #ddd;border-radius:4px;">
                    <div style="display:flex;gap:8px;">
                        <button type="submit" style="flex:1;padding:8px;background:#667eea;color:white;border:none;border-radius:4px;cursor:pointer;font-weight:600;">Cadastrar</button>
                        <button type="button" onclick="hideNewClientForm()" style="flex:1;padding:8px;background:#ddd;color:#666;border:none;border-radius:4px;cursor:pointer;">Cancelar</button>
                    </div>
                </form>
            </div>
        </div>`;
}

function showNewClientForm() {
    document.querySelector('#new-client-form').hidden = false;
}

function hideNewClientForm() {
    document.querySelector('#new-client-form').hidden = true;
}

async function createAndSelectClient(event) {
    event.preventDefault();
    try {
        const newClient = await api('save_client', formData(event.target));
        toast('Cliente cadastrado com sucesso!');
        event.target.reset();
        hideNewClientForm();
        await loadStaff();
        document.querySelector('#select-client').value = newClient.id_cliente;
    } catch (error) {
        toast(error.message, 'error');
    }
}

async function startNewOrder() {
    const clientId = document.querySelector('#select-client').value;
    const mesaId = document.querySelector('#select-mesa').value;
    const dishId = document.querySelector('#select-dish').value;
    const funcionarioId = document.querySelector('#select-funcionario').value;

    if (!clientId) {
        toast('Selecione um cliente', 'error');
        return;
    }
    if (!mesaId) {
        toast('Selecione uma mesa', 'error');
        return;
    }
    if (!dishId) {
        toast('Selecione um prato', 'error');
        return;
    }
    if (!funcionarioId) {
        toast('Selecione qual funcionário atendeu', 'error');
        return;
    }

    // Verifica estoque do prato
    const dish = staffState.dishes.find(d => d.id_prato == dishId);
    if (!dish || dish.estoque <= 0) {
        toast('Prato fora de estoque', 'error');
        return;
    }

    try {
        // Cria o pedido
        currentOrder = await api('create_order', {
            id_cliente: parseInt(clientId),
            id_mesa: parseInt(mesaId),
            id_funcionario: parseInt(funcionarioId),
            status: 'aberto',
            data_pedido: new Date().toISOString().slice(0, 10)
        });

        // Adiciona o prato ao pedido
        currentOrder = await api('add_order_item', {
            id_pedido: currentOrder.id_pedido,
            id_prato: parseInt(dishId),
            quantidade: 1
        });

        toast('Pedido criado e primeiro prato adicionado!');
        
        // Limpa o formulário
        document.querySelector('#select-client').value = '';
        document.querySelector('#select-dish').value = '';
        document.querySelector('#select-mesa').value = '';
        document.querySelector('#select-funcionario').value = '';

        await loadStaff();
    } catch (error) {
        toast('X ' + error.message, 'error');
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
            <div class="dish-row" style="display:grid;grid-template-columns:1fr auto auto;gap:10px;margin-bottom:15px;padding:15px;background:#f9f9f9;border-radius:6px;">
                <div>
                    <label style="display:block;margin-bottom:5px;font-size:12px;font-weight:600;color:#666;">Prato</label>
                    <select id="dish-select" style="width:100%;padding:8px;border:1px solid #ddd;border-radius:4px;font-size:13px;">
                        ${staffState.dishes.map(dish => {
                            const disabled = dish.estoque <= 0;
                            const label = `${escapeHtml(dish.nome_prato)} - ${dish.estoque} em estoque`;
                            return `<option value="${dish.id_prato}" ${disabled ? 'disabled' : ''}>${label}</option>`;
                        }).join('')}
                    </select>
                </div>
                <div>
                    <label style="display:block;margin-bottom:5px;font-size:12px;font-weight:600;color:#666;">Qtd</label>
                    <input id="dish-qty" type="number" min="1" value="1" style="width:70px;padding:8px;border:1px solid #ddd;border-radius:4px;text-align:center;">
                </div>
                <div style="display:flex;align-items:flex-end;">
                    <button type="button" onclick="addDishToOrder()" style="padding:8px 16px;background:#667eea;color:white;border:none;border-radius:4px;cursor:pointer;font-weight:600;">+ Adicionar</button>
                </div>
            </div>

            <table style="width:100%;border-collapse:collapse;">
                <thead>
                    <tr style="background:#f5f5f5;">
                        <th style="padding:10px;text-align:left;border-bottom:2px solid #ddd;">Prato</th>
                        <th style="padding:10px;text-align:center;border-bottom:2px solid #ddd;">Qtd</th>
                        <th style="padding:10px;text-align:right;border-bottom:2px solid #ddd;">Preço</th>
                        <th style="padding:10px;text-align:right;border-bottom:2px solid #ddd;">Subtotal</th>
                        <th style="padding:10px;text-align:center;border-bottom:2px solid #ddd;">Ação</th>
                    </tr>
                </thead>
                <tbody>
                    ${currentOrder.items.map(item => `
                        <tr style="border-bottom:1px solid #eee;">
                            <td style="padding:10px;">${escapeHtml(item.nome_prato)}</td>
                            <td style="padding:10px;text-align:center;">${item.quantidade}</td>
                            <td style="padding:10px;text-align:right;">${money(item.preco_prato)}</td>
                            <td style="padding:10px;text-align:right;font-weight:600;">${money(item.subtotal)}</td>
                            <td style="padding:10px;text-align:center;">
                                <button type="button" onclick="removeOrderItem(${item.id_item})" style="padding:4px 8px;background:#f44;color:white;border:none;border-radius:4px;cursor:pointer;font-size:12px;">Remover</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            <div style="padding:15px;background:#f0f8ff;border-top:2px solid #667eea;margin-top:10px;border-radius:4px;">
                <div style="font-size:18px;font-weight:700;color:#667eea;">Total: ${money(currentOrder.total)}</div>
            </div>
        </div>`;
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

async function finalizeOrder() {
    if (!currentOrder) return;
    if (currentOrder.items.length === 0) {
        toast('Adicione pelo menos um prato antes de finalizar.', 'error');
        return;
    }

    try {
        await api('finalize_order', { id_pedido: currentOrder.id_pedido, status: 'pago' });
        currentOrder = null;
        toast('Pedido finalizado! Mesa liberada automaticamente.');
        await loadStaff();
    } catch (error) {
        toast(error.message, 'error');
    }
}

function renderTables() {
    document.querySelector('#tables').innerHTML = `
        <div class="section-title"><h3>Mesas</h3></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:15px;">
            ${staffState.tables.map(table => {
                const isFree = table.status === 'livre';
                const isReserved = table.status === 'reservada';
                const isOccupied = table.status === 'ocupada';
                const bgColor = isFree ? '#f0f0f0' : isReserved ? '#fff3cd' : '#f0f8ff';
                const borderColor = isFree ? '#ddd' : isReserved ? '#ffc107' : '#667eea';
                
                return `
                    <div style="background:${bgColor};border:2px solid ${borderColor};border-radius:8px;padding:15px;text-align:center;">
                        <div style="font-size:24px;font-weight:700;color:#333;margin-bottom:8px;">Mesa ${table.numero_mesa}</div>
                        <div style="font-size:12px;color:#666;margin-bottom:10px;"><strong>Capacidade:</strong> ${table.capacidade} pessoas</div>
                        <div style="font-size:12px;margin-bottom:12px;">${statusBadge(table.status)}</div>
                        <button onclick="setTable(${table.id_mesa}, 'reservada')" style="width:100%;padding:8px;background:${isFree ? '#ffc107' : '#ddd'};color:${isFree ? 'white' : '#999'};border:none;border-radius:4px;cursor:${isFree ? 'pointer' : 'not-allowed'};font-weight:600;font-size:13px;" ${isFree ? '' : 'disabled'}>🔖 Reservar</button>
                    </div>
                `;
            }).join('')}
        </div>
        <div style="margin-top:20px;padding:15px;background:#f5f5f5;border-radius:6px;font-size:12px;color:#666;">
            <strong>ℹInformação:</strong> As mesas serão liberadas automaticamente quando o cliente pagar a conta (finalizar pedido).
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

function renderStock() {
    document.querySelector('#stock').innerHTML = `
        <div class="section-title"><h3>Disponibilidade de Pratos (Consulta)</h3></div>
        <div style="margin-bottom:15px;">
            <input type="text" id="search-dish" placeholder="Procurar prato..." style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;font-size:14px;">
        </div>
        <table style="width:100%;border-collapse:collapse;">
            <thead>
                <tr style="background:#f5f5f5;">
                    <th style="padding:10px;text-align:left;border-bottom:2px solid #ddd;">Prato</th>
                    <th style="padding:10px;text-align:left;border-bottom:2px solid #ddd;">Categoria</th>
                    <th style="padding:10px;text-align:right;border-bottom:2px solid #ddd;">Preço</th>
                    <th style="padding:10px;text-align:center;border-bottom:2px solid #ddd;">Estoque</th>
                    <th style="padding:10px;text-align:center;border-bottom:2px solid #ddd;">Status</th>
                </tr>
            </thead>
            <tbody>
                ${staffState.dishes.map(dish => {
                    const available = Number(dish.estoque) > 0;
                    const bgColor = available ? '#f9f9f9' : '#ffe6e6';
                    return `
                        <tr style="background:${bgColor};border-bottom:1px solid #eee;">
                            <td style="padding:10px;">${escapeHtml(dish.nome_prato)}</td>
                            <td style="padding:10px;">${escapeHtml(dish.categoria)}</td>
                            <td style="padding:10px;text-align:right;font-weight:600;">${money(dish.preco_prato)}</td>
                            <td style="padding:10px;text-align:center;"><strong>${dish.estoque}</strong> unid.</td>
                            <td style="padding:10px;text-align:center;">${available ? statusBadge('disponível') : statusBadge('sem estoque')}</td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        </table>`;

    document.querySelector('#search-dish').addEventListener('input', function(e) {
        const query = e.target.value.toLowerCase();
        document.querySelectorAll('#stock tbody tr').forEach(row => {
            const text = row.textContent.toLowerCase();
            row.style.display = text.includes(query) ? '' : 'none';
        });
    });
}

function renderClients() {
    document.querySelector('#clients').innerHTML = `
        <div class="section-title"><h3>Meus Clientes</h3></div>
        <div style="margin-bottom:15px;">
            <p style="font-size:12px;color:#666;margin-bottom:10px;">Aqui você pode visualizar e gerenciar seus clientes.</p>
        </div>
        <table style="width:100%;border-collapse:collapse;">
            <thead>
                <tr style="background:#f5f5f5;">
                    <th style="padding:10px;text-align:left;border-bottom:2px solid #ddd;">Nome</th>
                    <th style="padding:10px;text-align:left;border-bottom:2px solid #ddd;">Telefone</th>
                    <th style="padding:10px;text-align:left;border-bottom:2px solid #ddd;">Nascimento</th>
                </tr>
            </thead>
            <tbody>
                ${staffState.clients.map(client => `
                    <tr style="border-bottom:1px solid #eee;">
                        <td style="padding:10px;">${escapeHtml(client.nome_cliente)}</td>
                        <td style="padding:10px;">${escapeHtml(client.telefone || '-')}</td>
                        <td style="padding:10px;">${escapeHtml(client.data_nascimento || '-')}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>`;
}

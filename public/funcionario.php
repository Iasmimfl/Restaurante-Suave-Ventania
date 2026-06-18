<?php
require_once __DIR__ . '/../backend/auth.php';
require_once __DIR__ . '/../backend/config.php';
require_role('funcionario');
$user = get_user();
?>
<!doctype html>
<html lang="pt-BR">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Funcionário - <?= APP_NAME ?></title>
    <link rel="stylesheet" href="assets/css/styles.css">
</head>
<body data-page="staff" data-staff-id="<?= htmlspecialchars($user['id'] ?? '') ?>">
    <aside class="sidebar">
        <h1>Restaurante</h1>
        <div style="padding:10px;font-size:12px;color:#666;border-bottom:1px solid #ddd;margin-bottom:10px;">
            <strong>Funcionário</strong><br>
            <?= htmlspecialchars($user['username']) ?>
        </div>
        <a href="funcionario.php" class="active">Atendimento</a>
        <a href="logout.php" style="margin-top:auto;color:#f44;border-top:1px solid #ddd;padding-top:10px;">Sair</a>
    </aside>
    <main class="layout">
        <header class="topbar">
            <div>
                <p>Atendimento</p>
                <h2>Pedidos, mesas, estoque e clientes</h2>
            </div>
            <button id="refresh">Atualizar</button>
        </header>

        <nav class="tabs">
            <button class="tab active" data-target="new-order">Novo pedido</button>
            <button class="tab" data-target="tables">Mesas</button>
            <button class="tab" data-target="stock">Estoque</button>
            <button class="tab" data-target="clients">Clientes</button>
        </nav>

        <section id="new-order" class="panel active"></section>
        <section id="tables" class="panel"></section>
        <section id="stock" class="panel"></section>
        <section id="clients" class="panel"></section>
    </main>
    <div id="toast" class="toast"></div>
    <script src="assets/js/app.js"></script>
    <script src="assets/js/funcionario.js"></script>
</body>
</html>


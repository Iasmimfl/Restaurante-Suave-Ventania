<?php
require_once __DIR__ . '/../backend/auth.php';
require_once __DIR__ . '/../backend/config.php';
require_role('admin');
$user = get_user();
?>
<!doctype html>
<html lang="pt-BR">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Administrador - <?= APP_NAME ?></title>
    <link rel="stylesheet" href="assets/css/styles.css">
</head>
<body data-page="admin">
    <aside class="sidebar">
        <h1>Restaurante</h1>
        <div style="padding:10px;font-size:12px;color:#666;border-bottom:1px solid #ddd;margin-bottom:10px;">
            <strong>Admin</strong><br>
            <?= htmlspecialchars($user['username']) ?>
        </div>
        <a href="admin.php" class="active">Administrador</a>
        <a href="logout.php" style="margin-top:auto;color:#f44;border-top:1px solid #ddd;padding-top:10px;">Sair</a>
    </aside>
    <main class="layout">
        <header class="topbar">
            <div>
                <p>Painel administrativo</p>
                <h2>Operação completa do restaurante</h2>
            </div>
            <button id="refresh">Atualizar</button>
        </header>

        <section class="metrics" id="dashboard"></section>

        <nav class="tabs">
            <button class="tab active" data-target="orders">Pedidos</button>
            <button class="tab" data-target="dishes">Pratos</button>
            <button class="tab" data-target="tables">Mesas</button>
            <button class="tab" data-target="employees">Funcionários</button>
            <button class="tab" data-target="clients">Clientes</button>
            <button class="tab" data-target="reports">Relatórios</button>
        </nav>

        <section id="orders" class="panel active"></section>
        <section id="dishes" class="panel"></section>
        <section id="tables" class="panel"></section>
        <section id="employees" class="panel"></section>
        <section id="clients" class="panel"></section>
        <section id="reports" class="panel"></section>
    </main>
    <div id="toast" class="toast"></div>
    <script src="assets/js/app.js"></script>
    <script src="assets/js/admin.js"></script>
</body>
</html>


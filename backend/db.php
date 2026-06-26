<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

function db(): PDO
{
    static $pdo = null;

    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $pdo = new PDO('sqlite:' . database_path());
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    $pdo->exec('PRAGMA foreign_keys = ON;');

    // Verifica se a coluna forma_pagamento já existe
    $colunas = $pdo->query("PRAGMA table_info(pedido);")->fetchAll();
    $existe = false;
    foreach ($colunas as $col) {
        if ($col['name'] === 'forma_pagamento') {
            $existe = true;
            break;
        }
    }

    // Se não existir, adiciona automaticamente no banco SQLite
    if (!$existe) {
        $pdo->exec("ALTER TABLE pedido ADD COLUMN forma_pagamento TEXT DEFAULT NULL;");
    }

    return $pdo;
}

function fetch_all(string $sql, array $params = []): array
{
    $stmt = db()->prepare($sql);
    $stmt->execute($params);
    return $stmt->fetchAll();
}

function fetch_one(string $sql, array $params = []): ?array
{
    $stmt = db()->prepare($sql);
    $stmt->execute($params);
    $row = $stmt->fetch();
    return $row === false ? null : $row;
}

function execute_sql(string $sql, array $params = []): int
{
    $stmt = db()->prepare($sql);
    $stmt->execute($params);
    return $stmt->rowCount();
}
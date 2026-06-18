<?php
declare(strict_types=1);

session_start();

const VALID_USERS = [
    'admin' => ['password' => 'admin123', 'role' => 'admin'],
    'funcionario' => ['password' => 'func123', 'role' => 'funcionario'],
];

function login(string $username, string $password): bool
{
    if (!isset(VALID_USERS[$username])) {
        return false;
    }

    $user = VALID_USERS[$username];
    if ($user['password'] !== $password) {
        return false;
    }

    $_SESSION['user'] = [
        'username' => $username,
        'role' => $user['role'],
        'logged_in_at' => time(),
    ];

    return true;
}

function is_logged_in(): bool
{
    return isset($_SESSION['user']) && !empty($_SESSION['user']['username']);
}

function get_user(): ?array
{
    return $_SESSION['user'] ?? null;
}

function get_role(): ?string
{
    $user = get_user();
    return $user['role'] ?? null;
}

function require_login(): void
{
    if (!is_logged_in()) {
        header('Location: login.php');
        exit;
    }
}

function require_role(string $role): void
{
    require_login();
    
    if (get_role() !== $role) {
        header('Location: access-denied.php');
        exit;
    }
}

function logout(): void
{
    session_destroy();
    header('Location: login.php');
    exit;
}

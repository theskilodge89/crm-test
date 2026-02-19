<?php
require_once __DIR__ . '/db.php';
setCorsHeaders();

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit;

$pdo = getConnection();
$method = $_SERVER['REQUEST_METHOD'];

// DELETE /contacts.php?id=xxx
if ($method === 'DELETE') {
    $id = $_GET['id'] ?? null;
    if (!$id) jsonResponse(['error' => 'Missing id'], 400);
    $stmt = $pdo->prepare("DELETE FROM contacts WHERE id = ?");
    $stmt->execute([$id]);
    jsonResponse(['success' => true]);
}

// POST /contacts.php — create contact
if ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    $name    = trim($data['name'] ?? '');
    $email   = trim($data['email'] ?? '');
    $phone   = trim($data['phone'] ?? '');
    $company = trim($data['company'] ?? '');
    $status  = $data['status'] ?? 'lead';
    $notes   = trim($data['notes'] ?? '');

    if (!$name || !$email) jsonResponse(['error' => 'Name and email are required'], 400);
    if (!in_array($status, ['lead', 'active', 'inactive'])) jsonResponse(['error' => 'Invalid status'], 400);

    $id = bin2hex(random_bytes(16));
    $stmt = $pdo->prepare(
        "INSERT INTO contacts (id, name, email, phone, company, status, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?)"
    );
    $stmt->execute([$id, $name, $email, $phone ?: null, $company ?: null, $status, $notes ?: null]);
    $contact = $pdo->query("SELECT * FROM contacts WHERE id = '$id'")->fetch();
    jsonResponse($contact, 201);
}

// GET /contacts.php — list all contacts
if ($method === 'GET') {
    $contacts = $pdo->query("SELECT * FROM contacts ORDER BY created_at DESC")->fetchAll();
    jsonResponse($contacts);
}

jsonResponse(['error' => 'Method not allowed'], 405);

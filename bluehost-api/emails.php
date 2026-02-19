<?php
require_once __DIR__ . '/db.php';
setCorsHeaders();

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit;
if ($_SERVER['REQUEST_METHOD'] !== 'GET') jsonResponse(['error' => 'Method not allowed'], 405);

$pdo = getConnection();
$logs = $pdo->query(
    "SELECT el.*, c.name AS contact_name, c.email AS contact_email
     FROM email_logs el
     LEFT JOIN contacts c ON el.contact_id = c.id
     ORDER BY el.sent_at DESC
     LIMIT 20"
)->fetchAll();

// Reshape to match expected format
$result = [];
foreach ($logs as $row) {
    $result[] = [
        'id'         => $row['id'],
        'created_at' => $row['created_at'],
        'contact_id' => $row['contact_id'],
        'subject'    => $row['subject'],
        'body'       => $row['body'],
        'sent_at'    => $row['sent_at'],
        'contact'    => ['name' => $row['contact_name'], 'email' => $row['contact_email']],
    ];
}

jsonResponse($result);

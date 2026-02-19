<?php
require_once __DIR__ . '/db.php';
setCorsHeaders();

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit;
if ($_SERVER['REQUEST_METHOD'] !== 'POST') jsonResponse(['error' => 'Method not allowed'], 405);

$data       = json_decode(file_get_contents('php://input'), true);
$contact_id = trim($data['contact_id'] ?? '');
$subject    = trim($data['subject'] ?? '');
$body       = trim($data['body'] ?? '');

if (!$contact_id || !$subject || !$body) {
    jsonResponse(['error' => 'Missing required fields'], 400);
}

$pdo = getConnection();
$stmt = $pdo->prepare("SELECT name, email FROM contacts WHERE id = ?");
$stmt->execute([$contact_id]);
$contact = $stmt->fetch();

if (!$contact) jsonResponse(['error' => 'Contact not found'], 404);

// Send via Bluehost PHP mail
$to      = $contact['name'] . ' <' . $contact['email'] . '>';
$headers = implode("\r\n", [
    'From: CRM <your-email@yourdomain.com>',  // Replace with your domain email
    'Content-Type: text/plain; charset=UTF-8',
    'MIME-Version: 1.0',
]);

$sent = mail($to, $subject, $body, $headers);

if (!$sent) {
    jsonResponse(['error' => 'Failed to send email. Check your Bluehost mail settings.'], 500);
}

// Log the sent email
$id = bin2hex(random_bytes(16));
$stmt = $pdo->prepare(
    "INSERT INTO email_logs (id, contact_id, subject, body) VALUES (?, ?, ?, ?)"
);
$stmt->execute([$id, $contact_id, $subject, $body]);

jsonResponse(['success' => true]);

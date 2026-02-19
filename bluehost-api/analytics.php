<?php
require_once __DIR__ . '/db.php';
setCorsHeaders();

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit;
if ($_SERVER['REQUEST_METHOD'] !== 'GET') jsonResponse(['error' => 'Method not allowed'], 405);

$pdo = getConnection();

$contacts   = $pdo->query("SELECT created_at, status FROM contacts")->fetchAll();
$emailCount = $pdo->query("SELECT COUNT(*) AS cnt FROM email_logs")->fetch()['cnt'];

$total    = count($contacts);
$leads    = count(array_filter($contacts, function($c) { return $c['status'] === 'lead'; }));
$active   = count(array_filter($contacts, function($c) { return $c['status'] === 'active'; }));
$inactive = count(array_filter($contacts, function($c) { return $c['status'] === 'inactive'; }));

// Group by month
$byMonth = [];
foreach ($contacts as $c) {
    $month = date('M y', strtotime($c['created_at']));
    $byMonth[$month] = ($byMonth[$month] ?? 0) + 1;
}
$monthly = [];
foreach ($byMonth as $month => $count) {
    $monthly[] = ['month' => $month, 'contacts' => $count];
}

jsonResponse([
    'stats'   => compact('total', 'leads', 'active', 'inactive') + ['emails' => (int)$emailCount],
    'monthly' => $monthly,
]);

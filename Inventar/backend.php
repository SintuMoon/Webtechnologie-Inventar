<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);

$errors = [];
if (empty($data['itemName'])) {
    $errors[] = 'Artikelname ist erforderlich.';
}
if (empty($data['itemQuantity']) || !is_numeric($data['itemQuantity']) || $data['itemQuantity'] <= 0) {
    $errors[] = 'Menge muss eine Zahl und größer als 0 sein.';
}
if (empty($data['itemValue']) || !is_numeric($data['itemValue']) || $data['itemValue'] <= 0) {
    $errors[] = 'Wert muss eine Zahl und größer als 0 sein.';
}

if (!empty($errors)) {
    echo json_encode(['errors' => $errors]);
    http_response_code(400);
    exit;
}

$itemName = $data['itemName'];
$itemQuantity = (int)$data['itemQuantity'];
$itemValue = (float)$data['itemValue'];
$totalValue = $itemQuantity * $itemValue;

$cookieName = 'inventory_cookie';
$cookieValue = isset($_COOKIE[$cookieName]) ? $_COOKIE[$cookieName] + 1 : 1;
setcookie($cookieName, $cookieValue, time() + (86400 * 30), "/");

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "inventar_db";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die("Verbindung fehlgeschlagen: " . $conn->connect_error);
}

$stmt = $conn->prepare("INSERT INTO inventar (itemName, itemQuantity, itemValue, totalValue) VALUES (?, ?, ?, ?)");
$stmt->bind_param("sidd", $itemName, $itemQuantity, $itemValue, $totalValue);
$stmt->execute();
$stmt->close();

$result = $conn->query("SELECT itemName, itemQuantity, itemValue, totalValue FROM inventar");
$items = [];
while ($row = $result->fetch_assoc()) {
    $items[] = $row;
}
$conn->close();

$response = [
    'message' => 'Daten erfolgreich empfangen',
    'data' => [
        'itemName' => $itemName,
        'itemQuantity' => $itemQuantity,
        'itemValue' => $itemValue,
        'totalValue' => $totalValue
    ],
    'cookieValue' => $cookieValue,
    'items' => $items
];

echo json_encode($response);
?>

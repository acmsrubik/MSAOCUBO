<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");

$DB_HOST = "localhost";
$DB_NAME = "u178541647_twist";
$DB_USER = "u178541647_twist_admin";
$DB_PASS = "TwistCubo2026#";

function getPDO() {
    global $DB_HOST, $DB_NAME, $DB_USER, $DB_PASS;
    try {
        $pdo = new PDO("mysql:host=$DB_HOST;dbname=$DB_NAME;charset=utf8mb4", $DB_USER, $DB_PASS, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
        ]);
        $pdo->exec("CREATE TABLE IF NOT EXISTS twist_store (
            chave VARCHAR(64) PRIMARY KEY,
            valor LONGTEXT NOT NULL,
            atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;");
        return $pdo;
    } catch (Exception $e) {
        return null;
    }
}

$rota = $_GET["rota"] ?? "";

if ($rota === "sync_get") {
    $pdo = getPDO();
    header("Content-Type: application/json; charset=utf-8");
    if (!$pdo) { echo json_encode(["ok" => false, "erro" => "db"]); exit; }
    $stmt = $pdo->query("SELECT chave, valor FROM twist_store");
    $dados = [];
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        $dados[$row["chave"]] = $row["valor"];
    }
    echo json_encode(["ok" => true, "dados" => $dados]);
    exit;
}

if ($rota === "sync_set") {
    $pdo = getPDO();
    header("Content-Type: application/json; charset=utf-8");
    $body = json_decode(file_get_contents("php://input"), true);
    $chave = preg_replace("/[^a-zA-Z0-9_]/", "", $body["chave"] ?? "");
    $valor = $body["valor"] ?? "";
    if ($pdo && $chave !== "") {
        $stmt = $pdo->prepare("REPLACE INTO twist_store (chave, valor) VALUES (?, ?)");
        $stmt->execute([$chave, $valor]);
        echo json_encode(["ok" => true]);
    } else {
        echo json_encode(["ok" => false]);
    }
    exit;
}

if ($rota === "upload_story") {
    $dir = __DIR__ . "/uploads_stories";
    if (!is_dir($dir)) mkdir($dir, 0755, true);
    $ext = preg_replace("/[^a-z0-9]/", "", strtolower($_GET["ext"] ?? "jpg")) ?: "jpg";
    $nome = "st_" . round(microtime(true) * 1000) . "." . $ext;
    $dados = file_get_contents("php://input");
    if ($dados) {
        file_put_contents($dir . "/" . $nome, $dados);
        header("Content-Type: application/json");
        echo json_encode(["url" => "/uploads_stories/" . $nome]);
    } else {
        http_response_code(400);
    }
    exit;
}

if ($rota === "musicas") {
    $q = urlencode($_GET["q"] ?? "");
    $json = @file_get_contents("https://deezer.com" . $q);
    $dados = json_decode($json ?: "{}", true);
    $res = [];
    foreach (($dados["data"] ?? []) as $m) {
        if (!empty($m["preview"])) {
            $res[] = [
                "trackName" => $m["title"] ?? "",
                "artistName" => $m["artist"]["name"] ?? "",
                "previewUrl" => $m["preview"]
            ];
        }
    }
    header("Content-Type: application/json; charset=utf-8");
    echo json_encode(["results" => $res]);
    exit;
}
?>
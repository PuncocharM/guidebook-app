<?php
declare(strict_types=1);

// ---- Configuration ----
const DATABASE_PATH  = __DIR__ . '/database'; // folder with your JSON data
const ALLOWED_ORIGIN = '*';                   // e.g. 'https://your-frontend.com'
$API_KEY = file_get_contents("api_key.txt");

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: ' . ALLOWED_ORIGIN);
header('Access-Control-Allow-Methods: PATCH, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-Api-Key, X-HTTP-Method-Override');

function respond(int $code, $body): void
{
    http_response_code($code);
    echo json_encode($body);
    exit;
}

function fail(int $code, string $detail): void
{
    respond($code, ['detail' => $detail]);
}

function writeJson(string $path, $data): void
{
    $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRESERVE_ZERO_FRACTION);
    if ($json === false || file_put_contents($path, $json, LOCK_EX) === false) {
        fail(500, 'Could not write file');
    }
    trackChange($path);
}

// Add the file to changes.txt (one path per line) unless it is already listed
function trackChange(string $path): void
{
    $entry = substr($path, strlen(DATABASE_PATH) + 1); // e.g. "crags/abc.json"

    $handle = fopen(DATABASE_PATH . '/changes.txt', 'c+');
    if ($handle === false || !flock($handle, LOCK_EX)) {
        fail(500, 'Could not open changes.txt');
    }

    $listed = explode("\n", (string) stream_get_contents($handle));
    if (!in_array($entry, $listed, true) && fwrite($handle, $entry . "\n") === false) {
        fail(500, 'Could not write changes.txt');
    }

    fclose($handle); // also releases the lock
}

// Overwrite an existing JSON file with the request body
function replaceFile(string $folder, string $name, $data, string $notFound): void
{
    $path = DATABASE_PATH . "/$folder/$name.json";
    if (!is_file($path)) {
        fail(404, $notFound);
    }
    if (!is_object($data)) {
        fail(422, 'Body must be a JSON object');
    }
    writeJson($path, $data);
}

function saveRootCrag(string $cragId, $data): void
{
    if (!is_array($data) || count($data) !== 1) {
        fail(400, 'You have to submit an array with one element');
    }

    $rootPath   = DATABASE_PATH . '/root_data.json';
    $boughtPath = DATABASE_PATH . '/root_data_bought.json';
    if (!is_file($rootPath) || !is_file($boughtPath)) {
        fail(500, 'Root crags not found');
    }

    // Prevent two simultaneous requests from overwriting each other's changes
    $lock = fopen(DATABASE_PATH . '/root_data.lock', 'c');
    if ($lock === false || !flock($lock, LOCK_EX)) {
        fail(500, 'Could not lock root data');
    }

    $rootData = json_decode((string) file_get_contents($rootPath));
    if (!is_array($rootData)) {
        fail(500, 'Root data is invalid');
    }

    $found = false;
    foreach ($rootData as $i => $crag) {
        $parts = explode('/', $crag->url ?? '');
        if (count($parts) >= 2 && $parts[count($parts) - 2] === $cragId) {
            $rootData[$i] = $data[0];
            $found = true;
            break;
        }
    }
    if (!$found) {
        fail(404, "Crags with id $cragId not found");
    }

    writeJson($rootPath, $rootData);

    $bought = array_values(array_filter($rootData, function ($crag) {
        return !empty($crag->bought);
    }));
    writeJson($boughtPath, $bought);
}

// ---- Routing ----
$method = $_SERVER['REQUEST_METHOD'];
if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}
// Some free hosts block PATCH: send POST with "X-HTTP-Method-Override: PATCH"
// if ($method === 'POST') {
//     $method = strtoupper($_SERVER['HTTP_X_HTTP_METHOD_OVERRIDE'] ?? 'POST');
// }

$uri = (string) parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if (!preg_match('#/api/crag/([^/]+)(?:/(approach|sectors|root_crag|sector_instance/([^/]+)))?$#', $uri, $m)) {
    fail(404, 'Not Found');
}
if ($method !== 'POST') {
    fail(405, 'Method Not Allowed');
}
if ($API_KEY !== '' && !hash_equals($API_KEY, $_SERVER['HTTP_X_API_KEY'] ?? '')) {
    fail(401, 'Invalid API key');
}

$cragId   = rawurldecode($m[1]);
$route    = $m[2] ?? '';
$sectorId = isset($m[3]) ? rawurldecode($m[3]) : null;

// Block path traversal such as ..%2F..%2F
foreach ([$cragId, $sectorId ?? ''] as $id) {
    if (preg_match('#[/\\\\\x00]|\.\.#', $id)) {
        fail(400, 'Invalid id');
    }
}

$data = json_decode((string) file_get_contents('php://input'));
if (json_last_error() !== JSON_ERROR_NONE) {
    fail(422, 'Invalid JSON');
}

if ($route === '') {
    replaceFile('crags', $cragId, $data, "Crag with id $cragId not found");
} elseif ($route === 'approach') {
    replaceFile('approaches', $cragId, $data, "Approach with id $cragId not found");
} elseif ($route === 'sectors') {
    replaceFile('sectors', $cragId, $data, "Sectors with id $cragId not found");
} elseif ($route === 'root_crag') {
    saveRootCrag($cragId, $data);
} else {
    replaceFile('sector_instance', "{$cragId}_{$sectorId}", $data, "Sector instance with id $sectorId not found");
}

respond(200, null);

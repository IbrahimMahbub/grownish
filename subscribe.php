<?php
/**
 * Grownish: simple mailing-list collector (no third-party service).
 *
 * Saves each sign-up as one row in a CSV file: email, date (UTC), source, consent.
 * - Duplicates are ignored (case-insensitive), so the list stays clean.
 * - The CSV lives in DATA_DIR. Best: a folder OUTSIDE public_html, e.g.
 *   /home/<cpanel-user>/grownish-data. The fallback ./data folder is blocked
 *   from the web by data/.htaccess (and the root .htaccess).
 * - Optional: NOTIFY_EMAIL gets a short note for every new subscriber.
 *
 * To send a newsletter: download the CSV (cPanel → File Manager), then paste the
 * addresses into BCC, or import the CSV into any email tool later (MailerLite,
 * Brevo, Mailchimp all accept CSV). See README section "Mailing list".
 */

const DATA_DIR      = __DIR__ . '/data';           // change to a path outside public_html if possible
const LIST_FILE     = 'subscribers.csv';
const NOTIFY_EMAIL  = 'grownish.hq@gmail.com';    // '' to switch notifications off
const FROM_ADDRESS  = 'no-reply@grownish.net';
const MAX_PER_HOUR_PER_IP = 10;                    // simple flood guard

header('X-Content-Type-Options: nosniff');
$wantsJson = isset($_SERVER['HTTP_ACCEPT']) && strpos($_SERVER['HTTP_ACCEPT'], 'application/json') !== false;

function respond(bool $ok, string $message = '', int $code = 200): void {
    global $wantsJson;
    if ($wantsJson) {
        http_response_code($code);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($ok ? ['ok' => true, 'message' => $message] : ['ok' => false, 'error' => $message]);
    } else {
        $back = '/';
        if (!empty($_SERVER['HTTP_REFERER'])) {
            $ref = parse_url($_SERVER['HTTP_REFERER']);
            if (!empty($ref['host']) && $ref['host'] === ($_SERVER['HTTP_HOST'] ?? '') && !empty($ref['path'])) {
                $back = $ref['path'];
            }
        }
        header('Location: ' . $back . '?subscribed=' . ($ok ? '1' : '0') . '#newsletter', true, 303);
    }
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    respond(false, 'Method not allowed.', 405);
}

// Honeypot: bots fill the hidden "website" field. Pretend success, store nothing.
if (!empty($_POST['website'])) {
    respond(true);
}

$email   = isset($_POST['email']) ? trim((string) $_POST['email']) : '';
$email   = mb_substr(str_replace("\0", '', $email), 0, 200);
$source  = isset($_POST['source']) ? preg_replace('/[^a-z0-9_-]/i', '', (string) $_POST['source']) : 'website';
$consent = isset($_POST['consent']) && $_POST['consent'] === 'yes';

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || preg_match('/[\r\n,;"]/', $email)) {
    respond(false, 'Please enter a valid email address, like name@example.com.', 422);
}
if (!$consent) {
    respond(false, 'Please tick the box to confirm you want to receive our emails.', 422);
}

if (!is_dir(DATA_DIR) && !mkdir(DATA_DIR, 0750, true)) {
    respond(false, 'Sorry, we could not save your email right now. Please try again later.', 500);
}

// Flood guard: count recent sign-ups from this IP (stored only as a salted hash, never the raw IP)
$ipKey = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . date('Y-m-d-H') . __FILE__);
$rateFile = DATA_DIR . '/.rate-' . date('YmdH');
$hits = @file($rateFile, FILE_IGNORE_NEW_LINES) ?: [];
if (count(array_keys($hits, $ipKey, true)) >= MAX_PER_HOUR_PER_IP) {
    respond(false, 'Too many attempts. Please try again in an hour.', 429);
}
@file_put_contents($rateFile, $ipKey . "\n", FILE_APPEND | LOCK_EX);
foreach (glob(DATA_DIR . '/.rate-*') ?: [] as $old) {           // tidy old rate files
    if ($old !== $rateFile && filemtime($old) < time() - 7200) @unlink($old);
}

$path = DATA_DIR . '/' . LIST_FILE;
$fh = fopen($path, 'c+');
if (!$fh || !flock($fh, LOCK_EX)) {
    respond(false, 'Sorry, we could not save your email right now. Please try again later.', 500);
}

$isNew = true;
$needle = mb_strtolower($email);
rewind($fh);
while (($row = fgetcsv($fh)) !== false) {
    if (isset($row[0]) && mb_strtolower($row[0]) === $needle) { $isNew = false; break; }
}

if ($isNew) {
    fseek($fh, 0, SEEK_END);
    if (ftell($fh) === 0) {
        fputcsv($fh, ['email', 'subscribed_at_utc', 'source', 'consent']);
    }
    fputcsv($fh, [$email, gmdate('Y-m-d H:i:s'), $source, 'yes']);
    fflush($fh);
}
flock($fh, LOCK_UN);
fclose($fh);

if ($isNew && NOTIFY_EMAIL !== '') {
    $headers = [
        'From: Grownish website <' . FROM_ADDRESS . '>',
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
    ];
    @mail(NOTIFY_EMAIL, '[Grownish website] New mailing-list sign-up',
        "New subscriber: {$email}\nSigned up: " . gmdate('Y-m-d H:i') . " UTC\nSource: {$source}\n",
        implode("\r\n", $headers), '-f' . FROM_ADDRESS);
}

// Same reply for new and existing addresses, so the form can't be used to check who is on the list.
respond(true, "Thank you! You're on the list. We'll be in touch when there's something worth sharing.");

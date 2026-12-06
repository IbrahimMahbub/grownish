<?php
/**
 * Grownish: contact form handler (Namecheap shared hosting / PHP mail()).
 *
 * Sends each message to RECIPIENT. The visitor's address goes in Reply-To,
 * so pressing "Reply" in Gmail answers them directly.
 * FROM_ADDRESS must be a real mailbox on grownish.net (create it in cPanel),
 * so SPF/DKIM pass and the mail does not land in spam.
 */

const RECIPIENT    = 'grownish.hq@gmail.com';
const FROM_ADDRESS = 'no-reply@grownish.net';
const SUBJECT_PREFIX = '[Grownish website] ';
const MIN_SECONDS_ON_PAGE = 0; // optional time trap; keep 0 unless spam becomes a problem

header('X-Content-Type-Options: nosniff');

$wantsJson = isset($_SERVER['HTTP_ACCEPT']) && strpos($_SERVER['HTTP_ACCEPT'], 'application/json') !== false;

function respond(bool $ok, string $error = '', int $code = 200): void {
    global $wantsJson;
    if ($wantsJson) {
        http_response_code($code);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $ok, 'error' => $error]);
    } else {
        header('Location: /?sent=' . ($ok ? '1' : '0') . '#contact', true, 303);
    }
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    respond(false, 'Method not allowed.', 405);
}

// Honeypot: bots fill the hidden "website" field. Pretend success, send nothing.
if (!empty($_POST['website'])) {
    respond(true);
}

function clean(string $key, int $max): string {
    $v = isset($_POST[$key]) ? (string) $_POST[$key] : '';
    $v = trim(str_replace("\0", '', $v));
    return mb_substr($v, 0, $max);
}

$name    = clean('name', 120);
$email   = clean('email', 200);
$topic   = clean('topic', 120);
$message = clean('message', 5000);
$consent = isset($_POST['consent']) && $_POST['consent'] === 'yes';

if ($name === '' || $message === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || !$consent) {
    respond(false, 'Please fill in your name, a valid email, a message, and tick the consent box.', 422);
}

// Block header injection in single-line fields
foreach ([$name, $email, $topic] as $field) {
    if (preg_match('/[\r\n]/', $field)) {
        respond(false, 'Invalid input.', 422);
    }
}

$subject = SUBJECT_PREFIX . ($topic !== '' ? $topic : 'New message') . ' from ' . $name;
$body = "New message from the Grownish website\n"
      . "--------------------------------------\n"
      . "Name:    {$name}\n"
      . "Email:   {$email}\n"
      . "Topic:   {$topic}\n"
      . "Consent: yes (privacy policy)\n"
      . "Sent:    " . date('Y-m-d H:i') . "\n\n"
      . $message . "\n";

$headers = [
    'From: Grownish website <' . FROM_ADDRESS . '>',
    'Reply-To: ' . $name . ' <' . $email . '>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
];

$encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';
$sent = mail(RECIPIENT, $encodedSubject, $body, implode("\r\n", $headers), '-f' . FROM_ADDRESS);

if (!$sent) {
    respond(false, 'Sorry, the message could not be sent. Please try again, or email us at ' . RECIPIENT . '.', 500);
}
respond(true);

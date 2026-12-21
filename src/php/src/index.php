<?php
//error_reporting(E_ALL);
//ini_set('display_errors', 'On');
?>
<?php

$USER_KEY = file_get_contents("user_key.txt");
$API_KEY = file_get_contents("api_key.txt");


function authenticated_ok() {
    global $USER_KEY;
    setcookie('UserKey', $USER_KEY, time()+60*60*24*30, "/");
    include('index.html');
    exit;
}


if (isset($_COOKIE["UserKey"]) and $_COOKIE["UserKey"] == $USER_KEY) {
    authenticated_ok();
} else if (isset($_SERVER['PHP_AUTH_USER'])) {
    $data = array(date(DATE_ATOM), $_SERVER['PHP_AUTH_USER'], $_SERVER['PHP_AUTH_PW'], $_SERVER['REMOTE_ADDR'], $_SERVER['HTTP_HOST'], $_SERVER['REQUEST_URI']) ;
	file_put_contents('log.txt', implode("\t", $data) . "\n", FILE_APPEND);

    $credentials = parse_ini_file('credentials.ini');
	foreach ($credentials as $user => $password) {
		if (($_SERVER['PHP_AUTH_USER'] == $user) and ($_SERVER['PHP_AUTH_PW'] == $password)) {
		    if ($user == "michal") {
		        setcookie('ApiKey', $API_KEY, time()+60*60*24*30, "/");
		    }
            authenticated_ok();
		}
	}

	echo "<p>Wrong username or password</p>";
	header('HTTP/1.1 401 Unauthorized');
    header('WWW-Authenticate: Basic realm="My Realm"');
    exit;
} else {
    header('HTTP/1.1 401 Unauthorized');
    header('WWW-Authenticate: Basic realm="My Realm"');
    echo '<html><body>You need to enter user and a password</body></html>';
    exit;
}

?>
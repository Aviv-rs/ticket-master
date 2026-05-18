<?php

$host = getenv('DB_HOST');
$port = getenv('DB_PORT');
$user = getenv('DB_USERNAME');
$password = getenv('DB_PASSWORD');
$database = getenv('DB_DATABASE');

$dsn = "sqlsrv:Server={$host},{$port};Database=master;TrustServerCertificate=yes";
$connection = new PDO($dsn, $user, $password);

$statement = $connection->prepare("IF DB_ID(N'{$database}') IS NULL CREATE DATABASE [{$database}]");
$statement->execute();

echo "Database '{$database}' ready.\n";

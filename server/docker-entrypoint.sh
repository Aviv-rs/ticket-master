#!/usr/bin/env sh
set -e

[ -f .env ] || cp .env.example .env
grep -q "^APP_KEY=base64:" .env || php artisan key:generate --force

php /var/www/app/docker/ensure-database.php
php artisan migrate --force
php artisan serve --host=0.0.0.0 --port=8000

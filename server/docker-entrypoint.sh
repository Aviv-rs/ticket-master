#!/usr/bin/env sh
set -e

php /var/www/app/docker/ensure-database.php
php artisan migrate --force
php artisan serve --host=0.0.0.0 --port=8000

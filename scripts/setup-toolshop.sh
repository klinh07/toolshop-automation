
#!/usr/bin/env bash

set -euo pipefail

TOOLSHOP_DIR="${1:?Toolshop directory is required}"

cd "$TOOLSHOP_DIR"

echo "Configuring Toolshop..."

printf 'SPRINT=sprint5-with-bugs\nDISABLE_LOGGING=false\n' > .env

echo "Preparing version generation..."

cp sprint5/UI/set-version.js \
   sprint5-with-bugs/UI/set-version.js

echo "Building Docker images..."

docker compose build

echo "Starting Docker services..."

docker compose up -d

echo "Waiting for Composer installation..."

COMPOSER_ID=$(docker compose ps -aq composer)

COMPOSER_EXIT=$(docker wait "$COMPOSER_ID")

if [ "$COMPOSER_EXIT" != "0" ]; then
  docker compose logs composer
  exit 1
fi

echo "Waiting for database..."

DB_READY=false

for attempt in $(seq 1 60); do
  if docker compose exec -T mariadb \
    mysqladmin ping -h 127.0.0.1 --silent; then
    DB_READY=true
    break
  fi

  sleep 5
done

if [ "$DB_READY" != "true" ]; then
  echo "Database readiness check failed."
  exit 1
fi

echo "Initializing database..."

docker compose exec -T laravel-api \
  php artisan migrate:fresh --seed --force

echo "Toolshop setup completed."

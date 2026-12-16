
#!/usr/bin/env bash

set -euo pipefail

UI_URL="${BASE_URL:-http://localhost:4200}"
API_URL="${API_URL:-http://localhost:8091}"

echo "Waiting for Toolshop application..."

for attempt in $(seq 1 120); do
  if curl -fsS --max-time 5 "$UI_URL" > /dev/null 2>&1 &&
     curl -fsS --max-time 5 "$API_URL/products" |
       jq -e '.data | length > 0' > /dev/null 2>&1; then

    echo "Toolshop UI and API are ready."
    exit 0
  fi

  echo "Attempt $attempt/120: Application not ready."
  sleep 5
done

echo "Application readiness check failed."
exit 1

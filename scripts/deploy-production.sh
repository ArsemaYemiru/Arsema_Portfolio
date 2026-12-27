#!/usr/bin/env bash
set -Eeuo pipefail
cd /opt/arsema-portfolio
: "${IMAGE_PREFIX:?}" "${IMAGE_TAG:?}"
compose=(docker compose --env-file .env -p arsema-portfolio -f docker-compose.production.yml)
trap 'status=$?; if [ "$status" -ne 0 ]; then "${compose[@]}" ps || true; "${compose[@]}" logs --tail=100 api web ingress || true; fi; docker logout ghcr.io >/dev/null 2>&1 || true; exit "$status"' EXIT

"${compose[@]}" config --quiet
"${compose[@]}" pull postgres migrator api web ingress
"${compose[@]}" up -d --wait postgres
"${compose[@]}" run --rm -T migrator
"${compose[@]}" up -d --wait --wait-timeout 240 api web
# Nginx resolves the web container address at startup; refresh it after replacement.
"${compose[@]}" up -d --wait --wait-timeout 240 --no-deps --force-recreate ingress
printf '%s\n' "$IMAGE_TAG" > .deployed-sha
"${compose[@]}" ps

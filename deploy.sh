#!/bin/bash
set -e

DEPLOY_DIR="/var/www/sequin-reveal"

echo "Building..."
pnpm install
pnpm build

echo "Deploying to $DEPLOY_DIR..."
sudo mkdir -p "$DEPLOY_DIR"
sudo rm -rf "$DEPLOY_DIR/dist"
sudo cp -r dist "$DEPLOY_DIR/dist"

echo "Setting up nginx config..."
sudo cp nginx/sequin-reveal.conf /etc/nginx/sites-available/sequin-reveal
sudo ln -sf /etc/nginx/sites-available/sequin-reveal /etc/nginx/sites-enabled/sequin-reveal

echo "Testing and reloading nginx..."
sudo nginx -t && sudo systemctl reload nginx

echo "Done! App deployed to http://sequin.nomad-jay.com"

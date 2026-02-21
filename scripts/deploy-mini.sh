#!/bin/bash
set -e

# Text Wall deploy script
# Builds frontend, rsyncs to Mac Mini, installs deps, runs migrations, restarts service

LOCAL_DIR="$(cd "$(dirname "$0")/.." && pwd)"
REMOTE_USER="jarvis"
REMOTE_HOST="jarviss-mac-mini"
REMOTE_DIR="/Users/jarvis/Projects/text-wall"
VENV="/Users/jarvis/Projects/jarvis-central/.venv"
PLIST_NAME="com.jarvis.text-wall"
PLIST_SRC="$LOCAL_DIR/scripts/$PLIST_NAME.plist"

echo "=== Text Wall Deploy ==="

# Step 1: Build frontend
echo "[1/5] Building frontend..."
cd "$LOCAL_DIR/frontend"
npm_config_cache=/tmp/npm-cache npm install --silent
npm_config_cache=/tmp/npm-cache npm run build

# Step 2: Rsync to Mac Mini
echo "[2/5] Syncing to Mac Mini..."
rsync -azP --delete \
  --exclude='db.sqlite3' \
  --exclude='__pycache__' \
  --exclude='*.pyc' \
  --exclude='logs/' \
  --exclude='.venv/' \
  --exclude='node_modules/' \
  "$LOCAL_DIR/backend/" "$REMOTE_USER@$REMOTE_HOST:$REMOTE_DIR/backend/"

rsync -azP "$PLIST_SRC" "$REMOTE_USER@$REMOTE_HOST:$REMOTE_DIR/scripts/"

# Step 3: Install pip deps
echo "[3/5] Installing Python dependencies..."
ssh "$REMOTE_USER@$REMOTE_HOST" "$VENV/bin/pip install -q -r $REMOTE_DIR/backend/requirements.txt"

# Step 4: Run migrations
echo "[4/5] Running migrations..."
ssh "$REMOTE_USER@$REMOTE_HOST" "cd $REMOTE_DIR/backend && $VENV/bin/python manage.py migrate --no-input"

# Step 5: Install and restart LaunchAgent
echo "[5/5] Restarting service..."
ssh "$REMOTE_USER@$REMOTE_HOST" "mkdir -p ~/Library/LaunchAgents $REMOTE_DIR/logs"
ssh "$REMOTE_USER@$REMOTE_HOST" "cp $REMOTE_DIR/scripts/$PLIST_NAME.plist ~/Library/LaunchAgents/"
ssh "$REMOTE_USER@$REMOTE_HOST" "launchctl bootout gui/\$(id -u) ~/Library/LaunchAgents/$PLIST_NAME.plist 2>/dev/null || true"
ssh "$REMOTE_USER@$REMOTE_HOST" "launchctl bootstrap gui/\$(id -u) ~/Library/LaunchAgents/$PLIST_NAME.plist"

echo ""
echo "=== Deploy complete ==="
echo "Public URL: https://jarviss-mac-mini.tail93eb84.ts.net:8000/"

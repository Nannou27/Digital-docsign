## OpenSign local run (Docker Compose)

### What this repo uses
- **Backend**: Node.js (Express) + **Parse Server** (`apps/OpenSignServer`)
- **Database**: **MongoDB**
- **Frontend**: React (Vite) (`apps/OpenSign`)

### Prereqs
- Install **Docker Desktop** (required for `docker compose`)
- Ensure ports are free: `3001`, `3000`, `8080`, `27017`

### If you see `zsh: command not found: docker`
- **Docker is not installed or not running** on your Mac yet.
- Fix:
  - Install **Docker Desktop** and open it once (wait until it says it’s running).
  - Then verify in a new terminal:

```bash
docker --version
docker compose version
```

## OpenSign local run (NO Docker)

This is the simplest path if you don’t want Docker. It runs:
- **MongoDB** on `mongodb://localhost:27017`
- **Backend** on `http://localhost:8080`
- **Frontend** on `http://localhost:3001`

### Prereqs
- Node.js **18, 20, or 22** (IMPORTANT: Node **24** will break this repo)
- Homebrew

### 1) Install & start MongoDB

```bash
brew tap mongodb/brew
brew install mongodb/brew/mongodb-community@7.0
brew services start mongodb/brew/mongodb-community@7.0
```

Verify Mongo is running:

```bash
lsof -nP -iTCP:27017 -sTCP:LISTEN
```

If Mongo is **NOT** listening on `27017`:

```bash
brew services list | grep mongo
```

And try starting it again:

```bash
brew services restart mongodb-community@7
```

### If your Node version is 24.x (unsupported)
Check:

```bash
node -v
```

Fix (simple via Homebrew):

```bash
brew install node@22
export PATH="/opt/homebrew/opt/node@22/bin:$PATH"
node -v
```

You can also run it in the foreground (useful for seeing errors):

```bash
mongod --config /opt/homebrew/etc/mongod.conf
```

### 2) Run the backend (OpenSignServer)

```bash
cd /Applications/XAMPP/xamppfiles/htdocs/Digital_Sign/apps/OpenSignServer
npm install

# required env vars (local-only)
export APP_ID=opensign
export MASTER_KEY=dev_master_key_change_me
export PARSE_MOUNT=/app
export DATABASE_URI=mongodb://localhost:27017/opensign
export MONGODB_URI=mongodb://localhost:27017/opensign
export SERVER_URL=http://localhost:8080/app
export USE_LOCAL=true

npm start
```

#### If you do NOT want to install MongoDB with Homebrew
OpenSignServer already includes `mongodb-runner` (used by tests). You can use it to start a local Mongo automatically:

```bash
cd /Applications/XAMPP/xamppfiles/htdocs/Digital_Sign/apps/OpenSignServer
npm install

export APP_ID=opensign
export MASTER_KEY=dev_master_key_change_me
export PARSE_MOUNT=/app
export DATABASE_URI=mongodb://localhost:27017/opensign
export MONGODB_URI=mongodb://localhost:27017/opensign
export SERVER_URL=http://localhost:8080/app
export USE_LOCAL=true

npm run start:local
```

Stop the auto-started mongo:

```bash
cd /Applications/XAMPP/xamppfiles/htdocs/Digital_Sign/apps/OpenSignServer
npm run mongo:stop
```

Backend check:
- `http://localhost:8080/`

### 3) Run the frontend (OpenSign) on port 3001

Open a new terminal:

```bash
cd /Applications/XAMPP/xamppfiles/htdocs/Digital_Sign/apps/OpenSign
npm install

# point the UI at the backend Parse mount
export REACT_APP_SERVERURL=http://localhost:8080/app

# Vite config reads PORT for dev server
export PORT=3001

npm run dev
```

Frontend:
- `http://localhost:3001`

### First-time login / setup
- On first launch (empty DB), going to `http://localhost:3001` should redirect you to **Add Admin** (`/addadmin`).
- Create the admin user there, then login normally.

### Run
From the repo root:

```bash
cd /Applications/XAMPP/xamppfiles/htdocs/Digital_Sign

# Start everything (first run will build images)
docker compose up --build
```

### Open in browser
- **Main app (frontend)**: `http://localhost:3001`
- **Backend health**: `http://localhost:8080/` (should say opensign-server is running)

### First-time login / setup
- On first launch (empty DB), going to `http://localhost:3001` should redirect you to **Add Admin** (`/addadmin`).
- Create the admin user there, then login normally.

### Environment config
Docker Compose reads `opensign.env`.
- If you want to reset to defaults, copy from `opensign.env.example`.
- For a fully local setup, keep `USE_LOCAL=true` (stores files on disk inside the server container volume).

### Troubleshooting
- If Mongo port conflicts, change in `docker-compose.yml`:
  - from `27017:27017` to `27018:27017`
  - and update `DATABASE_URI` / `MONGODB_URI` in `opensign.env` only if you need to access Mongo from your host.



# 🎟️ EventHub – Event Registration System

EventHub is a simple full-stack web application for viewing upcoming events and registering for them.
It was built for the **Faculty Internship Program (FIP) – DevOps Project** to show a complete
DevOps workflow: containerisation with **Docker**, an automated **GitHub Actions CI/CD** pipeline,
image storage in **GitHub Container Registry (GHCR)**, and deployment to **AWS EC2**.

---

## 🌐 Live Deployment

| Item | URL |
|---|---|
| Frontend | http://16.179.118.118 |
| Backend API | http://16.179.118.118:5000/api/events |
| Health check | http://16.179.118.118:5000/api/health |
| CI/CD runs | [GitHub Actions](https://github.com/bettysara27/eventhub/actions) |
| Docker images | [GHCR packages](https://github.com/bettysara27?tab=packages&repo_name=eventhub) |

---

## ✨ Features

- View a list of upcoming events with date, venue and seats remaining
- Register for an event with name and email
- Validation handled by the backend:
  - Name and email are required
  - The same email cannot register twice for one event
  - Registration closes automatically when an event is full
- Live seat count updates after every registration

> **Note:** As permitted by the project guidelines, no database is used. Event and registration
> data is stored **in memory** in the backend and resets whenever the backend container restarts.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript (Fetch API), served by **nginx** |
| Backend | **Node.js** with **Express** (REST API) |
| Containerisation | **Docker**, **Docker Compose** |
| Container Registry | **GitHub Container Registry (GHCR)** |
| CI/CD | **GitHub Actions** |
| Hosting | **AWS EC2** (Ubuntu 24.04) |

---

## 🏗️ Architecture

```
                    ┌──────────────────── AWS EC2 (Ubuntu) ─────────────────────┐
                    │                                                           │
  Browser ──────────┼──► Frontend container (nginx, port 80)                    │
                    │        ├── "/"      → serves index.html                    │
                    │        └── "/api/"  → proxies to ──► Backend container     │
                    │                                      (Express, port 5000) │
                    └───────────────────────────────────────────────────────────┘
```

The frontend calls the API using relative paths (`/api/events`), and nginx forwards those
requests to the backend container over Docker's internal network. This avoids CORS issues
and means no IP address is hard-coded in the frontend.

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Returns `{ "status": "ok" }` if the backend is running |
| GET | `/api/events` | Lists all events with seats remaining |
| POST | `/api/events/:id/register` | Registers a participant. Body: `{ "name": "...", "email": "..." }` |

**Example response – `GET /api/events`**
```json
[
  { "id": 1, "title": "DevOps Workshop", "date": "2026-12-10", "venue": "Seminar Hall A", "seatsLeft": 30 }
]
```

**Status codes used:** `201` registered successfully · `400` invalid request, duplicate email or event full · `404` event not found

---

## 🚀 CI/CD Pipeline

Defined in [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml). It runs automatically on
every push to the `main` branch (and can also be started manually).

```
 git push ──► Job 1: build-and-push ──────────────► Job 2: deploy
              • Check out code                       • Copy docker-compose.yml to EC2 (SCP)
              • Log in to GHCR                       • SSH into EC2
              • Build backend image  → push to GHCR  • docker compose pull
              • Build frontend image → push to GHCR  • docker compose up -d
                                                     • Remove old images
```

- The **deploy** job runs only if the **build** job succeeds, so a broken build never reaches the server.
- Images are published as:
  - `ghcr.io/bettysara27/eventhub-backend:latest`
  - `ghcr.io/bettysara27/eventhub-frontend:latest`

### 🔐 Secrets management

No passwords, keys or IP addresses are stored in this repository. The pipeline reads them from
**GitHub Actions Secrets**:

| Secret | Purpose |
|---|---|
| `EC2_HOST` | Public IP address of the EC2 instance |
| `EC2_USER` | SSH username (`ubuntu`) |
| `EC2_SSH_KEY` | Private SSH key used to connect to EC2 |
| `GITHUB_TOKEN` | Provided automatically by GitHub; used to push and pull images from GHCR |

`.gitignore` also blocks `node_modules/`, `.env` and `*.pem` files from being committed.

---

## 📁 Project Structure

```
eventhub/
├── backend/
│   ├── Dockerfile          # Node.js image for the API
│   ├── .dockerignore
│   ├── package.json
│   └── server.js           # Express API with in-memory data
├── frontend/
│   ├── Dockerfile          # nginx image serving the web page
│   ├── nginx.conf          # serves the page and proxies /api to the backend
│   └── index.html          # user interface
├── .github/
│   └── workflows/
│       └── ci-cd.yml       # GitHub Actions pipeline
├── docker-compose.yml      # runs both containers on EC2
└── .gitignore
```

---

## 💻 Run Locally

**Prerequisites:** Docker Desktop installed and running.

```bash
git clone https://github.com/bettysara27/eventhub.git
cd eventhub
docker compose up
```

Then open **http://localhost** in your browser. Stop with `Ctrl + C`, then `docker compose down`.

**To run the backend alone without Docker** (needs Node.js):
```bash
cd backend
npm install
node server.js
```
The API is then available at http://localhost:5000/api/events.

---

## 👤 Author

**Bettilda Sara Santhosh** · GitHub: [@bettysara27](https://github.com/bettysara27)
Faculty Internship Program at NEST – DevOps Project

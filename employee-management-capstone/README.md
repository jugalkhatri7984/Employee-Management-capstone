# PeopleDesk - Employee Management System

A beginner-friendly full-stack DevOps capstone: React + Vite frontend, Node.js + Express REST API, MongoDB database, Dockerfiles for all three components, Docker Compose, health checks, logs, persistent storage, and AWS EC2 deployment.

## 1. Features

- Create, view, update, and delete employees (CRUD).
- Search employees and filter by department.
- Store name, email, department, job title, annual salary, and joining date.
- Validate required fields and prevent duplicate email addresses.
- API health endpoint reports MongoDB connection status.
- MongoDB data persists in a named Docker volume across container restarts.

## 2. Architecture

Browser -> Nginx/React frontend (port 80) -> Express API (internal port 5000) -> MongoDB (internal port 27017).

Only port 80 is published by Docker. The API and database are reachable only over the private Docker network. Do not open ports 5000 or 27017 in the EC2 security group.

## 3. Run locally

Requirements: Docker Desktop (or Docker Engine) and Docker Compose v2.

```bash
cp .env.example .env
```

Edit `.env` and set a strong password. Then run:

```bash
docker compose up -d --build
docker compose ps
```

Open http://localhost in your browser. Add an employee to test the application.

## 4. Useful Docker commands

```bash
# Show service status and health
docker compose ps

# Follow logs from all services
docker compose logs -f

# Follow one service's logs
docker compose logs -f backend

# Restart the application containers
docker compose restart

# Rebuild after changing source code
docker compose up -d --build

# Stop containers (keeps the database volume)
docker compose down

# Stop containers AND permanently delete database data
# WARNING: this removes the stored employee records!
docker compose down -v
```

## 5. API endpoints

Base URL: `/api`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API and database health |
| GET | `/api/employees` | List employees |
| GET | `/api/employees/:id` | Get one employee |
| POST | `/api/employees` | Create employee |
| PUT | `/api/employees/:id` | Update employee |
| DELETE | `/api/employees/:id` | Delete employee |

Example POST body:

```json
{
  "name": "Priya Sharma",
  "email": "priya@example.com",
  "department": "Engineering",
  "role": "Software Engineer",
  "salary": 650000,
  "joiningDate": "2025-04-15"
}
```

## 6. Deploy on AWS EC2 (Ubuntu)

### Step A - Create the EC2 instance

1. Open AWS Console -> EC2 -> Launch instance.
2. Name: `employee-management-capstone`.
3. Select Ubuntu Server 24.04 LTS (64-bit x86) or another supported Ubuntu LTS image.
4. Choose a small instance suitable for a learning demo (for example, `t3.small`; check current AWS pricing and free-tier eligibility in your account/region).
5. Create or select an SSH key pair and download the `.pem` file securely.
6. Create a security group with inbound rules:
   - SSH TCP 22: **My IP only**.
   - HTTP TCP 80: `0.0.0.0/0` (and `::/0` if using IPv6).
   - Do NOT add inbound rules for 27017 or 5000.
7. Launch the instance. Allocate an Elastic IP if you need a stable public address (this may incur charges).

### Step B - Connect to EC2

From your computer, in the folder containing your key:

```bash
chmod 400 your-key.pem
ssh -i your-key.pem ubuntu@YOUR_EC2_PUBLIC_IP
```

Replace `your-key.pem` and `YOUR_EC2_PUBLIC_IP` with your actual values.

### Step C - Install Docker Engine and Compose plugin

Run on the EC2 instance:

```bash
sudo apt-get update
sudo apt-get install -y ca-certificates curl git
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
sudo tee /etc/apt/sources.list.d/docker.sources > /dev/null <<EOF2
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $(. /etc/os-release && echo "$VERSION_CODENAME")
Components: stable
Signed-By: /etc/apt/keyrings/docker.asc
Architectures: $(dpkg --print-architecture)
EOF2
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo systemctl enable --now docker
sudo docker run --rm hello-world
sudo docker compose version
```

### Step D - Upload or clone your project

First push this project to your own GitHub repository. On EC2:

```bash
git clone https://github.com/YOUR_GITHUB_USERNAME/employee-management-capstone.git
cd employee-management-capstone
```

If you have not pushed it yet, you can transfer the folder using `scp` from your computer instead.

### Step E - Configure secrets and start the app

```bash
cp .env.example .env
nano .env
```

Replace the sample database password with a long, unique password. Save with Ctrl+O, Enter, then Ctrl+X. Do not commit `.env` to GitHub.

Start all services:

```bash
sudo docker compose up -d --build
sudo docker compose ps
```

Wait until database, backend, and frontend show healthy. Then open:

`http://YOUR_EC2_PUBLIC_IP`

### Step F - Verify health and logs

```bash
sudo docker compose ps
sudo docker compose logs --tail=100 database
sudo docker compose logs --tail=100 backend
sudo docker compose logs --tail=100 frontend
curl http://localhost/api/health
curl http://localhost/api/employees
```

Expected health response contains `"status":"ok"` and `"database":"connected"`.

### Step G - Test restart persistence

1. Add an employee through the browser.
2. Run `sudo docker compose restart` on EC2.
3. Refresh the browser and confirm the employee is still present.
4. This proves the MongoDB named volume is preserving data through container restarts.

## 7. Push the project to GitHub

Run from your project folder on your own computer:

```bash
git init
git add .
git commit -m "Initial commit: employee management capstone"
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/employee-management-capstone.git
git push -u origin main
```

Never add `.env`, AWS private keys, or passwords to GitHub. Check `git status` before pushing.

## 8. Screenshots for assignment submission

Capture these screenshots from your own running deployment:

1. Employee dashboard opened using the EC2 public IP.
2. Add employee form and a saved employee in the directory.
3. `docker compose ps` showing all three services healthy.
4. `docker compose logs` showing backend startup and MongoDB connection.
5. `/api/health` response showing database connected.
6. Employee record still present after `docker compose restart`.
7. GitHub repository showing the source code and commit history.

Do not use sample or fabricated screenshots; capture your actual EC2 deployment.

## 9. Important notes and production hardening

- This is an educational capstone, not a production HR system. It has no user authentication or role-based access control. Do not enter real employee personal data.
- Use HTTPS with a domain and TLS certificate before exposing a real application publicly.
- Restrict SSH to your IP, keep Ubuntu and Docker updated, and use a strong database password.
- The MongoDB initialization script runs only when the database volume is first created. If you change the initialization script later, it will not rerun against an existing volume automatically.
- If the MongoDB password contains URL-reserved characters, URL-encode it before placing it in `MONGO_URI` in `docker-compose.yml`, or choose a strong password using URL-safe characters.
- AWS charges may apply for EC2, storage, public IPv4, snapshots, and data transfer. Stop or terminate resources when finished, as appropriate.

## 10. Troubleshooting

**Frontend says it cannot load employees:** run `docker compose ps` and `docker compose logs backend database`. The backend waits for MongoDB to become healthy.

**MongoDB authentication fails:** verify `.env` values. If you changed credentials after the database volume was initialized, the old database user remains in the volume. For a disposable learning environment only, `docker compose down -v` then `docker compose up -d --build` recreates the database and deletes stored records.

**Website does not open:** check EC2 security group inbound TCP 80, instance status, and `sudo docker compose ps`.

**Port 80 is already in use:** stop the other web server or change the published port in Compose (for example `8080:80`) and open that port in the security group.

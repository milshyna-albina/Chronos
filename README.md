# Chronos

**Chronos** is a full-stack calendar and scheduling web application built with React
and Node.js. Inspired by modern digital calendars, it offers a clean, responsive
workspace designed to help individuals and teams organize their daily schedules
and manage time effectively. Through interactive calendar views, users can create
multiple calendars with custom colors and easily schedule, edit, or categorize events
and deadlines. Beyond basic event management, Chronos features automated reminders
for upcoming activities as well as calendar sharing with flexible access permissions,
making both personal planning and team coordination seamless.

![Main Page](docs/screenshots/main-page.png)

## Requirements and Dependencies

To build and run Chronos locally, ensure the following tools are installed on your machine:
* Node.js (v18.0 or higher) – required to run the JavaScript runtime
environment and manage project dependencies via npm.
* Docker – required to build and run containerized services.
* Git – required to clone the repository to your local machine.

## How to Run

### 1. Clone the Repository

Clone the project to your local machine and navigate to the project directory:

```bash
git clone <repository-url>
cd <repository-directory>
```

### 2. Environment Setup

Create environment configuration files inside the `API` directory based on `API/.env.example`
   - `API/.env` for development (`MONGO_URI` pointing to `mongo-dev`
and `FRONTEND_URL` using port `5173`)
   - `API/.env.prod` for production (`MONGO_URI` pointing to `mongo`
and `FRONTEND_URL` using port `4173`)

```bash
cp API/.env.example API/.env
cp API/.env.example API/.env.prod
```

Open both files and update the remaining variables as needed.

### 3. Running in Development Mode

Make sure Docker is running, then build and start the `mongo-dev`,
`api-dev`, and `client-dev` containers:

```bash
docker compose --profile dev up -d --build
```

- Frontend: http://localhost:5173
- Backend: http://localhost:5001

To stop the development containers:
```bash
docker compose --profile dev down
```

To stop the development containers and remove volumes (database data):
```bash
docker compose --profile dev down -v
```

### 4. Running in Production Mode

Make sure Docker is running, then build and start the `mongo`,`api`, `client` containers:
```bash
docker compose --profile prod up -d --build
```

- Frontend: http://localhost:4173
- Backend: http://localhost:5001

To stop the production containers:
```bash
docker compose --profile prod down
```

To stop the production containers and remove volumes (database data):
```bash
docker compose --profile prod down -v
```

## Screenshots
![Login Page](docs/screenshots/login.png)
![Calendar](docs/screenshots/calendar.png)
![Event Details](docs/screenshots/event-details.png)
![Week View of Calendar](docs/screenshots/week.png)
![Year View of Calendar](docs/screenshots/year.png)
![Search Feature](docs/screenshots/search.png)
![Edit Profile Page](docs/screenshots/edit-profile.png)
# Chronos

## Getting Started

### Environment Setup

1. Create environment configuration files inside the `API` directory based on `API/.env.example`
   - `API/.env` for development\
   (`MONGO_URI` pointing to 'mongo-dev' and `FRONTEND_URL` using port 5173)
   - `API/.env.prod` for production\
   (`MONGO_URI` pointing to 'mongo' and `FRONTEND_URL` using port 4173)

```bash
cp API/.env.example API/.env
cp API/.env.example API/.env.prod
```

2. Update the variables in both files as needed.

### Running in Development Mode

To start containers mongo-dev, api-dev, client-dev:
```bash
docker compose --profile dev up -d --build
```

- Frontend: http://localhost:5173
- Backend: http://localhost:5001

To stop the development containers:
```bash
docker compose --profile dev down
```

To stop the development containers with volumes:
```bash
docker compose --profile dev down -v
```

### Running in Production Mode

Build and start containers mongo, api, client:
```bash
docker compose --profile prod up -d --build
```

- Frontend: http://localhost:4173
- Backend: http://localhost:5001

To stop the production containers:
```bash
docker compose --profile prod down
```

To stop the production containers with volumes:
```bash
docker compose --profile prod down -v
```
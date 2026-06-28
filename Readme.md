## Prerequisites

You need the following installed on your host machine:

- Docker
- Docker Compose

## Deployment Instructions

### 1. Build and Start the Application

To build the image and start the container in detached mode (running in the background), run the following command in the root directory:

```bash
docker compose up --build -d
```

### 2. Access the Application

Once the container is running, open your web browser and navigate to:
http://localhost:5000

### 3. View Logs

To watch the live Gunicorn/Flask server logs (useful for debugging):

```bash
docker compose logs -f
```

### 4. Stop the Application

To spin down the container gracefully:

```bash
docker compose down
```

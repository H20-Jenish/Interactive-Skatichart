# Interactive Skati Chakra

An interactive Vastu/Shakti Chakra web application with an SVG chart, responsive element details, and an admin interface for editing element names and descriptions. FastAPI provides the API, SQLite persists the content, Nginx serves the frontend, and Docker Compose runs the complete application.

## Features

- Interactive SVG-based Vastu chart
- Hover tooltips for chart elements
- Clickable sectors with dynamic detail and navigation arrows
- Responsive viewer layout
- Admin page for editing element names and descriptions
- SQLite-backed data persistence
- Nginx reverse proxy for same-origin API requests
- Docker Compose deployment

## Technology Stack

- **Frontend:** HTML, CSS, JavaScript, SVG, Nginx
- **Backend:** Python, FastAPI, Uvicorn
- **Database:** SQLite
- **Deployment:** Docker and Docker Compose

## Project Structure

```text
.
|-- docker-compose.yml
|-- backend/
|   |-- Dockerfile
|   |-- main.py
|   `-- requirements.txt
`-- frontend/
    |-- Dockerfile
    |-- nginx.conf
    `-- public/
        |-- index.html
        |-- admin.html
        |-- app.js
        `-- vastu.svg
```

## Getting Started

### Prerequisites

- Docker
- Docker Compose

### Run with Docker Compose

From the project root:

```powershell
docker compose up --build
```

Open the application at:

- Viewer: http://localhost:8080
- Admin: http://localhost:8080/admin.html

Stop the application:

```powershell
docker compose down
```

### Run Locally Without Docker

Start the backend:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Then serve the contents of `frontend/public` with a static web server. The viewer's `/api/...` requests expect an API proxy or an API available at the same origin. Docker Compose is the recommended setup because it configures this proxy automatically.

## Using the Application

### Viewer

Open `index.html` through port `8080`, move the pointer over a chart sector to see its name, and click a sector to view its saved name and description. The detail panel includes a dynamic arrow pointing to the selected sector.

### Admin Portal

Open `/admin.html`, click a chart sector, edit the display name or description, and select **Save Changes**. Updates are stored in SQLite and immediately remain available to the viewer.

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/elements` | List all stored elements |
| `GET` | `/api/elements/{element_id}` | Get an element by its SVG element ID |
| `POST` | `/api/elements/{element_id}` | Create or update an element |

Example update request:

```json
{
  "name": "N1 - SOMA",
  "description": "Symbolizes health, well-being, and longevity."
}
```

## Data Persistence

The backend stores data in `/app/data/vastu.db` inside the container. Docker Compose mounts `./backend_data` to that directory, preserving SQLite data between container restarts.

The database table is initialized automatically at backend startup. If no records exist, the application creates sample records for `sector_n1` and `sector_brahma`.

## Contributors

- **Me**

## Customization

- Edit chart sectors and SVG structure in `frontend/public/vastu.svg`.
- Modify viewer and admin UI behavior in `frontend/public/app.js`.
- Change the page layout in `frontend/public/index.html` and `frontend/public/admin.html`.
- Update API behavior or database initialization in `backend/main.py`.
- Change the public port by editing the frontend port mapping in `docker-compose.yml`.

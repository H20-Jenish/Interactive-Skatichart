# v1.0.0 - Initial release
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import sqlite3
import os

# Initialize FastAPI app
app = FastAPI(title="Vastu Chart API")

# Database setup path (persisted via Docker volume)
DB_PATH = "/app/data/vastu.db"

# Pydantic model for incoming data validation
class ElementUpdate(BaseModel):
    name: str
    description: str

# Database Initialization Function
def init_db():
    """Creates the SQLite table if it doesn't exist."""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS elements (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            description TEXT
        )
    ''')
    # Insert some dummy data for our placeholder SVG if empty
    cursor.execute("SELECT COUNT(*) FROM elements")
    if cursor.fetchone()[0] == 0:
        sample_data = [
            ('sector_n1', 'N1 - SOMA', 'Symbolizes health, well-being, and longevity.'),
            ('sector_brahma', 'BRAHMA', 'The center of the home. Represents pure energy and creation.')
        ]
        cursor.executemany("INSERT INTO elements (id, name, description) VALUES (?, ?, ?)", sample_data)
    conn.commit()
    conn.close()

# Run DB initialization on startup
@app.on_event("startup")
def startup():
    init_db()

# --- API Endpoints ---

@app.get("/api/elements")
def get_all_elements():
    """Fetches all elements from the database."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM elements")
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

@app.get("/api/elements/{element_id}")
def get_element(element_id: str):
    """Fetches a single element by its SVG ID."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM elements WHERE id = ?", (element_id,))
    row = cursor.fetchone()
    conn.close()
    
    if not row:
        # If element isn't in DB yet, return a blank template rather than 404
        return {"id": element_id, "name": "Unknown", "description": "No description available yet."}
    return dict(row)

@app.post("/api/elements/{element_id}")
def update_element(element_id: str, data: ElementUpdate):
    """Updates or inserts an element's description."""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO elements (id, name, description)
        VALUES (?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
            name=excluded.name,
            description=excluded.description
    ''', (element_id, data.name, data.description))
    conn.commit()
    conn.close()
    return {"status": "success", "message": f"Updated {element_id}"}
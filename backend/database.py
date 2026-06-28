import sqlite3
from flask import g

DATABASE = 'timetable.db'

def get_db():
    """Connect to the database and ensure the connection is bound to the current request."""
    db = getattr(g, '_database', None)
    if db is None:
        db = g._database = sqlite3.connect(DATABASE)
        # Configure SQLite to return dictionary-like rows instead of tuples
        db.row_factory = sqlite3.Row 
    return db

def init_db(app):
    """Initialize the database tables."""
    with app.app_context():
        db = get_db()
        c = db.cursor()
        
        # Migrated from your tkinter app
        c.execute('''CREATE TABLE IF NOT EXISTS lecturers (id INTEGER PRIMARY KEY, name TEXT, department TEXT)''')
        c.execute('''CREATE TABLE IF NOT EXISTS courses (id INTEGER PRIMARY KEY, name TEXT, level TEXT, lecturer_id INTEGER, room_id INTEGER)''')
        c.execute('''CREATE TABLE IF NOT EXISTS rooms (id INTEGER PRIMARY KEY, name TEXT, capacity INTEGER)''')
        c.execute('''CREATE TABLE IF NOT EXISTS timeslots (id INTEGER PRIMARY KEY, day TEXT, start_time TEXT, end_time TEXT)''')
        
        # NEW: Multiple Timetables
        c.execute('''CREATE TABLE IF NOT EXISTS timetables (id INTEGER PRIMARY KEY, name TEXT, description TEXT)''')
        
        # NEW: Timetable Entries (Replaces old 'timetable' table)
        c.execute('''CREATE TABLE IF NOT EXISTS timetable_entries (
            id INTEGER PRIMARY KEY, 
            timetable_id INTEGER, 
            course_id INTEGER, 
            room_id INTEGER, 
            timeslot_id INTEGER
        )''')
        
        db.commit()
from flask import Blueprint, request, jsonify
from database import get_db

timetables_bp = Blueprint('timetables', __name__)


def check_clashes(cursor, timetable_id, course_id, room_id, timeslot_id):
    """
    Checks for temporal and resource clashes before adding an entry.
    Returns an error message string if a clash is found, otherwise None.
    """
    # 1. Fetch the new timeslot details to check temporal overlaps
    cursor.execute("SELECT day, start_time, end_time FROM timeslots WHERE id = ?", (timeslot_id,))
    new_slot = cursor.fetchone()
    if not new_slot:
        return "Timeslot does not exist."
    
    if new_slot['start_time'] >= new_slot['end_time']:
        return "Invalid timeslot: Start time must be before end time temporally."

    # 2. Get Lecturer ID for the course being scheduled
    cursor.execute("SELECT lecturer_id FROM courses WHERE id = ?", (course_id,))
    course = cursor.fetchone()
    if not course:
        return "Course does not exist."
    lecturer_id = course['lecturer_id']

    # 3. Check for Room or Lecturer Clashes using Time Overlap Logic
    # We join existing entries with timeslots and courses to see if ANY existing booking 
    # for this room OR this lecturer overlaps temporally on the same day.
    query = """
        SELECT e.id, r.name as room_name, c.name as course_name, l.name as lecturer_name
        FROM timetable_entries e
        JOIN timeslots t ON e.timeslot_id = t.id
        JOIN courses c ON e.course_id = c.id
        JOIN rooms r ON e.room_id = r.id
        JOIN lecturers l ON c.lecturer_id = l.id
        WHERE e.timetable_id = ? AND t.day = ?
        AND (e.room_id = ? OR c.lecturer_id = ?)
        AND (
            (? < t.end_time AND ? > t.start_time) -- Formula for time range overlap
        )
    """
    
    cursor.execute(query, (
        timetable_id, 
        new_slot['day'], 
        room_id, 
        lecturer_id, 
        new_slot['start_time'], 
        new_slot['end_time']
    ))
    
    clash = cursor.fetchone()
    if clash:
        return f"Clash detected! Overlaps with '{clash['course_name']}' in {clash['room_name']} taught by {clash['lecturer_name']}."
    
    return None # No clashes!



@timetables_bp.route('/timetables', methods=['POST'])
def create_timetable():
    data = request.get_json()
    if not data or 'name' not in data:
        return jsonify({'error': 'Timetable name is required'}), 400

    db = get_db()
    cursor = db.cursor()
    try:
        cursor.execute("INSERT INTO timetables (name, description) VALUES (?, ?)", 
                       (data['name'], data.get('description', '')))
        db.commit()
        return jsonify({'message': 'Timetable created', 'timetable_id': cursor.lastrowid}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@timetables_bp.route('/timetables', methods=['GET'])
def get_timetables():
    db = get_db()
    cursor = db.cursor()
    cursor.execute("SELECT * FROM timetables")
    return jsonify([dict(row) for row in cursor.fetchall()]), 200


@timetables_bp.route('/timetables/<int:timetable_id>', methods=['DELETE'])
def delete_timetable(timetable_id):
    db = get_db()
    cursor = db.cursor()
    
    try:
        # Step 1: Destroy all related entries first (Cascading Delete)
        cursor.execute("DELETE FROM timetable_entries WHERE timetable_id = ?", (timetable_id,))
        entries_deleted = cursor.rowcount  # Keep track of how many entries were cleared
        
        # Step 2: Destroy the actual timetable
        cursor.execute("DELETE FROM timetables WHERE id = ?", (timetable_id,))
        
        # Check if the timetable actually existed
        if cursor.rowcount == 0:
            db.rollback()  # Cancel the transaction if the timetable wasn't found
            return jsonify({'error': 'Timetable not found'}), 404
            
        # Step 3: Commit the transaction
        db.commit()
        
        return jsonify({
            'message': 'Timetable deleted successfully',
            'entries_destroyed': entries_deleted
        }), 200
        
    except Exception as e:
        db.rollback()  # Important: Cancel changes if an error occurs!
        return jsonify({'error': str(e)}), 500


@timetables_bp.route('/timetables/<int:timetable_id>/entries', methods=['POST'])
def add_timetable_entry(timetable_id):
    data = request.get_json()
    
    if not data or not all(k in data for k in ('course_id', 'room_id', 'timeslot_id')):
        return jsonify({'error': 'Missing required fields: course_id, room_id, timeslot_id'}), 400

    course_id = data['course_id']
    room_id = data['room_id']
    timeslot_id = data['timeslot_id']

    db = get_db()
    cursor = db.cursor()

    # Ensure timetable exists
    cursor.execute("SELECT id FROM timetables WHERE id = ?", (timetable_id,))
    if not cursor.fetchone():
        return jsonify({'error': 'Timetable not found'}), 404

    # Run the Clash Detection Engine
    clash_error = check_clashes(cursor, timetable_id, course_id, room_id, timeslot_id)
    if clash_error:
        return jsonify({'error': clash_error, 'status': 'clash'}), 409 # 409 Conflict

    try:
        # If no clashes, insert the entry
        cursor.execute(
            "INSERT INTO timetable_entries (timetable_id, course_id, room_id, timeslot_id) VALUES (?, ?, ?, ?)",
            (timetable_id, course_id, room_id, timeslot_id)
        )
        db.commit()
        return jsonify({'message': 'Course successfully scheduled in timetable', 'entry_id': cursor.lastrowid}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    
@timetables_bp.route('/timetables/<int:timetable_id>/entries/<int:entry_id>', methods=['DELETE'])
def delete_timetable_entry(timetable_id, entry_id):
    db = get_db()
    cursor = db.cursor()
    
    try:
        # We include timetable_id in the WHERE clause as an extra safety check
        # to ensure the entry actually belongs to the specified timetable.
        cursor.execute(
            "DELETE FROM timetable_entries WHERE id = ? AND timetable_id = ?", 
            (entry_id, timetable_id)
        )
        db.commit()
        
        if cursor.rowcount == 0:
            return jsonify({'error': 'Timetable entry not found or does not belong to this timetable'}), 404
            
        return jsonify({'message': 'Timetable entry deleted successfully'}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@timetables_bp.route('/timetables/<int:timetable_id>/entries', methods=['GET'])
def get_timetable_entries(timetable_id):
    db = get_db()
    cursor = db.cursor()
    
    # Complex JOIN to return a fully readable, human-friendly schedule
    query = """
        SELECT 
            e.id as entry_id,
            t.day, t.start_time, t.end_time,
            c.name as course_name, c.level as course_level,
            l.name as lecturer_name, l.department,
            r.name as room_name
        FROM timetable_entries e
        JOIN timeslots t ON e.timeslot_id = t.id
        JOIN courses c ON e.course_id = c.id
        JOIN lecturers l ON c.lecturer_id = l.id
        JOIN rooms r ON e.room_id = r.id
        WHERE e.timetable_id = ?
        ORDER BY t.day, t.start_time
    """
    cursor.execute(query, (timetable_id,))
    entries = cursor.fetchall()
    
    return jsonify([dict(row) for row in entries]), 200
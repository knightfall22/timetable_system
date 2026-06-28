from flask import Blueprint, request, jsonify
from database import get_db

courses_bp = Blueprint('courses', __name__)

def lecturer_exists(cursor, lecturer_id):
    cursor.execute("SELECT id FROM lecturers WHERE id = ?", (lecturer_id,))
    return cursor.fetchone() is not None

# NEW HELPER: Check if room exists
def room_exists(cursor, room_id):
    cursor.execute("SELECT id FROM rooms WHERE id = ?", (room_id,))
    return cursor.fetchone() is not None

@courses_bp.route('/courses', methods=['POST'])
def add_course():
    data = request.get_json()

    # Updated validation to require room_id
    if not data or not all(k in data for k in ('name', 'level', 'lecturer_id', 'room_id')):
        return jsonify({'error': 'Missing required fields: name, level, lecturer_id, room_id'}), 400

    name = data['name']
    level = data['level']
    lecturer_id = data['lecturer_id']
    room_id = data['room_id']

    db = get_db()
    cursor = db.cursor()

    if not lecturer_exists(cursor, lecturer_id):
        return jsonify({'error': f'Lecturer with ID {lecturer_id} does not exist'}), 404
        
    # Verify room exists
    if not room_exists(cursor, room_id):
        return jsonify({'error': f'Room with ID {room_id} does not exist'}), 404
    
    try:
        # Include room_id in INSERT
        cursor.execute(
            "INSERT INTO courses (name, level, lecturer_id, room_id) VALUES (?, ?, ?, ?)", 
            (name, level, lecturer_id, room_id)
        )
        db.commit()
        return jsonify({'message': 'Course added successfully', 'course_id': cursor.lastrowid}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@courses_bp.route('/courses', methods=['GET'])
def get_courses():
    db = get_db()
    cursor = db.cursor()
    
    # Updated JOIN to pull Room info as well
    query = """
        SELECT c.id, c.name, c.level, 
               c.lecturer_id, l.name as lecturer_name,
               c.room_id, r.name as room_name, r.capacity
        FROM courses c
        LEFT JOIN lecturers l ON c.lecturer_id = l.id
        LEFT JOIN rooms r ON c.room_id = r.id
    """
    
    room_id = request.args.get('room_id')
    if room_id:
        query += " WHERE c.room_id = ?"
        cursor.execute(query, (room_id,))
    else:
        cursor.execute(query)
        
    courses = cursor.fetchall()
    return jsonify([dict(row) for row in courses]), 200

    

@courses_bp.route('/courses/<int:course_id>', methods=['GET'])
def get_course(course_id):
    db = get_db()
    cursor = db.cursor()
    
    # Updated query to join rooms table and fetch room details
    query = """
        SELECT c.id, c.name, c.level, 
               c.lecturer_id, l.name as lecturer_name,
               c.room_id, r.name as room_name, r.capacity
        FROM courses c
        LEFT JOIN lecturers l ON c.lecturer_id = l.id
        LEFT JOIN rooms r ON c.room_id = r.id
        WHERE c.id = ?
    """
    cursor.execute(query, (course_id,))
    course = cursor.fetchone()
    
    if course:
        return jsonify(dict(course)), 200
    else:
        return jsonify({'error': 'Course not found'}), 404



@courses_bp.route('/courses/<int:course_id>', methods=['PATCH'])
def update_course(course_id):
    data = request.get_json()
    
    if not data:
        return jsonify({'error': 'No data provided for update'}), 400

    # Added 'room_id' to the list of allowed fields
    allowed_fields = ['name', 'level', 'lecturer_id', 'room_id']
    update_fields = []
    update_values = []

    for field in allowed_fields:
        if field in data:
            update_fields.append(f"{field} = ?")
            update_values.append(data[field])

    if not update_fields:
        return jsonify({'error': 'No valid fields provided for update'}), 400

    db = get_db()
    cursor = db.cursor()

    # Verify lecturer exists if it's being updated
    if 'lecturer_id' in data:
        if not lecturer_exists(cursor, data['lecturer_id']):
            return jsonify({'error': f"Lecturer with ID {data['lecturer_id']} does not exist"}), 404
            
    # Verify room exists if it's being updated
    if 'room_id' in data:
        if not room_exists(cursor, data['room_id']):
            return jsonify({'error': f"Room with ID {data['room_id']} does not exist"}), 404
    
    query = f"UPDATE courses SET {', '.join(update_fields)} WHERE id = ?"
    update_values.append(course_id)
    
    try:
        cursor.execute(query, tuple(update_values))
        db.commit()
        
        if cursor.rowcount == 0:
            return jsonify({'error': 'Course not found'}), 404
            
        return jsonify({'message': 'Course updated successfully'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@courses_bp.route('/courses/<int:course_id>', methods=['DELETE'])
def delete_course(course_id):
    db = get_db()
    cursor = db.cursor()
    
    try:
        cursor.execute("DELETE FROM courses WHERE id = ?", (course_id,))
        db.commit()
        
        if cursor.rowcount == 0:
            return jsonify({'error': 'Course not found'}), 404
            
        return jsonify({'message': 'Course deleted successfully'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
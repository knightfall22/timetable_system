from flask import Blueprint, request, jsonify
from database import get_db

# Create a blueprint for lecturers
lecturers_bp = Blueprint('lecturers', __name__)

@lecturers_bp.route('/lecturers', methods=['POST'])
def add_lecturer():
    data = request.get_json()

    # Basic validation
    if not data or 'name' not in data or 'department' not in data:
        return jsonify({'error': 'Missing required fields: name and department'}), 400

    name = data['name']
    department = data['department']

    db = get_db()
    cursor = db.cursor()
    
    try:
        cursor.execute("INSERT INTO lecturers (name, department) VALUES (?, ?)", (name, department))
        db.commit()
        # cursor.lastrowid gives us the ID of the newly inserted record
        return jsonify({
            'message': 'Lecturer added successfully', 
            'lecturer_id': cursor.lastrowid
        }), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    
@lecturers_bp.route('/lecturers', methods=['GET'])
def get_lecturers():
    db = get_db()
    cursor = db.cursor()
    
    # Check if a 'department' query parameter was provided
    department = request.args.get('department')
    
    if department:
        cursor.execute("SELECT * FROM lecturers WHERE department = ?", (department,))
    else:
        cursor.execute("SELECT * FROM lecturers")
        
    lecturers = cursor.fetchall()
    
    # Convert sqlite3.Row objects to dictionaries for JSON serialization
    return jsonify([dict(row) for row in lecturers]), 200

@lecturers_bp.route('/lecturers/<int:lecturer_id>', methods=['GET'])
def get_lecturer(lecturer_id):
    db = get_db()
    cursor = db.cursor()
    
    cursor.execute("SELECT * FROM lecturers WHERE id = ?", (lecturer_id,))
    lecturer = cursor.fetchone()
    
    if lecturer:
        return jsonify(dict(lecturer)), 200
    else:
        return jsonify({'error': 'Lecturer not found'}), 404
    
    
@lecturers_bp.route('/lecturers/<int:lecturer_id>', methods=['PUT'])
def update_lecturer(lecturer_id):
    data = request.get_json()
    
    if not data or 'name' not in data or 'department' not in data:
        return jsonify({'error': 'Missing required fields: name and department'}), 400
        
    name = data['name']
    department = data['department']
    
    db = get_db()
    cursor = db.cursor()
    
    try:
        cursor.execute(
            "UPDATE lecturers SET name = ?, department = ? WHERE id = ?", 
            (name, department, lecturer_id)
        )
        db.commit()
        
        # cursor.rowcount tells us how many rows were affected. 
        # If 0, the ID didn't exist.
        if cursor.rowcount == 0:
            return jsonify({'error': 'Lecturer not found'}), 404
            
        return jsonify({'message': 'Lecturer updated successfully'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@lecturers_bp.route('/lecturers/<int:lecturer_id>', methods=['DELETE'])
def delete_course(lecturer_id):
    db = get_db()
    cursor = db.cursor()
    
    try:
        cursor.execute("DELETE FROM lecturers WHERE id = ?", (lecturer_id,))
        db.commit()
        
        if cursor.rowcount == 0:
            return jsonify({'error': 'Course not found'}), 404
            
        return jsonify({'message': 'Course deleted successfully'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
from flask import Blueprint, request, jsonify
from database import get_db

rooms_bp = Blueprint('rooms', __name__)


@rooms_bp.route('/rooms', methods=['POST'])
def add_room():
    data = request.get_json()

    if not data or not all(k in data for k in ('name', 'capacity')):
        return jsonify({'error': 'Missing required fields: name, capacity'}), 400

    name = data['name']
    capacity = data['capacity']

    db = get_db()
    cursor = db.cursor()

    try:
        cursor.execute("INSERT INTO rooms (name, capacity) VALUES (?, ?)", (name, capacity))
        db.commit()
        return jsonify({
            'message': 'Room added successfully', 
            'room_id': cursor.lastrowid
        }), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@rooms_bp.route('/rooms', methods=['GET'])
def get_rooms():
    db = get_db()
    cursor = db.cursor()
    
    # Optional capacity filter (e.g., ?min_capacity=50)
    min_capacity = request.args.get('min_capacity')
    
    if min_capacity:
        cursor.execute("SELECT * FROM rooms WHERE capacity >= ?", (min_capacity,))
    else:
        cursor.execute("SELECT * FROM rooms")
        
    rooms = cursor.fetchall()
    return jsonify([dict(row) for row in rooms]), 200


@rooms_bp.route('/rooms/<int:room_id>', methods=['GET'])
def get_room(room_id):
    db = get_db()
    cursor = db.cursor()
    
    cursor.execute("SELECT * FROM rooms WHERE id = ?", (room_id,))
    room = cursor.fetchone()
    
    if room:
        return jsonify(dict(room)), 200
    else:
        return jsonify({'error': 'Room not found'}), 404


@rooms_bp.route('/rooms/<int:room_id>', methods=['PATCH'])
def update_room(room_id):
    data = request.get_json()
    
    if not data:
        return jsonify({'error': 'No data provided for update'}), 400

    allowed_fields = ['name', 'capacity']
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

    query = f"UPDATE rooms SET {', '.join(update_fields)} WHERE id = ?"
    update_values.append(room_id)
    
    try:
        cursor.execute(query, tuple(update_values))
        db.commit()
        
        if cursor.rowcount == 0:
            return jsonify({'error': 'Room not found'}), 404
            
        return jsonify({'message': 'Room updated successfully'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@rooms_bp.route('/rooms/<int:room_id>', methods=['DELETE'])
def delete_room(room_id):
    db = get_db()
    cursor = db.cursor()
    
    try:
        cursor.execute("DELETE FROM rooms WHERE id = ?", (room_id,))
        db.commit()
        
        if cursor.rowcount == 0:
            return jsonify({'error': 'Room not found'}), 404
            
        return jsonify({'message': 'Room deleted successfully'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
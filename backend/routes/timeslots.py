from flask import Blueprint, request, jsonify
from database import get_db

timeslots_bp = Blueprint('timeslots', __name__)


@timeslots_bp.route('/timeslots', methods=['POST'])
def add_timeslot():
    data = request.get_json()

    # Validate payload
    if not data or not all(k in data for k in ('day', 'start_time', 'end_time')):
        return jsonify({'error': 'Missing required fields: day, start_time, end_time'}), 400

    day = data['day']
    start_time = data['start_time']
    end_time = data['end_time']

    db = get_db()
    cursor = db.cursor()

    try:
        cursor.execute(
            "INSERT INTO timeslots (day, start_time, end_time) VALUES (?, ?, ?)", 
            (day, start_time, end_time)
        )
        db.commit()
        return jsonify({
            'message': 'Timeslot added successfully', 
            'slot_id': cursor.lastrowid
        }), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500



@timeslots_bp.route('/timeslots', methods=['GET'])
def get_timeslots():
    db = get_db()
    cursor = db.cursor()
    
    # Optional filter by day (e.g., ?day=Monday)
    day = request.args.get('day')
    
    if day:
        cursor.execute("SELECT * FROM timeslots WHERE day = ?", (day,))
    else:
        cursor.execute("SELECT * FROM timeslots")
        
    timeslots = cursor.fetchall()
    return jsonify([dict(row) for row in timeslots]), 200



@timeslots_bp.route('/timeslots/<int:slot_id>', methods=['GET'])
def get_timeslot(slot_id):
    db = get_db()
    cursor = db.cursor()
    
    cursor.execute("SELECT * FROM timeslots WHERE id = ?", (slot_id,))
    timeslot = cursor.fetchone()
    
    if timeslot:
        return jsonify(dict(timeslot)), 200
    else:
        return jsonify({'error': 'Timeslot not found'}), 404



@timeslots_bp.route('/timeslots/<int:slot_id>', methods=['DELETE'])
def delete_timeslot(slot_id):
    db = get_db()
    cursor = db.cursor()
    
    try:
        cursor.execute("DELETE FROM timeslots WHERE id = ?", (slot_id,))
        db.commit()
        
        if cursor.rowcount == 0:
            return jsonify({'error': 'Timeslot not found'}), 404
            
        return jsonify({'message': 'Timeslot deleted successfully'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
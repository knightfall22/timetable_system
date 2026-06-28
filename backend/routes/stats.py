from flask import Blueprint, jsonify
from database import get_db

stats_bp = Blueprint('stats', __name__)

@stats_bp.route('/stats', methods=['GET'])
def get_dashboard_stats():
    db = get_db()
    cursor = db.cursor()
    
    try:
        # SQLite's COUNT(*) is highly optimized and fast
        
        cursor.execute("SELECT COUNT(*) FROM lecturers")
        lecturers_count = cursor.fetchone()[0]
        
        cursor.execute("SELECT COUNT(*) FROM courses")
        courses_count = cursor.fetchone()[0]
        
        cursor.execute("SELECT COUNT(*) FROM rooms")
        rooms_count = cursor.fetchone()[0]
        
        cursor.execute("SELECT COUNT(*) FROM timeslots")
        timeslots_count = cursor.fetchone()[0]
        
        # Return a compiled dictionary of all counts
        return jsonify({
            'total_lecturers': lecturers_count,
            'total_courses': courses_count,
            'total_rooms': rooms_count,
            'total_timeslots': timeslots_count
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
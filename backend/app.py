import os
from flask import Flask, g, send_from_directory
from database import init_db
from routes.lecturers import lecturers_bp
from routes.courses import courses_bp
from routes.rooms import rooms_bp
from routes.timeslots import timeslots_bp
from routes.stats import stats_bp
from routes.timetables import timetables_bp


dist_folder = os.path.abspath(os.path.join(os.path.dirname(__file__), '../dist'))


app = Flask(__name__, static_folder=dist_folder, static_url_path='/')

# Register the API routes
app.register_blueprint(lecturers_bp, url_prefix='/api')
app.register_blueprint(courses_bp, url_prefix='/api')
app.register_blueprint(rooms_bp, url_prefix='/api')
app.register_blueprint(timeslots_bp, url_prefix='/api')
app.register_blueprint(stats_bp, url_prefix='/api')
app.register_blueprint(timetables_bp, url_prefix='/api')


@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve_react(path):
    """
    Serve the static files for the React app.
    If the requested file exists (like an image, css, or js file), serve it.
    Otherwise, serve index.html to allow React to handle the client-side routing.
    """
    if path != "" and os.path.exists(os.path.join(app.static_folder, path)):
        return send_from_directory(app.static_folder, path)
    else:
        return send_from_directory(app.static_folder, 'index.html')

@app.teardown_appcontext
def close_connection(exception):
    """Ensure the database connection is closed when the request ends."""
    db = getattr(g, '_database', None)
    if db is not None:
        db.close()

if __name__ == '__main__':
    # Initialize the database and tables before starting the server
    init_db(app)
    # Run the Flask development server
    app.run(debug=True)
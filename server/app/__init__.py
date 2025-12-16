from flask import Flask
from supabase import create_client, Client
from app.config import Config
from flask_cors import CORS

# Global variable for Supabase client
supabase: Client = None

def create_app():
    global supabase
    app = Flask(__name__)
    app.config.from_object(Config)
    
    # Enable CORS so your React frontend can talk to this backend
    CORS(app)

    # Initialize Supabase
    url = app.config['SUPABASE_URL']
    key = app.config['SUPABASE_KEY']
    
    if not url or not key:
        raise ValueError("Supabase URL and Key must be set in .env file")

    supabase = create_client(url, key)

    # Import and register routes
    from app import routes
    app.register_blueprint(routes.bp)

    return app
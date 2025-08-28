# app/__init__.py
# Main Flask application initialization and configuration

from flask import Flask
from flask_cors import CORS


# Database extensions commented out for now
# from flask_sqlalchemy import SQLAlchemy
# from flask_migrate import Migrate
# db = SQLAlchemy()
# migrate = Migrate()


def create_app(config_name='default'):
    """Application factory pattern for creating Flask app instances"""
    
    app = Flask(__name__)
    
    # Configuration
    if config_name == 'default':
        app.config.from_object('config.DevelopmentConfig')
    else:
        app.config.from_object(f'config.{config_name.capitalize()}Config')
    
    # Initialize extensions (database disabled for now)
    # db.init_app(app)
    # migrate.init_app(app, db)
    CORS(app)
    
    # Register blueprints
    from app.routes.main import main_bp
    from app.routes.api import api_bp
    
    app.register_blueprint(main_bp)
    app.register_blueprint(api_bp, url_prefix='/api')
    
    print("OllamaManager started successfully without database")
    
    return app

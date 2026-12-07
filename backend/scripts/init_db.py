"""Create any missing database tables.

Run this after deploying new models (e.g. promotions) to an existing database.
It is safe to run repeatedly: ``db.create_all()`` only creates tables that do
not already exist and never drops or alters existing data.

Usage (from the ``backend`` directory):
    venv/bin/python scripts/init_db.py
"""
from app import create_app, db
import app.models  # noqa: F401 - ensure all models are registered

app = create_app()

with app.app_context():
    db.create_all()
    print("Ensured database tables exist.")

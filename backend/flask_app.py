"""
PLANOVA — Flask + SQLite/MySQL Reference Backend
Matches the proposed Python/Flask architecture in the project specification.
For zero-dependency local execution without installing Flask, run ../server.py.
"""

from flask import Flask, jsonify, request, send_from_directory
from pathlib import Path
import sqlite3
import json

BASE_DIR = Path(__file__).resolve().parent.parent
DB_PATH = BASE_DIR / "planova.db"

app = Flask(__name__, static_folder=str(BASE_DIR), static_url_path="")


@app.route("/")
def serve_index():
    return send_from_directory(BASE_DIR, "index.html")


@app.route("/api/health")
def health():
    return jsonify({"status": "ok", "framework": "flask", "app": "PLANOVA"})


@app.route("/api/workspace", methods=["GET", "PUT"])
def workspace():
    if request.method == "GET":
        key = (request.args.get("key") or "default").strip().lower()
        with sqlite3.connect(DB_PATH) as conn:
            row = conn.execute(
                "SELECT payload_json, updated_at FROM workspaces WHERE workspace_key = ?",
                (key,),
            ).fetchone()
        if not row:
            return jsonify({"error": "Workspace not found"}), 404
        return jsonify({"key": key, "workspace": json.loads(row[0]), "updated_at": row[1]})

    data = request.get_json(silent=True) or {}
    key = (data.get("key") or "default").strip().lower()
    payload = data.get("workspace")
    if not isinstance(payload, dict):
        return jsonify({"error": "workspace object required"}), 400
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            """
            INSERT INTO workspaces (workspace_key, payload_json, updated_at)
            VALUES (?, ?, CURRENT_TIMESTAMP)
            ON CONFLICT(workspace_key) DO UPDATE SET
                payload_json = excluded.payload_json,
                updated_at = CURRENT_TIMESTAMP
            """,
            (key, json.dumps(payload)),
        )
        conn.commit()
    return jsonify({"saved": True, "key": key})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8765, debug=True)

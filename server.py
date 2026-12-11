#!/usr/bin/env python3
"""
PLANOVA — Intelligent Event Planning Platform
Lightweight HTTP + SQLite3 API & Static Server (Zero external dependencies)
"""

from __future__ import annotations

import hashlib
import json
import mimetypes
import os
import secrets
import smtplib
import sqlite3
from email.message import EmailMessage
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "planova.db"
PORT = int(os.environ.get("PORT", "8765"))


def init_db() -> None:
    """Initialize SQLite tables for users and event workspaces."""
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS workspaces (
                workspace_key TEXT PRIMARY KEY,
                payload_json TEXT NOT NULL,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS custom_vendors (
                id TEXT PRIMARY KEY,
                payload_json TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS payments (
                payment_id TEXT PRIMARY KEY,
                vendor_id TEXT NOT NULL,
                vendor_name TEXT NOT NULL,
                event_name TEXT NOT NULL,
                fee_tier TEXT NOT NULL,
                amount_inr INTEGER NOT NULL,
                method TEXT NOT NULL,
                payer_email TEXT,
                status TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS email_notifications (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                payment_id TEXT,
                recipient_email TEXT NOT NULL,
                subject TEXT NOT NULL,
                body_text TEXT NOT NULL,
                delivery_mode TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        conn.commit()


def send_booking_email(
    recipient_email: str,
    subject: str,
    body_text: str,
    payment_id: str | None = None,
) -> dict:
    """Send booking confirmation via Gmail SMTP if configured, else log cleanly in SQLite."""
    gmail_user = os.environ.get("PLANOVA_GMAIL_USER", "").strip()
    gmail_pass = os.environ.get("PLANOVA_GMAIL_APP_PASSWORD", "").strip()
    delivery_mode = "logged"
    error_note = None

    if gmail_user and gmail_pass:
        try:
            msg = EmailMessage()
            msg["Subject"] = subject
            msg["From"] = f"PLANOVA Bookings <{gmail_user}>"
            msg["To"] = recipient_email
            msg.set_content(body_text)
            with smtplib.SMTP("smtp.gmail.com", 587, timeout=12) as server:
                server.starttls()
                server.login(gmail_user, gmail_pass)
                server.send_message(msg)
            delivery_mode = "gmail_smtp"
        except Exception as exc:
            delivery_mode = "smtp_error"
            error_note = str(exc)

    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            """
            INSERT INTO email_notifications (payment_id, recipient_email, subject, body_text, delivery_mode)
            VALUES (?, ?, ?, ?, ?)
            """,
            (payment_id, recipient_email, subject, body_text, delivery_mode),
        )
        conn.commit()

    return {
        "sent": delivery_mode == "gmail_smtp",
        "mode": delivery_mode,
        "recipient": recipient_email,
        "error": error_note,
    }


def hash_password(password: str, salt: str | None = None) -> str:
    salt = salt or secrets.token_hex(8)
    digest = hashlib.sha256(f"{salt}:{password}".encode("utf-8")).hexdigest()
    return f"{salt}${digest}"


def verify_password(password: str, stored: str) -> bool:
    try:
        salt, _ = stored.split("$", 1)
        return hash_password(password, salt) == stored
    except ValueError:
        return False


class PlanovaHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def send_json(self, status: int, data: dict) -> None:
        body = json.dumps(data).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def read_json_body(self) -> dict:
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0:
            return {}
        raw = self.rfile.read(length)
        return json.loads(raw.decode("utf-8"))

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path == "/api/health":
            self.send_json(200, {"status": "ok", "engine": "sqlite3", "app": "PLANOVA"})
            return

        if parsed.path == "/api/workspace":
            qs = parse_qs(parsed.query)
            key = (qs.get("key", ["default"])[0] or "default").strip().lower()
            with sqlite3.connect(DB_PATH) as conn:
                row = conn.execute(
                    "SELECT payload_json, updated_at FROM workspaces WHERE workspace_key = ?",
                    (key,),
                ).fetchone()
            if not row:
                self.send_json(404, {"error": "Workspace not found"})
                return
            self.send_json(200, {"key": key, "workspace": json.loads(row[0]), "updated_at": row[1]})
            return

        if parsed.path == "/api/vendors":
            with sqlite3.connect(DB_PATH) as conn:
                rows = conn.execute(
                    "SELECT payload_json FROM custom_vendors ORDER BY created_at DESC"
                ).fetchall()
            self.send_json(200, {"vendors": [json.loads(r[0]) for r in rows]})
            return

        if parsed.path == "/api/payments":
            with sqlite3.connect(DB_PATH) as conn:
                rows = conn.execute(
                    "SELECT payment_id, vendor_id, vendor_name, event_name, fee_tier, amount_inr, method, payer_email, status, created_at FROM payments ORDER BY created_at DESC LIMIT 30"
                ).fetchall()
            payments = [
                {
                    "payment_id": r[0],
                    "vendor_id": r[1],
                    "vendor_name": r[2],
                    "event_name": r[3],
                    "fee_tier": r[4],
                    "amount_inr": r[5],
                    "method": r[6],
                    "payer_email": r[7],
                    "status": r[8],
                    "created_at": r[9],
                }
                for r in rows
            ]
            self.send_json(200, {"payments": payments})
            return

        super().do_GET()

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        try:
            body = self.read_json_body()
        except json.JSONDecodeError:
            self.send_json(400, {"error": "Invalid JSON body"})
            return

        if parsed.path == "/api/auth/register":
            name = (body.get("name") or "").strip()
            email = (body.get("email") or "").strip().lower()
            password = body.get("password") or ""
            if not name or not email or not password:
                self.send_json(400, {"error": "Name, email, and password are required."})
                return
            pw_hash = hash_password(password)
            try:
                with sqlite3.connect(DB_PATH) as conn:
                    conn.execute(
                        "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
                        (name, email, pw_hash),
                    )
                    conn.commit()
            except sqlite3.IntegrityError:
                self.send_json(409, {"error": "An account with this email already exists."})
                return
            self.send_json(201, {"user": {"name": name, "email": email}})
            return

        if parsed.path == "/api/auth/login":
            email = (body.get("email") or "").strip().lower()
            password = body.get("password") or ""
            if not email or not password:
                self.send_json(400, {"error": "Email and password are required."})
                return
            with sqlite3.connect(DB_PATH) as conn:
                row = conn.execute(
                    "SELECT name, email, password_hash FROM users WHERE email = ?",
                    (email,),
                ).fetchone()
            if not row or not verify_password(password, row[2]):
                # Allow seamless demo fallback if user hasn't registered yet? No, return 401 cleanly
                self.send_json(401, {"error": "Invalid email or password."})
                return
            self.send_json(200, {"user": {"name": row[0], "email": row[1]}})
            return

        if parsed.path == "/api/vendors":
            vendor = body.get("vendor")
            if not isinstance(vendor, dict) or not vendor.get("id") or not vendor.get("name"):
                self.send_json(400, {"error": "Valid vendor payload is required."})
                return
            with sqlite3.connect(DB_PATH) as conn:
                conn.execute(
                    "INSERT OR REPLACE INTO custom_vendors (id, payload_json) VALUES (?, ?)",
                    (vendor["id"], json.dumps(vendor)),
                )
                conn.commit()
            self.send_json(201, {"saved": True, "vendor": vendor})
            return

        if parsed.path == "/api/payments/confirm":
            payment_id = (body.get("payment_id") or f"pay_PLNV_{secrets.token_hex(4).upper()}").strip()
            vendor_id = (body.get("vendor_id") or "").strip()
            vendor_name = (body.get("vendor_name") or "").strip()
            event_name = (body.get("event_name") or "PLANOVA Event").strip()
            fee_tier = (body.get("fee_tier") or "25% Advance").strip()
            amount_inr = int(body.get("amount_inr") or 0)
            method = (body.get("method") or "UPI").strip()
            payer_email = (body.get("payer_email") or "").strip()
            email_subject = (body.get("email_subject") or f"Booking Confirmed: {vendor_name}").strip()
            email_body = (body.get("email_body") or f"Booking confirmed for {vendor_name} ({payment_id}).").strip()

            if not vendor_id or not vendor_name or amount_inr <= 0:
                self.send_json(400, {"error": "Valid vendor and positive amount required."})
                return

            with sqlite3.connect(DB_PATH) as conn:
                conn.execute(
                    """
                    INSERT OR REPLACE INTO payments
                    (payment_id, vendor_id, vendor_name, event_name, fee_tier, amount_inr, method, payer_email, status)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PAID')
                    """,
                    (payment_id, vendor_id, vendor_name, event_name, fee_tier, amount_inr, method, payer_email),
                )
                conn.commit()

            email_result = None
            if payer_email:
                email_result = send_booking_email(payer_email, email_subject, email_body, payment_id)

            self.send_json(
                201,
                {
                    "paid": True,
                    "payment_id": payment_id,
                    "amount_inr": amount_inr,
                    "email": email_result,
                },
            )
            return

        if parsed.path == "/api/notify/booking":
            recipient = (body.get("recipient_email") or "").strip()
            subject = (body.get("subject") or "PLANOVA Booking Confirmation").strip()
            body_text = (body.get("body") or "").strip()
            payment_id = (body.get("payment_id") or "").strip() or None
            if not recipient or not body_text:
                self.send_json(400, {"error": "recipient_email and body are required."})
                return
            email_result = send_booking_email(recipient, subject, body_text, payment_id)
            self.send_json(200, email_result)
            return

        self.send_json(404, {"error": "Unknown endpoint"})

    def do_PUT(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path == "/api/workspace":
            try:
                body = self.read_json_body()
            except json.JSONDecodeError:
                self.send_json(400, {"error": "Invalid JSON body"})
                return
            key = (body.get("key") or "default").strip().lower()
            workspace = body.get("workspace")
            if not isinstance(workspace, dict):
                self.send_json(400, {"error": "workspace object required"})
                return
            with sqlite3.connect(DB_PATH) as conn:
                conn.execute(
                    """
                    INSERT INTO workspaces (workspace_key, payload_json, updated_at)
                    VALUES (?, ?, CURRENT_TIMESTAMP)
                    ON CONFLICT(workspace_key) DO UPDATE SET
                        payload_json = excluded.payload_json,
                        updated_at = CURRENT_TIMESTAMP
                    """,
                    (key, json.dumps(workspace)),
                )
                conn.commit()
            self.send_json(200, {"saved": True, "key": key})
            return

        self.send_json(404, {"error": "Unknown endpoint"})

    def end_headers(self) -> None:
        # Ensure fresh CSS/JS during rapid iteration
        if self.path.endswith((".js", ".css", ".html")) or self.path == "/":
            self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def guess_type(self, path: str) -> str:
        ctype, _ = mimetypes.guess_type(path)
        return ctype or "application/octet-stream"


def main() -> None:
    init_db()
    server = ThreadingHTTPServer(("0.0.0.0", PORT), PlanovaHandler)
    print(f"PLANOVA server running at http://localhost:{PORT} (SQLite: {DB_PATH})")
    server.serve_forever()


if __name__ == "__main__":
    main()

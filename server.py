#!/usr/bin/env python3
"""
PLANOVA — Intelligent Event Planning Platform
Lightweight HTTP + SQLite3 API & Static Server (Zero external dependencies)
"""

from __future__ import annotations

import hashlib
import html
import json
import mimetypes
import os
import secrets
import smtplib
import sqlite3
import time
from email.message import EmailMessage
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "planova.db"


def load_dotenv() -> None:
    """Load key=value pairs from .env into os.environ if present."""
    env_file = BASE_DIR / ".env"
    if not env_file.exists():
        return
    for raw_line in env_file.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


load_dotenv()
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
                phone TEXT DEFAULT '',
                password_hash TEXT NOT NULL,
                is_verified INTEGER DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        # Safe schema migration for existing planova.db files
        existing_cols = {
            row[1] for row in conn.execute("PRAGMA table_info(users)").fetchall()
        }
        if "phone" not in existing_cols:
            conn.execute("ALTER TABLE users ADD COLUMN phone TEXT DEFAULT ''")
        if "is_verified" not in existing_cols:
            conn.execute("ALTER TABLE users ADD COLUMN is_verified INTEGER DEFAULT 0")

        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS otp_codes (
                contact TEXT PRIMARY KEY,
                channel TEXT NOT NULL,
                code TEXT NOT NULL,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                phone TEXT DEFAULT '',
                password_hash TEXT NOT NULL,
                expires_at INTEGER NOT NULL,
                attempts INTEGER DEFAULT 0
            )
            """
        )
        otp_cols = {row[1] for row in conn.execute("PRAGMA table_info(otp_codes)").fetchall()}
        if "attempts" not in otp_cols:
            conn.execute("ALTER TABLE otp_codes ADD COLUMN attempts INTEGER DEFAULT 0")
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


def build_html_email(
    event_date: str,
    time_slot: str,
    amount_inr: int,
) -> str:
    """Render minimal HTML confirmation email with only the 4 required fields."""
    safe_date = html.escape(event_date or "TBD")
    safe_slot = html.escape(time_slot or "Full-Day Slot")
    amount_fmt = f"&#8377;{amount_inr:,}" if amount_inr > 0 else "&#8377;0"

    return f"""<!DOCTYPE html>
<html>
  <body style="margin:0;padding:24px;background:#f7f3ec;font-family:Arial,sans-serif;color:#172320;">
    <div style="max-width:480px;margin:0 auto;background:#fdfcf9;border:1px solid #d8b573;padding:24px;">
      <h2 style="margin:0 0 16px;font-size:18px;color:#0d2b26;">Booking Confirmation</h2>
      <p style="margin:0 0 16px;font-size:14px;color:#172320;">Your booking is confirmed.</p>
      <table style="width:100%;border-collapse:collapse;background:#f7f3ec;border:1px solid #ddd2c0;font-size:13px;">
        <tr><td style="padding:9px 12px;color:#52615d;border-bottom:1px solid #e5dccd;">Date</td><td style="padding:9px 12px;font-weight:bold;border-bottom:1px solid #e5dccd;">{safe_date}</td></tr>
        <tr><td style="padding:9px 12px;color:#52615d;border-bottom:1px solid #e5dccd;">Time</td><td style="padding:9px 12px;font-weight:bold;border-bottom:1px solid #e5dccd;">{safe_slot}</td></tr>
        <tr><td style="padding:9px 12px;color:#52615d;">Amount Paid</td><td style="padding:9px 12px;font-weight:bold;color:#0d2b26;">{amount_fmt}</td></tr>
      </table>
    </div>
  </body>
</html>"""


def send_booking_email(
    recipient_email: str,
    subject: str,
    body_text: str,
    payment_id: str | None = None,
    html_body: str | None = None,
) -> dict:
    """Send HTML + text booking confirmation via Gmail SMTP if configured, else log in SQLite."""
    gmail_user = (os.environ.get("GMAIL_USER") or os.environ.get("PLANOVA_GMAIL_USER") or "").strip()
    gmail_pass = (os.environ.get("GMAIL_APP_PASSWORD") or os.environ.get("PLANOVA_GMAIL_APP_PASSWORD") or "").strip()
    delivery_mode = "logged"
    error_note = None

    if gmail_user and gmail_pass:
        try:
            msg = EmailMessage()
            msg["Subject"] = subject
            msg["From"] = f"PLANOVA Bookings <{gmail_user}>"
            msg["To"] = recipient_email
            msg.set_content(body_text)
            if html_body:
                msg.add_alternative(html_body, subtype="html")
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

        if parsed.path == "/api/auth/send-otp":
            channel = (body.get("channel") or "gmail").strip().lower()
            name = (body.get("name") or "").strip()
            email = (body.get("email") or "").strip().lower()
            phone = (body.get("phone") or "").strip()
            password = body.get("password") or secrets.token_hex(8)

            if not name:
                self.send_json(400, {"error": "Full Name is required."})
                return
            if not email or not email.endswith("@gmail.com"):
                self.send_json(400, {"error": "A valid @gmail.com address is required for booking notifications."})
                return
            if channel == "phone":
                digits = "".join(ch for ch in phone if ch.isdigit())
                if len(digits) < 10:
                    self.send_json(400, {"error": "Please enter a valid 10-digit mobile number for Phone OTP."})
                    return
                contact = phone
            else:
                channel = "gmail"
                contact = email

            code = str(secrets.randbelow(900000) + 100000)
            code_hash = hash_password(code)
            expires_at = int(time.time()) + 300
            pw_hash = hash_password(password)

            with sqlite3.connect(DB_PATH) as conn:
                conn.execute(
                    """
                    INSERT OR REPLACE INTO otp_codes
                    (contact, channel, code, name, email, phone, password_hash, expires_at, attempts)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)
                    """,
                    (contact, channel, code_hash, name, email, phone, pw_hash, expires_at),
                )
                conn.commit()

            if channel == "gmail":
                gmail_user = (os.environ.get("GMAIL_USER") or os.environ.get("PLANOVA_GMAIL_USER") or "").strip()
                gmail_pass = (os.environ.get("GMAIL_APP_PASSWORD") or os.environ.get("PLANOVA_GMAIL_APP_PASSWORD") or "").strip()
                if not gmail_user or not gmail_pass:
                    with sqlite3.connect(DB_PATH) as conn:
                        conn.execute("DELETE FROM otp_codes WHERE contact = ?", (contact,))
                        conn.commit()
                    self.send_json(
                        500,
                        {"error": "Gmail SMTP is not configured. Set GMAIL_USER and GMAIL_APP_PASSWORD in .env to send real Gmail OTPs."},
                    )
                    return

                res = send_booking_email(
                    email,
                    "PLANOVA Verification Code",
                    f"Your 6-digit PLANOVA verification code is: {code}\nValid for 5 minutes.",
                    html_body=f"<div style='font-family:Arial,sans-serif;padding:24px;background:#f7f3ec;'><div style='max-width:460px;margin:0 auto;background:#fdfcf9;border:1px solid #d8b573;padding:24px;'><h2 style='color:#0d2b26;margin:0 0 8px;'>Verification Code</h2><p style='font-size:28px;font-weight:bold;letter-spacing:6px;color:#0d2b26;margin:16px 0;'>{code}</p><p style='color:#52615d;font-size:13px;'>Valid for 5 minutes.</p></div></div>",
                )
                if not res.get("sent"):
                    with sqlite3.connect(DB_PATH) as conn:
                        conn.execute("DELETE FROM otp_codes WHERE contact = ?", (contact,))
                        conn.commit()
                    self.send_json(
                        500,
                        {"error": f"Failed to send OTP via Gmail SMTP: {res.get('error') or 'SMTP delivery failed'}"},
                    )
                    return
            else:
                sms_api_key = os.environ.get("SMS_API_KEY", "").strip()
                if not sms_api_key:
                    print(f"[PLANOVA SMS OTP] phone={phone} code={code} expires_in=300s", flush=True)

            self.send_json(
                200,
                {
                    "sent": True,
                    "channel": channel,
                    "contact": contact,
                    "expires_in": 300,
                },
            )
            return

        if parsed.path == "/api/auth/verify-otp":
            contact = (body.get("contact") or body.get("email") or "").strip()
            if "@" in contact:
                contact = contact.lower()
            otp_input = (body.get("otp") or "").strip()
            if not contact or not otp_input:
                self.send_json(400, {"error": "Contact and 6-digit OTP are required."})
                return

            with sqlite3.connect(DB_PATH) as conn:
                row = conn.execute(
                    "SELECT channel, code, name, email, phone, password_hash, expires_at, attempts FROM otp_codes WHERE contact = ?",
                    (contact,),
                ).fetchone()
                if not row:
                    self.send_json(404, {"error": "No active OTP found. Please request a new code."})
                    return
                if int(time.time()) > row[6]:
                    conn.execute("DELETE FROM otp_codes WHERE contact = ?", (contact,))
                    conn.commit()
                    self.send_json(400, {"error": "OTP expired (5-minute limit). Please request a new code."})
                    return
                attempts = row[7] or 0
                if attempts >= 5:
                    conn.execute("DELETE FROM otp_codes WHERE contact = ?", (contact,))
                    conn.commit()
                    self.send_json(429, {"error": "Maximum OTP verification attempts exceeded. Please request a new code."})
                    return
                if not verify_password(otp_input, row[1]):
                    new_attempts = attempts + 1
                    if new_attempts >= 5:
                        conn.execute("DELETE FROM otp_codes WHERE contact = ?", (contact,))
                        conn.commit()
                        self.send_json(429, {"error": "Too many incorrect attempts. OTP invalidated — request a new code."})
                        return
                    conn.execute("UPDATE otp_codes SET attempts = ? WHERE contact = ?", (new_attempts, contact))
                    conn.commit()
                    self.send_json(401, {"error": f"Incorrect 6-digit OTP ({5 - new_attempts} attempts left)."})
                    return

                _, _, name, email, phone, pw_hash, _, _ = row
                conn.execute(
                    """
                    INSERT INTO users (name, email, phone, password_hash, is_verified)
                    VALUES (?, ?, ?, ?, 1)
                    ON CONFLICT(email) DO UPDATE SET
                        name = excluded.name,
                        phone = CASE WHEN excluded.phone != '' THEN excluded.phone ELSE users.phone END,
                        is_verified = 1
                    """,
                    (name, email, phone, pw_hash),
                )
                conn.execute("DELETE FROM otp_codes WHERE contact = ?", (contact,))
                conn.commit()

            self.send_json(
                200,
                {
                    "verified": True,
                    "user": {
                        "name": name,
                        "email": email,
                        "phone": phone,
                        "is_verified": True,
                    },
                },
            )
            return

        if parsed.path == "/api/auth/register":
            name = (body.get("name") or "").strip()
            email = (body.get("email") or "").strip().lower()
            phone = (body.get("phone") or "").strip()
            password = body.get("password") or ""
            if not name or not email or not password:
                self.send_json(400, {"error": "Full Name, Gmail address, and password are required."})
                return
            if not email.endswith("@gmail.com"):
                self.send_json(400, {"error": "Please register using a valid @gmail.com address."})
                return
            if len(password) < 4:
                self.send_json(400, {"error": "Password must be at least 4 characters."})
                return
            pw_hash = hash_password(password)
            try:
                with sqlite3.connect(DB_PATH) as conn:
                    conn.execute(
                        "INSERT INTO users (name, email, phone, password_hash, is_verified) VALUES (?, ?, ?, ?, 1)",
                        (name, email, phone, pw_hash),
                    )
                    conn.commit()
            except sqlite3.IntegrityError:
                self.send_json(409, {"error": "An account with this Gmail already exists."})
                return
            self.send_json(201, {"user": {"name": name, "email": email, "phone": phone, "is_verified": True}})
            return

        if parsed.path == "/api/auth/login":
            email = (body.get("email") or "").strip().lower()
            password = body.get("password") or ""
            if not email or not password:
                self.send_json(400, {"error": "Gmail address and password are required."})
                return
            if not email.endswith("@gmail.com"):
                self.send_json(400, {"error": "Please sign in with your @gmail.com address."})
                return
            with sqlite3.connect(DB_PATH) as conn:
                row = conn.execute(
                    "SELECT name, email, phone, password_hash, is_verified FROM users WHERE email = ?",
                    (email,),
                ).fetchone()
            if not row or not verify_password(password, row[3]):
                self.send_json(401, {"error": "Invalid email or password."})
                return
            self.send_json(200, {"user": {"name": row[0], "email": row[1], "phone": row[2] or "", "is_verified": bool(row[4])}})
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
            payer_name = (body.get("payer_name") or "Organiser").strip()
            event_date = (body.get("event_date") or "").strip()
            time_slot = (body.get("time_slot") or "Full-Day Slot").strip()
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
                minimal_subject = "Booking Confirmation"
                minimal_text = (
                    f"Booking Confirmation: Your booking is confirmed.\n"
                    f"Date: {event_date or 'TBD'}\n"
                    f"Time: {time_slot or 'Full-Day Slot'}\n"
                    f"Amount Paid: ₹{amount_inr:,}"
                )
                html_body = build_html_email(event_date, time_slot, amount_inr)
                email_result = send_booking_email(
                    payer_email, minimal_subject, minimal_text, payment_id, html_body=html_body
                )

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

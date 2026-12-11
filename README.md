# PLANOVA — Intelligent Event Planning Platform (India Edition)

**Tagline:** *Plan Smarter. Celebrate Better.*

PLANOVA unifies curated Indian event destinations (**Bengaluru Spotlight** & **Across India**), AI-weighted vendor recommendations, side-by-side comparison, 18% GST & 25% booking advance tracking, double-booking conflict guard, WhatsApp inquiry brief generation, print/PDF event proposal export, and SQLite persistence.

## Project Structure

- `index.html` — Editorial multi-section landing experience & interactive 4-step planner
- `styles.css` — Deep Emerald (`#0D2B26`), Champagne Gold (`#D8B573`), Warm Blush (`#E2BFB0`), and Editorial Ivory (`#F7F3EC`) design system with `@media print` PDF export styles
- `app.js` — Recommendation scoring engine, GST/advance calculator, conflict guard, comparison matrix, dashboard, and SQLite API sync
- `server.py` — Zero-dependency Python HTTP + SQLite3 server (`planova.db`) serving static files and `/api/health`, `/api/auth/register`, `/api/auth/login`, `/api/workspace`
- `backend/flask_app.py` — Reference Flask + SQLite backend aligned with the academic technology stack
- `assets/images/` — 13 bespoke generated editorial photographs

## Running Locally

```bash
python3 /Users/apple/Downloads/clubos/planova/server.py
```

Then open `http://localhost:8765`.

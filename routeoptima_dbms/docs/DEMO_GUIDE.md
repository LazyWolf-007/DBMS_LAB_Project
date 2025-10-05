# RouteOptima Demo Guide

## Prerequisites
- PostgreSQL 15+
- Python 3.10+
- Dependencies installed via: pip install -r requirements.txt
- Database initialized (schema, functions, procedures, triggers, seed data)

## Setup Instructions
1. Ensure .env is configured with DB connection.
2. Start the Flask app (python -m backend.app).
3. Open http://localhost:5000 in a browser.

## Pages & Talking Points
### Dashboard
- Stat cards (counts and aggregates from routes and orders).
- Recent orders and status distribution chart.

### Orders
- Create order via modal; shows in pending list.

### Routes
- Assign new route (Greedy); open details to view stops.

### Analytics
- Run comparison; review distance and fairness charts.

## SQL Highlights
- Stored procedures for route assignment.
- fn_driver_efficiency_score use in analytics.
- Index usage; show EXPLAIN ANALYZE.

## Troubleshooting
- Connection: verify .env values, DB running.
- Data: run seed scripts in database/05_seed_data/.
- CORS: set CORS_ORIGINS in environment if needed.

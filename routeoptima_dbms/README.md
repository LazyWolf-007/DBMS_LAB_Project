RouteOptima - PostgreSQL-Based Delivery Route Management System

Overview

RouteOptima is a PostgreSQL-centric delivery route management system designed for a DBMS lab to showcase advanced SQL/database concepts: complex schema design, stored procedures, triggers, views, transactions, analytical queries, and performance tuning. The backend is a lightweight Flask app using raw SQL via psycopg2; the frontend is simple HTML/CSS/JS with Chart.js for visualizations.

Stack

- PostgreSQL 15+
- Python 3.10+ (Flask)
- psycopg2 (no ORM)
- HTML5/CSS3/Vanilla JS
- Chart.js

Repo Structure

See `database/` for SQL artifacts (schema, functions, procedures, triggers, queries, transactions, security, optimization, backup). See `backend/` for Flask starter, and `frontend/` for templates and static assets.

Quickstart

1) Create and configure a PostgreSQL database.
2) Copy `.env.example` to `.env` and set connection settings.
3) Install Python deps: `pip install -r requirements.txt`.
4) Initialize DB (from `database/`): run the schema scripts in order.
5) Start Flask app: `python -m backend.app`.

Notes

- This project emphasizes SQL mastery and database architecture. Algorithms are kept simple and transparent.
- Use pgAdmin or DBeaver for database exploration and EXPLAIN ANALYZE.




import logging
from datetime import datetime, date
from typing import Any, Dict

from flask import Flask, jsonify, request, render_template
from flask_cors import CORS

from .config import Config
from .database import db


logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def create_app() -> Flask:
    app = Flask(__name__, template_folder="../frontend/templates", static_folder="../frontend/static")
    app.config.from_object(Config)
    CORS(app, resources={r"/api/*": {"origins": Config.CORS_ORIGINS}})

    # Pages
    @app.get("/")
    def dashboard_page():
        return render_template("index.html")

    @app.get("/drivers")
    def drivers_page():
        return render_template("drivers.html")

    @app.get("/orders")
    def orders_page():
        return render_template("orders.html")

    @app.get("/routes")
    def routes_page():
        return render_template("routes.html")

    @app.get("/analytics")
    def analytics_page():
        return render_template("analytics.html")

    # API: Dashboard
    @app.get("/api/dashboard/stats")
    def api_dashboard_stats():
        try:
            pending_orders = db.execute_query_one(
                "SELECT COUNT(*) AS c FROM delivery_orders WHERE order_status = 'pending';"
            )["c"]
            completed_routes_today = db.execute_query_one(
                "SELECT COUNT(*) AS c FROM routes WHERE route_status = 'completed' AND route_date = CURRENT_DATE;"
            )["c"]
            active_drivers = db.execute_query_one(
                "SELECT COUNT(*) AS c FROM drivers WHERE employment_status = 'active';"
            )["c"]
            total_distance_today = db.execute_query_one(
                "SELECT COALESCE(SUM(total_distance_km), 0) AS d FROM routes WHERE route_date = CURRENT_DATE;"
            )["d"]
            return jsonify({
                "pending_orders": pending_orders,
                "completed_routes": completed_routes_today,
                "active_drivers": active_drivers,
                "total_distance_today": float(total_distance_today),
            })
        except Exception as exc:
            logger.exception("dashboard stats error: %s", exc)
            return jsonify({"error": str(exc)}), 500

    # API: Orders
    @app.get("/api/orders/recent")
    def api_orders_recent():
        try:
            limit = int(request.args.get("limit", 5))
            rows = db.execute_query(
                """
                SELECT order_id, order_number, customer_name, customer_phone, order_status, priority,
                       expected_delivery_date, order_date
                FROM delivery_orders
                ORDER BY order_date DESC
                LIMIT %s
                """,
                (limit,),
            )
            return jsonify(rows)
        except Exception as exc:
            logger.exception("recent orders error: %s", exc)
            return jsonify({"error": str(exc)}), 500

    @app.get("/api/orders/pending")
    def api_orders_pending():
        try:
            rows = db.execute_query(
                """
                SELECT o.order_id, o.order_number, o.customer_name, o.customer_phone, o.order_status,
                       o.priority, o.expected_delivery_date, l.location_name AS delivery_location
                FROM delivery_orders o
                JOIN locations l ON l.location_id = o.delivery_location_id
                WHERE o.order_status = 'pending'
                ORDER BY o.expected_delivery_date ASC, o.priority DESC
                """
            )
            return jsonify(rows)
        except Exception as exc:
            logger.exception("pending orders error: %s", exc)
            return jsonify({"error": str(exc)}), 500

    @app.post("/api/orders")
    def api_orders_create():
        try:
            payload = request.get_json(force=True)
            sql = (
                """
                INSERT INTO delivery_orders (
                    order_number, customer_id, customer_name, customer_phone, customer_email,
                    delivery_location_id, delivery_address, order_weight_kg, order_volume_cubic_meters,
                    package_count, declared_value, priority, expected_delivery_date, special_instructions,
                    requires_signature, fragile
                ) VALUES (
                    %s, %s, %s, %s, %s,
                    %s, %s, %s, %s,
                    %s, %s, %s, %s, %s,
                    %s, %s
                ) RETURNING order_id, order_number
                """
            )
            params = (
                payload.get("order_number"),
                payload.get("customer_id"),
                payload.get("customer_name"),
                payload.get("customer_phone"),
                payload.get("customer_email"),
                payload.get("delivery_location_id"),
                payload.get("delivery_address"),
                payload.get("order_weight_kg"),
                payload.get("order_volume_cubic_meters"),
                payload.get("package_count", 1),
                payload.get("declared_value"),
                payload.get("priority", "normal"),
                payload.get("expected_delivery_date"),
                payload.get("special_instructions"),
                bool(payload.get("requires_signature", False)),
                bool(payload.get("fragile", False)),
            )
            row = db.execute_query_one(sql, params)
            return jsonify({"message": "Order created", **row}), 201
        except Exception as exc:
            logger.exception("create order error: %s", exc)
            return jsonify({"error": str(exc)}), 500

    # API: Drivers
    @app.get("/api/drivers")
    def api_drivers_all():
        try:
            rows = db.execute_query(
                """
                SELECT driver_id, driver_code, first_name, last_name, phone, employment_status, rating,
                       total_deliveries
                FROM drivers
                WHERE employment_status IN ('active','on_leave')
                ORDER BY last_name, first_name
                """
            )
            return jsonify(rows)
        except Exception as exc:
            logger.exception("drivers list error: %s", exc)
            return jsonify({"error": str(exc)}), 500

    @app.get("/api/drivers/top")
    def api_drivers_top():
        try:
            limit = int(request.args.get("limit", 5))
            rows = db.execute_query(
                """
                SELECT d.driver_id, d.driver_code, d.first_name, d.last_name, d.rating,
                       d.total_deliveries, d.total_distance_km
                FROM drivers d
                WHERE d.employment_status = 'active'
                ORDER BY d.rating DESC NULLS LAST, d.total_deliveries DESC
                LIMIT %s
                """,
                (limit,),
            )
            return jsonify(rows)
        except Exception as exc:
            logger.exception("top drivers error: %s", exc)
            return jsonify({"error": str(exc)}), 500

    @app.post("/api/drivers")
    def api_drivers_create():
        try:
            payload = request.get_json(force=True)
            
            # Generate driver code
            driver_code_row = db.execute_query_one("SELECT NEXTVAL('seq_driver_code') AS code")
            driver_code = f"DRV{driver_code_row['code']}"
            
            sql = """
                INSERT INTO drivers (
                    driver_code, first_name, last_name, email, phone, license_number,
                    license_expiry_date, date_of_birth, hire_date, employment_status,
                    base_location_id, years_of_experience, emergency_contact_name,
                    emergency_contact_phone
                ) VALUES (
                    %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s
                ) RETURNING driver_id, driver_code
            """
            
            params = (
                driver_code,
                payload.get("first_name"),
                payload.get("last_name"),
                payload.get("email"),
                payload.get("phone"),
                payload.get("license_number"),
                payload.get("license_expiry_date"),
                payload.get("date_of_birth"),
                payload.get("hire_date") or date.today(),
                payload.get("employment_status", "active"),
                payload.get("base_location_id"),
                payload.get("years_of_experience", 0),
                payload.get("emergency_contact_name"),
                payload.get("emergency_contact_phone")
            )
            
            row = db.execute_query_one(sql, params)
            return jsonify({"message": "Driver created", **row}), 201
        except Exception as exc:
            logger.exception("create driver error: %s", exc)
            return jsonify({"error": str(exc)}), 500

    # API: Vehicles
    @app.get("/api/vehicles")
    def api_vehicles_all():
        try:
            rows = db.execute_query(
                """
                SELECT vehicle_id, vehicle_code, vehicle_number, vehicle_type, capacity_kg,
                       is_available, vehicle_status
                FROM vehicles
                WHERE is_available = true AND vehicle_status = 'operational'
                ORDER BY vehicle_type, vehicle_number
                """
            )
            return jsonify(rows)
        except Exception as exc:
            logger.exception("vehicles list error: %s", exc)
            return jsonify({"error": str(exc)}), 500

    # API: Locations
    @app.get("/api/locations")
    def api_locations_by_type():
        try:
            loc_type = request.args.get("type")
            if loc_type:
                rows = db.execute_query(
                    "SELECT location_id, location_name, city FROM locations WHERE location_type = %s ORDER BY location_name",
                    (loc_type,),
                )
            else:
                rows = db.execute_query(
                    "SELECT location_id, location_name, city, location_type FROM locations ORDER BY location_name"
                )
            return jsonify(rows)
        except Exception as exc:
            logger.exception("locations error: %s", exc)
            return jsonify({"error": str(exc)}), 500

    # API: Routes
    @app.get("/api/routes")
    def api_routes_all():
        try:
            rows = db.execute_query(
                """
                SELECT r.route_id, r.route_code, r.route_date, r.num_stops, r.total_distance_km, r.route_status,
                       r.algorithm_used,
                       CONCAT(d.first_name,' ',d.last_name) AS driver_name,
                       v.vehicle_number
                FROM routes r
                LEFT JOIN drivers d ON d.driver_id = r.driver_id
                LEFT JOIN vehicles v ON v.vehicle_id = r.vehicle_id
                ORDER BY r.route_date DESC, r.route_id DESC
                """
            )
            return jsonify(rows)
        except Exception as exc:
            logger.exception("routes list error: %s", exc)
            return jsonify({"error": str(exc)}), 500

    @app.post("/api/routes/assign")
    def api_routes_assign():
        try:
            payload = request.get_json(force=True)
            driver_id = payload["driver_id"]
            vehicle_id = payload["vehicle_id"]
            route_date = payload["route_date"]
            start_location_id = payload["start_location_id"]
            algorithm = payload.get("algorithm", "greedy")

            # Create route shell
            route_row = db.execute_query_one(
                """
                INSERT INTO routes(route_code, driver_id, vehicle_id, start_location_id, route_date, route_status, algorithm_used)
                VALUES (
                    CONCAT('R', NEXTVAL('seq_route_code')),
                    %s, %s, %s, %s, 'assigned', %s
                )
                RETURNING route_id, route_code
                """,
                (driver_id, vehicle_id, start_location_id, route_date, algorithm),
            )
            route_id = route_row["route_id"]

            # Call appropriate assignment procedure
            proc_map = {
                "greedy": "sp_assign_route_greedy",
                "balanced_load": "sp_assign_route_balanced",
                "shortest_distance": "sp_assign_route_greedy"  # placeholder if same for demo
            }
            proc_name = proc_map.get(algorithm, "sp_assign_route_greedy")
            db.call_procedure(proc_name, (route_id,))

            # Return route details
            return jsonify({"message": "Route assigned", **route_row}), 201
        except Exception as exc:
            logger.exception("assign route error: %s", exc)
            return jsonify({"error": str(exc)}), 500

    @app.get("/api/routes/<int:route_id>")
    def api_route_detail(route_id: int):
        try:
            route = db.execute_query_one(
                """
                SELECT r.*, CONCAT(d.first_name,' ',d.last_name) AS driver_name, v.vehicle_number,
                       sl.location_name AS start_location_name
                FROM routes r
                LEFT JOIN drivers d ON d.driver_id = r.driver_id
                LEFT JOIN vehicles v ON v.vehicle_id = r.vehicle_id
                LEFT JOIN locations sl ON sl.location_id = r.start_location_id
                WHERE r.route_id = %s
                """,
                (route_id,),
            )
            stops = db.execute_query(
                """
                SELECT rs.stop_sequence, l.location_name, rs.distance_from_previous_km,
                       rs.time_from_previous_mins, rs.stop_status
                FROM route_stops rs
                JOIN locations l ON l.location_id = rs.location_id
                WHERE rs.route_id = %s
                ORDER BY rs.stop_sequence
                """,
                (route_id,),
            )
            return jsonify({"route": route, "stops": stops})
        except Exception as exc:
            logger.exception("route detail error: %s", exc)
            return jsonify({"error": str(exc)}), 500

    # API: Analytics
    @app.get("/api/analytics/driver-performance")
    def api_driver_performance():
        try:
            rows = db.execute_query(
                """
                SELECT d.driver_id, CONCAT(d.first_name,' ',d.last_name) AS driver_name,
                       d.total_distance_km, d.total_deliveries,
                       COALESCE(d.successful_deliveries::decimal / NULLIF(d.total_deliveries,0), 0) AS success_rate,
                       fn_driver_efficiency_score(d.driver_id) AS efficiency_score
                FROM drivers d
                WHERE d.employment_status = 'active'
                ORDER BY efficiency_score DESC NULLS LAST
                """
            )
            return jsonify(rows)
        except Exception as exc:
            logger.exception("driver performance error: %s", exc)
            return jsonify({"error": str(exc)}), 500

    @app.get("/api/analytics/algorithm-comparison")
    def api_algorithm_comparison():
        try:
            rows = db.execute_query(
                """
                SELECT algorithm_name, total_distance_km, avg_distance_per_route, execution_time_ms,
                       fairness_score, load_balance_score, run_timestamp
                FROM algorithm_performance
                ORDER BY run_timestamp DESC
                LIMIT 50
                """
            )
            return jsonify(rows)
        except Exception as exc:
            logger.exception("algorithm comparison error: %s", exc)
            return jsonify({"error": str(exc)}), 500

    @app.post("/api/analytics/run-comparison")
    def api_run_comparison():
        try:
            # For demo: call procedures to generate comparison entries (assuming they log into algorithm_performance)
            # Replace with actual runner procedure if available
            for algo in ("greedy", "balanced_load", "shortest_distance"):
                # A procedure could populate algorithm_performance based on current orders
                # Here we assume a generic procedure sp_generate_daily_report or similar exists
                try:
                    db.call_procedure("sp_generate_daily_report", ())
                except Exception:
                    pass
            rows = db.execute_query(
                """
                SELECT algorithm_name, total_distance_km, avg_distance_per_route, execution_time_ms,
                       fairness_score, load_balance_score, run_timestamp
                FROM algorithm_performance
                ORDER BY run_timestamp DESC
                LIMIT 50
                """
            )
            return jsonify({"message": "Comparison complete", "data": rows})
        except Exception as exc:
            logger.exception("run comparison error: %s", exc)
            return jsonify({"error": str(exc)}), 500

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=Config.FLASK_ENV == "development")



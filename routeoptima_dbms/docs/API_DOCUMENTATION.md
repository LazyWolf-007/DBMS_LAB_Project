# API Documentation

Base URL: /

## Pages
- GET / — Render dashboard (index.html)
- GET /drivers — Drivers page
- GET /orders — Orders page
- GET /routes — Routes page
- GET /analytics — Analytics page

## Dashboard
- GET /api/dashboard/stats
  - Response: { pending_orders, completed_routes, active_drivers, total_distance_today }
- GET /api/orders/recent?limit=5
  - Response: array of recent orders

## Orders
- GET /api/orders/pending
  - Response: array of pending orders with location
- POST /api/orders
  - Body: { order_number, customer_id, customer_name, customer_phone, customer_email, delivery_location_id, delivery_address, order_weight_kg, order_volume_cubic_meters, package_count, declared_value, priority, expected_delivery_date, special_instructions, requires_signature, fragile }
  - Response: { message, order_id, order_number }

## Drivers
- GET /api/drivers
  - Response: array of active/on_leave drivers
- GET /api/drivers/top?limit=5
  - Response: array of top drivers

## Vehicles
- GET /api/vehicles
  - Response: array of available operational vehicles

## Locations
- GET /api/locations?type=warehouse
  - Response: array filtered by type (or all when missing)

## Routes
- GET /api/routes
  - Response: array of routes with driver and vehicle info
- POST /api/routes/assign
  - Body: { driver_id, vehicle_id, route_date, start_location_id, algorithm }
  - Action: Inserts route, calls procedure sp_assign_route_greedy|sp_assign_route_balanced|...
  - Response: { message, route_id, route_code }
- GET /api/routes/:id
  - Response: { route, stops }

## Analytics
- GET /api/analytics/driver-performance
  - Uses fn_driver_efficiency_score(driver_id)
  - Response: driver metrics
- GET /api/analytics/algorithm-comparison
  - Response: recent rows from algorithm_performance
- POST /api/analytics/run-comparison
  - Action: runs comparison procedures and returns latest data

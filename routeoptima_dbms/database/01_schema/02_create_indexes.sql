-- =============================================================================
-- RouteOptima - Index Definitions
-- Purpose: Optimize query performance with strategic indexes
-- =============================================================================

-- Locations Table Indexes
CREATE INDEX idx_locations_type ON locations(location_type) WHERE is_active = true;
CREATE INDEX idx_locations_city ON locations(city);
CREATE INDEX idx_locations_coords ON locations(latitude, longitude);
CREATE INDEX idx_locations_active ON locations(is_active);

-- Customers Table Indexes
CREATE INDEX idx_customers_phone ON customers(phone);
CREATE INDEX idx_customers_type ON customers(customer_type);
CREATE INDEX idx_customers_active ON customers(is_active) WHERE is_active = true;

-- Drivers Table Indexes
CREATE INDEX idx_drivers_status ON drivers(employment_status) WHERE employment_status = 'active';
CREATE INDEX idx_drivers_rating ON drivers(rating DESC) WHERE employment_status = 'active';
CREATE INDEX idx_drivers_base_location ON drivers(base_location_id);
CREATE INDEX idx_drivers_code ON drivers(driver_code);
CREATE INDEX idx_drivers_name ON drivers(last_name, first_name);

-- Driver Performance Metrics Indexes
CREATE INDEX idx_driver_perf_driver_date ON driver_performance_metrics(driver_id, metric_date DESC);
CREATE INDEX idx_driver_perf_date ON driver_performance_metrics(metric_date DESC);

-- Vehicles Table Indexes
CREATE INDEX idx_vehicles_status ON vehicles(vehicle_status) WHERE is_available = true;
CREATE INDEX idx_vehicles_type ON vehicles(vehicle_type);
CREATE INDEX idx_vehicles_driver ON vehicles(current_driver_id);
CREATE INDEX idx_vehicles_available ON vehicles(is_available) WHERE is_available = true;

-- Vehicle Maintenance Indexes
CREATE INDEX idx_maintenance_vehicle ON vehicle_maintenance(vehicle_id, maintenance_date DESC);
CREATE INDEX idx_maintenance_date ON vehicle_maintenance(maintenance_date DESC);

-- Distance Cache Indexes
CREATE INDEX idx_distance_from_to ON distance_cache(from_location_id, to_location_id);
CREATE INDEX idx_distance_to_from ON distance_cache(to_location_id, from_location_id);
CREATE INDEX idx_distance_km ON distance_cache(distance_km);

-- Routes Table Indexes
CREATE INDEX idx_routes_date ON routes(route_date DESC);
CREATE INDEX idx_routes_driver ON routes(driver_id, route_date DESC);
CREATE INDEX idx_routes_vehicle ON routes(vehicle_id, route_date DESC);
CREATE INDEX idx_routes_status ON routes(route_status, route_date DESC);
CREATE INDEX idx_routes_algorithm ON routes(algorithm_used);
CREATE INDEX idx_routes_code ON routes(route_code);
CREATE INDEX idx_routes_priority ON routes(priority, route_date);

-- Delivery Orders Indexes
CREATE INDEX idx_orders_status ON delivery_orders(order_status);
CREATE INDEX idx_orders_date ON delivery_orders(order_date DESC);
CREATE INDEX idx_orders_customer ON delivery_orders(customer_id);
CREATE INDEX idx_orders_location ON delivery_orders(delivery_location_id);
CREATE INDEX idx_orders_expected_date ON delivery_orders(expected_delivery_date);
CREATE INDEX idx_orders_number ON delivery_orders(order_number);
CREATE INDEX idx_orders_priority ON delivery_orders(priority, order_date);
CREATE INDEX idx_orders_pending ON delivery_orders(order_status) WHERE order_status = 'pending';

-- Route Stops Indexes
CREATE INDEX idx_route_stops_route ON route_stops(route_id, stop_sequence);
CREATE INDEX idx_route_stops_order ON route_stops(order_id);
CREATE INDEX idx_route_stops_status ON route_stops(stop_status);
CREATE INDEX idx_route_stops_route_status ON route_stops(route_id, stop_status);

-- Algorithm Performance Indexes
CREATE INDEX idx_algo_perf_name ON algorithm_performance(algorithm_name, run_timestamp DESC);
CREATE INDEX idx_algo_perf_timestamp ON algorithm_performance(run_timestamp DESC);

-- Audit Log Indexes
CREATE INDEX idx_audit_table_time ON audit_log(table_name, changed_at DESC);
CREATE INDEX idx_audit_user ON audit_log(changed_by, changed_at DESC);
CREATE INDEX idx_audit_operation ON audit_log(operation, changed_at DESC);

-- Composite Indexes for Complex Queries
CREATE INDEX idx_routes_driver_status_date ON routes(driver_id, route_status, route_date DESC);
CREATE INDEX idx_orders_status_date_priority ON delivery_orders(order_status, expected_delivery_date, priority);
CREATE INDEX idx_route_stops_route_completed ON route_stops(route_id, stop_status) WHERE stop_status = 'completed';

COMMENT ON INDEX idx_locations_coords IS 'Supports geographical proximity queries';
COMMENT ON INDEX idx_distance_from_to IS 'Primary index for route distance lookups';
COMMENT ON INDEX idx_routes_driver_status_date IS 'Composite index for driver performance queries';




-- =============================================================================
-- RouteOptima Database Schema
-- DBMS Lab Project - Complete Table Definitions
-- =============================================================================

-- Drop existing tables (in reverse order of dependencies)
DROP TABLE IF EXISTS audit_log CASCADE;
DROP TABLE IF EXISTS algorithm_performance CASCADE;
DROP TABLE IF EXISTS route_stops CASCADE;
DROP TABLE IF EXISTS delivery_orders CASCADE;
DROP TABLE IF EXISTS routes CASCADE;
DROP TABLE IF EXISTS distance_cache CASCADE;
DROP TABLE IF EXISTS vehicle_maintenance CASCADE;
DROP TABLE IF EXISTS vehicles CASCADE;
DROP TABLE IF EXISTS driver_performance_metrics CASCADE;
DROP TABLE IF EXISTS drivers CASCADE;
DROP TABLE IF EXISTS customers CASCADE;
DROP TABLE IF EXISTS locations CASCADE;

-- =============================================================================
-- Table: locations
-- Purpose: Store all geographical locations (warehouses, hubs, delivery points)
-- =============================================================================
CREATE TABLE locations (
    location_id SERIAL PRIMARY KEY,
    location_name VARCHAR(100) NOT NULL,
    location_code VARCHAR(20) UNIQUE NOT NULL,
    address TEXT,
    city VARCHAR(50) NOT NULL,
    state VARCHAR(50) NOT NULL,
    postal_code VARCHAR(10),
    country VARCHAR(50) DEFAULT 'India',
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    location_type VARCHAR(20) NOT NULL CHECK (location_type IN ('warehouse', 'delivery_point', 'hub', 'customer')),
    is_active BOOLEAN DEFAULT true,
    operating_hours VARCHAR(50),
    contact_phone VARCHAR(15),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(50) DEFAULT CURRENT_USER
);

COMMENT ON TABLE locations IS 'Stores all geographical locations including warehouses, hubs, and delivery points';
COMMENT ON COLUMN locations.location_type IS 'Type of location: warehouse (origin), delivery_point (destination), hub (intermediate)';

-- =============================================================================
-- Table: customers
-- Purpose: Store customer information
-- =============================================================================
CREATE TABLE customers (
    customer_id SERIAL PRIMARY KEY,
    customer_name VARCHAR(100) NOT NULL,
    customer_code VARCHAR(20) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE,
    phone VARCHAR(15) NOT NULL,
    alternate_phone VARCHAR(15),
    default_location_id INT REFERENCES locations(location_id),
    customer_type VARCHAR(20) CHECK (customer_type IN ('individual', 'business', 'enterprise')),
    credit_limit DECIMAL(10, 2) DEFAULT 0,
    outstanding_balance DECIMAL(10, 2) DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    registration_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE customers IS 'Customer master data with contact and credit information';

-- =============================================================================
-- Table: drivers
-- Purpose: Driver information and credentials
-- =============================================================================
CREATE TABLE drivers (
    driver_id SERIAL PRIMARY KEY,
    driver_code VARCHAR(20) UNIQUE NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(15) NOT NULL,
    license_number VARCHAR(20) UNIQUE NOT NULL,
    license_expiry_date DATE NOT NULL,
    date_of_birth DATE NOT NULL,
    hire_date DATE NOT NULL DEFAULT CURRENT_DATE,
    employment_status VARCHAR(20) DEFAULT 'active' CHECK (employment_status IN ('active', 'inactive', 'on_leave', 'suspended', 'terminated')),
    base_location_id INT REFERENCES locations(location_id),
    rating DECIMAL(3, 2) CHECK (rating >= 0 AND rating <= 5),
    total_deliveries INT DEFAULT 0,
    successful_deliveries INT DEFAULT 0,
    failed_deliveries INT DEFAULT 0,
    total_distance_km DECIMAL(12, 2) DEFAULT 0,
    years_of_experience INT,
    emergency_contact_name VARCHAR(100),
    emergency_contact_phone VARCHAR(15),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE drivers IS 'Driver master data with performance tracking';
COMMENT ON COLUMN drivers.rating IS 'Driver rating from 0 to 5 based on customer feedback';

-- =============================================================================
-- Table: driver_performance_metrics
-- Purpose: Detailed performance tracking for drivers
-- =============================================================================
CREATE TABLE driver_performance_metrics (
    metric_id SERIAL PRIMARY KEY,
    driver_id INT REFERENCES drivers(driver_id) ON DELETE CASCADE,
    metric_date DATE NOT NULL,
    routes_completed INT DEFAULT 0,
    deliveries_completed INT DEFAULT 0,
    deliveries_failed INT DEFAULT 0,
    total_distance_km DECIMAL(10, 2) DEFAULT 0,
    total_duration_hours DECIMAL(8, 2) DEFAULT 0,
    fuel_consumed_liters DECIMAL(8, 2),
    revenue_generated DECIMAL(10, 2) DEFAULT 0,
    customer_ratings_received INT DEFAULT 0,
    average_rating DECIMAL(3, 2),
    complaints_received INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(driver_id, metric_date)
);

COMMENT ON TABLE driver_performance_metrics IS 'Daily performance metrics for each driver';

-- =============================================================================
-- Table: vehicles
-- Purpose: Fleet management and vehicle information
-- =============================================================================
CREATE TABLE vehicles (
    vehicle_id SERIAL PRIMARY KEY,
    vehicle_number VARCHAR(20) UNIQUE NOT NULL,
    vehicle_code VARCHAR(20) UNIQUE NOT NULL,
    vehicle_type VARCHAR(30) NOT NULL CHECK (vehicle_type IN ('bike', 'van', 'truck', 'car', 'tempo')),
    make VARCHAR(50),
    model VARCHAR(50),
    year_of_manufacture INT,
    capacity_kg DECIMAL(8, 2) NOT NULL,
    capacity_cubic_meters DECIMAL(8, 2),
    fuel_type VARCHAR(20) NOT NULL CHECK (fuel_type IN ('petrol', 'diesel', 'electric', 'hybrid', 'cng')),
    fuel_efficiency_kmpl DECIMAL(5, 2),
    cost_per_km DECIMAL(6, 2) NOT NULL,
    fixed_cost_per_day DECIMAL(8, 2) DEFAULT 0,
    current_driver_id INT REFERENCES drivers(driver_id) ON DELETE SET NULL,
    registration_number VARCHAR(20) UNIQUE NOT NULL,
    insurance_expiry_date DATE,
    last_service_date DATE,
    next_service_due_date DATE,
    current_odometer_km DECIMAL(10, 2) DEFAULT 0,
    is_available BOOLEAN DEFAULT true,
    vehicle_status VARCHAR(20) DEFAULT 'operational' CHECK (
        vehicle_status IN ('operational', 'under_maintenance', 'out_of_service', 'retired')
    ),
    base_location_id INT REFERENCES locations(location_id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE vehicles IS 'Vehicle fleet master data with maintenance tracking';
COMMENT ON COLUMN vehicles.cost_per_km IS 'Variable cost per kilometer (fuel + wear)';

-- =============================================================================
-- Table: vehicle_maintenance
-- Purpose: Track vehicle maintenance history
-- =============================================================================
CREATE TABLE vehicle_maintenance (
    maintenance_id SERIAL PRIMARY KEY,
    vehicle_id INT REFERENCES vehicles(vehicle_id) ON DELETE CASCADE,
    maintenance_date DATE NOT NULL,
    maintenance_type VARCHAR(50) NOT NULL CHECK (
        maintenance_type IN ('routine_service', 'repair', 'inspection', 'tire_change', 'oil_change', 'emergency')
    ),
    description TEXT,
    cost DECIMAL(10, 2),
    odometer_reading_km DECIMAL(10, 2),
    next_service_km DECIMAL(10, 2),
    service_center VARCHAR(100),
    performed_by VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE vehicle_maintenance IS 'Complete maintenance history for all vehicles';

-- =============================================================================
-- Table: distance_cache
-- Purpose: Pre-calculated distances between locations for performance
-- =============================================================================
CREATE TABLE distance_cache (
    distance_id SERIAL PRIMARY KEY,
    from_location_id INT REFERENCES locations(location_id) ON DELETE CASCADE,
    to_location_id INT REFERENCES locations(location_id) ON DELETE CASCADE,
    distance_km DECIMAL(8, 2) NOT NULL CHECK (distance_km >= 0),
    estimated_time_mins INT NOT NULL CHECK (estimated_time_mins >= 0),
    route_quality VARCHAR(20) DEFAULT 'good' CHECK (route_quality IN ('excellent', 'good', 'average', 'poor')),
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(from_location_id, to_location_id),
    CHECK (from_location_id != to_location_id)
);

COMMENT ON TABLE distance_cache IS 'Pre-calculated distance matrix for quick route calculations';
COMMENT ON COLUMN distance_cache.route_quality IS 'Road quality indicator affecting delivery time';

-- =============================================================================
-- Table: routes
-- Purpose: Main route/trip information
-- =============================================================================
CREATE TABLE routes (
    route_id SERIAL PRIMARY KEY,
    route_code VARCHAR(30) UNIQUE NOT NULL,
    route_name VARCHAR(100),
    driver_id INT REFERENCES drivers(driver_id),
    vehicle_id INT REFERENCES vehicles(vehicle_id),
    start_location_id INT REFERENCES locations(location_id) NOT NULL,
    end_location_id INT REFERENCES locations(location_id),
    route_date DATE NOT NULL,
    planned_start_time TIMESTAMP,
    actual_start_time TIMESTAMP,
    planned_end_time TIMESTAMP,
    actual_end_time TIMESTAMP,
    total_distance_km DECIMAL(10, 2) DEFAULT 0,
    estimated_duration_mins INT,
    actual_duration_mins INT,
    total_cost DECIMAL(10, 2) DEFAULT 0,
    fuel_cost DECIMAL(10, 2) DEFAULT 0,
    toll_charges DECIMAL(10, 2) DEFAULT 0,
    other_expenses DECIMAL(10, 2) DEFAULT 0,
    route_status VARCHAR(20) DEFAULT 'planned' CHECK (
        route_status IN ('planned', 'assigned', 'in_progress', 'completed', 'cancelled', 'delayed')
    ),
    algorithm_used VARCHAR(30) CHECK (
        algorithm_used IN ('greedy', 'balanced_load', 'shortest_distance', 'manual', 'ai_optimized')
    ),
    num_stops INT DEFAULT 0,
    num_completed_stops INT DEFAULT 0,
    priority VARCHAR(20) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(50) DEFAULT CURRENT_USER
);

COMMENT ON TABLE routes IS 'Master route/trip information linking drivers, vehicles, and locations';
COMMENT ON COLUMN routes.algorithm_used IS 'Algorithm used to optimize this route';

-- =============================================================================
-- Table: delivery_orders
-- Purpose: Individual delivery orders
-- =============================================================================
CREATE TABLE delivery_orders (
    order_id SERIAL PRIMARY KEY,
    order_number VARCHAR(30) UNIQUE NOT NULL,
    customer_id INT REFERENCES customers(customer_id),
    customer_name VARCHAR(100) NOT NULL,
    customer_phone VARCHAR(15) NOT NULL,
    customer_email VARCHAR(100),
    delivery_location_id INT REFERENCES locations(location_id) NOT NULL,
    delivery_address TEXT NOT NULL,
    order_weight_kg DECIMAL(8, 2) CHECK (order_weight_kg > 0),
    order_volume_cubic_meters DECIMAL(8, 2),
    package_count INT DEFAULT 1,
    declared_value DECIMAL(10, 2),
    priority VARCHAR(20) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expected_delivery_date DATE NOT NULL,
    actual_delivery_date TIMESTAMP,
    time_window_start TIME,
    time_window_end TIME,
    order_status VARCHAR(30) DEFAULT 'pending' CHECK (
        order_status IN ('pending', 'assigned', 'picked', 'in_transit', 'out_for_delivery', 
                         'delivered', 'failed', 'cancelled', 'returned')
    ),
    payment_status VARCHAR(20) DEFAULT 'pending' CHECK (
        payment_status IN ('pending', 'cod', 'prepaid', 'failed', 'refunded')
    ),
    delivery_charge DECIMAL(8, 2),
    special_instructions TEXT,
    requires_signature BOOLEAN DEFAULT false,
    fragile BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE delivery_orders IS 'Individual delivery orders from customers';
COMMENT ON COLUMN delivery_orders.time_window_start IS 'Preferred delivery start time';

-- =============================================================================
-- Table: route_stops
-- Purpose: Junction table linking routes and orders (sequence of deliveries)
-- =============================================================================
CREATE TABLE route_stops (
    stop_id SERIAL PRIMARY KEY,
    route_id INT REFERENCES routes(route_id) ON DELETE CASCADE,
    order_id INT REFERENCES delivery_orders(order_id) ON DELETE CASCADE,
    stop_sequence INT NOT NULL CHECK (stop_sequence > 0),
    location_id INT REFERENCES locations(location_id),
    planned_arrival_time TIMESTAMP,
    actual_arrival_time TIMESTAMP,
    planned_departure_time TIMESTAMP,
    actual_departure_time TIMESTAMP,
    distance_from_previous_km DECIMAL(8, 2) DEFAULT 0,
    time_from_previous_mins INT DEFAULT 0,
    stop_duration_mins INT,
    stop_status VARCHAR(20) DEFAULT 'pending' CHECK (
        stop_status IN ('pending', 'skipped', 'arrived', 'in_progress', 'completed', 'failed')
    ),
    failure_reason TEXT,
    customer_signature TEXT,
    delivery_photo_url TEXT,
    customer_rating INT CHECK (customer_rating BETWEEN 1 AND 5),
    customer_feedback TEXT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(route_id, stop_sequence),
    UNIQUE(route_id, order_id)
);

COMMENT ON TABLE route_stops IS 'Sequence of delivery stops for each route';
COMMENT ON COLUMN route_stops.stop_sequence IS 'Order of visit (1 = first stop)';

-- =============================================================================
-- Table: algorithm_performance
-- Purpose: Track performance of different route optimization algorithms
-- =============================================================================
CREATE TABLE algorithm_performance (
    performance_id SERIAL PRIMARY KEY,
    algorithm_name VARCHAR(30) NOT NULL,
    num_orders INT NOT NULL,
    num_drivers INT NOT NULL,
    num_vehicles INT NOT NULL,
    execution_time_ms INT NOT NULL,
    total_distance_km DECIMAL(10, 2),
    total_cost DECIMAL(10, 2),
    avg_distance_per_route DECIMAL(10, 2),
    max_distance_route DECIMAL(10, 2),
    min_distance_route DECIMAL(10, 2),
    fairness_score DECIMAL(5, 4) CHECK (fairness_score BETWEEN 0 AND 1),
    load_balance_score DECIMAL(5, 4) CHECK (load_balance_score BETWEEN 0 AND 1),
    route_efficiency_score DECIMAL(5, 4),
    run_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    parameters JSONB
);

COMMENT ON TABLE algorithm_performance IS 'Performance metrics for comparing route optimization algorithms';
COMMENT ON COLUMN algorithm_performance.fairness_score IS '1 = perfectly balanced, 0 = extremely unbalanced';

-- =============================================================================
-- Table: audit_log
-- Purpose: Comprehensive audit trail for all critical operations
-- =============================================================================
CREATE TABLE audit_log (
    log_id SERIAL PRIMARY KEY,
    table_name VARCHAR(50) NOT NULL,
    operation VARCHAR(10) NOT NULL CHECK (operation IN ('INSERT', 'UPDATE', 'DELETE')),
    record_id INT,
    old_values JSONB,
    new_values JSONB,
    changed_by VARCHAR(50) NOT NULL DEFAULT CURRENT_USER,
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address INET,
    application VARCHAR(50),
    session_id VARCHAR(100)
);

COMMENT ON TABLE audit_log IS 'Complete audit trail for all database changes';

-- =============================================================================
-- Create Sequences for Custom ID Generation
-- =============================================================================

CREATE SEQUENCE seq_route_code START 1000;
CREATE SEQUENCE seq_order_number START 10000;
CREATE SEQUENCE seq_driver_code START 100;
CREATE SEQUENCE seq_vehicle_code START 500;




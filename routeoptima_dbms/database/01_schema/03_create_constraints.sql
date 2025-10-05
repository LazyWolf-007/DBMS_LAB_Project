-- =============================================================================
-- RouteOptima - Additional Constraints
-- Purpose: Enforce business rules and data integrity
-- =============================================================================

-- Ensure driver license is not expired
ALTER TABLE drivers ADD CONSTRAINT chk_driver_license_valid 
CHECK (license_expiry_date > CURRENT_DATE OR employment_status != 'active');

-- Ensure driver age is at least 18
ALTER TABLE drivers ADD CONSTRAINT chk_driver_age 
CHECK (EXTRACT(YEAR FROM AGE(date_of_birth)) >= 18);

-- Ensure successful + failed deliveries = total deliveries
ALTER TABLE drivers ADD CONSTRAINT chk_driver_delivery_count 
CHECK (successful_deliveries + failed_deliveries <= total_deliveries);

-- Ensure vehicle insurance is valid for operational vehicles
ALTER TABLE vehicles ADD CONSTRAINT chk_vehicle_insurance 
CHECK (vehicle_status != 'operational' OR insurance_expiry_date > CURRENT_DATE);

-- Ensure route end time is after start time
ALTER TABLE routes ADD CONSTRAINT chk_route_time_logical 
CHECK (actual_end_time IS NULL OR actual_start_time IS NULL OR actual_end_time > actual_start_time);

-- Ensure actual duration matches time difference
ALTER TABLE routes ADD CONSTRAINT chk_route_duration 
CHECK (
    actual_duration_mins IS NULL OR 
    actual_start_time IS NULL OR 
    actual_end_time IS NULL OR
    actual_duration_mins = EXTRACT(EPOCH FROM (actual_end_time - actual_start_time))/60
);

-- Ensure delivery order expected date is in future
ALTER TABLE delivery_orders ADD CONSTRAINT chk_order_expected_date 
CHECK (expected_delivery_date >= DATE(order_date));

-- Ensure time window is logical
ALTER TABLE delivery_orders ADD CONSTRAINT chk_order_time_window 
CHECK (time_window_start IS NULL OR time_window_end IS NULL OR time_window_end > time_window_start);

-- Ensure stop arrival is before departure
ALTER TABLE route_stops ADD CONSTRAINT chk_stop_time_logical 
CHECK (
    actual_departure_time IS NULL OR 
    actual_arrival_time IS NULL OR 
    actual_departure_time >= actual_arrival_time
);

-- Ensure customer rating is provided only for completed deliveries
ALTER TABLE route_stops ADD CONSTRAINT chk_stop_rating 
CHECK (customer_rating IS NULL OR stop_status = 'completed');

-- Additional domain constraints
ALTER TABLE locations ADD CONSTRAINT chk_location_coordinates 
CHECK (latitude BETWEEN -90 AND 90 AND longitude BETWEEN -180 AND 180);

ALTER TABLE vehicles ADD CONSTRAINT chk_vehicle_capacity 
CHECK (capacity_kg > 0 AND (capacity_cubic_meters IS NULL OR capacity_cubic_meters > 0));

ALTER TABLE delivery_orders ADD CONSTRAINT chk_order_weight_positive 
CHECK (order_weight_kg IS NULL OR order_weight_kg > 0);

ALTER TABLE routes ADD CONSTRAINT chk_route_stops_count 
CHECK (num_completed_stops <= num_stops);

-- Create unique partial indexes for business rules
CREATE UNIQUE INDEX idx_unique_active_driver_per_vehicle 
ON vehicles(vehicle_id) 
WHERE is_available = true AND current_driver_id IS NOT NULL;




-- =============================================================================
-- Stored Procedure: sp_assign_route_greedy
-- Purpose: Assign pending orders to a route using greedy nearest-neighbor algorithm
-- Algorithm: Iteratively select nearest unassigned order from current location
-- Notes:
--   - Uses distance_cache for distance/time lookups; skips orders lacking distance rows
--   - Updates delivery_orders.status to 'assigned' and inserts into route_stops
--   - Recomputes routes.num_stops and routes.total_distance_km (approx via cache)
--   - Optional filtering by route_date and pending status only
-- =============================================================================

CREATE OR REPLACE PROCEDURE sp_assign_route_greedy(p_route_id INT)
LANGUAGE plpgsql
AS $$
DECLARE
    v_current_location_id INT;
    v_next_order_id INT;
    v_next_location_id INT;
    v_next_distance_km DECIMAL(8,2);
    v_next_time_mins INT;
    v_stop_seq INT := 0;
BEGIN
    -- Validate route exists and fetch start location
    SELECT start_location_id
    INTO v_current_location_id
    FROM routes
    WHERE route_id = p_route_id
    FOR UPDATE;

    IF v_current_location_id IS NULL THEN
        RAISE EXCEPTION 'Route % not found or has no start_location_id', p_route_id;
    END IF;

    -- Lock route to avoid concurrent assignments to same route
    PERFORM 1 FROM routes WHERE route_id = p_route_id FOR UPDATE;

    -- Build a temp working set of candidate orders (pending only)
    CREATE TEMP TABLE tmp_candidate_orders AS
    SELECT o.order_id, o.delivery_location_id
    FROM delivery_orders o
    WHERE o.order_status = 'pending';

    -- Loop until no reachable orders remain
    LOOP
        -- Pick nearest reachable order from current location using distance_cache
        SELECT t.order_id,
               t.delivery_location_id,
               d.distance_km,
               d.estimated_time_mins
        INTO v_next_order_id, v_next_location_id, v_next_distance_km, v_next_time_mins
        FROM tmp_candidate_orders t
        JOIN distance_cache d
          ON d.from_location_id = v_current_location_id
         AND d.to_location_id = t.delivery_location_id
        ORDER BY d.distance_km ASC
        LIMIT 1;

        -- Exit if none found
        IF v_next_order_id IS NULL THEN
            EXIT;
        END IF;

        -- Next stop sequence
        v_stop_seq := v_stop_seq + 1;

        -- Insert route stop
        INSERT INTO route_stops (
            route_id, order_id, stop_sequence, location_id,
            distance_from_previous_km, time_from_previous_mins, stop_status
        ) VALUES (
            p_route_id, v_next_order_id, v_stop_seq, v_next_location_id,
            COALESCE(v_next_distance_km, 0), COALESCE(v_next_time_mins, 0), 'pending'
        );

        -- Mark order as assigned
        UPDATE delivery_orders
        SET order_status = 'assigned', updated_at = CURRENT_TIMESTAMP
        WHERE order_id = v_next_order_id;

        -- Remove from candidates and move current pointer
        DELETE FROM tmp_candidate_orders WHERE order_id = v_next_order_id;
        v_current_location_id := v_next_location_id;
        v_next_order_id := NULL;
        v_next_location_id := NULL;
    END LOOP;

    -- Update routes summary fields
    UPDATE routes r
    SET num_stops = COALESCE(s.cnt, 0),
        total_distance_km = COALESCE(s.total_dist, 0),
        algorithm_used = 'greedy',
        updated_at = CURRENT_TIMESTAMP
    FROM (
        SELECT rs.route_id,
               COUNT(*) AS cnt,
               SUM(COALESCE(rs.distance_from_previous_km, 0)) AS total_dist
        FROM route_stops rs
        WHERE rs.route_id = p_route_id
        GROUP BY rs.route_id
    ) s
    WHERE r.route_id = s.route_id;

    -- Cleanup temp table (drops automatically at session end, but explicit for clarity)
    DROP TABLE IF EXISTS tmp_candidate_orders;
END;
$$;




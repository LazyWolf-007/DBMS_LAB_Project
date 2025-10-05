# RouteOptima Demo Flow

## Setup (2 minutes)
1. Start PostgreSQL
2. Verify database is populated
3. Start Flask app
4. Open browser to localhost:5000

## Demo Script (5 minutes)

### 1. Dashboard Overview (1 min)
- Show real-time statistics
- Explain recent orders table
- Show order status pie chart
- Point out top drivers

### 2. Orders Management (1 min)
- Click "Orders" nav
- Filter by status (pending)
- Click "Add New Order"
- Fill form, submit
- Show order appears in table

### 3. Route Assignment (2 min) ⭐ KEY DEMO
- Click "Routes" nav
- Click "Assign New Route"
- Select driver, vehicle, date, start location
- Select algorithm: Greedy
- Submit and show route created
- Open route details to show stops

### 4. Algorithm Comparison (1 min) ⭐ KEY DEMO
- Click "Analytics" nav
- Click "Run Comparison Test"
- Wait for completion
- Show comparison table
- Highlight which algorithm won in each metric
- Explain fairness score

### 5. Database Backend (30 sec)
- Open pgAdmin
- Show routes table with new data
- Show algorithm_performance table
- Run EXPLAIN ANALYZE on complex query



document.addEventListener('DOMContentLoaded', async function() {
  await loadDashboardStats();
  await loadRecentOrders();
  await loadTopDrivers();
  loadOrderStatusChart();
});

async function loadDashboardStats() {
  setLoading('stats-loading', true);
  try {
    const s = await API.dashboard.getStats();
    document.getElementById('stat-pending-orders').textContent = s.pending_orders;
    document.getElementById('stat-completed-routes').textContent = s.completed_routes;
    document.getElementById('stat-active-drivers').textContent = s.active_drivers;
    document.getElementById('stat-distance-today').textContent = s.total_distance_today.toFixed(1);
  } catch (e) {
    const el = document.getElementById('stats-error');
    el.textContent = e.message;
    el.classList.remove('hidden');
  } finally {
    setLoading('stats-loading', false);
  }
}

async function loadRecentOrders() {
  setLoading('recent-orders-loading', true);
  try {
    const rows = await API.dashboard.getRecentOrders(5);
    const tbody = document.querySelector('#recent-orders-table tbody');
    tbody.innerHTML = '';
    rows.forEach(r => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${r.order_number}</td>
        <td>${r.customer_name}</td>
        <td><span class="badge ${badgeClass(r.order_status)}">${r.order_status}</span></td>
        <td>${r.priority}</td>
        <td>${formatDate(r.expected_delivery_date)}</td>
      `;
      tbody.appendChild(tr);
    });
  } catch (e) {
    const el = document.getElementById('recent-orders-error');
    el.textContent = e.message;
    el.classList.remove('hidden');
  } finally {
    setLoading('recent-orders-loading', false);
  }
}

async function loadTopDrivers() {
  setLoading('top-drivers-loading', true);
  try {
    const rows = await API.drivers.getTop(5);
    const tbody = document.querySelector('#top-drivers-table tbody');
    tbody.innerHTML = '';
    rows.forEach((r, i) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${i + 1}</td>
        <td>${r.first_name} ${r.last_name}</td>
        <td>${r.total_deliveries ?? '-'}</td>
        <td>${Number(r.total_distance_km ?? 0).toFixed(1)}</td>
        <td>${r.rating ?? '-'}</td>
      `;
      tbody.appendChild(tr);
    });
  } catch (e) {
    const el = document.getElementById('top-drivers-error');
    el.textContent = e.message;
    el.classList.remove('hidden');
  } finally {
    setLoading('top-drivers-loading', false);
  }
}

function loadOrderStatusChart() {
  const ctx = document.getElementById('orderStatusChart');
  if (!ctx) return;
  // For demo, fetch counts by status from pending + recent sample (or could add endpoint). Here just a placeholder split using recent.
  // In a full version, add /api/orders/status-summary.
  API.dashboard.getRecentOrders(50).then(rows => {
    const counts = rows.reduce((acc, r) => { acc[r.order_status] = (acc[r.order_status]||0)+1; return acc; }, {});
    const labels = Object.keys(counts);
    const data = Object.values(counts);
    new Chart(ctx, {
      type: 'pie',
      data: {
        labels,
        datasets: [{ data, backgroundColor: ['#2563eb','#10b981','#f59e0b','#ef4444','#7c3aed','#22d3ee'] }]
      },
      options: { responsive: true, plugins: { legend: { position: 'bottom' } } }
    });
  }).catch(()=>{});
}

function badgeClass(status){
  switch((status||'').toLowerCase()){
    case 'pending': return 'pending';
    case 'completed': return 'completed';
    case 'in_progress':
    case 'in-progress':
    case 'in transit':
    case 'in_transit': return 'in-progress';
    case 'failed': return 'failed';
    default: return 'pending';
  }
}



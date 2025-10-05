let comparisonChart = null;
let fairnessChart = null;

document.addEventListener('DOMContentLoaded', async function() {
  await loadComparisonData();
  await loadDriverMetrics();
});

async function loadComparisonData() {
  const data = await API.analytics.getComparison();
  const tbody = document.querySelector('#comparison-table tbody');
  tbody.innerHTML = '';
  data.forEach(r => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${r.algorithm_name}</td>
      <td>${Number(r.total_distance_km||0).toFixed(1)}</td>
      <td>${Number(r.avg_distance_per_route||0).toFixed(1)}</td>
      <td>${r.execution_time_ms||0}</td>
      <td>${Number(r.fairness_score||0).toFixed(3)}</td>
      <td>${Number(r.load_balance_score||0).toFixed(3)}</td>
      <td>${bestFor(r)}</td>
    `;
    tbody.appendChild(tr);
  });

  const labels = data.map(d=>d.algorithm_name);
  const distances = data.map(d=>d.total_distance_km||0);
  const fairness = data.map(d=>d.fairness_score||0);

  createDistanceChart({labels, distances});
  createFairnessChart({labels, fairness});
}

function bestFor(r){
  const d = Number(r.total_distance_km||0);
  const f = Number(r.fairness_score||0);
  if (d < 1 && f < 0.5) return 'Insufficient data';
  if (d <= Math.min(d, 999999) && f >= 0.8) return 'Balanced efficiency';
  if (f >= 0.8) return 'Fair distribution';
  return 'Shortest distance';
}

async function runComparison() {
  setLoading('comparison-status', true);
  showToast('Running algorithm comparison...', 'info');
  try {
    await API.analytics.runComparison();
    showToast('Comparison completed successfully!', 'success');
    await loadComparisonData();
  } catch (error) {
    showToast('Comparison failed: ' + error.message, 'error');
  } finally {
    setLoading('comparison-status', false);
  }
}

function createDistanceChart({labels, distances}){
  const ctx = document.getElementById('distanceChart');
  if (!ctx) return;
  if (comparisonChart) comparisonChart.destroy();
  comparisonChart = new Chart(ctx, {
    type: 'bar',
    data: { labels, datasets: [{ label: 'Total Distance (km)', data: distances, backgroundColor: '#2563eb' }] },
    options: { responsive: true, plugins: { legend: { display:false } } }
  });
}

function createFairnessChart({labels, fairness}){
  const ctx = document.getElementById('fairnessChart');
  if (!ctx) return;
  if (fairnessChart) fairnessChart.destroy();
  fairnessChart = new Chart(ctx, {
    type: 'radar',
    data: { labels, datasets: [{ label: 'Fairness', data: fairness, backgroundColor: 'rgba(16,185,129,.25)', borderColor: '#10b981' }] },
    options: { responsive: true }
  });
}

async function loadDriverMetrics(){
  const rows = await apiCall('/api/analytics/driver-performance');
  const tbody=document.querySelector('#driver-perf-table tbody');
  tbody.innerHTML='';
  rows.forEach(r=>{
    const tr=document.createElement('tr');
    tr.innerHTML=`
      <td>${r.driver_name}</td>
      <td>${Number(r.total_distance_km||0).toFixed(1)}</td>
      <td>${r.total_deliveries||0}</td>
      <td>${(Number(r.success_rate||0)*100).toFixed(1)}%</td>
      <td>${Number(r.efficiency_score||0).toFixed(3)}</td>
    `;
    tbody.appendChild(tr);
  });
}



let drivers = [];
let vehicles = [];
let locations = [];
let routesAll = [];

document.addEventListener('DOMContentLoaded', async function() {
  await loadRoutes();
  await loadDrivers();
  await loadVehicles();
  await loadLocations();
  document.getElementById('assign-route-form').addEventListener('submit', handleAssignRoute);
  document.getElementById('route-status-filter').addEventListener('change', filterRoutes);
  document.getElementById('route-date-filter').addEventListener('change', filterRoutes);
});

async function loadRoutes() {
  setLoading('routes-loading', true);
  try {
    routesAll = await API.routes.getAll();
    renderRoutes(routesAll);
  } catch (e) {
    const el = document.getElementById('routes-error'); el.textContent=e.message; el.classList.remove('hidden');
  } finally { setLoading('routes-loading', false); }
}

function renderRoutes(list){
  const tbody=document.querySelector('#routes-table tbody');
  tbody.innerHTML='';
  list.forEach(r=>{
    const tr=document.createElement('tr');
    tr.innerHTML=`
      <td>${r.route_code}</td>
      <td>${r.driver_name||'-'}</td>
      <td>${r.vehicle_number||'-'}</td>
      <td>${formatDate(r.route_date)}</td>
      <td>${r.num_stops ?? 0}</td>
      <td>${Number(r.total_distance_km ?? 0).toFixed(1)}</td>
      <td><span class="badge ${badgeClass(r.route_status)}">${r.route_status}</span></td>
      <td>${r.algorithm_used||'-'}</td>
      <td><button class="btn" onclick="viewRoute(${r.route_id})">View</button></td>
    `;
    tbody.appendChild(tr);
  });
}

function showAssignModal() {
  document.getElementById('assign-modal').classList.remove('hidden');
  populateAssignDropdowns();
}
function closeAssignModal() {
  document.getElementById('assign-modal').classList.add('hidden');
}

async function handleAssignRoute(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const data = Object.fromEntries(fd.entries());
  try{
    const res = await API.routes.assign(data);
    showToast(`Assigned ${res.route_code}`,'success');
    closeAssignModal();
    await loadRoutes();
  }catch(err){ showToast('Failed: '+err.message,'error'); }
}

function populateAssignDropdowns(){
  const dsel=document.getElementById('assign-driver');
  const vsel=document.getElementById('assign-vehicle');
  const lsel=document.getElementById('assign-start-location');
  dsel.innerHTML=''; vsel.innerHTML=''; lsel.innerHTML='';
  drivers.forEach(d=>{ const o=document.createElement('option'); o.value=d.driver_id; o.textContent=`${d.first_name} ${d.last_name}`; dsel.appendChild(o); });
  vehicles.forEach(v=>{ const o=document.createElement('option'); o.value=v.vehicle_id; o.textContent=`${v.vehicle_number} (${v.vehicle_type})`; vsel.appendChild(o); });
  locations.filter(l=> (l.location_type||'')==='warehouse').forEach(l=>{ const o=document.createElement('option'); o.value=l.location_id; o.textContent=`${l.location_name}`; lsel.appendChild(o); });
}

function filterRoutes(){
  const status=(document.getElementById('route-status-filter').value||'all').toLowerCase();
  const dateVal=document.getElementById('route-date-filter').value;
  const filtered = routesAll.filter(r=>{
    const okStatus = status==='all' || (r.route_status||'').toLowerCase()===status;
    const okDate = !dateVal || (new Date(r.route_date).toISOString().slice(0,10)===dateVal);
    return okStatus && okDate;
  });
  renderRoutes(filtered);
}

async function viewRoute(id){
  try{
    const data = await apiCall(`/api/routes/${id}`);
    document.getElementById('route-detail-title').textContent = `${data.route.route_code} • ${formatDate(data.route.route_date)}`;
    document.getElementById('route-detail-info').textContent = `${data.route.driver_name||'-'} • ${data.route.vehicle_number||'-'} • Stops: ${data.route.num_stops||0}`;
    const tbody=document.getElementById('route-detail-stops');
    tbody.innerHTML='';
    data.stops.forEach(s=>{
      const tr=document.createElement('tr');
      tr.innerHTML = `
        <td>${s.stop_sequence}</td>
        <td>${s.location_name}</td>
        <td>${Number(s.distance_from_previous_km||0).toFixed(1)}</td>
        <td>${s.time_from_previous_mins||0}</td>
        <td><span class="badge ${badgeClass(s.stop_status)}">${s.stop_status}</span></td>
      `;
      tbody.appendChild(tr);
    });
    document.getElementById('route-detail-modal').classList.remove('hidden');
  }catch(err){ showToast('Failed: '+err.message,'error'); }
}
function closeRouteDetail(){ document.getElementById('route-detail-modal').classList.add('hidden'); }

async function loadDrivers(){ drivers = await API.drivers.getAll(); }
async function loadVehicles(){ vehicles = await API.vehicles.getAll(); }
async function loadLocations(){ locations = await apiCall('/api/locations'); }

function badgeClass(status){
  switch((status||'').toLowerCase()){
    case 'planned': return 'pending';
    case 'assigned': return 'in-progress';
    case 'in_progress': return 'in-progress';
    case 'completed': return 'completed';
    default: return 'pending';
  }
}



const ChartConfig = {
  colors: { primary:'#2563eb', success:'#10b981', warning:'#f59e0b', danger:'#ef4444' },
  defaultOptions: { responsive:true, maintainAspectRatio:true },
  createBarChart: (ctx, labels, data, label='') => new Chart(ctx, {
    type:'bar', data:{ labels, datasets:[{ label, data, backgroundColor:'#2563eb' }] }, options:{ responsive:true }
  }),
  createPieChart: (ctx, labels, data) => new Chart(ctx, {
    type:'pie', data:{ labels, datasets:[{ data, backgroundColor:['#2563eb','#10b981','#f59e0b','#ef4444'] }] }, options:{ responsive:true }
  }),
  createRadarChart: (ctx, labels, datasets) => new Chart(ctx, {
    type:'radar', data:{ labels, datasets }, options:{ responsive:true }
  })
};

window.ChartConfig = ChartConfig;



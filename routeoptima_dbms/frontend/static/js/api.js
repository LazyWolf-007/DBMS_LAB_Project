const API = {
  dashboard: {
    getStats: () => apiCall('/api/dashboard/stats'),
    getRecentOrders: (limit) => apiCall(`/api/orders/recent?limit=${limit}`)
  },
  drivers: {
    getAll: () => apiCall('/api/drivers'),
    getTop: (limit) => apiCall(`/api/drivers/top?limit=${limit}`),
    create: (data) => apiCall('/api/drivers', 'POST', data)
  },
  orders: {
    getPending: () => apiCall('/api/orders/pending'),
    create: (data) => apiCall('/api/orders', 'POST', data)
  },
  routes: {
    getAll: () => apiCall('/api/routes'),
    assign: (data) => apiCall('/api/routes/assign', 'POST', data)
  },
  analytics: {
    getComparison: () => apiCall('/api/analytics/algorithm-comparison'),
    runComparison: () => apiCall('/api/analytics/run-comparison', 'POST')
  }
};

window.API = API;
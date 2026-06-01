import React, { useState, useEffect } from 'react';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:8000/api/dashboard/stats')
      .then(res => res.json())
      .then(data => {
        setStats(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Stats load nahi ho paye:", err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div style={{ padding: '20px', color: '#fff' }}>Dukaan ka bahi-khata load ho raha hai...</div>;
  if (!stats) return <div style={{ padding: '20px', color: 'red' }}>Backend se data nahi mil pa raha hai!</div>;

  return (
    <div style={{ padding: '20px', color: '#f1f5f9' }}>
      <h2 style={{ marginBottom: '20px' }}>Dukaan ka Live Haal-Chaal (Dashboard)</h2>
      
      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginBottom: '30px' }}>
        <div style={{ background: '#1e293b', padding: '20px', borderRadius: '8px', minWidth: '150px', border: '1px solid #334155' }}>
          <h4>Total Kamai 💰</h4>
          <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#10b981' }}>${stats.total_revenue}</p>
        </div>
        <div style={{ background: '#1e293b', padding: '20px', borderRadius: '8px', minWidth: '150px', border: '1px solid #334155' }}>
          <h4>Total Products 📦</h4>
          <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{stats.total_products}</p>
        </div>
        <div style={{ background: '#1e293b', padding: '20px', borderRadius: '8px', minWidth: '150px', border: '1px solid #334155' }}>
          <h4>Total Orders 🛒</h4>
          <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{stats.total_orders}</p>
        </div>
        <div style={{ background: '#1e293b', padding: '20px', borderRadius: '8px', minWidth: '150px', border: '1px solid #334155', borderColor: stats.low_stock_count > 0 ? '#ef4444' : '#334155' }}>
          <h4>Low Stock Alerts ⚠️</h4>
          <p style={{ fontSize: '24px', fontWeight: 'bold', color: stats.low_stock_count > 0 ? '#ef4444' : '#f1f5f9' }}>{stats.low_stock_count}</p>
        </div>
      </div>

      <div style={{ background: '#1e293b', padding: '20px', borderRadius: '8px', border: '1px solid #334155' }}>
        <h3 style={{ marginBottom: '15px' }}>Haal hi ke 5 Orders</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #334155', color: '#94a3b8' }}>
              <th style={{ padding: '10px' }}>Order ID</th>
              <th style={{ padding: '10px' }}>Customer Name</th>
              <th style={{ padding: '10px' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {stats.recent_orders.map(order => (
              <tr key={order.id} style={{ borderBottom: '1px solid #334155' }}>
                <td style={{ padding: '10px' }}>#{order.id}</td>
                <td style={{ padding: '10px' }}>{order.customer_name || 'Anjaan Grahak'}</td>
                <td style={{ padding: '10px' }}>
                  <span style={{ 
                    padding: '4px 8px', 
                    borderRadius: '4px', 
                    fontSize: '12px',
                    background: order.status === 'cancelled' ? '#7f1d1d' : '#064e3b',
                    color: order.status === 'cancelled' ? '#fca5a5' : '#a7f3d0'
                  }}>
                    {order.status.toUpperCase()}
                  </span>
                </td>
              </tr>
            ))}
            {stats.recent_orders.length === 0 && (
              <tr>
                <td colSpan="3" style={{ padding: '20px', textAlign: 'center', color: '#94a3b8' }}>Abhi tak koi order nahi aaya hai.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
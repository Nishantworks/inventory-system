import React, { useState, useEffect } from 'react';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('');

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = () => {
    fetch('http://localhost:8000/api/orders')
      .then(res => res.json())
      .then(data => setOrders(data));
  };

  const handleCreateOrder = (e) => {
    e.preventDefault();
    const orderData = {
      customer_id: parseInt(customerId),
      items: [{ product_id: parseInt(productId), quantity: parseInt(quantity) }]
    };

    fetch('http://localhost:8000/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData)
    }).then(res => {
      if (res.ok) {
        alert("Order saphalta purvak place ho gaya! Stock kam kar diya gaya hai.");
        setCustomerId(''); setProductId(''); setQuantity('');
        fetchOrders();
      } else {
        res.json().then(data => alert(`Order Fail: ${data.detail}`));
      }
    });
  };

  return (
    <div style={{ padding: '20px', color: '#f1f5f9' }}>
      <h2>Saare Orders (Orders)</h2>
      
      <form onSubmit={handleCreateOrder} style={{ background: '#1e293b', padding: '20px', borderRadius: '8px', marginBottom: '20px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <input type="number" placeholder="Customer ID" value={customerId} onChange={e => setCustomerId(e.target.value)} required style={{ padding: '8px', borderRadius: '4px' }} />
        <input type="number" placeholder="Product ID" value={productId} onChange={e => setProductId(e.target.value)} required style={{ padding: '8px', borderRadius: '4px' }} />
        <input type="number" placeholder="Quantity" value={quantity} onChange={e => setQuantity(e.target.value)} required style={{ padding: '8px', borderRadius: '4px' }} />
        <button type="submit" style={{ padding: '8px 16px', background: '#10b981', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Place Order</button>
      </form>

      <table style={{ width: '100%', borderCollapse: 'collapse', background: '#1e293b', borderRadius: '8px' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #334155', color: '#94a3b8', textAlign: 'left' }}>
            <th style={{ padding: '12px' }}>Order ID</th><th style={{ padding: '12px' }}>Customer Name</th><th style={{ padding: '12px' }}>Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map(o => (
            <tr key={o.id} style={{ borderBottom: '1px solid #334155' }}>
              <td style={{ padding: '12px' }}>#{o.id}</td>
              <td style={{ padding: '12px' }}>{o.customer_name || `Customer ID: ${o.customer_id}`}</td>
              <td style={{ padding: '12px' }}>
                <span style={{ padding: '4px 8px', borderRadius: '4px', background: '#064e3b', color: '#a7f3d0', fontSize: '12px' }}>
                  {o.status.toUpperCase()}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
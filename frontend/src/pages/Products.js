import React, { useState, useEffect } from 'react';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ name: '', sku: '', price: '', stock_quantity: '' });

  useEffect(() => { fetchProducts(); }, []);

  const fetchProducts = () => {
    fetch('http://localhost:8000/api/products')
      .then(res => res.json())
      .then(data => setProducts(data));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    fetch('http://localhost:8000/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    }).then(res => {
      if (res.ok) {
        alert("Product add ho gaya!");
        setForm({ name: '', sku: '', price: '', stock_quantity: '' });
        fetchProducts();
      } else {
        res.json().then(data => alert(`Error: ${data.detail}`));
      }
    });
  };

  return (
    <div style={{ padding: '20px', color: '#f1f5f9' }}>
      <h2>Maal ka bahi-khata (Products)</h2>
      
      <form onSubmit={handleSubmit} style={{ background: '#1e293b', padding: '20px', borderRadius: '8px', marginBottom: '20px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <input type="text" placeholder="Product Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required style={{ padding: '8px', borderRadius: '4px' }} />
        <input type="text" placeholder="Unique SKU" value={form.sku} onChange={e => setForm({...form, sku: e.target.value})} required style={{ padding: '8px', borderRadius: '4px' }} />
        <input type="number" placeholder="Price" value={form.price} onChange={e => setForm({...form, price: e.target.value})} required style={{ padding: '8px', borderRadius: '4px' }} />
        <input type="number" placeholder="Stock Qty" value={form.stock_quantity} onChange={e => setForm({...form, stock_quantity: e.target.value})} required style={{ padding: '8px', borderRadius: '4px' }} />
        <button type="submit" style={{ padding: '8px 16px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Add Product</button>
      </form>

      <table style={{ width: '100%', borderCollapse: 'collapse', background: '#1e293b', borderRadius: '8px' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #334155', color: '#94a3b8', textAlign: 'left' }}>
            <th style={{ padding: '12px' }}>ID</th><th style={{ padding: '12px' }}>Name</th><th style={{ padding: '12px' }}>SKU</th><th style={{ padding: '12px' }}>Price</th><th style={{ padding: '12px' }}>Stock</th>
          </tr>
        </thead>
        <tbody>
          {products.map(p => (
            <tr key={p.id} style={{ borderBottom: '1px solid #334155' }}>
              <td style={{ padding: '12px' }}>{p.id}</td>
              <td style={{ padding: '12px' }}>{p.name}</td>
              <td style={{ padding: '12px' }}>{p.sku}</td>
              <td style={{ padding: '12px' }}>${p.price}</td>
              <td style={{ padding: '12px', color: p.stock_quantity < 10 ? '#ef4444' : '#10b981' }}>{p.stock_quantity}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
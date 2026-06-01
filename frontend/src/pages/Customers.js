import React, { useState, useEffect } from 'react';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState({ name: '', email: '' });

  useEffect(() => { fetchCustomers(); }, []);

  const fetchCustomers = () => {
    fetch('http://localhost:8000/api/customers')
      .then(res => res.json())
      .then(data => setCustomers(data));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    fetch('http://localhost:8000/api/customers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    }).then(res => {
      if (res.ok) {
        alert("Grahak register ho gaya!");
        setForm({ name: '', email: '' });
        fetchCustomers();
      } else {
        res.json().then(data => alert(`Error: ${data.detail}`));
      }
    });
  };

  return (
    <div style={{ padding: '20px', color: '#f1f5f9' }}>
      <h2>Grahako ki List (Customers)</h2>
      
      <form onSubmit={handleSubmit} style={{ background: '#1e293b', padding: '20px', borderRadius: '8px', marginBottom: '20px', display: 'flex', gap: '10px' }}>
        <input type="text" placeholder="Customer Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required style={{ padding: '8px', borderRadius: '4px' }} />
        <input type="email" placeholder="Email Address" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required style={{ padding: '8px', borderRadius: '4px' }} />
        <button type="submit" style={{ padding: '8px 16px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Register</button>
      </form>

      <table style={{ width: '100%', borderCollapse: 'collapse', background: '#1e293b', borderRadius: '8px' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #334155', color: '#94a3b8', textAlign: 'left' }}>
            <th style={{ padding: '12px' }}>Customer ID</th><th style={{ padding: '12px' }}>Name</th><th style={{ padding: '12px' }}>Email</th>
          </tr>
        </thead>
        <tbody>
          {customers.map(c => (
            <tr key={c.id} style={{ borderBottom: '1px solid #334155' }}>
              <td style={{ padding: '12px' }}>#{c.id}</td>
              <td style={{ padding: '12px' }}>{c.name}</td>
              <td style={{ padding: '12px' }}>{c.email}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
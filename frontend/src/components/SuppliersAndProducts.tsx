import React, { useEffect, useState } from 'react';
import { Image as ImageIcon, MapPin, Building2, Edit3, Check, X, Users, Package } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { apiGet, apiPatch, fmtINR, fmtNum } from '../api';

export function SuppliersTab() {
  const [data, setData] = useState<any>({ rows: [], summary: {} });
  const [rec, setRec] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<any>(null);

  const load = () => {
    const q = new URLSearchParams({ limit: '200' });
    if (rec) q.set('recommendation', rec);
    if (search) q.set('search', search);
    apiGet(`/suppliers?${q.toString()}`).then(setData).catch(() => {});
  };

  useEffect(() => { load(); }, [rec, search]);

  const saveEdit = async () => {
    if (!editing) return;
    await apiPatch(`/suppliers/${encodeURIComponent(editing.supplier)}`, {
      city: editing.city,
      credit_days: Number(editing.credit_days),
      lead_time_days: Number(editing.lead_time_days),
      on_time_delivery_pct: Number(editing.on_time_score),
    });
    setEditing(null);
    load();
  };

  const supplierChart = [
    { name: 'Continue', count: data.summary?.continue_count || 0 },
    { name: 'Review', count: data.summary?.review_count || 0 },
    { name: 'Stop', count: data.summary?.stop_count || 0 },
  ];
  return (
    <div className="domain-page">
      <div className="domain-heading"><div><h3>Supplier Performance Overview</h3><p>Supplier score, recommendation distribution and operational reliability</p></div><span className="badge badge-indigo">Supplier Analytics</span></div>
      <div className="kpi-grid domain-kpis">
        <div className="kpi-card">
          <div className="kpi-label">Total Suppliers</div>
          <div className="kpi-value">{data.summary?.total || 0}</div>
          <div className="kpi-note">Avg score: {data.summary?.avg_score || 0}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Continue</div>
          <div className="kpi-value" style={{ color: '#059669' }}>{data.summary?.continue_count || 0}</div>
          <div className="kpi-note">Score ≥ 70</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Review</div>
          <div className="kpi-value" style={{ color: '#d97706' }}>{data.summary?.review_count || 0}</div>
          <div className="kpi-note">Score 50–69.9</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Stop</div>
          <div className="kpi-value" style={{ color: '#dc2626' }}>{data.summary?.stop_count || 0}</div>
          <div className="kpi-note">Score &lt; 50</div>
        </div>
      </div>

      <div className="grid-2 domain-chart-grid">
        <div className="card"><div className="card-header"><div><h3 className="card-title">Supplier Recommendation Mix</h3><p className="card-sub">Continue, review and stop distribution</p></div></div><div style={{height:260}}><ResponsiveContainer><PieChart><Pie data={supplierChart} dataKey="count" nameKey="name" innerRadius={62} outerRadius={96} paddingAngle={3}>{supplierChart.map((_:any,i:number)=><Cell key={i} fill={['#00B894','#FDCB6E','#FF7675'][i]}/>)}</Pie><Tooltip/><Legend/></PieChart></ResponsiveContainer></div></div>
        <div className="card"><div className="card-header"><div><h3 className="card-title">Supplier Score Distribution</h3><p className="card-sub">Scores from the current supplier dataset</p></div></div><div style={{height:260}}><ResponsiveContainer><BarChart data={(data.rows || []).slice(0,30)}><CartesianGrid strokeDasharray="3 3" stroke="#efefff"/><XAxis dataKey="supplier" hide/><YAxis domain={[0,100]}/><Tooltip labelFormatter={(_:any,p:any)=>p?.[0]?.payload?.supplier || ''}/><Bar dataKey="supplier_score" name="Supplier Score" fill="#0984E3" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer></div></div>
      </div>
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Supplier Scorecard</h3>
            <p className="card-sub">On-Time Delivery 30% + Quality 30% + Sell-Through 25% + Margin 15%</p>
          </div>
        </div>
        <div className="filter-bar">
          <input className="input" placeholder="Search supplier or city..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select className="select" value={rec} onChange={(e) => setRec(e.target.value)}>
            <option value="">All Recommendations</option>
            <option value="Continue">Continue</option>
            <option value="Review">Review</option>
            <option value="Stop">Stop</option>
          </select>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Supplier</th><th>City</th><th>Score</th><th>On-Time</th><th>Quality</th><th>Sell-Thru</th><th>Return %</th><th>Credit Days</th><th>Lead Time</th><th>Action</th><th>Edit</th>
              </tr>
            </thead>
            <tbody>
              {(data.rows || []).map((r: any) => (
                <tr key={r.supplier}>
                  <td title={r.supplier}><strong>{r.supplier}</strong></td>
                  <td>{r.city}</td>
                  <td><strong>{r.supplier_score}</strong></td>
                  <td>{r.on_time_score}</td>
                  <td>{r.quality_score}</td>
                  <td>{r.sell_through_pct}%</td>
                  <td>{r.return_rate_pct}%</td>
                  <td>{r.credit_days}d</td>
                  <td>{r.lead_time_days}d</td>
                  <td>
                    <span className={`badge ${r.recommendation === 'Continue' ? 'badge-green' : r.recommendation === 'Review' ? 'badge-amber' : 'badge-red'}`}>
                      {r.recommendation}
                    </span>
                  </td>
                  <td>
                    <button className="btn btn-sm" onClick={() => setEditing({ ...r })}><Edit3 size={12} /> Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.45)', display: 'grid', placeItems: 'center', zIndex: 50 }}>
          <div className="card" style={{ width: 420, maxWidth: '92vw' }}>
            <h3 className="card-title" style={{ marginBottom: 14 }}>Edit Supplier: {editing.supplier}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label style={{ fontSize: 12 }}>City
                <input className="input" style={{ width: '100%', marginTop: 4 }} value={editing.city} onChange={(e) => setEditing({ ...editing, city: e.target.value })} />
              </label>
              <label style={{ fontSize: 12 }}>Credit Days (used for estimated due dates)
                <input type="number" className="input" style={{ width: '100%', marginTop: 4 }} value={editing.credit_days} onChange={(e) => setEditing({ ...editing, credit_days: e.target.value })} />
              </label>
              <label style={{ fontSize: 12 }}>Lead Time Days
                <input type="number" className="input" style={{ width: '100%', marginTop: 4 }} value={editing.lead_time_days} onChange={(e) => setEditing({ ...editing, lead_time_days: e.target.value })} />
              </label>
              <label style={{ fontSize: 12 }}>On-Time Delivery % (0–100)
                <input type="number" className="input" style={{ width: '100%', marginTop: 4 }} value={editing.on_time_score} onChange={(e) => setEditing({ ...editing, on_time_score: e.target.value })} />
              </label>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
                <button className="btn" onClick={() => setEditing(null)}><X size={13} /> Cancel</button>
                <button className="btn btn-primary" onClick={saveEdit}><Check size={13} /> Save Changes</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function ProductsTab() {
  const [data, setData] = useState<any>({ rows: [], categories: [] });
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<any>(null);

  const load = () => {
    const q = new URLSearchParams({ limit: '120' });
    if (category) q.set('category', category);
    if (search) q.set('search', search);
    apiGet(`/products?${q.toString()}`).then(setData).catch(() => {});
  };

  useEffect(() => { load(); }, [category, search]);

  const saveEdit = async () => {
    if (!editing) return;
    await apiPatch(`/products/${encodeURIComponent(editing.product)}`, {
      picture_link: editing.picture_link,
      color: editing.color,
      theme: editing.theme,
    });
    setEditing(null);
    load();
  };

  const productSummary = data.summary || {};
  return (
    <div className="domain-page">
      <div className="domain-heading"><div><h3>Product Catalogue Overview</h3><p>Catalogue size, sales contribution and category performance</p></div><span className="badge badge-indigo">Product Analytics</span></div>
      <div className="kpi-grid domain-kpis">
        <div className="kpi-card"><div className="kpi-label">Total Products</div><div className="kpi-value">{fmtNum(productSummary.total_products)}</div><div className="kpi-note">Unique products in catalogue</div></div>
        <div className="kpi-card"><div className="kpi-label">Categories</div><div className="kpi-value">{fmtNum(productSummary.total_categories)}</div><div className="kpi-note">Distinct product categories</div></div>
        <div className="kpi-card"><div className="kpi-label">Total Units Sold</div><div className="kpi-value">{fmtNum(productSummary.total_sold_qty)}</div><div className="kpi-note">Product catalogue sales quantity</div></div>
        <div className="kpi-card"><div className="kpi-label">Product Revenue</div><div className="kpi-value">{fmtINR(productSummary.total_revenue)}</div><div className="kpi-note">Revenue attributed to catalogue products</div></div>
      </div>
      <div className="grid-2 domain-chart-grid">
        <div className="card"><div className="card-header"><div><h3 className="card-title">Product Revenue by Category</h3><p className="card-sub">Revenue contribution from catalogue products</p></div></div><div style={{height:270}}><ResponsiveContainer><BarChart data={data.category_summary || []}><CartesianGrid strokeDasharray="3 3" stroke="#efefff"/><XAxis dataKey="category" fontSize={10}/><YAxis fontSize={11} tickFormatter={(v)=>`₹${(v/100000).toFixed(0)}L`}/><Tooltip formatter={(v:any)=>fmtINR(v)}/><Bar dataKey="revenue" name="Revenue" fill="#5148e5" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div></div>
        <div className="card"><div className="card-header"><div><h3 className="card-title">Products by Category</h3><p className="card-sub">Number of catalogue products in each category</p></div></div><div style={{height:270}}><ResponsiveContainer><PieChart><Pie data={data.category_summary || []} dataKey="products" nameKey="category" innerRadius={60} outerRadius={95} paddingAngle={3}>{(data.category_summary || []).map((_:any,i:number)=><Cell key={i} fill={['#6C5CE7','#00B894','#FF7675','#FDCB6E','#0984E3','#E84393','#00CEC9','#A29BFE'][i%8]}/>)}</Pie><Tooltip/><Legend/></PieChart></ResponsiveContainer></div></div>
      </div>
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="filter-bar" style={{ marginBottom: 0 }}>
          <input className="input" placeholder="Search product, supplier, city, theme..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ minWidth: 260 }} />
          <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All Categories</option>
            {(data.categories || []).map((c: string) => <option key={c} value={c}>{c}</option>)}
          </select>
          <span style={{ fontSize: 12.5, color: '#64748b', marginLeft: 'auto' }}>
            {data.total_rows || 0} products tagged with supplier name, city &amp; picture link
          </span>
        </div>
      </div>

      <div className="product-grid">
        {(data.rows || []).map((p: any) => (
          <div className="product-card" key={p.product}>
            <div className="product-img">
              {p.picture_link ? (
                <img src={p.picture_link} alt={p.product} onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
              ) : (
                <div style={{ textAlign: 'center', padding: 12 }}>
                  <ImageIcon size={28} color="#94a3b8" />
                  <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>No picture URL yet</div>
                </div>
              )}
            </div>
            <div className="product-body">
              <div className="product-title">{p.product}</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <span className="badge badge-indigo">{p.category}</span>
                <span className="badge badge-slate">{p.color}</span>
              </div>
              <div style={{ fontSize: 12, color: '#475569', display: 'flex', alignItems: 'center', gap: 5, marginTop: 4 }}>
                <Building2 size={13} color="#64748b" /> <span title={p.supplier}>{p.supplier}</span>
              </div>
              <div style={{ fontSize: 12, color: '#475569', display: 'flex', alignItems: 'center', gap: 5 }}>
                <MapPin size={13} color="#64748b" /> {p.supplier_city || 'Unknown'}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: 8, borderTop: '1px solid #f1f5f9', fontSize: 12.5 }}>
                <span><strong>{fmtINR(p.selling_price)}</strong> · {fmtNum(p.total_sold_qty)} sold</span>
                <button className="btn btn-sm" onClick={() => setEditing({ ...p })}><Edit3 size={12} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.45)', display: 'grid', placeItems: 'center', zIndex: 50 }}>
          <div className="card" style={{ width: 440, maxWidth: '92vw' }}>
            <h3 className="card-title" style={{ marginBottom: 14 }}>Edit Product Card</h3>
            <div style={{ fontSize: 12.5, color: '#64748b', marginBottom: 10 }}>{editing.product}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label style={{ fontSize: 12 }}>Picture URL
                <input className="input" style={{ width: '100%', marginTop: 4 }} placeholder="https://..." value={editing.picture_link || ''} onChange={(e) => setEditing({ ...editing, picture_link: e.target.value })} />
              </label>
              <label style={{ fontSize: 12 }}>Color
                <input className="input" style={{ width: '100%', marginTop: 4 }} value={editing.color || ''} onChange={(e) => setEditing({ ...editing, color: e.target.value })} />
              </label>
              <label style={{ fontSize: 12 }}>Theme / Design
                <input className="input" style={{ width: '100%', marginTop: 4 }} value={editing.theme || ''} onChange={(e) => setEditing({ ...editing, theme: e.target.value })} />
              </label>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
                <button className="btn" onClick={() => setEditing(null)}>Cancel</button>
                <button className="btn btn-primary" onClick={saveEdit}>Save</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Sparkles, TrendingUp, AlertTriangle, ArrowLeftRight, PackageCheck } from 'lucide-react';
import { fmtINR, fmtNum } from '../api';

const COLORS = ['#4f46e5', '#059669', '#d97706', '#dc2626', '#0ea5e9', '#8b5cf6'];

export function OverviewTab({ data, onNavigate }: { data: any; onNavigate: (tab: string) => void }) {
  if (!data) return <div className="empty-state">Loading dashboard analytics...</div>;
  const k = data.kpis || {};
  const m = data.model_metrics || {};

  return (
    <div>
      {data.executive_summary && (
        <div className="summary-banner">
          <Sparkles size={20} color="#4f46e5" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Executive Summary (Backend-Verified Figures)</strong>
            <p>{data.executive_summary}</p>
          </div>
        </div>
      )}

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Sales Revenue</div>
          <div className="kpi-value">{fmtINR(k.total_revenue)}</div>
          <div className="kpi-note">{fmtNum(k.total_units_sold)} units sold</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Avg Gross Margin</div>
          <div className="kpi-value">{Number(k.avg_margin_pct || 0).toFixed(1)}%</div>
          <div className="kpi-note">Baseline target: 80% (0–3m)</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Stock Value Held</div>
          <div className="kpi-value">{fmtINR(k.stock_value)}</div>
          <div className="kpi-note">{fmtNum(k.stock_units)} estimated units</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">30-Day Forecast</div>
          <div className="kpi-value">{fmtINR(k.forecast_30d_revenue)}</div>
          <div className="kpi-note">{fmtNum(k.forecast_30d_units)} projected units</div>
        </div>
        <div className="kpi-card" style={{ cursor: 'pointer' }} onClick={() => onNavigate('actions')}>
          <div className="kpi-label">Aged &gt;12m (Approval Req.)</div>
          <div className="kpi-value" style={{ color: k.aged_over_12m > 0 ? '#dc2626' : '#059669' }}>
            {k.aged_over_12m || 0}
          </div>
          <div className="kpi-note">
            <AlertTriangle size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Cost-to-cost / loss clearance
          </div>
        </div>
        <div className="kpi-card" style={{ cursor: 'pointer' }} onClick={() => onNavigate('suppliers')}>
          <div className="kpi-label">Suppliers Rated</div>
          <div className="kpi-value">{(k.suppliers_continue || 0) + (k.suppliers_review || 0) + (k.suppliers_stop || 0)}</div>
          <div className="kpi-note">
            <span style={{ color: '#059669', fontWeight: 600 }}>{k.suppliers_continue} Continue</span> ·{' '}
            <span style={{ color: '#d97706', fontWeight: 600 }}>{k.suppliers_review} Review</span> ·{' '}
            <span style={{ color: '#dc2626', fontWeight: 600 }}>{k.suppliers_stop} Stop</span>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Monthly Revenue &amp; Gross Profit</h3>
              <p className="card-sub">Merchandise sales excluding freight &amp; charges</p>
            </div>
            <TrendingUp size={18} color="#4f46e5" />
          </div>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <LineChart data={data.monthly_trend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" fontSize={11} />
                <YAxis fontSize={11} tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} />
                <Tooltip formatter={(v: any) => fmtINR(v)} />
                <Legend />
                <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#4f46e5" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="gross_profit" name="Gross Profit" stroke="#059669" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Liquidation Stock Value by Age Tier</h3>
              <p className="card-sub">80% base down to ≤0% after 12 months</p>
            </div>
            <button className="btn btn-sm" onClick={() => onNavigate('actions')}>Open Liquidation</button>
          </div>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={data.liquidation_buckets || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="age_bucket" fontSize={10.5} />
                <YAxis fontSize={11} tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} />
                <Tooltip formatter={(v: any) => fmtINR(v)} />
                <Bar dataKey="stock_value" name="Stock Value" radius={[6, 6, 0, 0]}>
                  {(data.liquidation_buckets || []).map((_: any, i: number) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Revenue by Store</h3>
              <p className="card-sub">Normalized from Company/Branch identifiers</p>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Store</th>
                  <th>Units Sold</th>
                  <th>Revenue</th>
                  <th>Avg Margin %</th>
                </tr>
              </thead>
              <tbody>
                {(data.store_split || []).map((s: any) => (
                  <tr key={s.store}>
                    <td><strong>{s.store}</strong></td>
                    <td>{fmtNum(s.units)}</td>
                    <td>{fmtINR(s.revenue)}</td>
                    <td><span className="badge badge-indigo">{Number(s.avg_margin || 0).toFixed(1)}%</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Forecast Model &amp; Quick Actions</h3>
              <p className="card-sub">{m.model_type || 'Not trained yet'} · Version {m.model_version || '—'}</p>
            </div>
            <button className="btn btn-sm btn-primary" onClick={() => onNavigate('forecast')}>View Forecast</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div style={{ padding: 12, background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>TRANSFERS RECOMMENDED</div>
              <div style={{ fontSize: 20, fontWeight: 800, marginTop: 4 }}>
                <ArrowLeftRight size={16} color="#4f46e5" style={{ marginRight: 6 }} />
                {k.transfers_count || 0}
              </div>
            </div>
            <div style={{ padding: 12, background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>SUPPLIER ORDERS</div>
              <div style={{ fontSize: 20, fontWeight: 800, marginTop: 4 }}>
                <PackageCheck size={16} color="#059669" style={{ marginRight: 6 }} />
                {k.orders_count || 0}
              </div>
            </div>
          </div>
          <div style={{ marginTop: 12, fontSize: 12.5, color: '#475569' }}>
            Anchor date: <strong>{m.forecast_anchor_date || '—'}</strong> · Store-product pairs:{' '}
            <strong>{m.store_product_pairs || 0}</strong> · Holdout MAE:{' '}
            <strong>{m.metrics_lightgbm?.mae ?? '—'}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}

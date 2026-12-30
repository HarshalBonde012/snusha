import React from 'react';
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import {
  Activity, ArrowLeftRight, Boxes, ChartNoAxesCombined, PackageCheck,
  Sparkles, Store, TrendingUp, Users, AlertTriangle,
} from 'lucide-react';
import { fmtINR, fmtNum } from '../api';

const WINE = '#542d38';
const ROSE = '#bd8c79';
const PIE_COLORS = ['#542d38', '#bd8c79', '#d8b99f', '#8e6670', '#a88c79', '#d7c9bd', '#73505a', '#c49a7a'];

function Metric({ label, value, note, icon: Icon, onClick }: any) {
  return (
    <div className="kpi-card overview-metric" onClick={onClick} role={onClick ? 'button' : undefined} tabIndex={onClick ? 0 : undefined}>
      <div className="overview-metric-top"><span className="kpi-label">{label}</span>{Icon && <Icon size={17} />}</div>
      <div className="kpi-value">{value}</div>
      {note && <div className="kpi-note">{note}</div>}
    </div>
  );
}

export function OverviewTab({ data, onNavigate }: { data: any; onNavigate: (tab: string) => void }) {
  if (!data) return <div className="empty-state">Loading complete business overview...</div>;
  const k = data.kpis || {};
  const m = data.model_metrics || {};
  const suppliersTotal = (k.suppliers_continue || 0) + (k.suppliers_review || 0) + (k.suppliers_stop || 0);
  const stockCategoryData = (data.stock_category_split || []).filter((x: any) => Number(x.stock_value) > 0);
  const storeData = data.store_split || [];
  const actionsTotal = (k.transfers_count || 0) + (k.orders_count || 0);

  return (
    <div className="overview-page">
      <section className="overview-intro">
        <div>
          <div className="overview-eyebrow">BUSINESS AT A GLANCE</div>
          <h3>Complete Business Overview</h3>
          <p>A consolidated view of sales, inventory, supplier health, forecasting and operational recommendations.</p>
        </div>
        <div className="overview-intro-icon"><ChartNoAxesCombined size={25} /></div>
      </section>

      {data.executive_summary && (
        <div className="summary-banner">
          <Sparkles size={20} color={WINE} style={{ flexShrink: 0, marginTop: 2 }} />
          <div><strong>Executive Business Summary</strong><p>{data.executive_summary}</p></div>
        </div>
      )}

      <div className="overview-section-heading"><div><h3>Business Performance</h3><p>Key figures across the business</p></div><span>LIVE DASHBOARD DATA</span></div>
      <div className="kpi-grid overview-kpi-grid">
        <Metric label="Total Sales Revenue" value={fmtINR(k.total_revenue)} note={`${fmtNum(k.total_units_sold)} units sold`} icon={TrendingUp} onClick={() => onNavigate('sales')} />
        <Metric label="Inventory Value" value={fmtINR(k.stock_value)} note={`${fmtNum(k.stock_units)} estimated units in stock`} icon={Boxes} onClick={() => onNavigate('stock')} />
        <Metric label="Average Gross Margin" value={`${Number(k.avg_margin_pct || 0).toFixed(1)}%`} note="Across recorded merchandise sales" icon={Activity} onClick={() => onNavigate('sales')} />
        <Metric label="30-Day Forecast Revenue" value={fmtINR(k.forecast_30d_revenue)} note={`${fmtNum(k.forecast_30d_units)} projected units`} icon={ChartNoAxesCombined} onClick={() => onNavigate('forecast')} />
        <Metric label="Suppliers Evaluated" value={fmtNum(suppliersTotal)} note={`${k.suppliers_continue || 0} continue · ${k.suppliers_review || 0} review · ${k.suppliers_stop || 0} stop`} icon={Users} onClick={() => onNavigate('suppliers')} />
        <Metric label="Aged Stock > 12 Months" value={fmtNum(k.aged_over_12m)} note="Requires liquidation / approval review" icon={AlertTriangle} onClick={() => onNavigate('actions')} />
        <Metric label="Transfer Recommendations" value={fmtNum(k.transfers_count)} note="Recommended inter-store transfers" icon={ArrowLeftRight} onClick={() => onNavigate('actions')} />
        <Metric label="Supplier Orders" value={fmtNum(k.orders_count)} note="Recommended supplier orders" icon={PackageCheck} onClick={() => onNavigate('actions')} />
      </div>

      <div className="overview-section-heading"><div><h3>Business Trends & Distribution</h3><p>High-level performance patterns from the current dashboard dataset</p></div></div>
      <div className="grid-2 overview-chart-grid">
        <div className="card">
          <div className="card-header"><div><h3 className="card-title">Monthly Revenue & Gross Profit</h3><p className="card-sub">Merchandise sales excluding freight and charges</p></div><TrendingUp size={18} color={WINE} /></div>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer><LineChart data={data.monthly_trend || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee4dd" /><XAxis dataKey="month" fontSize={11} /><YAxis fontSize={11} tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} />
              <Tooltip formatter={(v: any) => fmtINR(v)} /><Legend />
              <Line type="monotone" dataKey="revenue" name="Revenue" stroke={WINE} strokeWidth={3} dot={false} />
              <Line type="monotone" dataKey="gross_profit" name="Gross Profit" stroke={ROSE} strokeWidth={2.5} dot={false} />
            </LineChart></ResponsiveContainer>
          </div>
        </div>
        <div className="card">
          <div className="card-header"><div><h3 className="card-title">Inventory Value by Category</h3><p className="card-sub">Stock valuation across product categories</p></div></div>
          {stockCategoryData.length ? <div className="overview-category-layout">
            <div style={{ width: '100%', height: 230 }}><ResponsiveContainer><PieChart><Pie data={stockCategoryData} dataKey="stock_value" nameKey="category" innerRadius={55} outerRadius={88} paddingAngle={3}>{stockCategoryData.map((_: any, i: number) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}</Pie><Tooltip formatter={(v: any) => fmtINR(v)} /></PieChart></ResponsiveContainer></div>
            <div className="overview-category-list">{stockCategoryData.slice(0, 7).map((item: any, i: number) => <div className="overview-category-row" key={item.category}><span><i style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />{item.category}</span><strong>{fmtINR(item.stock_value)}</strong></div>)}</div>
          </div> : <div className="empty-state">Category-wise inventory valuation will appear when stock data is available.</div>}
        </div>
      </div>

      <div className="grid-2 overview-lower-grid">
        <div className="card">
          <div className="card-header"><div><h3 className="card-title">Store Performance Snapshot</h3><p className="card-sub">Revenue and units sold by store</p></div><Store size={18} color={WINE} /></div>
          {storeData.length ? <><div style={{ width: '100%', height: 220 }}><ResponsiveContainer><BarChart data={storeData}><CartesianGrid strokeDasharray="3 3" stroke="#eee4dd" /><XAxis dataKey="store" fontSize={11} /><YAxis fontSize={11} tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} /><Tooltip formatter={(v: any) => fmtINR(v)} /><Bar dataKey="revenue" name="Revenue" fill={ROSE} radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div><div className="table-wrap"><table><thead><tr><th>Store</th><th>Units</th><th>Revenue</th><th>Margin</th></tr></thead><tbody>{storeData.map((s: any) => <tr key={s.store}><td><strong>{s.store}</strong></td><td>{fmtNum(s.units)}</td><td>{fmtINR(s.revenue)}</td><td>{Number(s.avg_margin || 0).toFixed(1)}%</td></tr>)}</tbody></table></div></> : <div className="empty-state">Store performance data is not available yet.</div>}
        </div>
        <div className="card">
          <div className="card-header"><div><h3 className="card-title">Inventory Age & Liquidation</h3><p className="card-sub">Stock value grouped by age tier</p></div><button className="btn btn-sm" onClick={() => onNavigate('actions')}>Review Actions</button></div>
          <div style={{ width: '100%', height: 250 }}><ResponsiveContainer><BarChart data={data.liquidation_buckets || []}><CartesianGrid strokeDasharray="3 3" stroke="#eee4dd" /><XAxis dataKey="age_bucket" fontSize={10} /><YAxis fontSize={11} tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} /><Tooltip formatter={(v: any) => fmtINR(v)} /><Bar dataKey="stock_value" name="Stock Value" radius={[6, 6, 0, 0]}>{(data.liquidation_buckets || []).map((_: any, i: number) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}</Bar></BarChart></ResponsiveContainer></div>
          <div className="overview-alert-line"><AlertTriangle size={15} /> <span><strong>{fmtNum(k.aged_over_12m)}</strong> stock units are in the over-12-month age group.</span></div>
        </div>
      </div>

      <div className="overview-section-heading"><div><h3>Operations & Intelligence</h3><p>Supplier health, recommended actions and forecasting model status</p></div></div>
      <div className="grid-2 overview-ops-grid">
        <div className="card overview-ops-card">
          <div className="card-header"><div><h3 className="card-title">Supplier Health</h3><p className="card-sub">Current supplier evaluation distribution</p></div><Users size={18} color={WINE} /></div>
          <div className="supplier-health-total">{fmtNum(suppliersTotal)} <span>suppliers evaluated</span></div>
          <div className="supplier-health-bar"><span style={{ width: suppliersTotal ? `${(k.suppliers_continue || 0) / suppliersTotal * 100}%` : '0%' }} /><span style={{ width: suppliersTotal ? `${(k.suppliers_review || 0) / suppliersTotal * 100}%` : '0%' }} /><span style={{ width: suppliersTotal ? `${(k.suppliers_stop || 0) / suppliersTotal * 100}%` : '0%' }} /></div>
          <div className="supplier-health-legend"><span><i className="continue" />Continue <b>{k.suppliers_continue || 0}</b></span><span><i className="review" />Review <b>{k.suppliers_review || 0}</b></span><span><i className="stop" />Stop <b>{k.suppliers_stop || 0}</b></span></div>
          <button className="btn overview-link-btn" onClick={() => onNavigate('suppliers')}>Open Supplier Analysis →</button>
        </div>
        <div className="card overview-ops-card">
          <div className="card-header"><div><h3 className="card-title">Forecast & Recommended Actions</h3><p className="card-sub">Existing model output and action counts</p></div><Activity size={18} color={WINE} /></div>
          <div className="overview-action-stats"><div><span>Transfers recommended</span><strong>{fmtNum(k.transfers_count)}</strong></div><div><span>Supplier orders</span><strong>{fmtNum(k.orders_count)}</strong></div></div>
          <div className="overview-model-details"><div><span>Model</span><strong>{m.model_type || 'Not trained yet'}</strong></div><div><span>Version</span><strong>{m.model_version || '—'}</strong></div><div><span>Forecast anchor</span><strong>{m.forecast_anchor_date || '—'}</strong></div><div><span>Store-product pairs</span><strong>{fmtNum(m.store_product_pairs)}</strong></div><div><span>Holdout MAE</span><strong>{m.metrics_lightgbm?.mae ?? '—'}</strong></div></div>
          <button className="btn overview-link-btn" onClick={() => onNavigate('forecast')}>Open Forecast Details →</button>
          <button className="btn overview-link-btn" onClick={() => onNavigate('actions')}>Open Actions Center →</button>
        </div>
      </div>
      <div className="overview-footnote">Overview consolidates the current dashboard API figures. Detailed records and workflows remain in their respective sections.</div>
    </div>
  );
}

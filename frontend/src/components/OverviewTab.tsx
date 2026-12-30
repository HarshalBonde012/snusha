import React from 'react';
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { Activity, AlertTriangle, ArrowUpRight, Boxes, PackageCheck, Store, TrendingUp, Users } from 'lucide-react';
import { fmtINR, fmtNum } from '../api';

const COLORS = ['#5148e5', '#8c85f2', '#b7b2fa', '#e0defe', '#6f77a8', '#b9c3d9', '#e3a56c', '#8db7aa'];
function Metric({ label, value, note, icon: Icon, onClick }: any) {
  return <button className="kpi-card overview-ref-metric" onClick={onClick} type="button">
    <span className="overview-ref-icon"><Icon size={17}/></span>
    <span className="kpi-label">{label}</span><strong className="kpi-value">{value}</strong>
    <span className="kpi-note">{note}</span>
    <ArrowUpRight className="overview-ref-arrow" size={15}/>
  </button>;
}
function PanelTitle({ title, sub, action }: any) {
  return <div className="overview-ref-panel-title"><div><h3>{title}</h3><p>{sub}</p></div>{action}</div>;
}
export function OverviewTab({ data, onNavigate }: { data: any; onNavigate: (tab: string) => void }) {
  if (!data) return <div className="empty-state">Loading business overview...</div>;
  const k = data.kpis || {};
  const suppliers = (k.suppliers_continue || 0) + (k.suppliers_review || 0) + (k.suppliers_stop || 0);
  const trend = data.monthly_trend || [];
  const stock = (data.stock_category_split || []).filter((x: any) => Number(x.stock_value) > 0);
  const recent = data.recent_sales || [];
  const stores = data.store_split || [];
  return <div className="overview-ref-page">
    <div className="overview-ref-heading"><div><span>RETAIL BUSINESS</span><h2>Dashboard Overview</h2><p>Your business performance at a glance.</p></div><button className="btn btn-primary" onClick={() => onNavigate('reports')}>View Reports <ArrowUpRight size={15}/></button></div>
    {data.executive_summary && <div className="overview-ref-summary"><Activity size={18}/><div><strong>Business insight</strong><p>{data.executive_summary}</p></div></div>}
    <div className="overview-ref-kpis">
      <Metric label="Total Sales Revenue" value={fmtINR(k.total_revenue)} note={fmtNum(k.total_units_sold)+' units sold'} icon={TrendingUp} onClick={()=>onNavigate('sales')}/>
      <Metric label="Monthly / Recorded Orders" value={fmtNum(k.total_units_sold)} note="Units recorded in sales data" icon={PackageCheck} onClick={()=>onNavigate('sales')}/>
      <Metric label="Inventory Value" value={fmtINR(k.stock_value)} note={fmtNum(k.stock_units)+' units in stock'} icon={Boxes} onClick={()=>onNavigate('stock')}/>
      <Metric label="Suppliers Evaluated" value={fmtNum(suppliers)} note={fmtNum(k.suppliers_review)+' need review'} icon={Users} onClick={()=>onNavigate('suppliers')}/>
    </div>
    <div className="overview-ref-main-grid">
      <section className="card overview-ref-chart-panel">
        <PanelTitle title="Sales Statistics" sub="Monthly revenue and gross profit from recorded sales"/>
        {trend.length ? <div className="overview-ref-chart"><ResponsiveContainer><LineChart data={trend} margin={{top:12,right:12,left:0,bottom:2}}>
          <CartesianGrid stroke="#eef0f5" strokeDasharray="3 4" vertical={false}/><XAxis dataKey="month" tick={{fontSize:10,fill:'#969bad'}} axisLine={false} tickLine={false}/><YAxis tick={{fontSize:10,fill:'#969bad'}} axisLine={false} tickLine={false} tickFormatter={v=>`₹${(v/100000).toFixed(0)}L`}/><Tooltip formatter={(v:any)=>fmtINR(v)}/><Legend/>
          <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#5148e5" strokeWidth={3} dot={false} activeDot={{r:5}}/><Line type="monotone" dataKey="gross_profit" name="Gross Profit" stroke="#e19a62" strokeWidth={2.5} dot={false} activeDot={{r:4}}/>
        </LineChart></ResponsiveContainer></div> : <div className="empty-state">Sales trend will appear when sales data is available.</div>}
      </section>
      <section className="card overview-ref-side-panel">
        <PanelTitle title="Business Snapshot" sub="Operational indicators"/>
        <div className="overview-ref-snapshot">
          <div><span className="snapshot-icon purple"><Boxes size={17}/></span><div><small>Stock ageing over 12 months</small><strong>{fmtNum(k.aged_over_12m)} <em>units</em></strong></div></div>
          <div><span className="snapshot-icon orange"><PackageCheck size={17}/></span><div><small>Supplier orders recommended</small><strong>{fmtNum(k.orders_count)}</strong></div></div>
          <div><span className="snapshot-icon blue"><Store size={17}/></span><div><small>Stores in sales records</small><strong>{fmtNum(stores.length)}</strong></div></div>
          <div><span className="snapshot-icon rose"><ArrowUpRight size={17}/></span><div><small>Inter-store transfer suggestions</small><strong>{fmtNum(k.transfers_count)}</strong></div></div>
        </div>
        <button className="overview-ref-text-link" onClick={()=>onNavigate('actions')}>Explore recommended actions <ArrowUpRight size={14}/></button>
      </section>
    </div>
    <div className="overview-ref-bottom-grid">
      <section className="card">
        <PanelTitle title="Inventory by Category" sub="Current stock value distribution"/>
        {stock.length ? <div className="overview-ref-donut-row"><div className="overview-ref-donut"><ResponsiveContainer><PieChart><Pie data={stock} dataKey="stock_value" nameKey="category" innerRadius={54} outerRadius={82} paddingAngle={3}>{stock.map((_:any,i:number)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}</Pie><Tooltip formatter={(v:any)=>fmtINR(v)}/></PieChart></ResponsiveContainer></div><div className="overview-ref-legend">{stock.slice(0,6).map((x:any,i:number)=><div key={x.category}><span><i style={{background:COLORS[i%COLORS.length]}}/>{x.category}</span><b>{fmtINR(x.stock_value)}</b></div>)}</div></div> : <div className="empty-state">Inventory category data is not available.</div>}
      </section>
      <section className="card overview-ref-recent">
        <PanelTitle title="Recent Sales" sub="Latest records available in the sales dataset" action={<button className="btn btn-sm" onClick={()=>onNavigate('sales')}>See all</button>}/>
        {recent.length ? <div className="table-wrap"><table><thead><tr><th>Product</th><th>Store</th><th>Qty</th><th>Revenue</th></tr></thead><tbody>{recent.slice(0,7).map((r:any,i:number)=><tr key={i}><td><strong>{r.product || '—'}</strong><small className="overview-ref-date">{r.date || ''}</small></td><td>{r.store || '—'}</td><td>{fmtNum(r.qty)}</td><td><strong>{fmtINR(r.revenue)}</strong></td></tr>)}</tbody></table></div> : <div className="empty-state">Recent sales will appear when sales data is available.</div>}
      </section>
    </div>
  </div>;
}

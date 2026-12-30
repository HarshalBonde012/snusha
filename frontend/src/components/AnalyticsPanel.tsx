import React from 'react';
import { ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, BarChart, Bar, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['#6C5CE7', '#00B894', '#F39C12', '#E84393', '#0984E3', '#D63031', '#00CEC9', '#A29BFE', '#E17055', '#55EFC4'];
type Point = Record<string, string | number>;
type Props = { title: string; subtitle?: string; trend?: Point[]; mix?: Point[]; bars?: Point[]; trendKey?: string; barKey?: string; mixKey?: string; trendLabel?: string; barLabel?: string; mixLabel?: string; currency?: boolean };
const money = (v: any) => new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 }).format(Number(v || 0));
const tip = (currency: boolean) => ({ formatter: (v: any) => currency ? '₹' + money(v) : money(v) });

export default function AnalyticsPanel({ title, subtitle, trend = [], mix = [], bars = [], trendKey = 'value', barKey = 'value', mixKey = 'value', trendLabel = 'Trend', barLabel = 'Comparison', mixLabel = 'Distribution', currency = false }: Props) {
  const hasTrend = trend.length > 0, hasMix = mix.length > 0, hasBars = bars.length > 0;
  return <section className="tab-analytics">
    <div className="tab-analytics-head"><div><span className="tab-analytics-eyebrow">QUICK INSIGHTS</span><h3>{title}</h3><p>{subtitle || 'Live visual summary from the selected tab data'}</p></div><span className="tab-analytics-live">● Data overview</span></div>
    <div className="tab-analytics-grid">
      {hasTrend && <article className="tab-chart-card"><h4>{trendLabel}</h4><p>Movement across available records</p><div className="tab-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={trend}><defs><linearGradient id="snushaTrendGradient" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#6C5CE7"/><stop offset="50%" stopColor="#00B894"/><stop offset="100%" stopColor="#E84393"/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee7e2"/><XAxis dataKey="name" tick={{fontSize:10}} axisLine={false} tickLine={false}/><YAxis tick={{fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>currency?'₹'+money(v):money(v)}/><Tooltip {...tip(currency)}/><Line type="monotone" dataKey={trendKey} stroke="url(#snushaTrendGradient)" strokeWidth={3} dot={{r:4,fill:'#E84393',stroke:'#fff',strokeWidth:2}} activeDot={{r:6,fill:'#6C5CE7'}}/></LineChart></ResponsiveContainer></div></article>}
      {hasMix && <article className="tab-chart-card"><h4>{mixLabel}</h4><p>Share of each category</p><div className="tab-chart"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={mix} dataKey={mixKey} nameKey="name" innerRadius="52%" outerRadius="78%" paddingAngle={3} stroke="none">{mix.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}</Pie><Tooltip {...tip(currency)}/><Legend verticalAlign="bottom" height={30} wrapperStyle={{fontSize:10}}/></PieChart></ResponsiveContainer></div></article>}
      {hasBars && <article className="tab-chart-card"><h4>{barLabel}</h4><p>Top values at a glance</p><div className="tab-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={bars} margin={{top:8,right:8,left:0,bottom:8}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee7e2"/><XAxis dataKey="name" tick={{fontSize:10}} axisLine={false} tickLine={false}/><YAxis tick={{fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>currency?'₹'+money(v):money(v)}/><Tooltip {...tip(currency)}/><Bar dataKey={barKey} radius={[6,6,0,0]} maxBarSize={38}>{bars.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}</Bar></BarChart></ResponsiveContainer></div></article>}
    </div>
  </section>;
}

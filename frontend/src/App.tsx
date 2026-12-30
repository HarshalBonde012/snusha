import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  UploadCloud,
  ReceiptText,
  CreditCard,
  Building2,
  ShoppingBag,
  Boxes,
  TrendingUp,
  Zap,
  FileBarChart2,
  MessageSquareText,
  FileSpreadsheet,
  FileText,
  Layers,
  Search,
  Bell,
  ChevronDown,
  Moon,
  Sun,
} from 'lucide-react';
import { apiGet } from './api';
import { OverviewTab } from './components/OverviewTab';
import { PipelineTab, SalesTab, InwardPaymentsTab, StockTab } from './components/DataTabs';
import { SuppliersTab, ProductsTab } from './components/SuppliersAndProducts';
import { ForecastTab, ActionsTab } from './components/ForecastAndActions';
import { ReportsTab, ChatTab } from './components/ReportsAndChat';
import { TwoLayerMLTab } from './components/TwoLayerMLTab';

const NAV = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, section: 'Core' },
  { id: 'pipeline', label: 'Upload & Pipeline', icon: UploadCloud, section: 'Core' },
  { id: 'sales', label: 'Sales', icon: ReceiptText, section: 'Data' },
  { id: 'inward', label: 'Inward & Payments', icon: CreditCard, section: 'Data' },
  { id: 'stock', label: 'Stock & Valuation', icon: Boxes, section: 'Data' },
  { id: 'products', label: 'Product Catalogue', icon: ShoppingBag, section: 'Data' },
  { id: 'suppliers', label: 'Suppliers', icon: Building2, section: 'Data' },
  { id: 'forecast', label: 'Forecast', icon: TrendingUp, section: 'Intelligence' },
  { id: 'two-layer', label: 'Two-Layer ML Lab', icon: Layers, section: 'Intelligence' },
  { id: 'actions', label: 'Actions Center', icon: Zap, section: 'Intelligence' },
  { id: 'reports', label: 'Report Builder', icon: FileBarChart2, section: 'Output' },
];

export default function App() {
  const [tab, setTab] = useState('overview');
  const [dashboard, setDashboard] = useState<any>(null);
  const [health, setHealth] = useState<any>(null);
  const [navSearch, setNavSearch] = useState('');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (localStorage.getItem('snusha-theme') as 'light' | 'dark') || 'light');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('snusha-theme', theme);
  }, [theme]);

  const loadDashboard = () => {
    apiGet('/dashboard').then(setDashboard).catch(() => {});
    apiGet('/health').then(setHealth).catch(() => {});
  };

  useEffect(() => { loadDashboard(); }, []);

  const current = NAV.find((n) => n.id === tab) || NAV[0];
  let lastSection = '';
  const visibleNav = NAV.filter((item) => `${item.label} ${item.section}`.toLowerCase().includes(navSearch.toLowerCase()));

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-badge">S</div>
          <div>
            <h1>SNUSHA</h1>
            <span>Retail Intelligence</span>
          </div>
        </div>

        {visibleNav.map((item) => {
          const Icon = item.icon;
          const showSection = item.section !== lastSection;
          lastSection = item.section;
          return (
            <React.Fragment key={item.id}>
              {showSection && <div className="nav-section">{item.section}</div>}
              <button className={`nav-item ${tab === item.id ? 'active' : ''}`} onClick={() => setTab(item.id)}>
                <Icon size={16} />
                {item.label}
              </button>
            </React.Fragment>
          );
        })}

        {visibleNav.length === 0 && <div className="nav-empty">No matching pages</div>}

        <div className="sidebar-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: health?.pipeline_ready ? '#10b981' : '#f59e0b', display: 'inline-block' }} />
            <span>{health?.pipeline_ready ? 'Pipeline D0–D4 Ready' : 'API Connected'}</span>
          </div>
          <div style={{ marginTop: 4, fontSize: 11, color: '#64748b' }}>v{health?.version || '1.0.0'} · 2 Stores Active</div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-title">
            <span className="eyebrow">RETAIL MANAGEMENT PLATFORM</span>
            <h2>{current.label}</h2>
            <p>Business overview and operational intelligence</p>
          </div>
          <div className="topbar-actions">
            <label className="topbar-search"><Search size={16} /><input value={navSearch} onChange={(e) => setNavSearch(e.target.value)} placeholder="Search pages..." aria-label="Search navigation" /></label>
            <button className="icon-action theme-toggle" aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'} title={theme === 'light' ? 'Dark theme' : 'Light theme'} onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>{theme === 'light' ? <Moon size={17}/> : <Sun size={17}/>}</button>
            <button className="icon-action" aria-label="Notifications"><Bell size={17} /><span /></button>
            <a className="btn btn-sm" href="/api/v1/reports/export/excel" download>
              <FileSpreadsheet size={14} /> Excel
            </a>
            <a className="btn btn-sm" href="/api/v1/reports/export/pdf" download>
              <FileText size={14} /> PDF
            </a>
            <button className="btn btn-primary btn-sm" onClick={() => setTab('chat')}>
              <MessageSquareText size={14} /> Ask AI
            </button>
          </div>
        </header>

        <main className="content">
          {tab === 'overview' && <OverviewTab data={dashboard} onNavigate={setTab} />}
          {tab === 'pipeline' && <PipelineTab onPipelineComplete={loadDashboard} />}
          {tab === 'sales' && <SalesTab />}
          {tab === 'inward' && <InwardPaymentsTab />}
          {tab === 'stock' && <StockTab />}
          {tab === 'products' && <ProductsTab />}
          {tab === 'suppliers' && <SuppliersTab />}
          {tab === 'forecast' && <ForecastTab />}
          {tab === 'two-layer' && <TwoLayerMLTab />}
          {tab === 'actions' && <ActionsTab />}
          {tab === 'reports' && <ReportsTab />}
          {tab === 'chat' && <ChatTab />}
        </main>
      </div>
    </div>
  );
}

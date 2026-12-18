'use client'

import { useMemo, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  ChevronDown,
  CircleHelp,
  Cloud,
  Download,
  Droplets,
  Gauge,
  LayoutDashboard,
  MapPin,
  Menu,
  MoreHorizontal,
  Radio,
  Search,
  Settings2,
  Wind,
  X,
} from 'lucide-react'

type Range = '24 hours' | '7 days' | '30 days'
type Station = { name: string; area: string; aqi: number; pm25: number; status: string; updated: string }

const baseStations: Station[] = [
  { name: 'Central Park', area: 'Downtown · Node 01', aqi: 42, pm25: 10.2, status: 'Good', updated: 'Just now' },
  { name: 'Riverside North', area: 'Riverside · Node 04', aqi: 58, pm25: 16.8, status: 'Moderate', updated: '1 min ago' },
  { name: 'East Market', area: 'East District · Node 07', aqi: 116, pm25: 41.3, status: 'Unhealthy', updated: '2 min ago' },
  { name: 'West Industrial', area: 'West District · Node 09', aqi: 76, pm25: 22.4, status: 'Moderate', updated: '1 min ago' },
]

const trendSets: Record<Range, number[]> = {
  '24 hours': [53, 48, 58, 45, 44, 50, 39, 43, 37, 45, 34, 42, 38, 47, 41, 36, 44, 32, 39, 35, 42, 33, 38, 30],
  '7 days': [61, 55, 48, 52, 44, 47, 38, 43, 37, 41, 35, 39, 33, 42, 36, 31, 37, 30, 35, 29, 34, 27, 32, 25],
  '30 days': [70, 65, 59, 62, 56, 60, 51, 56, 49, 54, 47, 52, 43, 48, 41, 47, 39, 44, 37, 41, 34, 39, 32, 29],
}

function TrendChart({ range }: { range: Range }) {
  const values = trendSets[range]
  const points = values.map((value, index) => `${(index / (values.length - 1)) * 100},${100 - value}`).join(' ')
  const area = `0,100 ${points} 100,100`

  return (
    <div className="chart-wrap" aria-label={`PM2.5 trend over ${range}`}>
      <div className="chart-y-labels"><span>60</span><span>45</span><span>30</span><span>15</span><span>0</span></div>
      <div className="chart-canvas">
        <div className="chart-grid"><i /><i /><i /><i /><i /></div>
        <svg className="trend-svg" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="PM2.5 line chart trending downward">
          <defs><linearGradient id="areaFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="var(--accent)" stopOpacity=".2"/><stop offset="100%" stopColor="var(--accent)" stopOpacity="0"/></linearGradient></defs>
          <polygon points={area} fill="url(#areaFill)" />
          <polyline points={points} fill="none" stroke="var(--accent)" strokeWidth="1.8" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
          <circle cx="100" cy={100 - values[values.length - 1]} r="2.1" fill="var(--accent)" stroke="var(--panel)" strokeWidth="1.1" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="chart-x-labels">{(range === '24 hours' ? ['12 AM', '4 AM', '8 AM', '12 PM', '4 PM', '8 PM'] : range === '7 days' ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['Dec 1', 'Dec 5', 'Dec 10', 'Dec 15', 'Dec 20', 'Dec 25']).map((label) => <span key={label}>{label}</span>)}</div>
      </div>
    </div>
  )
}

function AqiRing() {
  return <div className="aqi-ring" aria-label="Air quality index 68, moderate"><div><strong>68</strong><span>US AQI</span></div></div>
}

export default function AirQualityDashboard() {
  const [range, setRange] = useState<Range>('24 hours')
  const [activeNav, setActiveNav] = useState('Overview')
  const [mobileNav, setMobileNav] = useState(false)
  const [query, setQuery] = useState('')
  const [showAllAlerts, setShowAllAlerts] = useState(false)
  const stations = useMemo(() => baseStations.filter((station) => `${station.name} ${station.area}`.toLowerCase().includes(query.toLowerCase())), [query])

  return (
    <main className="app-shell">
      <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
        <div className="brand"><div className="brand-mark"><Wind size={20} strokeWidth={2.1} /></div><div><span className="brand-name">AEROSCOPE</span><span className="brand-caption">ENVIRONMENTAL INTELLIGENCE</span></div><button className="icon-button mobile-close" aria-label="Close navigation" onClick={() => setMobileNav(false)}><X size={18}/></button></div>
        <div className="workspace-switch"><div className="workspace-symbol">M</div><div className="workspace-copy"><strong>Metro City</strong><span>Monitoring network</span></div><ChevronDown size={15} /></div>
        <div className="nav-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          {[{ label: 'Overview', icon: LayoutDashboard }, { label: 'Live map', icon: MapPin }, { label: 'Stations', icon: Radio }, { label: 'Analytics', icon: Activity }].map(({ label, icon: Icon }) => <button key={label} onClick={() => { setActiveNav(label); setMobileNav(false) }} className={`nav-item ${activeNav === label ? 'nav-active' : ''}`}><Icon size={17}/><span>{label}</span>{label === 'Stations' && <span className="nav-count">12</span>}</button>)}
        </nav>
        <div className="nav-label tools-label">PREFERENCES</div>
        <nav className="main-nav" aria-label="Preferences"><button className="nav-item" onClick={() => setActiveNav('Alerts')}><Bell size={17}/><span>Alert rules</span><span className="alert-dot"/></button><button className="nav-item" onClick={() => setActiveNav('Settings')}><Settings2 size={17}/><span>Settings</span></button></nav>
        <div className="sidebar-bottom"><div className="system-status"><span className="status-dot"/><span>All systems operational</span></div><div className="profile"><div className="avatar">JD</div><div className="profile-copy"><strong>Jordan Davis</strong><span>Network administrator</span></div><MoreHorizontal size={18}/></div></div>
      </aside>
      {mobileNav && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setMobileNav(false)} />}

      <section className="main-area">
        <header className="topbar"><button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setMobileNav(true)}><Menu size={19}/></button><div className="breadcrumb"><span>Monitoring</span><span className="breadcrumb-slash">/</span><strong>{activeNav}</strong></div><div className="topbar-actions"><span className="demo-pill"><span/> DEMO DATA</span><button className="icon-button top-help" aria-label="Help"><CircleHelp size={18}/></button><button className="top-avatar" aria-label="Account menu">JD</button></div></header>

        <div className="dashboard-content">
          <section className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> CITY NETWORK <span className="eyebrow-separator">/</span> LIVE OVERVIEW</div><h1>Air quality overview</h1><p>Environmental conditions across Metro City.</p></div><div className="heading-actions"><button className="date-button"><span className="live-pulse"/> Live conditions <ChevronDown size={15}/></button><button className="export-button" onClick={() => window.print()}><Download size={15}/> <span>Export report</span></button></div></section>

          <section className="overview-grid" aria-label="Current air quality summary">
            <article className="summary-card aqi-card"><div className="summary-top"><span className="summary-label">CITYWIDE AIR QUALITY</span><MoreHorizontal size={17}/></div><div className="aqi-content"><AqiRing/><div className="aqi-copy"><strong>Moderate</strong><span>Air quality is acceptable</span><span>for most people today.</span></div></div><div className="card-foot"><span className="tiny-indicator"/> Updated just now <span className="foot-divider">·</span> 12 stations online</div></article>
            <article className="summary-card"><div className="summary-top"><span className="summary-label">FINE PARTICLES</span><div className="metric-icon teal-icon"><Cloud size={16}/></div></div><div className="metric-number">18.4 <span>µg/m³</span></div><div className="metric-bottom"><span className="trend-down"><ArrowDownRight size={14}/> 8.2%</span><span>vs. previous 24h</span></div><div className="mini-bars" aria-hidden="true">{[30,43,35,56,45,38,62,44,53,38,47,33,41,28,36,25,34,21,31,18,27,16,22,13].map((height, i) => <i key={i} style={{ height: `${height}%` }}/>)}</div></article>
            <article className="summary-card"><div className="summary-top"><span className="summary-label">CARBON DIOXIDE</span><div className="metric-icon blue-icon"><Activity size={16}/></div></div><div className="metric-number">412 <span>ppm</span></div><div className="metric-bottom"><span className="trend-up"><ArrowUpRight size={14}/> 2.1%</span><span>vs. previous 24h</span></div><div className="metric-context"><span className="context-line"><i style={{width:'42%'}}/></span><span>Outdoor baseline <b>420 ppm</b></span></div></article>
            <article className="summary-card"><div className="summary-top"><span className="summary-label">WEATHER CONDITIONS</span><div className="metric-icon neutral-icon"><Droplets size={16}/></div></div><div className="weather-main"><strong>22°</strong><span>Partly cloudy</span></div><div className="weather-details"><span><Wind size={14}/> 8 km/h</span><span><Droplets size={14}/> 64%</span></div><div className="weather-note">Temperature & humidity</div></article>
          </section>

          <section className="content-grid"><article className="panel trend-panel"><div className="panel-header"><div><div className="panel-title-row"><h2>Particulate matter</h2><span className="quality-tag">PM2.5</span></div><p>Average concentration across all stations</p></div><div className="range-control" role="group" aria-label="Chart time range">{(['24 hours','7 days','30 days'] as Range[]).map((item) => <button key={item} className={range === item ? 'range-active' : ''} onClick={() => setRange(item)}>{item}</button>)}</div></div><div className="chart-legend"><span className="legend-line"/> PM2.5 <span className="legend-unit">µg/m³</span><span className="chart-current">Current <strong>18.4</strong></span></div><TrendChart range={range}/><div className="chart-note"><span className="note-dot"/> Concentrations are trending down <span>·</span> Daily guideline: 15 µg/m³</div></article>

          <article className="panel alerts-panel"><div className="panel-header"><div><div className="panel-title-row"><h2>Network alerts</h2><span className="alert-count">2</span></div><p>Events needing your attention</p></div><button className="icon-button more-button" aria-label="More alert options"><MoreHorizontal size={18}/></button></div><div className="alert-list"><div className="alert-item"><div className="alert-icon critical"><AlertTriangle size={16}/></div><div className="alert-copy"><strong>Elevated PM2.5 detected</strong><span>East Market station · 41.3 µg/m³</span><span className="alert-time">8 minutes ago</span></div><span className="severity severity-high">HIGH</span></div><div className="alert-item"><div className="alert-icon warning"><Wind size={16}/></div><div className="alert-copy"><strong>Gas sensor calibration due</strong><span>West Industrial · Node 09</span><span className="alert-time">24 minutes ago</span></div><span className="severity severity-medium">MEDIUM</span></div>{showAllAlerts && <div className="alert-item"><div className="alert-icon warning"><Radio size={16}/></div><div className="alert-copy"><strong>Signal strength fluctuating</strong><span>Riverside North · Node 04</span><span className="alert-time">1 hour ago</span></div><span className="severity severity-low">LOW</span></div>}</div><button className="view-alerts" onClick={() => setShowAllAlerts((value) => !value)}>{showAllAlerts ? 'Show fewer alerts' : 'View all alerts'} <ArrowUpRight size={14}/></button></article></section>

          <section className="panel stations-panel"><div className="stations-header"><div><div className="panel-title-row"><h2>Monitoring stations</h2><span className="station-count">12</span></div><p>Live readings from your sensor network</p></div><div className="station-actions"><label className="search-box"><Search size={15}/><input aria-label="Search stations" placeholder="Search stations" value={query} onChange={(event) => setQuery(event.target.value)}/></label><button className="filter-button"><Settings2 size={15}/><span>Filter</span><ChevronDown size={13}/></button></div></div><div className="station-table-wrap"><table className="station-table"><thead><tr><th>STATION</th><th>AQI</th><th>PM2.5 <span>µg/m³</span></th><th>STATUS</th><th>LAST UPDATED</th><th aria-label="Actions"/></tr></thead><tbody>{stations.map((station) => <tr key={station.name}><td><div className="station-name"><div className="station-marker"><MapPin size={15}/></div><div><strong>{station.name}</strong><span>{station.area}</span></div></div></td><td><span className={`aqi-value ${station.status === 'Unhealthy' ? 'aqi-unhealthy' : ''}`}>{station.aqi}</span></td><td>{station.pm25.toFixed(1)}</td><td><span className={`station-status ${station.status.toLowerCase()}`}><i/>{station.status}</span></td><td className="updated-cell"><span className="tiny-indicator"/>{station.updated}</td><td><button className="row-more" aria-label={`More actions for ${station.name}`}><MoreHorizontal size={17}/></button></td></tr>)}</tbody></table>{stations.length === 0 && <div className="empty-search">No stations match “{query}”.</div>}</div><div className="table-footer"><span>Showing <strong>{stations.length}</strong> of 12 stations</span><button onClick={() => setActiveNav('Stations')}>View all stations <ArrowUpRight size={14}/></button></div></section>
          <footer className="dashboard-footer"><span><span className="footer-live-dot"/> Network telemetry nominal</span><span>Sample dashboard data · Not connected to sensors</span><span>Last sync: just now</span></footer>
        </div>
      </section>
    </main>
  )
}

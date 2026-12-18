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
import TelemetryChart from '@/components/telemetry-chart'
import { useLiveTelemetry } from '@/lib/use-live-telemetry'
import type { MqttStatus } from '@/lib/use-live-telemetry'

type AqiBand = { label: string; kind: string; value: number }

function estimateAqi(pm25: number): AqiBand {
  const bands = [
    { low: 0, high: 9, aqiLow: 0, aqiHigh: 50, label: 'Good', kind: 'good' },
    { low: 9.1, high: 35.4, aqiLow: 51, aqiHigh: 100, label: 'Moderate', kind: 'moderate' },
    { low: 35.5, high: 55.4, aqiLow: 101, aqiHigh: 150, label: 'Sensitive groups', kind: 'moderate' },
    { low: 55.5, high: 125.4, aqiLow: 151, aqiHigh: 200, label: 'Unhealthy', kind: 'unhealthy' },
    { low: 125.5, high: 225.4, aqiLow: 201, aqiHigh: 300, label: 'Very unhealthy', kind: 'unhealthy' },
    { low: 225.5, high: 325.4, aqiLow: 301, aqiHigh: 500, label: 'Hazardous', kind: 'unhealthy' },
  ]
  const concentration = Math.floor(pm25 * 10) / 10
  const band = bands.find((item) => concentration <= item.high) ?? bands[bands.length - 1]
  const value = Math.round(((band.aqiHigh - band.aqiLow) / (band.high - band.low)) * (concentration - band.low) + band.aqiLow)
  return { label: band.label, kind: band.kind, value: Math.max(0, Math.min(value, 500)) }
}

function relativeTime(timestamp: number, now: number) {
  if (!now || !timestamp) return 'Waiting for data'
  const seconds = Math.max(0, Math.floor((now - timestamp) / 1000))
  if (seconds < 5) return 'Just now'
  if (seconds < 60) return `${seconds}s ago`
  return `${Math.floor(seconds / 60)}m ago`
}

function formatValue(value: number | undefined, digits = 1) {
  return typeof value === 'number' ? value.toFixed(digits) : '—'
}

const connectionLabel: Record<MqttStatus, string> = {
  connecting: 'Connecting',
  connected: 'Connected',
  reconnecting: 'Reconnecting',
  disconnected: 'Offline',
  error: 'Connection error',
}

export default function AirQualityDashboard() {
  const [activeNav, setActiveNav] = useState('Overview')
  const [mobileNav, setMobileNav] = useState(false)
  const [query, setQuery] = useState('')
  const { status, latest, history, clock } = useLiveTelemetry()
  const isOnline = Boolean(latest && clock - latest.receivedAt <= 90000)
  const aqi = latest ? estimateAqi(latest.pm25) : null
  const stationName = latest ? latest.nodeId.replace(/^node/i, 'Node ') : 'Node 01'
  const stationIsElevated = Boolean(latest && latest.pm25 > 35.4)
  const stationLabel = latest ? `${stationName} · airquality/${latest.nodeId}/data` : 'airquality/node1/data'
  const matchesSearch = useMemo(() => !query || `${stationName} ${stationLabel}`.toLowerCase().includes(query.toLowerCase()), [query, stationName, stationLabel])

  return (
    <main className="app-shell">
      <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
        <div className="brand"><div className="brand-mark"><Wind size={20} strokeWidth={2.1} /></div><div><span className="brand-name">AEROSCOPE</span><span className="brand-caption">ENVIRONMENTAL INTELLIGENCE</span></div><button className="icon-button mobile-close" aria-label="Close navigation" onClick={() => setMobileNav(false)}><X size={18}/></button></div>
        <div className="workspace-switch"><div className="workspace-symbol">M</div><div className="workspace-copy"><strong>Metro City</strong><span>MQTT demo network</span></div><ChevronDown size={15} /></div>
        <div className="nav-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          {[{ label: 'Overview', icon: LayoutDashboard }, { label: 'Live map', icon: MapPin }, { label: 'Stations', icon: Radio }, { label: 'Analytics', icon: Activity }].map(({ label, icon: Icon }) => <button key={label} onClick={() => { setActiveNav(label); setMobileNav(false) }} className={`nav-item ${activeNav === label ? 'nav-active' : ''}`}><Icon size={17}/><span>{label}</span>{label === 'Stations' && latest && <span className="nav-count">1</span>}</button>)}
        </nav>
        <div className="nav-label tools-label">PREFERENCES</div>
        <nav className="main-nav" aria-label="Preferences"><button className="nav-item" onClick={() => setActiveNav('Alerts')}><Bell size={17}/><span>Alert rules</span>{stationIsElevated && <span className="alert-dot"/>}</button><button className="nav-item" onClick={() => setActiveNav('Settings')}><Settings2 size={17}/><span>Settings</span></button></nav>
        <div className="sidebar-bottom"><div className={`system-status ${status === 'connected' ? 'status-connected' : ''}`}><span className="status-dot"/><span>MQTT {connectionLabel[status].toLowerCase()}</span></div><div className="profile"><div className="avatar">JD</div><div className="profile-copy"><strong>Jordan Davis</strong><span>Network administrator</span></div><MoreHorizontal size={18}/></div></div>
      </aside>
      {mobileNav && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setMobileNav(false)} />}

      <section className="main-area">
        <header className="topbar"><button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setMobileNav(true)}><Menu size={19}/></button><div className="breadcrumb"><span>Monitoring</span><span className="breadcrumb-slash">/</span><strong>{activeNav}</strong></div><div className="topbar-actions"><span className="demo-pill"><span/> PUBLIC MQTT DEMO</span><button className="icon-button top-help" aria-label="Help"><CircleHelp size={18}/></button><button className="top-avatar" aria-label="Account menu">JD</button></div></header>

        <div className="dashboard-content">
          <section className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> HIVE MQ <span className="eyebrow-separator">/</span> LIVE TELEMETRY</div><h1>Air quality overview</h1><p>Live readings from the subscribed ESP32 sensor topic.</p></div><div className="heading-actions"><span className={`date-button connection-button ${status}`}><span className="live-pulse"/> {connectionLabel[status]} <ChevronDown size={15}/></span><button className="export-button" onClick={() => window.print()}><Download size={15}/> <span>Export report</span></button></div></section>

          <div className="demo-warning" role="note"><AlertTriangle size={15}/><span>Public unauthenticated demo feed. Messages can be spoofed; do not use these readings for health or safety decisions.</span></div>

          <section className="overview-grid" aria-label="Current air quality summary">
            <article className="summary-card aqi-card"><div className="summary-top"><span className="summary-label">ESTIMATED PM2.5 AQI</span><MoreHorizontal size={17}/></div><div className="aqi-content"><div className={`aqi-ring ${aqi?.kind ?? ''}`} aria-label={aqi ? `Estimated AQI ${aqi.value}, ${aqi.label}` : 'Waiting for sensor data'}><div><strong>{aqi?.value ?? '—'}</strong><span>US AQI</span></div></div><div className="aqi-copy"><strong className={aqi?.kind ?? ''}>{aqi?.label ?? 'No reading yet'}</strong><span>{latest ? 'Calculated from live PM2.5.' : 'Waiting for a valid MQTT reading.'}</span><span>Low-cost sensor estimate.</span></div></div><div className="card-foot"><span className={`tiny-indicator ${isOnline ? '' : 'indicator-muted'}`}/> {latest ? `Updated ${relativeTime(latest.receivedAt, clock)}` : 'No sensor message received'} <span className="foot-divider">·</span> {isOnline ? '1 node online' : '0 nodes online'}</div></article>
            <article className="summary-card"><div className="summary-top"><span className="summary-label">FINE PARTICLES</span><div className="metric-icon teal-icon"><Cloud size={16}/></div></div><div className="metric-number">{formatValue(latest?.pm25)} <span>µg/m³</span></div><div className="metric-bottom"><span className={latest ? 'trend-down' : 'trend-neutral'}>{latest ? <><ArrowDownRight size={14}/> LIVE</> : '—'}</span><span>{latest ? 'MQTT reading' : 'Waiting for node1'}</span></div><div className="mini-bars" aria-hidden="true">{Array.from({ length: 24 }, (_, index) => { const sample = history.slice(-24)[index]; const height = sample ? Math.max(4, Math.min(100, sample.pm25 / 60 * 100)) : 5; return <i key={index} style={{ height: `${height}%` }}/> })}</div></article>
            <article className="summary-card"><div className="summary-top"><span className="summary-label">COARSE PARTICLES</span><div className="metric-icon blue-icon"><Activity size={16}/></div></div><div className="metric-number">{formatValue(latest?.pm10)} <span>µg/m³</span></div><div className="metric-bottom"><span className="trend-neutral">{latest ? 'LIVE' : '—'}</span><span>{latest ? 'MQTT reading' : 'Waiting for node1'}</span></div><div className="metric-context"><span className="context-line"><i style={{ width: `${latest ? Math.min(100, latest.pm10 / 150 * 100) : 0}%` }}/></span><span>PMS / SDS sensor output</span></div></article>
            <article className="summary-card"><div className="summary-top"><span className="summary-label">ENVIRONMENT</span><div className="metric-icon neutral-icon"><Droplets size={16}/></div></div><div className="weather-main"><strong>{latest ? `${latest.temperature.toFixed(1)}°` : '—'}</strong><span>{latest ? 'Sensor temperature' : 'Waiting for node1'}</span></div><div className="weather-details"><span><Wind size={14}/> {latest ? `${latest.humidity.toFixed(0)}% RH` : '—'}</span><span><Droplets size={14}/> {latest ? `${latest.gasRaw} ADC` : '—'}</span></div><div className="weather-note">Humidity · MQ-135 raw ADC</div></article>
          </section>

          <section className="content-grid"><article className="panel trend-panel"><div className="panel-header"><div><div className="panel-title-row"><h2>Particulate matter</h2><span className="quality-tag">PM2.5</span></div><p>Recent messages from this browser session</p></div><span className="chart-current">Current <strong>{formatValue(latest?.pm25)}</strong> µg/m³</span></div><div className="chart-legend"><span className="legend-line"/> PM2.5 <span className="legend-unit">µg/m³</span><span className="chart-session">Up to 24 recent readings · not stored</span></div><TelemetryChart readings={history}/><div className="chart-note"><span className="note-dot"/> Live readings are held in memory for this session only <span>·</span> Validate against a calibrated reference</div></article>

          <article className="panel alerts-panel"><div className="panel-header"><div><div className="panel-title-row"><h2>Network alerts</h2><span className="alert-count">{stationIsElevated ? 1 : 0}</span></div><p>Based on the latest received sensor message</p></div><button className="icon-button more-button" aria-label="More alert options"><MoreHorizontal size={18}/></button></div><div className="alert-list">{stationIsElevated ? <div className="alert-item"><div className="alert-icon critical"><AlertTriangle size={16}/></div><div className="alert-copy"><strong>Elevated PM2.5 reading</strong><span>{stationName} · {latest?.pm25.toFixed(1)} µg/m³</span><span className="alert-time">{relativeTime(latest?.receivedAt ?? 0, clock)}</span></div><span className="severity severity-high">CHECK</span></div> : <div className="alert-empty">{latest ? 'No threshold alerts for the current reading.' : 'Alerts will appear after a valid sensor message arrives.'}</div>}</div><div className="alert-source">Demo threshold: PM2.5 above 35.4 µg/m³</div></article></section>

          <section className="panel stations-panel"><div className="stations-header"><div><div className="panel-title-row"><h2>Monitoring stations</h2><span className="station-count">{isOnline ? '1' : '0'}</span></div><p>Subscribed sensor: {stationLabel}</p></div><div className="station-actions"><label className="search-box"><Search size={15}/><input aria-label="Search stations" placeholder="Search stations" value={query} onChange={(event) => setQuery(event.target.value)}/></label><button className="filter-button" onClick={() => setQuery('')}><Settings2 size={15}/><span>Reset</span><ChevronDown size={13}/></button></div></div><div className="station-table-wrap"><table className="station-table"><thead><tr><th>STATION / TOPIC</th><th>AQI*</th><th>PM2.5 <span>µg/m³</span></th><th>PM10 <span>µg/m³</span></th><th>MQ-135 <span>ADC</span></th><th>STATUS</th><th>LAST UPDATED</th><th aria-label="Actions"/></tr></thead><tbody>{latest && matchesSearch ? <tr><td><div className="station-name"><div className="station-marker"><MapPin size={15}/></div><div><strong>{stationName}</strong><span>Public MQTT demo · node1</span></div></div></td><td><span className={`aqi-value ${aqi?.kind === 'unhealthy' ? 'aqi-unhealthy' : ''}`}>{aqi?.value ?? '—'}</span></td><td>{latest.pm25.toFixed(1)}</td><td>{latest.pm10.toFixed(1)}</td><td>{latest.gasRaw}</td><td><span className={`station-status ${aqi?.kind ?? ''}`}><i/>{isOnline ? (aqi?.label ?? 'Live') : 'Stale'}</span></td><td className="updated-cell"><span className={`tiny-indicator ${isOnline ? '' : 'indicator-muted'}`}/>{relativeTime(latest.receivedAt, clock)}</td><td><button className="row-more" aria-label="More actions for Node 01"><MoreHorizontal size={17}/></button></td></tr> : <tr><td colSpan={8} className="empty-table-cell">{latest ? 'No sensor station matches your search.' : 'Waiting for valid telemetry on airquality/node1/data…'}</td></tr>}</tbody></table></div><div className="table-footer"><span>Showing <strong>{latest && matchesSearch ? '1' : '0'}</strong> live MQTT node</span><button onClick={() => setActiveNav('Stations')}>Topic details <ArrowUpRight size={14}/></button></div></section>
          <footer className="dashboard-footer"><span><span className={`footer-live-dot ${isOnline ? '' : 'indicator-muted'}`}/> {status === 'connected' ? `HiveMQ public broker · ${connectionLabel[status]}` : `HiveMQ public broker · ${connectionLabel[status]}`}</span><span>Public unauthenticated topic: airquality/node1/data</span><span>Last message: {latest ? relativeTime(latest.receivedAt, clock) : 'none yet'}</span></footer>
          <p className="measurement-note">* AQI is an estimate from low-cost PM2.5 sensor data using US EPA breakpoints. Public demo messages are unauthenticated, can be spoofed, and are not suitable for health, safety, or regulatory decisions.</p>
        </div>
      </section>
    </main>
  )
}

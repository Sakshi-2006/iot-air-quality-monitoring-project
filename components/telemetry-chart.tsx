type Sample = { pm25: number; receivedAt: number }

function shortTime(timestamp: number) {
  return new Date(timestamp).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}

export default function TelemetryChart({ readings }: { readings: Sample[] }) {
  if (readings.length < 2) {
    return <div className="chart-empty">The trend appears after two valid sensor messages arrive.</div>
  }

  const visible = readings.slice(-24)
  const values = visible.map((reading) => reading.pm25)
  const points = values.map((value, index) => `${(index / (values.length - 1)) * 100},${100 - Math.min(value, 60) / 60 * 100}`).join(' ')
  const area = `0,100 ${points} 100,100`
  const labels = [visible[0], visible[Math.floor((visible.length - 1) / 2)], visible[visible.length - 1]]

  return (
    <div className="chart-wrap" aria-label="PM2.5 from recent MQTT sensor messages">
      <div className="chart-y-labels"><span>60</span><span>45</span><span>30</span><span>15</span><span>0</span></div>
      <div className="chart-canvas">
        <div className="chart-grid"><i /><i /><i /><i /><i /></div>
        <svg className="trend-svg" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Recent PM2.5 sensor trend">
          <defs><linearGradient id="areaFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="var(--accent)" stopOpacity=".2"/><stop offset="100%" stopColor="var(--accent)" stopOpacity="0"/></linearGradient></defs>
          <polygon points={area} fill="url(#areaFill)" />
          <polyline points={points} fill="none" stroke="var(--accent)" strokeWidth="1.8" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
        <div className="chart-x-labels">{labels.map((sample, index) => <span key={`${sample.receivedAt}-${index}`}>{shortTime(sample.receivedAt)}</span>)}</div>
      </div>
    </div>
  )
}

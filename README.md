# IoT Air Quality Monitoring Project

[Open the live app](https://iot-air-quality-monitoring-project.vercel.app)

A Next.js dashboard that displays live air-quality telemetry from an ESP32 sensor network through MQTT. It currently subscribes to the public HiveMQ broker and visualizes readings for the `airquality/node1/data` topic.

## Features

- Live MQTT connection status and sensor freshness
- PM2.5 and PM10 particulate readings
- Temperature, humidity, and MQ-135 raw ADC values
- Estimated US AQI from PM2.5 concentrations
- Recent PM2.5 trend chart
- Elevated PM2.5 alert indicator
- Station search and printable/exportable dashboard
- Responsive desktop and mobile interface

## Live Data Format

The dashboard expects JSON messages in this format:

```json
{
  "temp": 25.4,
  "hum": 48,
  "gas": 1200,
  "pm25": 18.3,
  "pm10": 32.1
}
```

The MQTT configuration is defined in `lib/use-live-telemetry.ts`:

- Broker: `wss://broker.hivemq.com:8884/mqtt`
- Topic: `airquality/node1/data`
- Delivery: QoS 0
- Chart history: up to 48 readings in memory, with 24 readings shown

## AQI Disclaimer

The displayed AQI is an estimate calculated from low-cost PM2.5 sensor data using US EPA concentration breakpoints. The public MQTT broker is unauthenticated, so readings can be delayed or spoofed.

Do not use this demo for health, safety, regulatory, or emergency decisions.

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- MQTT.js
- Lucide React
- Vercel Analytics

## Local Development

Requirements:

- Node.js 20 or later
- pnpm

Install dependencies and start the development server:

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000`.

## Production Build

```bash
pnpm build
pnpm start
```

## Deployment

The project is intended for deployment on Vercel. No MQTT credentials or environment variables are currently required because the demo connects directly to a public broker from the browser.

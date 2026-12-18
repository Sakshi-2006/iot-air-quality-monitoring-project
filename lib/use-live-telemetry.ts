'use client'

import { useEffect, useState } from 'react'
import type { MqttClient } from 'mqtt'

export type SensorReading = {
  nodeId: string
  temperature: number
  humidity: number
  gasRaw: number
  pm25: number
  pm10: number
  receivedAt: number
}

export type MqttStatus = 'connecting' | 'connected' | 'reconnecting' | 'disconnected' | 'error'

const BROKER_URL = 'wss://broker.hivemq.com:8884/mqtt'
const TOPIC = 'airquality/node1/data'

function parseReading(payload: Uint8Array): Omit<SensorReading, 'nodeId' | 'receivedAt'> | null {
  if (payload.byteLength === 0 || payload.byteLength > 4096) return null

  try {
    const value: unknown = JSON.parse(new TextDecoder().decode(payload))
    if (!value || typeof value !== 'object') return null

    const message = value as Record<string, unknown>
    const fields = ['temp', 'hum', 'gas', 'pm25', 'pm10'] as const
    if (!fields.every((field) => typeof message[field] === 'number' && Number.isFinite(message[field]))) return null

    const temperature = message.temp as number
    const humidity = message.hum as number
    const gasRaw = message.gas as number
    const pm25 = message.pm25 as number
    const pm10 = message.pm10 as number

    if (temperature < -40 || temperature > 85) return null
    if (humidity < 0 || humidity > 100) return null
    if (gasRaw < 0 || gasRaw > 4095) return null
    if (pm25 < 0 || pm25 > 2000 || pm10 < 0 || pm10 > 2000) return null

    return { temperature, humidity, gasRaw, pm25, pm10 }
  } catch {
    return null
  }
}

export function useLiveTelemetry() {
  const [status, setStatus] = useState<MqttStatus>('connecting')
  const [latest, setLatest] = useState<SensorReading | null>(null)
  const [history, setHistory] = useState<SensorReading[]>([])
  const [clock, setClock] = useState(0)

  useEffect(() => {
    let disposed = false
    let client: MqttClient | undefined

    const connect = async () => {
      try {
        const mqtt = await import('mqtt')
        if (disposed) return

        client = mqtt.connect(BROKER_URL, {
          clientId: `aeroscope_demo_${crypto.randomUUID().replaceAll('-', '').slice(0, 20)}`,
          clean: true,
          connectTimeout: 12000,
          keepalive: 30,
          reconnectPeriod: 5000,
        })

        client.on('connect', () => {
          if (disposed) return
          setStatus('connected')
          client?.subscribe(TOPIC, { qos: 0 }, (error) => {
            if (!disposed && error) setStatus('error')
          })
        })
        client.on('reconnect', () => !disposed && setStatus('reconnecting'))
        client.on('offline', () => !disposed && setStatus('disconnected'))
        client.on('close', () => !disposed && setStatus('disconnected'))
        client.on('error', () => !disposed && setStatus('error'))
        client.on('message', (topic, payload) => {
          if (disposed || topic !== TOPIC) return
          const parsed = parseReading(payload)
          if (!parsed) return

          const reading: SensorReading = {
            ...parsed,
            nodeId: 'node1',
            receivedAt: Date.now(),
          }
          setLatest(reading)
          setHistory((current) => [...current, reading].slice(-48))
        })
      } catch {
        if (!disposed) setStatus('error')
      }
    }

    void connect()
    const timer = window.setInterval(() => setClock(Date.now()), 5000)
    return () => {
      disposed = true
      window.clearInterval(timer)
      client?.end(true)
    }
  }, [])

  return { status, latest, history, clock }
}

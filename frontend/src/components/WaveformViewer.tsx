import {
  Activity,
  AlertCircle,
  DownloadCloud,
  FileText,
  ImageDown,
  Loader2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type CSSProperties,
} from 'react'
import './WaveformViewer.css'

type WaveformPoint = Record<string, string | number>

export interface NormalizedWaveformData {
  success: boolean
  error?: string
  waveform_data?: WaveformPoint[]
  signals?: {
    name: string
    direction?: string
  }[]
  waveform_url?: string
  simulation_log?: string
}

interface WaveformViewerProps {
  data: NormalizedWaveformData | null
  loading: boolean
}

const DEFAULT_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#22d3ee', '#f97316'] as const
const BASE_SPACING = 80
const MIN_ZOOM = 0.5
const MAX_ZOOM = 3

const WaveformViewer = ({ data, loading }: WaveformViewerProps) => {
  const [zoomLevel, setZoomLevel] = useState(1)
  const [signalLabels, setSignalLabels] = useState<Record<string, string>>({})

  const signals = useMemo(() => {
    const source = data?.signals
    return Array.isArray(source) ? source : []
  }, [data?.signals])

  const waveformData = useMemo(() => {
    const source = data?.waveform_data
    return Array.isArray(source) ? (source as WaveformPoint[]) : []
  }, [data?.waveform_data])

  const isSuccess = Boolean(data?.success)

  const uniqueSignals = useMemo(() => {
    return Array.from(new Map(signals.map((signal) => [signal.name, signal])).values())
  }, [signals])

  useEffect(() => {
    setSignalLabels((prev) => {
      const next = { ...prev }
      let changed = false
      uniqueSignals.forEach((signal) => {
        if (!next[signal.name]) {
          next[signal.name] = signal.name
          changed = true
        }
      })
      return changed ? next : prev
    })
  }, [uniqueSignals])

  const spacing = useMemo(() => BASE_SPACING * zoomLevel, [zoomLevel])
  const colors = useMemo(() => DEFAULT_COLORS, [])

  const transformedData = useMemo(() => {
    return waveformData.map((point) => {
      const mapped: Record<string, number | string> = { time: point.time }
      uniqueSignals.forEach((signal) => {
        const rawValue = point[signal.name]
        if (rawValue === '1' || rawValue === 1) {
          mapped[signal.name] = 1
        } else if (rawValue === '0' || rawValue === 0) {
          mapped[signal.name] = 0
        } else if (rawValue !== undefined) {
          const parsed = typeof rawValue === 'string' ? parseInt(rawValue, 2) : Number(rawValue)
          mapped[signal.name] = Number.isFinite(parsed) ? parsed : 0
        } else {
          mapped[signal.name] = 0
        }
      })
      return mapped
    })
  }, [waveformData, uniqueSignals])

  const handleZoomDelta = useCallback((delta: number) => {
    setZoomLevel((prev) => {
      const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, prev + delta))
      return Number(next.toFixed(2))
    })
  }, [])

  const handleZoomSlider = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const value = Number(event.target.value)
    setZoomLevel(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value)))
  }, [])

  const handleWheelZoom = useCallback(
    (event: React.WheelEvent<HTMLDivElement>) => {
      if (!event.ctrlKey && !event.metaKey && !event.shiftKey) return
      event.preventDefault()
      handleZoomDelta(event.deltaY > 0 ? -0.1 : 0.1)
    },
    [handleZoomDelta]
  )

  const handleSignalRename = useCallback((originalName: string, value: string) => {
    setSignalLabels((prev) => ({ ...prev, [originalName]: value }))
  }, [])

  const resetSignalRenames = useCallback(() => {
    setSignalLabels({})
  }, [])

  const handleExportPng = useCallback(() => {
    if (transformedData.length === 0 || uniqueSignals.length === 0) return

    const rowHeight = 80
    const headerHeight = 70
    const labelWidth = 200
    const footerPadding = 40
    const spacingPx = spacing
    const width = labelWidth + transformedData.length * spacingPx + 80
    const height = headerHeight + uniqueSignals.length * rowHeight + footerPadding
    const scale = window.devicePixelRatio || 1

    const canvas = document.createElement('canvas')
    canvas.width = width * scale
    canvas.height = height * scale
    const context = canvas.getContext('2d')
    if (!context) return

    context.scale(scale, scale)
    context.fillStyle = '#0f172a'
    context.fillRect(0, 0, width, height)

    context.fillStyle = '#e2e8f0'
    context.font = '600 18px "JetBrains Mono", "Fira Code", monospace'
    context.fillText('Waveform Capture', 24, 36)

    context.fillStyle = '#94a3b8'
    context.font = '12px "JetBrains Mono", "Fira Code", monospace'
    context.fillText('Time (ns)', labelWidth, headerHeight - 18)

    transformedData.forEach((point, index) => {
      const x = labelWidth + index * spacingPx
      context.strokeStyle = '#1e293b'
      context.lineWidth = 1
      context.beginPath()
      context.moveTo(x, headerHeight)
      context.lineTo(x, height - footerPadding)
      context.stroke()

      const labelX = x + spacingPx / 2 - 16
      context.fillStyle = '#64748b'
      context.fillText(String(point.time), labelX, headerHeight - 24)
    })

    uniqueSignals.forEach((signal, signalIndex) => {
      const displayName = signalLabels[signal.name] ?? signal.name
      const baseY = headerHeight + signalIndex * rowHeight
      const highY = baseY + 20
      const lowY = baseY + 60
      const color = colors[signalIndex % colors.length]

      context.fillStyle = '#e2e8f0'
      context.font = '600 16px "JetBrains Mono", "Fira Code", monospace'
      context.fillText(displayName, 24, baseY + 28)
      if (signal.direction) {
        context.fillStyle = '#94a3b8'
        context.font = '12px "JetBrains Mono", "Fira Code", monospace'
        context.fillText(signal.direction, 24, baseY + 46)
      }

      transformedData.forEach((point, index) => {
        const value = point[signal.name]
        const nextPoint = transformedData[index + 1]
        const nextValue = nextPoint?.[signal.name]

        const x1 = labelWidth + index * spacingPx
        const x2 = labelWidth + (index + 1) * spacingPx
        const y = value === 1 ? highY : lowY
        const nextY = nextValue === 1 ? highY : lowY

        context.strokeStyle = color
        context.lineWidth = 3
        context.beginPath()
        context.moveTo(x1, y)
        context.lineTo(x2, y)
        context.stroke()

        if (nextValue !== undefined && value !== nextValue) {
          context.beginPath()
          context.moveTo(x2, y)
          context.lineTo(x2, nextY)
          context.stroke()
        }

        context.fillStyle = '#94a3b8'
        context.font = '12px "JetBrains Mono", "Fira Code", monospace'
        context.fillText(String(value), x1 + spacingPx / 2 - 10, y - 8)
      })
    })

    const link = document.createElement('a')
    link.href = canvas.toDataURL('image/png')
    link.download = `waveform-${Date.now()}.png`
    link.click()
  }, [colors, signalLabels, spacing, transformedData, uniqueSignals])

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto mb-4 animate-spin text-primary-500" size={48} />
          <p className="text-gray-400">Running simulation...</p>
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center text-gray-400">
          <Activity className="mx-auto mb-4 text-gray-600" size={64} />
          <p className="text-lg">Click "Simulate" to view waveforms</p>
          <p className="mt-2 text-sm">Visualize signal behavior over time</p>
        </div>
      </div>
    )
  }

  if (!isSuccess) {
    return (
      <div className="p-6">
        <div className="rounded-lg border border-red-700 bg-red-900/20 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-1 flex-shrink-0 text-red-500" size={20} />
            <div>
              <h3 className="mb-1 font-semibold text-red-400">Simulation Failed</h3>
              <p className="text-sm text-gray-300">{data.error ?? 'An error occurred during simulation'}</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const safeData = data as NormalizedWaveformData

  return (
    <div className="space-y-6 p-6">
      {uniqueSignals.length > 0 ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h3 className="font-semibold text-white">Signals</h3>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleZoomDelta(-0.2)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-700 bg-slate-900 text-gray-300 transition hover:border-slate-500 hover:text-white"
                aria-label="Zoom out"
              >
                <ZoomOut size={16} />
              </button>
              <input
                type="range"
                min={MIN_ZOOM}
                max={MAX_ZOOM}
                step={0.1}
                value={zoomLevel}
                onChange={handleZoomSlider}
                className="w-32 accent-primary-500"
                aria-label="Waveform zoom"
              />
              <button
                type="button"
                onClick={() => handleZoomDelta(0.2)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-700 bg-slate-900 text-gray-300 transition hover:border-slate-500 hover:text-white"
                aria-label="Zoom in"
              >
                <ZoomIn size={16} />
              </button>
              <span className="w-12 text-right text-xs font-semibold text-gray-400">{Math.round(zoomLevel * 100)}%</span>
              <button
                type="button"
                onClick={handleExportPng}
                className="inline-flex items-center gap-2 rounded-md border border-primary-700 bg-primary-900/20 px-3 py-2 text-sm font-medium text-primary-200 transition-colors hover:bg-primary-900/30"
              >
                <ImageDown size={16} />
                Export PNG
              </button>
              <button
                type="button"
                onClick={resetSignalRenames}
                className="inline-flex items-center gap-2 rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-medium text-gray-300 transition hover:border-slate-500 hover:text-white"
              >
                <RotateCcw size={16} />
                Reset Names
              </button>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-slate-700 bg-slate-900">
            <table className="w-full">
              <thead className="bg-slate-800">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">Signal Name</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">Direction</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">Color</th>
                </tr>
              </thead>
              <tbody>
                {uniqueSignals.map((signal, index) => (
                  <tr key={signal.name} className="border-t border-slate-700">
                    <td className="px-4 py-3 text-sm text-gray-300">
                      <input
                        value={signalLabels[signal.name] ?? signal.name}
                        onChange={(event) => handleSignalRename(signal.name, event.target.value)}
                        className="w-full rounded-md border border-slate-600 bg-slate-800 px-2 py-1 text-sm font-mono text-gray-200 focus:border-primary-500 focus:outline-none"
                        aria-label={`Rename signal ${signal.name}`}
                      />
                      <p className="mt-1 text-xs font-mono text-slate-500">Original: {signal.name}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-400">{signal.direction ?? 'N/A'}</td>
                    <td className="px-4 py-3">
                      <div
                        className="color-indicator"
                        style={{ '--color': colors[index % colors.length] } as CSSProperties}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {safeData.waveform_url && (
            <a
              href={safeData.waveform_url}
              download
              className="inline-flex items-center gap-2 rounded-md border border-primary-700 bg-primary-900/20 px-3 py-2 text-sm font-medium text-primary-300 transition-colors hover:bg-primary-900/30"
            >
              <DownloadCloud size={16} />
              Download VCD
            </a>
          )}

          {safeData.simulation_log && (
            <details className="rounded-lg border border-slate-700 bg-slate-900">
              <summary className="flex cursor-pointer items-center gap-2 px-4 py-2 text-sm font-semibold text-gray-300">
                <FileText size={16} />
                Simulation Log
              </summary>
              <pre className="whitespace-pre-wrap border-t border-slate-700 px-4 py-3 text-xs text-gray-300">
                {safeData.simulation_log}
              </pre>
            </details>
          )}
        </section>
      ) : (
        <div className="text-center text-gray-400">
          <p className="text-sm">No signals were returned from the simulator.</p>
        </div>
      )}

      {transformedData.length > 0 && uniqueSignals.length > 0 ? (
        <section>
          <h3 className="mb-3 font-semibold text-white">Digital Waveform View</h3>
          <div
            className="overflow-x-auto rounded-lg border border-slate-700 bg-slate-900 p-6"
            onWheel={handleWheelZoom}
          >
            <div className="min-w-max space-y-8">
              <div className="mb-2 flex items-center gap-4">
                <div className="w-40 flex-shrink-0 text-sm font-semibold text-gray-400">Time (ns)</div>
                <div className="relative flex flex-1 items-center">
                  {transformedData.map((point, index) => (
                    <div
                      key={index}
                      className="time-marker"
                      style={{ '--left': `${index * spacing}px` } as CSSProperties}
                    >
                      {point.time}
                    </div>
                  ))}
                </div>
              </div>

              {uniqueSignals.map((signal, signalIndex) => {
                const displayName = signalLabels[signal.name] ?? signal.name
                return (
                  <div key={signal.name} className="flex items-center gap-4">
                    <div className="flex w-40 flex-shrink-0 items-center gap-2">
                      <div
                        className="color-indicator"
                        style={{ '--color': colors[signalIndex % colors.length] } as CSSProperties}
                      />
                      <span className="font-mono text-base font-semibold text-white">{displayName}</span>
                      {signal.direction && (
                        <span className="ml-2 font-mono text-sm text-gray-400">{signal.direction}</span>
                      )}
                    </div>

                    <div className="relative flex flex-1 items-center rounded border border-slate-600 bg-slate-800">
                      {transformedData.map((_point, index) => (
                        <div
                          key={`grid-${signal.name}-${index}`}
                          className="grid-line"
                          style={{ '--left': `${index * spacing}px` } as CSSProperties}
                        />
                      ))}

                      <svg
                        className="waveform-svg"
                        style={{ '--min-width': `${transformedData.length * spacing}px` } as CSSProperties}
                        width={Math.max(transformedData.length * spacing, 1)}
                        height={80}
                      >
                        {transformedData.map((point, index) => {
                          const value = point[signal.name]
                          const nextPoint = transformedData[index + 1]
                          const nextValue = nextPoint?.[signal.name]

                          const x1 = index * spacing
                          const x2 = (index + 1) * spacing
                          const y = value === 1 ? 10 : 60
                          const nextY = nextValue === 1 ? 10 : 60

                          return (
                            <g key={`${signal.name}-${index}`}>
                              <line
                                x1={x1}
                                y1={y}
                                x2={x2}
                                y2={y}
                                stroke={colors[signalIndex % colors.length]}
                                strokeWidth="3"
                              />
                              {nextValue !== undefined && value !== nextValue && (
                                <line
                                  x1={x2}
                                  y1={y}
                                  x2={x2}
                                  y2={nextY}
                                  stroke={colors[signalIndex % colors.length]}
                                  strokeWidth="3"
                                />
                              )}
                              <text
                                x={x1 + spacing / 2}
                                y={y - 5}
                                fill="#94a3b8"
                                fontSize="12"
                                textAnchor="middle"
                              >
                                {value as string | number}
                              </text>
                            </g>
                          )
                        })}
                      </svg>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      ) : (
        <div className="text-center text-gray-400">
          <p className="text-sm">No waveform samples were returned from the simulator.</p>
        </div>
      )}
    </div>
  )
}

export default WaveformViewer

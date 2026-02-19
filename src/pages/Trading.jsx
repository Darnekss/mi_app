import React, { useState, useEffect, useRef } from "react"
import "../styles/Trading.css"

export default function Trading() {
  useEffect(() => {
    try { console.log('Trading component mounted') } catch(e){}
  }, [])
  const MARKET_MULTIPLIER = {
    "Synthetic - Volatile": 1,
    "Synthetic - Crash": 1,
    "Synthetic - Boom": 1,
    "Forex": 100000,
    "Metales": 100,
    "Cripto": 1
  }

  // Default tick value (USD) per 1.0 lot for synthetic markets (USD per point per lot)
  const DEFAULT_TICK_PER_LOT = {
    "Synthetic - Volatile": 0.005,
    "Synthetic - Crash": 0.005,
    "Synthetic - Boom": 0.005
  }

  const [trades, setTrades] = useState([])

  // Deriv connection & symbols
  const [derivToken, setDerivToken] = useState("")
  const [derivConnected, setDerivConnected] = useState(false)
  const derivWsRef = useRef(null)
  const wsTicksRef = useRef(null)
  const [symbolsByMarket, setSymbolsByMarket] = useState({})
  const [livePrice, setLivePrice] = useState(null)
  const [autoEntry, setAutoEntry] = useState(true)

  const [exchangeRate, setExchangeRate] = useState(7)
  const pdfRef = useRef()

  const [form, setForm] = useState({
    mercado: "Synthetic - Volatile",
    instrumento: "",
    direccion: "long",
    tickPerLot: "",
    inversion: "",
    lotaje: "",
    entry: "",
    tp: "",
    sl: "",
    exit: ""
  })

  useEffect(() => {
    try { localStorage.setItem("trading-trades", JSON.stringify(trades)) } catch(e){ console.error('save trades', e) }
  }, [trades])
  useEffect(() => {
    // read persisted trades and exchange rate after mount (avoid SSR/localStorage during render)
    try {
      const raw = localStorage.getItem("trading-trades")
      if (raw) setTrades(JSON.parse(raw))
    } catch (e) { console.error('read trades', e) }
    try {
      const v = localStorage.getItem("trading-exchange")
      if (v) setExchangeRate(parseFloat(v))
    } catch (e) { console.error('read exchange', e) }
  }, [])
  useEffect(() => { try { localStorage.setItem("trading-exchange", String(exchangeRate)) } catch(e){ console.error('save exchange', e) } }, [exchangeRate])

  // Cleanup websockets on unmount
  useEffect(() => {
    return () => {
      try { derivWsRef.current && derivWsRef.current.close() } catch(e){}
      try { wsTicksRef.current && wsTicksRef.current.close() } catch(e){}
    }
  }, [])

  const onChange = (k, v) => setForm(prev => ({ ...prev, [k]: v }))

  const connectDeriv = () => {
    if (!derivToken) return alert('Introduce tu Deriv token')
    const ws = new WebSocket('wss://ws.binaryws.com/websockets/v3')
    derivWsRef.current = ws
    ws.onopen = () => {
      setDerivConnected(true)
      ws.send(JSON.stringify({ authorize: derivToken }))
      // fetch symbols for types
      const productMap = {
        "Synthetic - Volatile": 'synthetic',
        "Synthetic - Crash": 'synthetic',
        "Synthetic - Boom": 'synthetic',
        "Forex": 'forex',
        "Metales": 'commodities',
        "Cripto": 'crypto'
      }
      Object.values(productMap).forEach(pt => {
        try { ws.send(JSON.stringify({ active_symbols: 'brief', product_type: pt })) } catch(e){}
      })
    }
    ws.onmessage = (msg) => {
      try {
        const data = JSON.parse(msg.data)
        if (data.active_symbols) {
          const list = data.active_symbols.map(s => ({ symbol: s.symbol, display: s.display_name || s.symbol }))
          // detect product_type from request by checking one entry's submarket
          // merge into symbolsByMarket
          setSymbolsByMarket(prev => {
            const copy = { ...prev }
            // try to detect market type
            const sample = data.active_symbols[0]
            let key = 'Other'
            if (sample && sample.product_type) {
              if (sample.product_type === 'synthetic') key = 'Synthetic'
              else if (sample.product_type === 'forex') key = 'Forex'
              else if (sample.product_type === 'commodities' || sample.product_type === 'commodities') key = 'Metales'
              else if (sample.product_type === 'crypto') key = 'Cripto'
            }
            copy[key] = list
            return copy
          })
        }
        if (data.error) console.warn('Deriv error', data.error)
      } catch (e) { console.error(e) }
    }
    ws.onclose = () => setDerivConnected(false)
    ws.onerror = (e) => console.error('Deriv WS error', e)
  }

  const disconnectDeriv = () => {
    try { derivWsRef.current && derivWsRef.current.close() } catch(e){}
    derivWsRef.current = null
    setDerivConnected(false)
  }

  const subscribeTicks = (symbol) => {
    // close previous ticks WS
    try { wsTicksRef.current && wsTicksRef.current.close() } catch(e){}
    if (!symbol) return
    const w = new WebSocket('wss://ws.binaryws.com/websockets/v3')
    wsTicksRef.current = w
    w.onopen = () => {
      w.send(JSON.stringify({ ticks: symbol }))
    }
    w.onmessage = (ev) => {
      try {
        const d = JSON.parse(ev.data)
        if (d.tick && d.tick.quote) {
          const price = d.tick.quote
          setLivePrice(price)
          if (autoEntry) onChange('entry', price)
        }
      } catch (e) { console.error(e) }
    }
    w.onclose = () => {}
  }

  function calcProfit({ entry, exit, lotaje, direccion, mercado, tickPerLot }) {
    if (entry === "" || exit === "" || lotaje === "") return 0
    const e = parseFloat(entry)
    const x = parseFloat(exit)
    const l = parseFloat(lotaje)
    const diff = direccion === "long" ? x - e : e - x

    if (mercado && mercado.startsWith("Synthetic")) {
      const tick = (tickPerLot !== undefined && tickPerLot !== null && tickPerLot !== "") ? parseFloat(tickPerLot) : (DEFAULT_TICK_PER_LOT[mercado] || 0.005)
      // diff is in points; profit in USD = diff * lot * tick (USD per point per lot)
      return diff * l * tick
    }

    const mult = MARKET_MULTIPLIER[mercado] || 1
    return diff * l * mult
  }

  function projectedProfitAt(level) {
    if (!form.entry || !form.lotaje) return 0
    return calcProfit({ entry: form.entry, exit: level, lotaje: form.lotaje, direccion: form.direccion, mercado: form.mercado, tickPerLot: form.tickPerLot })
  }

  // Small sparkline component for a quick profit history visualization
  const Sparkline = ({ data = [], color = '#06b6d4', width = 300, height = 60 }) => {
    if (!data || data.length === 0) return <div className="spark-empty">No data</div>
    const min = Math.min(...data)
    const max = Math.max(...data)
    const range = max - min || 1
    const points = data.map((d, i) => {
      const x = (i / (data.length - 1 || 1)) * width
      const y = height - ((d - min) / range) * height
      return `${x},${y}`
    }).join(' ')
    return (
      <svg className="sparkline" width={width} height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        <polyline fill="none" stroke={color} strokeWidth="2" points={points} />
      </svg>
    )
  }

  const currencyForMarket = (m) => {
    // Most trading instruments use USD; only local app values might be Bs
    const usdMarkets = ["Synthetic - Volatile", "Synthetic - Crash", "Synthetic - Boom", "Forex", "Metales", "Cripto"]
    return usdMarkets.includes(m) ? "$" : "Bs"
  }

  const formatCurrency = (v, symbol) => {
    if (symbol === "$") return `${symbol} ${Number(v || 0).toFixed(2)}`
    return `${symbol} ${Number(v || 0).toFixed(2)}`
  }

  const exportPDF = async () => {
    try {
      const { jsPDF } = await import('jspdf')
      const html2canvas = (await import('html2canvas')).default
      const canvas = await html2canvas(pdfRef.current, { scale: 2, backgroundColor: '#071827' })
      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF('p', 'mm', 'a4')
      const imgWidth = 210
      const imgHeight = canvas.height * imgWidth / canvas.width
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight)
      pdf.save(`Trading_Report_${new Date().toISOString().split('T')[0]}.pdf`)
    } catch (e) {
      alert('Instala jspdf y html2canvas: npm install jspdf html2canvas')
      console.error(e)
    }
  }

  function addTrade(e) {
    e.preventDefault()
    const tickUsed = (form.tickPerLot !== undefined && form.tickPerLot !== "") ? parseFloat(form.tickPerLot) : (DEFAULT_TICK_PER_LOT[form.mercado] || null)
    const profitValue = form.exit ? calcProfit({ entry: form.entry, exit: form.exit, lotaje: form.lotaje, direccion: form.direccion, mercado: form.mercado, tickPerLot: tickUsed }) : 0

    const nuevo = {
      id: Date.now(),
      ...form,
      inversion: parseFloat(form.inversion) || 0,
      lotaje: parseFloat(form.lotaje) || 0,
      entry: form.entry ? parseFloat(form.entry) : null,
      tp: form.tp ? parseFloat(form.tp) : null,
      sl: form.sl ? parseFloat(form.sl) : null,
      exit: form.exit ? parseFloat(form.exit) : null,
      tickPerLot: tickUsed,
      closed: form.exit ? true : false,
      profit: profitValue,
      createdAt: new Date().toISOString()
    }
    setTrades(prev => [...prev, nuevo])
    setForm({ mercado: form.mercado, instrumento: "", direccion: form.direccion, inversion: "", lotaje: "", entry: "", tp: "", sl: "", exit: "" })
  }

  function closeTrade(id, exitPrice) {
    setTrades(prev => prev.map(t => t.id === id ? { ...t, exit: exitPrice, closed: true, profit: calcProfit({ entry: t.entry, exit: exitPrice, lotaje: t.lotaje, direccion: t.direccion, mercado: t.mercado, tickPerLot: t.tickPerLot }) } : t))
  }

  function removeTrade(id) { setTrades(prev => prev.filter(t => t.id !== id)) }

  const totalProfit = trades.reduce((acc, t) => acc + (t.profit || 0), 0)
  const openCount = trades.filter(t => !t.closed).length

  const unrealizedProfit = trades.filter(t => !t.closed).reduce((acc, t) => {
    if (!livePrice || !t.entry) return acc
    try {
      return acc + calcProfit({ entry: t.entry, exit: livePrice, lotaje: t.lotaje, direccion: t.direccion, mercado: t.mercado, tickPerLot: t.tickPerLot })
    } catch (e) { return acc }
  }, 0)

  const equity = totalProfit + unrealizedProfit

  return (
    <div className="trading-page" ref={pdfRef}>
      <div id="debug-banner">DEBUG: Trading mounted</div>
      <header className="trading-header modern">
        <div className="title-area">
          <h1>Trading · Operaciones</h1>
          <p className="muted">Synthetic · Forex · Metales · Cripto — TP / SL / Lotaje</p>
        </div>
        <div className="header-actions">
          <button className="btn ghost" onClick={exportPDF}>📥 Exportar PDF</button>
        </div>
      </header>

      <div className="trading-grid">
        <aside className="panel panel-left">
          <form className="trading-form" onSubmit={addTrade}>
            <div className="token-row">
              <input className="token-input" placeholder="Deriv token (opcional)" value={derivToken} onChange={e=>setDerivToken(e.target.value)} />
              {!derivConnected ? (
                <button type="button" onClick={connectDeriv} className="btn">Conectar</button>
              ) : (
                <button type="button" onClick={disconnectDeriv} className="btn">Desconectar</button>
              )}
              <label className="switch"><input type="checkbox" checked={autoEntry} onChange={e=>setAutoEntry(e.target.checked)} /> <span>Auto-entry</span></label>
            </div>

            <div className="row">
              <label>Mercado</label>
              <select value={form.mercado} onChange={e => onChange("mercado", e.target.value)}>
                <option>Synthetic - Volatile</option>
                <option>Synthetic - Crash</option>
                <option>Synthetic - Boom</option>
                <option>Forex</option>
                <option>Metales</option>
                <option>Cripto</option>
              </select>
            </div>

            <div className="row">
              <label>Instrumento</label>
              {derivConnected && symbolsByMarket.Synthetic ? (
                <select value={form.instrumento} onChange={e => { onChange("instrumento", e.target.value); subscribeTicks(e.target.value) }}>
                  <option value="">-- selecciona --</option>
                  {symbolsByMarket.Synthetic.map(s => <option key={s.symbol} value={s.symbol}>{s.display}</option>)}
                </select>
              ) : (
                <input value={form.instrumento} onChange={e => onChange("instrumento", e.target.value)} placeholder="VOLATILE-10, EURUSD, BTCUSD" />
              )}
            </div>

            <div className="row two-cols">
              <div>
                <label>Dirección</label>
                <select value={form.direccion} onChange={e => onChange("direccion", e.target.value)}>
                  <option value="long">Long</option>
                  <option value="short">Short</option>
                </select>
              </div>
              <div>
                <label>Lotaje</label>
                <input type="number" step="0.0001" value={form.lotaje} onChange={e => onChange("lotaje", e.target.value)} />
              </div>
            </div>

            <div className="row">
              <label>Inversión ({currencyForMarket(form.mercado)})</label>
              <input type="number" step="0.01" value={form.inversion} onChange={e => onChange("inversion", e.target.value)} />
              {currencyForMarket(form.mercado) === '$' && (
                <small className="muted">Equiv: Bs {(parseFloat(form.inversion || 0) * exchangeRate).toFixed(2)} (Tasa: {exchangeRate})</small>
              )}
            </div>

            <div className="row">
              <label>Tasa Bs por USD</label>
              <input type="number" step="0.01" value={exchangeRate} onChange={e => setExchangeRate(Number(e.target.value || 0))} />
            </div>

            <div className="row">
              <label>Tick-per-lot (USD por punto) - opcional</label>
              <input type="number" step="0.0001" value={form.tickPerLot} onChange={e => onChange("tickPerLot", e.target.value)} placeholder={`${DEFAULT_TICK_PER_LOT[form.mercado] || 0.005}`} />
              {form.lotaje && (
                <small className="muted">Consumo por punto: {((parseFloat(form.tickPerLot || DEFAULT_TICK_PER_LOT[form.mercado] || 0) || 0) * (parseFloat(form.lotaje) || 0)).toFixed(6)} USD/pt</small>
              )}
            </div>

            <div className="row two-cols">
              <div>
                <label>Precio Entrada</label>
                <input type="number" step="0.0001" value={form.entry} onChange={e => onChange("entry", e.target.value)} />
              </div>
              <div>
                <label>Exit (cerrar ahora)</label>
                <input type="number" step="0.0001" value={form.exit} onChange={e => onChange("exit", e.target.value)} />
              </div>
            </div>

            <div className="row two-cols">
              <div>
                <label>TP (opcional)</label>
                <input type="number" step="0.0001" value={form.tp} onChange={e => onChange("tp", e.target.value)} />
              </div>
              <div>
                <label>SL (opcional)</label>
                <input type="number" step="0.0001" value={form.sl} onChange={e => onChange("sl", e.target.value)} />
              </div>
            </div>

            <div className="row actions">
              <button type="submit" className="btn primary">Registrar Operación</button>
              <div className="projection">
                <small>Ganancia en TP: Bs {projectedProfitAt(form.tp || form.entry).toFixed(2)}</small>
                <small>Ganancia en SL: Bs {projectedProfitAt(form.sl || form.entry).toFixed(2)}</small>
              </div>
            </div>
          </form>
        </aside>

        <main className="panel panel-right">
          <section className="overview-cards">
            <div className="card">
              <div className="card-title">Total P/L</div>
              <div className="card-value">Bs { (totalProfit * exchangeRate).toFixed(2) }</div>
              <div className="card-sub">USD { totalProfit.toFixed(4) }</div>
            </div>
            <div className="card">
              <div className="card-title">Abiertas</div>
              <div className="card-value">{openCount}</div>
              <div className="card-sub">Unrealized: Bs { (unrealizedProfit * exchangeRate).toFixed(2) }</div>
            </div>
            <div className="card">
              <div className="card-title">Equity</div>
              <div className="card-value">Bs { (equity * exchangeRate).toFixed(2) }</div>
              <div className="card-sub">USD { equity.toFixed(4) }</div>
            </div>
            <div className="card">
              <div className="card-title">Último precio</div>
              <div className="card-value">{livePrice ? livePrice : '-'}</div>
              <div className="card-sub">Auto-entry: {autoEntry ? 'ON' : 'OFF'}</div>
            </div>
          </section>

          <section className="mini-chart">
            <Sparkline data={trades.map(t => t.profit || 0)} color="#06b6d4" />
          </section>

          <section className="trades-list modern-list">
            <h2>Operaciones</h2>
            {trades.length === 0 ? <p>No hay operaciones</p> : (
              <table>
                <thead>
                  <tr><th>Fecha</th><th>Mercado</th><th>Instrumento</th><th>Dir</th><th>Entry</th><th>TP</th><th>SL</th><th>Lot</th><th>Inversión</th><th>Estado</th><th>P/L</th><th></th></tr>
                </thead>
                <tbody>
                  {trades.slice().reverse().map(t => (
                    <tr key={t.id} className={t.closed ? 'closed' : 'open'}>
                      <td>{new Date(t.createdAt).toLocaleString()}</td>
                      <td>{t.mercado}</td>
                      <td>{t.instrumento}</td>
                      <td>{t.direccion}</td>
                      <td>{t.entry}</td>
                      <td>{t.tp ?? '-'}</td>
                      <td>{t.sl ?? '-'}</td>
                      <td>{t.lotaje}</td>
                      <td>{currencyForMarket(t.mercado) === '$' ? `$ ${t.inversion.toFixed(2)} (Bs ${(t.inversion * exchangeRate).toFixed(2)})` : `Bs ${t.inversion.toFixed(2)}`}</td>
                      <td>{t.closed ? 'Cerrada' : 'Abierta'}</td>
                      <td>{currencyForMarket(t.mercado) === '$'
                        ? `$ ${ (t.profit || 0).toFixed(4) } (Bs ${ ((t.profit || 0) * exchangeRate).toFixed(2) })`
                        : `Bs ${ (t.profit || 0).toFixed(2) }`}
                      </td>
                      <td>
                        {!t.closed && (
                          <button onClick={() => {
                            const val = prompt('Precio de salida (cerrar)')
                            if (val) closeTrade(t.id, parseFloat(val))
                          }}>Cerrar</button>
                        )}
                        <button onClick={() => removeTrade(t.id)}>Eliminar</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </main>
      </div>
    </div>
  )
}

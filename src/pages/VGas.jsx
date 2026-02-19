import { useState, useEffect, useRef } from "react"
import "../styles/VGas.css"

function VGas() {
  const PRECIO_LITRO = 6.98

  const OPCIONES_LITROS = Array.from({ length: 50 }, (_, i) => {
    if (i < 3) return [5, 10, 20][i]
    return 20 + (i - 2) * 20
  }).filter(v => v <= 1000)

  const [inversiones, setInversiones] = useState(() => {
    const data = localStorage.getItem("vgas-inversiones")
    return data ? JSON.parse(data) : []
  })

  const [ventas, setVentas] = useState(() => {
    const data = localStorage.getItem("vgas-ventas")
    return data ? JSON.parse(data) : []
  })

  const [gastosPapoli, setGastosPapoli] = useState(() => {
    const data = localStorage.getItem("vgas-papoli")
    return data ? JSON.parse(data) : []
  })

  const [litrosInversion, setLitrosInversion] = useState(20)
  const [precioPorLitroInversion, setPrecioPorLitroInversion] = useState("")
  const [litrosVenta, setLitrosVenta] = useState("")
  const [precioVenta, setPrecioVenta] = useState("")
  const [montoPapoli, setMontoPapoli] = useState("")
  const [papoliSeleccionado, setPapoliSeleccionado] = useState(null)
  const [trades, setTrades] = useState(() => {
    const data = localStorage.getItem("vgas-trades")
    return data ? JSON.parse(data) : []
  })
  const [fecha, setFecha] = useState(new Date().toISOString().split("T")[0])
  const [hora, setHora] = useState(new Date().toTimeString().slice(0, 5))
  const [filtroMetodo, setFiltroMetodo] = useState("todos")
  const [filtroFecha, setFiltroFecha] = useState("")
  const pdfRef = useRef()

  // Guardar en localStorage
  useEffect(() => localStorage.setItem("vgas-inversiones", JSON.stringify(inversiones)), [inversiones])
  useEffect(() => localStorage.setItem("vgas-ventas", JSON.stringify(ventas)), [ventas])
  useEffect(() => localStorage.setItem("vgas-papoli", JSON.stringify(gastosPapoli)), [gastosPapoli])
  useEffect(() => localStorage.setItem("vgas-trades", JSON.stringify(trades)), [trades])

  const precioPorLitroUsado = precioPorLitroInversion ? parseFloat(precioPorLitroInversion) : PRECIO_LITRO
  const costoInversion = (parseFloat(litrosInversion) || 0) * precioPorLitroUsado

  // Funciones para agregar
  const agregarPapoli = () => {
    if (!montoPapoli) return alert("Ingresa el monto de Pa_poli")
    const nuevo = {
      id: Date.now(),
      monto: parseFloat(montoPapoli),
      fecha,
      hora,
      fechaHora: `${fecha}T${hora}`,
      timestamp: Date.now(),
      usado: false
    }
    setGastosPapoli([...gastosPapoli, nuevo])
    setMontoPapoli("")
  }

  const agregarInversion = () => {
    const nueva = {
      id: Date.now(),
      litros: litrosInversion,
      costo: costoInversion,
      precioPorLitro: precioPorLitroUsado,
      fecha,
      hora,
      fechaHora: `${fecha}T${hora}`,
      timestamp: Date.now()
    }
    setInversiones([...inversiones, nueva])
  }

  const agregarVenta = () => {
    if (!litrosVenta || !precioVenta) return alert("Completa todos los campos de venta")
    const litros = parseFloat(litrosVenta)
    let precio = parseFloat(precioVenta)
    const costoGasolina = litros * PRECIO_LITRO

    let gasto_papoli = 0
    if (papoliSeleccionado) {
      gasto_papoli = papoliSeleccionado.monto
      precio -= gasto_papoli
      setGastosPapoli(gastosPapoli.map(p => p.id === papoliSeleccionado.id ? { ...p, usado: true } : p))
    }

    const ganancia = precio - costoGasolina
    const margenPorcentaje = precio > 0 ? ((ganancia / precio) * 100).toFixed(2) : 0

    const nueva = {
      id: Date.now(),
      litros,
      precioCosto: costoGasolina,
      precioVentaOriginal: parseFloat(precioVenta),
      gasto_papoli,
      precioVenta: precio,
      ganancia,
      margenPorcentaje,
      fecha,
      hora,
      fechaHora: `${fecha}T${hora}`,
      timestamp: Date.now()
    }
    setVentas([...ventas, nueva])
    setLitrosVenta("")
    setPrecioVenta("")
    setPapoliSeleccionado(null)
  }

  const agregarTrade = () => {
    // campos: mercado, instrumento, direccion, inversion, lotaje, entryPrice, exitPrice(optional)
    const mercado = document.getElementById("trade-mercado").value
    const instrumento = document.getElementById("trade-instrumento").value
    const direccion = document.getElementById("trade-direccion").value
    const inversion = parseFloat(document.getElementById("trade-inversion").value) || 0
    const lotaje = parseFloat(document.getElementById("trade-lotaje").value) || 0
    const entryPrice = parseFloat(document.getElementById("trade-entry").value) || 0
    const exitPriceVal = document.getElementById("trade-exit").value
    const exitPrice = exitPriceVal ? parseFloat(exitPriceVal) : null

    const profit = exitPrice !== null ? (exitPrice - entryPrice) * lotaje : 0

    const nuevo = {
      id: Date.now(),
      mercado,
      instrumento,
      direccion,
      inversion,
      lotaje,
      entryPrice,
      exitPrice,
      profit,
      fecha,
      hora,
      fechaHora: `${fecha}T${hora}`,
      timestamp: Date.now()
    }
    setTrades([...trades, nuevo])
    // clear simple fields
    document.getElementById("trade-instrumento").value = ""
    document.getElementById("trade-inversion").value = ""
    document.getElementById("trade-lotaje").value = ""
    document.getElementById("trade-entry").value = ""
    document.getElementById("trade-exit").value = ""
  }

  const eliminarTrade = (id) => setTrades(trades.filter(t => t.id !== id))

  // Funciones para eliminar
  const eliminarInversion = (id) => setInversiones(inversiones.filter(i => i.id !== id))
  const eliminarVenta = (id) => {
    const venta = ventas.find(v => v.id === id)
    if (venta && venta.gasto_papoli > 0) {
      setGastosPapoli(gastosPapoli.map(p => p.monto === venta.gasto_papoli && p.usado ? { ...p, usado: false } : p))
    }
    setVentas(ventas.filter(v => v.id !== id))
  }
  const eliminarPapoli = (id) => setGastosPapoli(gastosPapoli.filter(p => p.id !== id))

  // Totales
  const totalInvertido = inversiones.reduce((acc, i) => acc + i.costo, 0)
  const totalLitrosInvertidos = inversiones.reduce((acc, i) => acc + i.litros, 0)
  const totalVentas = ventas.reduce((acc, v) => acc + v.precioVentaOriginal, 0)
  const totalGastosPapoli = gastosPapoli.reduce((acc, p) => acc + p.monto, 0)
  const totalGanancia = ventas.reduce((acc, v) => acc + v.ganancia, 0)
  const margenPromedio = ventas.length > 0 ? (ventas.reduce((acc, v) => acc + parseFloat(v.margenPorcentaje), 0) / ventas.length).toFixed(2) : 0

  // Totales trading
  const totalTradesProfit = trades.reduce((acc, t) => acc + (t.profit || 0), 0)
  const openTradesCount = trades.filter(t => t.exitPrice == null).length

  // Filtrado y agrupación
  const todosLosRegistros = [
    ...inversiones.map(i => ({ ...i, tipo: "inversion" })),
    ...ventas.map(v => ({ ...v, tipo: "venta" })),
    ...gastosPapoli.map(p => ({ ...p, tipo: "papoli" }))
  ].sort((a, b) => b.timestamp - a.timestamp)

  const registrosFiltrados = todosLosRegistros
    .filter(r => filtroMetodo === "todos" ? true : r.tipo === filtroMetodo)
    .filter(r => !filtroFecha || r.fecha === filtroFecha)

  const registrosAgrupados = {}
  registrosFiltrados.forEach(r => {
    if (!registrosAgrupados[r.fecha]) registrosAgrupados[r.fecha] = { inversiones: [], ventas: [], papoli: [] }
    registrosAgrupados[r.fecha][r.tipo === "inversion" ? "inversiones" : r.tipo === "venta" ? "ventas" : "papoli"].push(r)
  })

  const formatearFecha = (fechaStr) => {
    const f = new Date(fechaStr + "T00:00:00")
    return f.toLocaleDateString("es-ES", { weekday: "long", year: "numeric", month: "long", day: "numeric" })
  }

  const generarPDF = async () => {
    try {
      const { jsPDF } = await import("jspdf")
      const html2canvas = (await import("html2canvas")).default
      const canvas = await html2canvas(pdfRef.current, { backgroundColor: "#0f172a", scale: 2 })
      const imgData = canvas.toDataURL("image/png")
      const pdf = new jsPDF("p", "mm", "a4")
      const imgWidth = 210
      const imgHeight = (canvas.height * imgWidth) / canvas.width
      let heightLeft = imgHeight, position = 0

      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight)
      heightLeft -= 297
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight
        pdf.addPage()
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight)
        heightLeft -= 297
      }
      pdf.save(`V-GAS_Informe_${new Date().toISOString().split("T")[0]}.pdf`)
    } catch (e) {
      alert("Para usar PDF instala: npm install jspdf html2canvas")
      console.error(e)
    }
  }

  return (
    <div className="vgas-container">
      <div className="header-vgas">
        <h1>⛽ V-GAS - Venta de Gasolina</h1>
        <p className="subtitulo">Gestiona inversiones y ventas de combustible</p>
        <button className="btn-descargar-pdf" onClick={generarPDF}>📥 Descargar Informe PDF</button>
      </div>

      {/* Resumen */}
      <div className="resumen-vgas">
        <div className="tarjeta-vgas invertido">
          <div className="icono">💰</div>
          <div className="contenido">
            <h4>Total Invertido</h4>
            <p className="valor">Bs {totalInvertido.toFixed(2)}</p>
            <span className="detalle">{totalLitrosInvertidos} litros</span>
          </div>
        </div>
        <div className="tarjeta-vgas vendido">
          <div className="icono">💸</div>
          <div className="contenido">
            <h4>Total Vendido</h4>
            <p className="valor">Bs {totalVentas.toFixed(2)}</p>
            <span className="detalle">{ventas.length} transacciones</span>
          </div>
        </div>
        <div className="tarjeta-vgas ganancia">
          <div className="icono">🎯</div>
          <div className="contenido">
            <h4>Ganancia Total</h4>
            <p className="valor">Bs {totalGanancia.toFixed(2)}</p>
            <span className="detalle">{margenPromedio}% margen</span>
          </div>
        </div>
        <div className="tarjeta-vgas papoli">
          <div className="icono">💳</div>
          <div className="contenido">
            <h4>Gastos Pa_poli</h4>
            <p className="valor">Bs {totalGastosPapoli.toFixed(2)}</p>
            <span className="detalle">{gastosPapoli.length} registros</span>
          </div>
        </div>
        <div className="tarjeta-vgas trading">
          <div className="icono">📈</div>
          <div className="contenido">
            <h4>Trading (P/L)</h4>
            <p className="valor">Bs {totalTradesProfit.toFixed(2)}</p>
            <span className="detalle">Abiertos: {openTradesCount}</span>
          </div>
        </div>
      </div>

      {/* Sección de Inversión */}
      <div className="seccion-inversion">
        <h2>📥 Inversión en Gasolina</h2>
        <div className="form-inversion">
          <div className="forma-grupo">
            <label>Selecciona Cantidad de Litros</label>
            <div className="opciones-litros">
              {OPCIONES_LITROS.map((litros) => (
                <button
                  key={litros}
                    className={`btn-litros ${Number(litrosInversion) === litros ? "activo" : ""}`}
                  onClick={() => setLitrosInversion(litros)}
                >
                  {litros}L
                </button>
              ))}
            </div>
          </div>

            <div className="forma-grupo">
              <label>O ingresa litros manual</label>
              <input
                type="number"
                step="0.1"
                min="0"
                placeholder="0.0"
                value={litrosInversion}
                onChange={(e) => setLitrosInversion(e.target.value === "" ? "" : parseFloat(e.target.value))}
                className="input-form"
              />
            </div>

            <div className="forma-grupo">
              <label>Precio por Litro (opcional)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder={PRECIO_LITRO}
                value={precioPorLitroInversion}
                onChange={(e) => setPrecioPorLitroInversion(e.target.value)}
                className="input-form"
              />
              <small style={{ color: "#94a3b8" }}>Dejar vacío para usar Bs {PRECIO_LITRO}</small>
            </div>

          <div className="detalles-inversion">
            <div className="detalle-fila">
              <span>Litros:</span>
              <strong>{litrosInversion} L</strong>
            </div>
            <div className="detalle-fila">
                <span>Precio por Litro:</span>
                <strong>Bs {precioPorLitroUsado.toFixed(2)}</strong>
            </div>
            <div className="detalle-fila total">
              <span>Costo Total:</span>
              <strong>Bs {costoInversion.toFixed(2)}</strong>
            </div>
          </div>

          <div className="forma-grupo">
            <label>Fecha</label>
            <input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="input-form"
            />
          </div>

          <div className="forma-grupo">
            <label>Hora</label>
            <input
              type="time"
              value={hora}
              onChange={(e) => setHora(e.target.value)}
              className="input-form"
            />
          </div>

          <button onClick={agregarInversion} className="btn-agregar-inversion">
            ✓ Registrar Inversión
          </button>
        </div>
      </div>

      {/* Sección de Ventas */}
      <div className="seccion-ventas">
        <h2>📤 Registrar Venta</h2>
        <div className="form-ventas">
          <div className="forma-grupo">
            <label>Litros Vendidos</label>
            <input
              type="number"
              step="0.1"
              placeholder="Cantidad de litros"
              value={litrosVenta}
              onChange={(e) => setLitrosVenta(e.target.value)}
              className="input-form"
            />
          </div>

          <div className="forma-grupo">
            <label>Precio de Venta (Bs)</label>
            <input
              type="number"
              step="0.01"
              placeholder="Precio total"
              value={precioVenta}
              onChange={(e) => setPrecioVenta(e.target.value)}
              className="input-form"
            />
          </div>

          {litrosVenta && precioVenta && (
            <div className="detalles-venta">
              <div className="detalle-fila">
                <span>Costo (Gastos):</span>
                <strong>Bs {(parseFloat(litrosVenta) * PRECIO_LITRO).toFixed(2)}</strong>
              </div>
              <div className="detalle-fila">
                <span>Precio Venta:</span>
                <strong>Bs {parseFloat(precioVenta).toFixed(2)}</strong>
              </div>
              <div className="detalle-fila ganancia-preview">
                <span>Ganancia:</span>
                <strong>Bs {(parseFloat(precioVenta) - (parseFloat(litrosVenta) * PRECIO_LITRO)).toFixed(2)}</strong>
              </div>
              <div className="detalle-fila margen-preview">
                <span>Margen:</span>
                <strong>{(((parseFloat(precioVenta) - (parseFloat(litrosVenta) * PRECIO_LITRO)) / parseFloat(precioVenta)) * 100).toFixed(2)}%</strong>
              </div>
            </div>
          )}

          <div className="forma-grupo">
            <label>Pa_poli (usar)</label>
            <select
              value={papoliSeleccionado ? papoliSeleccionado.id : ""}
              onChange={(e) => {
                const id = parseInt(e.target.value)
                const seleccion = gastosPapoli.find(p => p.id === id)
                setPapoliSeleccionado(seleccion || null)
              }}
              className="input-form"
            >
              <option value="">-- Ninguno --</option>
              {gastosPapoli.filter(p => !p.usado).map(p => (
                <option key={p.id} value={p.id}>Bs {p.monto.toFixed(2)} - {p.fecha} {p.hora}</option>
              ))}
            </select>
          </div>

          <div className="forma-grupo">
            <label>Fecha</label>
            <input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="input-form"
            />
          </div>

          <div className="forma-grupo">
            <label>Hora</label>
            <input
              type="time"
              value={hora}
              onChange={(e) => setHora(e.target.value)}
              className="input-form"
            />
          </div>

          <button onClick={agregarVenta} className="btn-agregar-venta">
            ✓ Registrar Venta
          </button>
        </div>
      </div>

      {/* Sección Pa_poli */}
      <div className="seccion-papoli">
        <h2>💳 Pa_poli</h2>
        <div className="form-papoli">
          <div className="forma-grupo">
            <label>Monto (Bs)</label>
            <input
              type="number"
              step="0.01"
              placeholder="Monto"
              value={montoPapoli}
              onChange={(e) => setMontoPapoli(e.target.value)}
              className="input-form"
            />
          </div>
          <div className="forma-grupo">
            <label>Fecha</label>
            <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className="input-form" />
          </div>
          <div className="forma-grupo">
            <label>Hora</label>
            <input type="time" value={hora} onChange={(e) => setHora(e.target.value)} className="input-form" />
          </div>
          <button onClick={agregarPapoli} className="btn-agregar-papoli">✓ Registrar Pa_poli</button>
        </div>
      </div>

      {/* Filtros */}
      <div className="filtros-vgas">
        <h3>Filtros</h3>
        <div className="controles-filtros">
          <div>
            <button
              className={`btn-filtro ${filtroMetodo === "todos" ? "activo" : ""}`}
              onClick={() => setFiltroMetodo("todos")}
            >
              Todos ({inversiones.length + ventas.length + gastosPapoli.length})
            </button>
            <button
              className={`btn-filtro ${filtroMetodo === "inversiones" ? "activo" : ""}`}
              onClick={() => setFiltroMetodo("inversiones")}
            >
              Inversiones ({inversiones.length})
            </button>
            <button
              className={`btn-filtro ${filtroMetodo === "ventas" ? "activo" : ""}`}
              onClick={() => setFiltroMetodo("ventas")}
            >
              Ventas ({ventas.length})
            </button>
            <button
              className={`btn-filtro ${filtroMetodo === "papoli" ? "activo" : ""}`}
              onClick={() => setFiltroMetodo("papoli")}
            >
              Pa_poli ({gastosPapoli.length})
            </button>
          </div>
          <div>
            <input
              type="date"
              value={filtroFecha}
              onChange={(e) => setFiltroFecha(e.target.value)}
              placeholder="Filtrar por fecha"
              className="input-filtro"
            />
            {filtroFecha && (
              <button onClick={() => setFiltroFecha("")} className="btn-limpiar">
                Limpiar
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Historial */}
      <div className="historial-vgas">
        <h3>📊 Historial</h3>

        {Object.keys(registrosAgrupados).length === 0 ? (
          <div className="sin-datos">
            <p>No hay registros</p>
          </div>
        ) : (
          Object.entries(registrosAgrupados)
            .sort(([fechaA], [fechaB]) => new Date(fechaB) - new Date(fechaA))
            .map(([fecha, datos]) => (
              <div key={fecha} className="grupo-fecha-vgas">
                <h4 className="fecha-titulo">{formatearFecha(fecha)}</h4>

                {datos.inversiones.length > 0 && (
                  <div className="subseccion inversiones-subseccion">
                    <h5>💰 Inversiones ({datos.inversiones.length})</h5>
                    {datos.inversiones.map((inv) => (
                      <div key={inv.id} className="item-registro inversion-item">
                        <div className="info-registro">
                          <span className="hora">{inv.hora}</span>
                          <span className="cantidad">{inv.litros} L</span>
                          <span className="precio">Bs {inv.costo.toFixed(2)}</span>
                        </div>
                        <button
                          className="btn-eliminar-registro"
                          onClick={() => eliminarInversion(inv.id)}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {datos.ventas.length > 0 && (
                  <div className="subseccion ventas-subseccion">
                    <h5>📦 Ventas ({datos.ventas.length})</h5>
                    {datos.ventas.map((venta) => (
                      <div key={venta.id} className="item-registro venta-item">
                        <div className="info-registro">
                          <span className="hora">{venta.hora}</span>
                          <span className="cantidad">{venta.litros}L</span>
                          <div className="info-precios-compacta">
                            <span>Bs {venta.precioVentaOriginal.toFixed(2)}</span>
                            {venta.gasto_papoli > 0 && <span className="papoli-badge">Pa_poli: -Bs {venta.gasto_papoli.toFixed(2)}</span>}
                          </div>
                        </div>
                        <div className="info-ganancia">
                          <span className="ganancia">+Bs {venta.ganancia.toFixed(2)}</span>
                        </div>
                        <button
                          className="btn-eliminar-registro"
                          onClick={() => eliminarVenta(venta.id)}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {datos.papoli.length > 0 && (
                  <div className="subseccion papoli-subseccion">
                    <h5>💳 Pa_poli ({datos.papoli.length})</h5>
                    {datos.papoli.map((p) => (
                      <div key={p.id} className={`item-registro papoli-item ${p.usado ? "usado" : ""}`}>
                        <div className="info-registro">
                          <span className="hora">{p.hora}</span>
                          <span className="monto">Bs {p.monto.toFixed(2)}</span>
                          {p.usado && <span className="badge-usado">Aplicado</span>}
                        </div>
                        <button
                          className="btn-eliminar-registro"
                          onClick={() => eliminarPapoli(p.id)}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
        )}
      </div>
    </div>
  )
}

// Componente gráfico Ingresos vs Gastos
function GraficaIngresosGastos({ ventas, inversiones, gastosPapoli }) {
  const totalIngresos = ventas.reduce((acc, v) => acc + v.precioVentaOriginal, 0)
  const totalGastos = inversiones.reduce((acc, i) => acc + i.costo, 0) + gastosPapoli.reduce((acc, p) => acc + (p.usado ? p.monto : 0), 0)
  const maxValue = Math.max(totalIngresos, totalGastos, 1)
  const escala = 200 / maxValue

  return (
    <svg viewBox="0 0 300 400" className="grafica-svg">
      <line x1="40" y1="350" x2="280" y2="350" stroke="#60a5fa" strokeWidth="2" />
      <line x1="40" y1="20" x2="40" y2="350" stroke="#60a5fa" strokeWidth="2" />
      <g>
        <rect x="80" y={350 - totalIngresos * escala} width="50" height={totalIngresos * escala} fill="#10b981" />
        <text x="105" y="370" textAnchor="middle" fontSize="12" fill="#e2e8f0">Ingresos</text>
        <text x="105" y={335 - totalIngresos * escala} textAnchor="middle" fontSize="11" fill="#10b981" fontWeight="bold">
          Bs {totalIngresos.toFixed(0)}
        </text>

        <rect x="170" y={350 - totalGastos * escala} width="50" height={totalGastos * escala} fill="#ef4444" />
        <text x="195" y="370" textAnchor="middle" fontSize="12" fill="#e2e8f0">Gastos</text>
        <text x="195" y={335 - totalGastos * escala} textAnchor="middle" fontSize="11" fill="#ef4444" fontWeight="bold">
          Bs {totalGastos.toFixed(0)}
        </text>
      </g>
    </svg>
  )
}

// Componente gráfico Ventas
function GraficaVentas({ ventas }) {
  if (ventas.length === 0) return <p style={{ color: "#94a3b8", textAlign: "center", padding: "20px" }}>Sin datos</p>

  const ventasPorDia = {}
  ventas.forEach(v => {
    if (!ventasPorDia[v.fecha]) ventasPorDia[v.fecha] = 0
    ventasPorDia[v.fecha] += v.precioVentaOriginal
  })

  const fechas = Object.keys(ventasPorDia).sort().slice(-7)
  const maxVenta = Math.max(...fechas.map(f => ventasPorDia[f]), 1)
  const escala = 200 / maxVenta

  return (
    <svg viewBox="0 0 400 300" className="grafica-svg">
      <line x1="40" y1="250" x2="380" y2="250" stroke="#60a5fa" strokeWidth="2" />
      <line x1="40" y1="20" x2="40" y2="250" stroke="#60a5fa" strokeWidth="2" />
      {fechas.map((fecha, idx) => {
        const monto = ventasPorDia[fecha]
        const x = 60 + idx * 45
        const altura = monto * escala
        return (
          <g key={fecha}>
            <rect x={x} y={250 - altura} width="35" height={altura} fill="#8b5cf6" />
            <text x={x + 17.5} y="270" textAnchor="middle" fontSize="10" fill="#94a3b8">{fecha.split("-")[2]}</text>
            <text x={x + 17.5} y={235 - altura} textAnchor="middle" fontSize="9" fill="#8b5cf6" fontWeight="bold">Bs{monto.toFixed(0)}</text>
          </g>
        )
      })}
    </svg>
  )
}

export default VGas

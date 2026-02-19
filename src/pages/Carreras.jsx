import { useState, useEffect, useRef } from "react"
import "../styles/Carreras.css"
import MiniMap from "../components/MiniMap"

function Carreras() {
  const [carreras, setCarreras] = useState(() => {
    const data = localStorage.getItem("carreras")
    return data ? JSON.parse(data) : []
  })

  const [initialCapital, setInitialCapital] = useState(() => {
    const saved = localStorage.getItem("taxi-initial-capital")
    return saved ? parseFloat(saved) : 0
  })
  const [newCapital, setNewCapital] = useState(initialCapital.toString())

  const [fecha, setFecha] = useState(new Date().toISOString().split("T")[0])
  const [hora, setHora] = useState(new Date().toTimeString().slice(0, 5))
  const [monto, setMonto] = useState("")
  const [km, setKm] = useState("")
  const [gasto, setGasto] = useState("")
  const [metodo, setMetodo] = useState("Efectivo")
  const [filtroMetodo, setFiltroMetodo] = useState("todos")
  const [vista, setVista] = useState("general") // "general" o "detallado"
  
  // Estado para el taxímetro automático
  const [carreraActiva, setCarreraActiva] = useState(false)
  const [kmTaximetro, setKmTaximetro] = useState(0)
  const [tiempoTranscurrido, setTiempoTranscurrido] = useState(0) // en segundos
  const [horaInicio, setHoraInicio] = useState("")
  const [fechaInicio, setFechaInicio] = useState("")
  const [montoTaximetro, setMontoTaximetro] = useState("")
  const [gastoAdicionalTaximetro, setGastoAdicionalTaximetro] = useState("")
  const [ubicacionInicio, setUbicacionInicio] = useState(null)
  const [ubicacionActual, setUbicacionActual] = useState(null)
  const [errorUbicacion, setErrorUbicacion] = useState("")
  const [intervaloCronometro, setIntervaloCronometro] = useState(null)
  const [watchId, setWatchId] = useState(null)
  const lastPosRef = useRef(null)
  const [geolocPerm, setGeolocPerm] = useState(null)

  useEffect(() => {
    localStorage.setItem("carreras", JSON.stringify(carreras))
  }, [carreras])

  // Check geolocation permission state and subscribe to changes
  useEffect(() => {
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: 'geolocation' }).then((status) => {
        setGeolocPerm(status.state)
        status.onchange = () => setGeolocPerm(status.state)
      }).catch(() => {})
    }
  }, [])

  useEffect(() => {
    localStorage.setItem("taxi-initial-capital", initialCapital.toString())
  }, [initialCapital])

  const agregarCarrera = () => {
    if (!monto || !fecha || !hora || !km) {
      alert("Por favor completa todos los campos")
      return
    }

    // Calcular gasto automáticamente: (km / 350) * 260
    const kmNum = parseFloat(km)
    const gastoAutomatico = (kmNum / 350) * 260
    const gastoFinal = gastoAutomatico + (parseFloat(gasto) || 0)

    const nueva = {
      id: Date.now(),
      monto: parseFloat(monto),
      km: kmNum,
      gastoAutomatico: gastoAutomatico,
      gastoAdicional: parseFloat(gasto) || 0,
      gasto: gastoFinal,
      metodo,
      fecha,
      hora,
      fechaHora: `${fecha}T${hora}`,
      ganancia: parseFloat(monto) - gastoFinal
    }

    setCarreras([...carreras, nueva])
    setMonto("")
    setKm("")
    setGasto("")
    setHora(new Date().toTimeString().slice(0, 5))
  }

  const eliminarCarrera = (id) => {
    setCarreras(carreras.filter(c => c.id !== id))
  }

  // Funciones para el Taxímetro Automático
  const iniciarCarrera = () => {
    // Obtener fecha y hora actuales
    const ahora = new Date()
    const fechaActual = ahora.toISOString().split("T")[0]
    const horaActual = ahora.toTimeString().slice(0, 5)
    
    setFechaInicio(fechaActual)
    setHoraInicio(horaActual)
    setCarreraActiva(true)
    setKmTaximetro(0)
    setTiempoTranscurrido(0)
    setMontoTaximetro("")
    setGastoAdicionalTaximetro("")
    setErrorUbicacion("")
    setUbicacionInicio(null)
    setUbicacionActual(null)

    // Obtener ubicación GPS si está disponible
    if (navigator.geolocation) {
      // If permission was explicitly denied, update message and don't spam prompt
      if (geolocPerm === 'denied') {
        setErrorUbicacion('GPS denegado: habilita ubicación en ajustes del navegador/si tienes Android revisa permisos de la app del navegador')
      }
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude, accuracy } = position.coords
          const inicio = {
            latitude,
            longitude,
            accuracy,
            timestamp: new Date().toISOString()
          }
          setUbicacionInicio(inicio)
          setUbicacionActual(inicio)
          lastPosRef.current = inicio

          // start watching position to update map and distance
          const id = navigator.geolocation.watchPosition(
            (pos) => {
              const p = { latitude: pos.coords.latitude, longitude: pos.coords.longitude, accuracy: pos.coords.accuracy, timestamp: new Date().toISOString() }
              setUbicacionActual(p)
              // calculate distance from lastPosRef and increment kmTaximetro
              if (lastPosRef.current) {
                const dist = calcularDistanciaKm(lastPosRef.current.latitude, lastPosRef.current.longitude, p.latitude, p.longitude)
                if (dist > 0.01) { // ignore tiny jitter (less than 10 meters)
                  setKmTaximetro(prev => parseFloat((prev + dist).toFixed(2)))
                }
              }
              lastPosRef.current = p
            },
            (err) => { console.log('watchPosition error', err); setErrorUbicacion('GPS no disponible - seguimiento falló') },
            { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
          )
          setWatchId(id)
        },
        (error) => {
          console.log("GPS no disponible:", error.message)
          // provide more helpful message based on error code
          if (error && error.code === 1) {
            setErrorUbicacion('Permiso de ubicación denegado por el usuario')
          } else if (error && error.code === 2) {
            setErrorUbicacion('Posición no disponible (GPS apagado o fuera de alcance)')
          } else if (error && error.code === 3) {
            setErrorUbicacion('Tiempo de espera agotado al solicitar ubicación')
          } else {
            setErrorUbicacion('GPS no disponible - Se registrará sin ubicación')
          }
        },
        { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
      )
    } else {
      setErrorUbicacion("Geolocalización no soportada en este navegador")
    }

    // Iniciar cronómetro automático
    let segundos = 0
    const intervalo = setInterval(() => {
      segundos += 1
      setTiempoTranscurrido(segundos)
    }, 1000)
    
    setIntervaloCronometro(intervalo)
  }

  const incrementarKm = (cantidad = 0.1) => {
    setKmTaximetro(prev => parseFloat((prev + cantidad).toFixed(1)))
  }

  const decrementarKm = (cantidad = 0.1) => {
    setKmTaximetro(prev => Math.max(0, parseFloat((prev - cantidad).toFixed(1))))
  }

  const formatearTiempo = (segundos) => {
    const horas = Math.floor(segundos / 3600)
    const minutos = Math.floor((segundos % 3600) / 60)
    const segs = segundos % 60
    
    return `${horas.toString().padStart(2, '0')}:${minutos.toString().padStart(2, '0')}:${segs.toString().padStart(2, '0')}`
  }

  const finalizarCarrera = () => {
    if (!montoTaximetro) {
      alert("Por favor ingresa el monto ganado")
      return
    }

    // Detener el cronómetro
    if (intervaloCronometro) {
      clearInterval(intervaloCronometro)
    }

    // Obtener ubicación final
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords
          setUbicacionActual({ latitude, longitude })
          // stop watch
          if (watchId != null) navigator.geolocation.clearWatch(watchId)
          setWatchId(null)
          lastPosRef.current = null
          guardarCarrera({ latitude, longitude })
        },
        () => {
          if (watchId != null) navigator.geolocation.clearWatch(watchId)
          setWatchId(null)
          lastPosRef.current = null
          guardarCarrera(null)
        }
      )
    } else {
      if (watchId != null) navigator.geolocation.clearWatch(watchId)
      setWatchId(null)
      lastPosRef.current = null
      guardarCarrera(null)
    }
  }

  const guardarCarrera = (ubicacionFinal) => {
    const kmNum = kmTaximetro
    const gastoAutomatico = (kmNum / 350) * 260
    const gastoFinal = gastoAutomatico + (parseFloat(gastoAdicionalTaximetro) || 0)

    const nueva = {
      id: Date.now(),
      monto: parseFloat(montoTaximetro),
      km: kmNum,
      tiempo: tiempoTranscurrido, // tiempo en segundos
      gastoAutomatico: gastoAutomatico,
      gastoAdicional: parseFloat(gastoAdicionalTaximetro) || 0,
      gasto: gastoFinal,
      metodo,
      fecha: fechaInicio,
      hora: horaInicio,
      fechaHora: `${fechaInicio}T${horaInicio}`,
      ubicacionInicio: ubicacionInicio,
      ubicacionFinal: ubicacionFinal,
      ganancia: parseFloat(montoTaximetro) - gastoFinal,
      completada: true
    }

    setCarreras([...carreras, nueva])
    setCarreraActiva(false)
    setKmTaximetro(0)
    setTiempoTranscurrido(0)
    setMontoTaximetro("")
    setGastoAdicionalTaximetro("")
    if (intervaloCronometro) {
      clearInterval(intervaloCronometro)
    }
  }

  const cancelarCarrera = () => {
    if (window.confirm("¿Descartar carrera actual?")) {
      setCarreraActiva(false)
      setKmTaximetro(0)
      setTiempoTranscurrido(0)
      setMontoTaximetro("")
      setGastoAdicionalTaximetro("")
      if (intervaloCronometro) {
        clearInterval(intervaloCronometro)
      }
      if (watchId != null) {
        navigator.geolocation.clearWatch(watchId)
        setWatchId(null)
      }
      lastPosRef.current = null
    }
  }

  // helper: haversine distance (km)
  const calcularDistanciaKm = (lat1, lon1, lat2, lon2) => {
    const R = 6371 // km
    const dLat = (lat2 - lat1) * Math.PI / 180
    const dLon = (lon2 - lon1) * Math.PI / 180
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(lat1 * Math.PI/180) * Math.cos(lat2 * Math.PI/180) * Math.sin(dLon/2) * Math.sin(dLon/2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
    return R * c
  }

  // Filtrar carreras
  const carrerasFiltradas = filtroMetodo === "todos"
    ? carreras 
    : carreras.filter(c => c.metodo === filtroMetodo)

  // Ordenar por fecha descendente
  const carrerasOrdenadas = [...carrerasFiltradas].sort((a, b) => {
    return new Date(b.fechaHora) - new Date(a.fechaHora)
  })

  // Agrupar por fecha
  const carrerasAgrupadas = {}
  carrerasOrdenadas.forEach(carrera => {
    if (!carrerasAgrupadas[carrera.fecha]) {
      carrerasAgrupadas[carrera.fecha] = []
    }
    carrerasAgrupadas[carrera.fecha].push(carrera)
  })

  const fechasOrdenadas = Object.keys(carrerasAgrupadas).sort((a, b) => 
    new Date(b) - new Date(a)
  )

  // Cálculos totales
  const totalIngresos = carrerasFiltradas.reduce((acc, c) => acc + c.monto, 0)
  const totalGastos = carrerasFiltradas.reduce((acc, c) => acc + c.gasto, 0)
  const totalGanancia = totalIngresos - totalGastos

  // Cálculos por método
  const calcularPorMetodo = (metodoFiltro) => {
    const filtrado = carreras.filter(c => c.metodo === metodoFiltro)
    return {
      monto: filtrado.reduce((acc, c) => acc + c.monto, 0),
      cantidad: filtrado.length
    }
  }

  const efectivo = calcularPorMetodo("Efectivo")
  const qr = calcularPorMetodo("QR")
  const transferencia = calcularPorMetodo("Transferencia")

  // Datos por fecha para estadísticas
  const estadisticasPorFecha = fechasOrdenadas.map(fecha => {
    const carrerasDelDia = carrerasAgrupadas[fecha]
    const ingresos = carrerasDelDia.reduce((acc, c) => acc + c.monto, 0)
    const gastos = carrerasDelDia.reduce((acc, c) => acc + c.gasto, 0)
    const ganancia = ingresos - gastos
    const cantidad = carrerasDelDia.length

    return { fecha, ingresos, gastos, ganancia, cantidad, carreras: carrerasDelDia }
  })

  const formatearFecha = (fechaStr) => {
    const fecha = new Date(fechaStr + "T00:00:00")
    return fecha.toLocaleDateString("es-ES", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    })
  }

  const getIconoMetodo = (metodo) => {
    switch (metodo) {
      case "Efectivo":
        return "💵"
      case "QR":
        return "📱"
      case "Transferencia":
        return "🏦"
      default:
        return "💳"
    }
  }

  return (
    <div className="carreras-container">
      <div className="header-carreras">
        <h1>🚕 Registro de Carreras</h1>
        <p className="subtitulo">Controla todas tus ingresos de taxi</p>
      </div>

      {/* Modal del Taxímetro */}
      {carreraActiva && (
        <div className="modal-taximetro">
          <div className="taximetro-contenido">
            <h2>🚕 TAXÍMETRO EN VIVO</h2>

            <div className="info-taxi">
              <div className="info-item">
                <span className="info-label">Fecha/Hora:</span>
                <span className="info-valor">{fechaInicio} {horaInicio}</span>
              </div>
              <div className="info-item">
                <span className="info-label">⏱️ Tiempo:</span>
                <span className="info-valor tiempo-display">{formatearTiempo(tiempoTranscurrido)}</span>
              </div>
              {ubicacionInicio && (
                <div className="info-item">
                  <span className="info-label">📍 GPS:</span>
                  <span className="info-valor gps-display">Activo</span>
                </div>
              )}
              {errorUbicacion && (
                <div className="info-item error">
                  <span className="info-label">⚠️ GPS:</span>
                  <span className="info-valor">{errorUbicacion}</span>
                  <div style={{ marginTop: 8 }}>
                    {geolocPerm === 'prompt' && (
                      <button className="btn-small" onClick={() => {
                        // trigger a new permission prompt
                        if (navigator.geolocation) navigator.geolocation.getCurrentPosition(() => {}, () => {}, { timeout: 8000 })
                      }}>Probar ubicación ahora</button>
                    )}
                    {geolocPerm === 'denied' && (
                      <div style={{ marginTop: 8, color: '#fbbf24' }}>
                        Permiso denegado — abre la configuración de tu navegador y activa Permisos → Ubicación, o prueba usando la URL con HTTPS (ngrok o desplegando).
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Mini mapa en vivo */}
            <div style={{ marginTop: 12 }}>
              <MiniMap position={ubicacionActual || ubicacionInicio} />
            </div>

            <div className="taximetro-display">
              <div className="km-display">
                <span className="km-numero">{kmTaximetro.toFixed(1)}</span>
                <span className="km-unidad">km</span>
              </div>
              <div className="gasto-gasolina-display">
                Gasolina: <strong>Bs {((kmTaximetro / 350) * 260).toFixed(2)}</strong>
              </div>
            </div>

            <div className="controles-km">
              <button
                className="btn-km btn-menos"
                onClick={() => decrementarKm(0.1)}
                title="Restar 0.1 km"
              >
                ➖
              </button>
              <div className="botones-rapidos">
                <button
                  className="btn-suma-rapida"
                  onClick={() => incrementarKm(1)}
                  title="Sumar 1 km"
                >
                  +1 km
                </button>
                <button
                  className="btn-suma-rapida"
                  onClick={() => incrementarKm(5)}
                  title="Sumar 5 km"
                >
                  +5 km
                </button>
                <button
                  className="btn-suma-rapida"
                  onClick={() => incrementarKm(10)}
                  title="Sumar 10 km"
                >
                  +10 km
                </button>
              </div>
              <button
                className="btn-km btn-mas"
                onClick={() => incrementarKm(0.1)}
                title="Sumar 0.1 km"
              >
                ➕
              </button>
            </div>

            <div className="form-taximetro">
              <div className="form-grupo">
                <label>Forma de Pago</label>
                <select
                  value={metodo}
                  onChange={(e) => setMetodo(e.target.value)}
                  className="input-form"
                >
                  <option value="Efectivo">💵 Efectivo</option>
                  <option value="QR">📱 QR</option>
                  <option value="Transferencia">🏦 Transferencia</option>
                </select>
              </div>

              <div className="form-grupo">
                <label>Monto Ganado (Bs)</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={montoTaximetro}
                  onChange={(e) => setMontoTaximetro(e.target.value)}
                  className="input-form"
                  autoFocus
                />
              </div>

              <div className="form-grupo">
                <label>Otros Gastos (Bs)</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={gastoAdicionalTaximetro}
                  onChange={(e) => setGastoAdicionalTaximetro(e.target.value)}
                  className="input-form"
                />
                <small style={{ color: '#94a3b8', marginTop: '4px', fontSize: '0.8rem' }}>
                  Peajes, mantenimiento, etc. (Se suma a gasto de gasolina)
                </small>
              </div>
            </div>

            <div className="botones-taximetro">
              <button
                onClick={finalizarCarrera}
                className="btn-finalizar"
              >
                ✓ Finalizar Carrera
              </button>
              <button
                onClick={cancelarCarrera}
                className="btn-cancelar"
              >
                ✕ Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Botón para iniciar carrera con taxímetro */}
      {!carreraActiva && (
        <div className="iniciar-taximetro-seccion">
          <button
            onClick={iniciarCarrera}
            className="btn-iniciar-taximetro"
          >
            🚕 Iniciar Carrera con Taxímetro
          </button>
        </div>
      )}

      {/* Formulario */}
      <div className="formulario-carrera">
        <h3>ó Agregar Carrera Manual</h3>
        <div className="inputs-grid">
          <div className="input-group">
            <label>Fecha</label>
            <input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="input-form"
            />
          </div>

          <div className="input-group">
            <label>Hora</label>
            <input
              type="time"
              value={hora}
              onChange={(e) => setHora(e.target.value)}
              className="input-form"
            />
          </div>

          <div className="input-group">
            <label>Monto Ganado (Bs)</label>
            <input
              type="number"
              step="0.01"
              placeholder="0.00"
              value={monto}
              onChange={(e) => setMonto(e.target.value)}
              className="input-form"
            />
          </div>

          <div className="input-group">
            <label>Kilómetros (km)</label>
            <input
              type="number"
              step="0.1"
              placeholder="0.00"
              value={km}
              onChange={(e) => setKm(e.target.value)}
              className="input-form"
            />
            <small style={{ color: '#94a3b8', marginTop: '4px', fontSize: '0.8rem' }}>
              Costo de gasolina: 350 km = 260 Bs
            </small>
          </div>

          <div className="input-group">
            <label>Otros Gastos (Bs)</label>
            <input
              type="number"
              step="0.01"
              placeholder="0.00"
              value={gasto}
              onChange={(e) => setGasto(e.target.value)}
              className="input-form"
            />
            <small style={{ color: '#94a3b8', marginTop: '4px', fontSize: '0.8rem' }}>
              Peajes, mantenimiento, etc. (Se suma a gasto de gasolina)
            </small>
          </div>

          <div className="input-group">
            <label>Forma de Pago</label>
            <select
              value={metodo}
              onChange={(e) => setMetodo(e.target.value)}
              className="input-form"
            >
              <option value="Efectivo">💵 Efectivo</option>
              <option value="QR">📱 QR</option>
              <option value="Transferencia">🏦 Transferencia</option>
            </select>
          </div>

          <div className="input-group">
            <label>&nbsp;</label>
            <button onClick={agregarCarrera} className="btn-agregar-carrera">
              ✓ Agregar Carrera
            </button>
          </div>
        </div>
      </div>

      {/* Capital Inicial */}
      <div className="capital-inicial-seccion">
        <h3>💼 Capital Inicial</h3>
        <div className="capital-controls">
          <input
            type="number"
            step="0.01"
            placeholder="0.00"
            value={newCapital}
            onChange={(e) => setNewCapital(e.target.value)}
            className="input-form capital-input"
          />
          <button
            onClick={() => {
              setInitialCapital(parseFloat(newCapital) || 0)
              alert("Capital inicial actualizado")
            }}
            className="btn-actualizar-capital"
          >
            Actualizar
          </button>
          <div className="capital-display">
            <strong>Capital Actual: Bs {initialCapital.toFixed(2)}</strong>
          </div>
        </div>
      </div>

      {/* Resumen General */}
      <div className="resumen-general">
        <div className="tarjeta-resumen total">
          <div className="icono">💰</div>
          <div className="contenido">
            <h4>Total Ingresos</h4>
            <p className="valor">Bs {totalIngresos.toFixed(2)}</p>
          </div>
        </div>

        <div className="tarjeta-resumen gastos">
          <div className="icono">💸</div>
          <div className="contenido">
            <h4>Total Gastos</h4>
            <p className="valor">Bs {totalGastos.toFixed(2)}</p>
          </div>
        </div>

        <div className="tarjeta-resumen ganancia">
          <div className="icono">🎯</div>
          <div className="contenido">
            <h4>Ganancia Neta</h4>
            <p className="valor">Bs {totalGanancia.toFixed(2)}</p>
          </div>
        </div>

        <div className="tarjeta-resumen carreras-count">
          <div className="icono">🚕</div>
          <div className="contenido">
            <h4>Carreras</h4>
            <p className="valor">{carrerasFiltradas.length}</p>
          </div>
        </div>
      </div>

      {/* Métodos de Pago */}
      <div className="metodos-pago">
        <h3>Resumen por Forma de Pago</h3>
        <div className="tarjetas-metodos">
          <div className="tarjeta-metodo efectivo">
            <div className="metodo-icono">💵</div>
            <div className="metodo-info">
              <h4>Efectivo</h4>
              <p className="monto">Bs {efectivo.monto.toFixed(2)}</p>
              <p className="cantidad">{efectivo.cantidad} carreras</p>
            </div>
          </div>

          <div className="tarjeta-metodo qr">
            <div className="metodo-icono">📱</div>
            <div className="metodo-info">
              <h4>QR</h4>
              <p className="monto">Bs {qr.monto.toFixed(2)}</p>
              <p className="cantidad">{qr.cantidad} carreras</p>
            </div>
          </div>

          <div className="tarjeta-metodo transferencia">
            <div className="metodo-icono">🏦</div>
            <div className="metodo-info">
              <h4>Transferencia</h4>
              <p className="monto">Bs {transferencia.monto.toFixed(2)}</p>
              <p className="cantidad">{transferencia.cantidad} carreras</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filtros y Vistas */}
      <div className="controles">
        <div className="filtros">
          <h3>Filtrar por Método:</h3>
          <button
            className={`filtro ${filtroMetodo === "todos" ? "activo" : ""}`}
            onClick={() => setFiltroMetodo("todos")}
          >
            Todos
          </button>
          <button
            className={`filtro ${filtroMetodo === "Efectivo" ? "activo" : ""}`}
            onClick={() => setFiltroMetodo("Efectivo")}
          >
            💵 Efectivo
          </button>
          <button
            className={`filtro ${filtroMetodo === "QR" ? "activo" : ""}`}
            onClick={() => setFiltroMetodo("QR")}
          >
            📱 QR
          </button>
          <button
            className={`filtro ${filtroMetodo === "Transferencia" ? "activo" : ""}`}
            onClick={() => setFiltroMetodo("Transferencia")}
          >
            🏦 Transferencia
          </button>
        </div>
      </div>

      {/* Historial Agrupado por Fecha */}
      <div className="historial-carreras">
        <h3>📋 Historial de Carreras</h3>

        {fechasOrdenadas.length === 0 ? (
          <div className="sin-datos">
            <p>No hay carreras registradas</p>
          </div>
        ) : (
          fechasOrdenadas.map(fecha => {
            const datos = estadisticasPorFecha.find(e => e.fecha === fecha)
            return (
              <div key={fecha} className="grupo-fecha-carreras">
                <div className="header-fecha">
                  <h4 className="fecha-titulo">{formatearFecha(fecha)}</h4>
                  <div className="stats-dia">
                    <span className="stat-item">
                      <strong>{datos.cantidad}</strong> carreras
                    </span>
                    <span className="stat-item ingresos">
                      Ingresos: <strong>Bs {datos.ingresos.toFixed(2)}</strong>
                    </span>
                    <span className="stat-item gastos">
                      Gastos: <strong>Bs {datos.gastos.toFixed(2)}</strong>
                    </span>
                    <span className="stat-item ganancia">
                      Ganancia: <strong>Bs {datos.ganancia.toFixed(2)}</strong>
                    </span>
                  </div>
                </div>

                <div className="lista-carreras-dia">
                  {datos.carreras.map(carrera => (
                    <div key={carrera.id} className="item-carrera">
                      <div className="carrera-header">
                        <div className="hora-metodo">
                          <span className="hora">🕐 {carrera.hora}</span>
                          <span className={`metodo-badge metodo-${carrera.metodo.toLowerCase()}`}>
                            {getIconoMetodo(carrera.metodo)} {carrera.metodo}
                          </span>
                        </div>
                        <button
                          className="btn-eliminar"
                          onClick={() => eliminarCarrera(carrera.id)}
                          title="Eliminar"
                        >
                          ✕
                        </button>
                      </div>

                      <div className="carrera-datos">
                        <div className="dato">
                          <span className="label">Ingresos:</span>
                          <span className="valor ingresos">Bs {carrera.monto.toFixed(2)}</span>
                        </div>
                        <div className="dato">
                          <span className="label">KM Recorridos:</span>
                          <span className="valor">📍 {carrera.km.toFixed(1)} km</span>
                        </div>
                        {carrera.tiempo && (
                          <div className="dato">
                            <span className="label">⏱️ Tiempo:</span>
                            <span className="valor">{formatearTiempo(carrera.tiempo)}</span>
                          </div>
                        )}
                        <div className="dato">
                          <span className="label">Gasto Gasolina:</span>
                          <span className="valor">Bs {carrera.gastoAutomatico ? carrera.gastoAutomatico.toFixed(2) : '0.00'}</span>
                        </div>
                        {carrera.gastoAdicional > 0 && (
                          <div className="dato">
                            <span className="label">Otros Gastos:</span>
                            <span className="valor">Bs {carrera.gastoAdicional.toFixed(2)}</span>
                          </div>
                        )}
                        <div className="dato">
                          <span className="label">Total Gastos:</span>
                          <span className="valor">Bs {carrera.gasto.toFixed(2)}</span>
                        </div>
                        <div className="dato ganancia-item">
                          <span className="label">Ganancia:</span>
                          <span className="valor ganancia">Bs {carrera.ganancia.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

export default Carreras
    
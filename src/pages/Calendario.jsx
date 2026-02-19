import { useState, useEffect } from "react"
import "../styles/Calendario.css"

function Calendario() {
  const [fechaActual, setFechaActual] = useState(new Date())
  const [vista, setVista] = useState("mes") // "dia", "semana", "mes"
  const [tareas, setTareas] = useState(() => {
    const tareasGuardadas = localStorage.getItem("tareas")
    return tareasGuardadas ? JSON.parse(tareasGuardadas) : []
  })
  const [nuevaTarea, setNuevaTarea] = useState("")
  const [fechaTarea, setFechaTarea] = useState(new Date().toISOString().split("T")[0])

  useEffect(() => {
    localStorage.setItem("tareas", JSON.stringify(tareas))
  }, [tareas])

  // Obtener tareas para una fecha específica
  const obtenerTareasPorFecha = (fecha) => {
    const fechaStr = fecha.toISOString().split("T")[0]
    return tareas.filter(t => t.fecha === fechaStr && !t.completada)
  }

  // Agregar tarea con fecha
  const agregarTarea = () => {
    if (nuevaTarea.trim() === "") return

    const tarea = {
      id: Date.now(),
      texto: nuevaTarea,
      fecha: fechaTarea,
      completada: false
    }

    setTareas([...tareas, tarea])
    setNuevaTarea("")
  }

  // Marcar tarea como completada
  const toggleCompletada = (id) => {
    setTareas(tareas.map(t => t.id === id ? { ...t, completada: !t.completada } : t))
  }

  // Eliminar tarea
  const eliminarTarea = (id) => {
    setTareas(tareas.filter(t => t.id !== id))
  }

  // Navegar meses
  const mesAnterior = () => {
    setFechaActual(new Date(fechaActual.getFullYear(), fechaActual.getMonth() - 1))
  }

  const mesSiguiente = () => {
    setFechaActual(new Date(fechaActual.getFullYear(), fechaActual.getMonth() + 1))
  }

  // Vista de Mes
  const renderizarVistaWes = () => {
    const year = fechaActual.getFullYear()
    const month = fechaActual.getMonth()
    const primerDia = new Date(year, month, 1)
    const ultimoDia = new Date(year, month + 1, 0)
    const diasDelMes = ultimoDia.getDate()
    const diasIniciales = primerDia.getDay()

    const dias = []
    for (let i = 0; i < diasIniciales; i++) {
      dias.push(null)
    }
    for (let i = 1; i <= diasDelMes; i++) {
      dias.push(new Date(year, month, i))
    }

    const semanas = []
    for (let i = 0; i < dias.length; i += 7) {
      semanas.push(dias.slice(i, i + 7))
    }

    return (
      <div className="calendario-mes">
        <div className="controles-mes">
          <button onClick={mesAnterior}>← Anterior</button>
          <h2>{fechaActual.toLocaleString("es-ES", { month: "long", year: "numeric" })}</h2>
          <button onClick={mesSiguiente}>Siguiente →</button>
        </div>

        <div className="dias-semana">
          {["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map(dia => (
            <div key={dia} className="encabezado-dia">{dia}</div>
          ))}
        </div>

        <div className="grid-calendario">
          {semanas.map((semana, idx) => (
            <div key={idx} className="semana">
              {semana.map((fecha, diaIdx) => {
                const tareasDia = fecha ? obtenerTareasPorFecha(fecha) : []
                const esHoy = fecha && fecha.toDateString() === new Date().toDateString()
                const fechaStr = fecha ? fecha.toISOString().split("T")[0] : null

                return (
                  <div
                    key={diaIdx}
                    className={`dia ${fecha ? "" : "vacio"} ${esHoy ? "hoy" : ""}`}
                  >
                    {fecha && (
                      <>
                        <div className="numero-dia">{fecha.getDate()}</div>
                        <div className="tareas-dia">
                          {tareasDia.slice(0, 3).map(tarea => (
                            <div key={tarea.id} className="etiqueta-tarea">
                              {tarea.texto.substring(0, 15)}
                            </div>
                          ))}
                          {tareasDia.length > 3 && (
                            <div className="mas-tareas">+{tareasDia.length - 3}</div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Vista de Semana
  const renderizarVistaemana = () => {
    const inicioSemana = new Date(fechaActual)
    inicioSemana.setDate(fechaActual.getDate() - fechaActual.getDay() + 1)

    const diasSemana = []
    for (let i = 0; i < 7; i++) {
      const dia = new Date(inicioSemana)
      dia.setDate(inicioSemana.getDate() + i)
      diasSemana.push(dia)
    }

    return (
      <div className="calendario-semana">
        <div className="controles-semana">
          <button onClick={() => setFechaActual(new Date(fechaActual.getTime() - 7 * 24 * 60 * 60 * 1000))}>
            ← Semana Anterior
          </button>
          <h2>Semana del {diasSemana[0].toLocaleDateString("es-ES")} al {diasSemana[6].toLocaleDateString("es-ES")}</h2>
          <button onClick={() => setFechaActual(new Date(fechaActual.getTime() + 7 * 24 * 60 * 60 * 1000))}>
            Semana Siguiente →
          </button>
        </div>

        <div className="grid-semana">
          {diasSemana.map((dia, idx) => {
            const tareasDia = obtenerTareasPorFecha(dia)
            const esHoy = dia.toDateString() === new Date().toDateString()

            return (
              <div key={idx} className={`dia-semana ${esHoy ? "hoy-semana" : ""}`}>
                <div className="header-dia-semana">
                  <div className="nombre-dia">{dia.toLocaleString("es-ES", { weekday: "short" })}</div>
                  <div className="fecha-semana">{dia.getDate()}</div>
                </div>
                <div className="tareas-semana">
                  {tareasDia.map(tarea => (
                    <div key={tarea.id} className="item-tarea-semana">
                      <span>{tarea.texto}</span>
                      <button onClick={() => toggleCompletada(tarea.id)} title="Completar">✓</button>
                    </div>
                  ))}
                  {tareasDia.length === 0 && <div className="sin-tareas">Sin tareas</div>}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  // Vista de Día
  const renderizarVistaia = () => {
    const tareasDia = obtenerTareasPorFecha(fechaActual)

    return (
      <div className="calendario-dia">
        <div className="controles-dia">
          <button onClick={() => setFechaActual(new Date(fechaActual.getTime() - 24 * 60 * 60 * 1000))}>
            ← Día Anterior
          </button>
          <h2>{fechaActual.toLocaleDateString("es-ES", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</h2>
          <button onClick={() => setFechaActual(new Date(fechaActual.getTime() + 24 * 60 * 60 * 1000))}>
            Día Siguiente →
          </button>
        </div>

        <div className="contenido-dia">
          <div className="lista-tareas-dia">
            <h3>Tareas para este día</h3>
            {tareasDia.length === 0 ? (
              <p className="sin-tareas-dia">No hay tareas pendientes</p>
            ) : (
              tareasDia.map(tarea => (
                <div key={tarea.id} className="tarea-grande">
                  <input
                    type="checkbox"
                    checked={tarea.completada}
                    onChange={() => toggleCompletada(tarea.id)}
                  />
                  <span>{tarea.texto}</span>
                  <button onClick={() => eliminarTarea(tarea.id)} className="btn-eliminar">✕</button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="calendario-container">
      <div className="header-calendario">
        <h1>📅 Calendario de Tareas</h1>
        
        <div className="controles-vista">
          <button
            className={`btn-vista ${vista === "mes" ? "activo" : ""}`}
            onClick={() => setVista("mes")}
          >
            Mes
          </button>
          <button
            className={`btn-vista ${vista === "semana" ? "activo" : ""}`}
            onClick={() => setVista("semana")}
          >
            Semana
          </button>
          <button
            className={`btn-vista ${vista === "dia" ? "activo" : ""}`}
            onClick={() => setVista("dia")}
          >
            Día
          </button>
        </div>
      </div>

      <div className="agregar-tarea-calendario">
        <input
          type="date"
          value={fechaTarea}
          onChange={(e) => setFechaTarea(e.target.value)}
        />
        <input
          type="text"
          placeholder="Descripción de la tarea..."
          value={nuevaTarea}
          onChange={(e) => setNuevaTarea(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && agregarTarea()}
        />
        <button onClick={agregarTarea}>Agregar Tarea</button>
      </div>

      {/* Renderizar según vista */}
      {vista === "mes" && renderizarVistaWes()}
      {vista === "semana" && renderizarVistaemana()}
      {vista === "dia" && renderizarVistaia()}
    </div>
  )
}

export default Calendario

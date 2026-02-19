import { useState, useEffect } from "react"
import "../styles/Tareas.css"

function Tareas() {
  const [tareas, setTareas] = useState(() => {
    const tareasGuardadas = localStorage.getItem("tareas")
    return tareasGuardadas ? JSON.parse(tareasGuardadas) : []
  })

  const [nuevaTarea, setNuevaTarea] = useState("")
  const [fechaTarea, setFechaTarea] = useState(new Date().toISOString().split("T")[0])
  const [filtro, setFiltro] = useState("todas") // "todas", "pendientes", "completadas"

  useEffect(() => {
    localStorage.setItem("tareas", JSON.stringify(tareas))
  }, [tareas])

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
    setFechaTarea(new Date().toISOString().split("T")[0])
  }

  const toggleCompletada = (id) => {
    const tareasActualizadas = tareas.map(t =>
      t.id === id ? { ...t, completada: !t.completada } : t
    )
    setTareas(tareasActualizadas)
  }

  const eliminarTarea = (id) => {
    const tareasFiltradas = tareas.filter(t => t.id !== id)
    setTareas(tareasFiltradas)
  }

  // Filtrar tareas según el estado
  const tareasFiltradas = tareas.filter(t => {
    if (filtro === "pendientes") return !t.completada
    if (filtro === "completadas") return t.completada
    return true
  })

  // Agrupar tareas por fecha y ordenar
  const tareasAgrupadas = {}
  tareasFiltradas.forEach(tarea => {
    const fecha = tarea.fecha || "Sin fecha"
    if (!tareasAgrupadas[fecha]) {
      tareasAgrupadas[fecha] = []
    }
    tareasAgrupadas[fecha].push(tarea)
  })

  // Ordenar fechas
  const fechasOrdenadas = Object.keys(tareasAgrupadas).sort((a, b) => {
    if (a === "Sin fecha") return 1
    if (b === "Sin fecha") return -1
    return new Date(a) - new Date(b)
  })

  const formatearFecha = (fechaStr) => {
    if (fechaStr === "Sin fecha") return "Sin fecha asignada"
    const fecha = new Date(fechaStr + "T00:00:00")
    return fecha.toLocaleDateString("es-ES", { 
      weekday: "long", 
      year: "numeric", 
      month: "long", 
      day: "numeric" 
    })
  }

  const obtenerStats = () => {
    const total = tareas.length
    const completadas = tareas.filter(t => t.completada).length
    const pendientes = total - completadas
    return { total, completadas, pendientes }
  }

  const stats = obtenerStats()

  return (
    <div className="tareas-container">
      <div className="header-tareas">
        <h1>✅ Gestión de Tareas</h1>
        <div className="stats-tareas">
          <div className="stat total">
            <span className="numero">{stats.total}</span>
            <span className="label">Total</span>
          </div>
          <div className="stat pendientes">
            <span className="numero">{stats.pendientes}</span>
            <span className="label">Pendientes</span>
          </div>
          <div className="stat completadas">
            <span className="numero">{stats.completadas}</span>
            <span className="label">Completadas</span>
          </div>
        </div>
      </div>

      <div className="agregar-tarea">
        <input
          type="date"
          value={fechaTarea}
          onChange={(e) => setFechaTarea(e.target.value)}
          className="input-fecha"
        />
        <input
          type="text"
          placeholder="Escribe una tarea..."
          value={nuevaTarea}
          onChange={(e) => setNuevaTarea(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && agregarTarea()}
          className="input-tarea"
        />
        <button onClick={agregarTarea} className="btn-agregar">
          + Agregar
        </button>
      </div>

      <div className="filtros-tareas">
        <button
          className={`filtro ${filtro === "todas" ? "activo" : ""}`}
          onClick={() => setFiltro("todas")}
        >
          Todas ({tareas.length})
        </button>
        <button
          className={`filtro ${filtro === "pendientes" ? "activo" : ""}`}
          onClick={() => setFiltro("pendientes")}
        >
          Pendientes ({stats.pendientes})
        </button>
        <button
          className={`filtro ${filtro === "completadas" ? "activo" : ""}`}
          onClick={() => setFiltro("completadas")}
        >
          Completadas ({stats.completadas})
        </button>
      </div>

      <div className="lista-tareas">
        {fechasOrdenadas.length === 0 ? (
          <div className="sin-tareas-mensaje">
            <p>No hay tareas por mostrar</p>
          </div>
        ) : (
          fechasOrdenadas.map(fecha => (
            <div key={fecha} className="grupo-fecha">
              <h3 className="titulo-fecha">{formatearFecha(fecha)}</h3>
              <div className="tareas-grupo">
                {tareasAgrupadas[fecha].map(tarea => (
                  <div
                    key={tarea.id}
                    className={`item-tarea ${tarea.completada ? "completada" : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={tarea.completada}
                      onChange={() => toggleCompletada(tarea.id)}
                      className="checkbox-tarea"
                    />
                    <span className="texto-tarea">{tarea.texto}</span>
                    <button
                      onClick={() => eliminarTarea(tarea.id)}
                      className="btn-eliminar-tarea"
                      title="Eliminar"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default Tareas

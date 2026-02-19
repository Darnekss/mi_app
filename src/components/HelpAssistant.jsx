import { useState } from 'react'
import '../styles/HelpAssistant.css'

export default function HelpAssistant({ currentSection }) {
  const [showHelp, setShowHelp] = useState(false)
  const [messages, setMessages] = useState([])
  const [inputValue, setInputValue] = useState('')

  // Base de conocimiento para responder preguntas
  const knowledgeBase = {
    dashboard: {
      title: 'Dashboard',
      tips: [
        '💎 El Balance Total suma tu capital + todas tus ganancias',
        '✎ Haz clic en el lápiz para editar tu capital inicial',
        '📊 Las tarjetas muestran resumen de cada sección',
        '🔗 Haz clic en las tarjetas para ver detalles completos'
      ]
    },
    tareas: {
      title: 'Mis Tareas',
      tips: [
        '📝 Aquí puedes crear y gestionar tus tareas',
        '⏰ Usa los temporizadores para rastrear tiempo',
        '✓ Marca tareas como completadas',
        '🏷️ Organiza por categorías'
      ]
    },
    micuidado: {
      title: 'Mi Cuidado',
      tips: [
        '🌅 Tu rutina matutina se crea automáticamente a las 5:45 AM',
        '📖 Cada tarea de lectura tiene un libro recomendado',
        '⏱️ El reloj muestra tu progreso en tiempo real',
        '✓ Marcha tareas como completadas cuando termines'
      ]
    },
    notas: {
      title: 'Notas',
      tips: [
        '📝 Guarda notas personales con fecha y hora',
        '💰 Registra ingresos externos con descripción',
        '🔍 Filtra entre Todas, Notas e Ingresos',
        '📊 Los ingresos se reflejan en el Dashboard'
      ]
    },
    carreras: {
      title: 'Carreras de Taxi',
      tips: [
        '🚕 Registra cada carrera taxi con detalles',
        '💰 El capital inicial se suma al balance',
        '📈 Visualiza tu ganancia por carrera',
        '📊 Las ganancias se reflejan en Dashboard'
      ]
    },
    vgas: {
      title: 'V-GAS',
      tips: [
        '⛽ Registra transacciones de combustible',
        '💵 Suma o resta según sea necesario',
        '📊 Visualiza tendencia de últimos 7 días',
        '🔄 Datos se sincronizan en Dashboard'
      ]
    },
    trading: {
      title: 'Trading',
      tips: [
        '📈 Registra tus operaciones (pares, volumen, precios)',
        '💡 Calcula automáticamente ganancia/pérdida',
        '📊 Ve estadísticas de win rate y total profits',
        '💾 Los datos se guardan en localStorage'
      ]
    },
    admin: {
      title: 'Panel Admin',
      tips: [
        '📧 Gestiona solicitudes de acceso',
        '👥 Crea y elimina usuarios',
        '📊 Visualiza estadísticas de la app',
        '💾 Haz backups y restaura datos',
        '⚙️ Configura tus datos de contacto'
      ]
    },
    contacto: {
      title: 'Contacto',
      tips: [
        '💬 Envía mensajes por WhatsApp, Telegram, Email e Instagram',
        '📋 Copia cualquier dato de contacto fácilmente',
        '💡 Edita tus datos de contacto desde el Panel Admin',
        '🔔 Los usuarios pueden contactarte para consultas'
      ]
    }
  }

  const handleSendMessage = () => {
    if (!inputValue.trim()) return

    // Agregar mensaje del usuario
    const userMsg = {
      type: 'user',
      text: inputValue
    }
    setMessages(prev => [...prev, userMsg])
    setInputValue('')

    // Generar respuesta
    setTimeout(() => {
      const response = generateResponse(inputValue.toLowerCase())
      setMessages(prev => [...prev, { type: 'assistant', text: response }])
    }, 500)
  }

  const generateResponse = (query) => {
    const section = knowledgeBase[currentSection]
    
    if (query.includes('ayuda') || query.includes('help')) {
      if (section) {
        return `En ${section.title}:\n\n${section.tips[0]}`
      }
      return '¿En qué puedo ayudarte? Cuéntame qué necesitas.'
    }

    if (query.includes('cómo') || query.includes('como')) {
      if (section) {
        return `En ${section.title}: ${section.tips[1] || section.tips[0]}`
      }
      return 'Navega a la sección que necesites desde el menú lateral.'
    }

    if (query.includes('contacto') || query.includes('chat')) {
      return '📞 Puedes contactar al admin desde la sección Contacto. Allí encontrarás WhatsApp, Telegram, Email e Instagram.'
    }

    if (query.includes('capital') || query.includes('dinero')) {
      return '💰 Tu capital inicial es editable desde el Dashboard. Haz clic en el lápiz ✎ junto a "Capital Inicial".'
    }

    if (query.includes('rutina') || query.includes('tarea')) {
      return '🌅 La Rutina Matutina se crea automáticamente a las 5:45 AM. Puedes ver tus tareas en Mi Cuidado.'
    }

    if (section) {
      return `${section.tips[Math.floor(Math.random() * section.tips.length)]}`
    }

    return '😊 Buena pregunta. Navega por las diferentes secciones para aprender a usarlas. ¿Hay algo específico que necesites?'
  }

  const showQuickTips = () => {
    const section = knowledgeBase[currentSection]
    if (section) {
      setMessages([{ 
        type: 'assistant', 
        text: `💡 Tips de ${section.title}:\n\n${section.tips.join('\n')}` 
      }])
    }
  }

  return (
    <>
      {/* Botón flotante */}
      <button 
        className={`help-fab ${showHelp ? 'active' : ''}`}
        onClick={() => setShowHelp(!showHelp)}
        title="Asistente de ayuda"
      >
        🤖
      </button>

      {/* Panel de chat */}
      {showHelp && (
        <div className="help-panel">
          <div className="help-header">
            <h3>🤖 Asistente MCHL</h3>
            <button 
              className="close-btn"
              onClick={() => setShowHelp(false)}
            >
              ✕
            </button>
          </div>

          <div className="help-messages">
            {messages.length === 0 ? (
              <div className="help-welcome">
                <p>Hola 👋 Soy tu asistente de la app.</p>
                <p>¿Cómo puedo ayudarte hoy?</p>
                <button 
                  className="btn-tips"
                  onClick={showQuickTips}
                >
                  💡 Ver tips de esta sección
                </button>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div 
                  key={idx}
                  className={`message ${msg.type}`}
                >
                  <p>{msg.text}</p>
                </div>
              ))
            )}
          </div>

          <div className="help-input">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Haz una pregunta..."
              className="help-text-input"
            />
            <button 
              className="send-btn"
              onClick={handleSendMessage}
            >
              ➤
            </button>
          </div>
        </div>
      )}
    </>
  )
}

import { useEffect, useState } from 'react';
import '../styles/Dashboard.css';
import EditCapital from '../components/EditCapital';

// Mini Ring Component
function MiniRing({ progress, size = 50, color = '#06b6d4' }) {
  const radius = size / 2 - 4;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (progress / 100) * circumference;

  return (
    <svg width={size} height={size} className="mini-ring">
      <circle cx={size / 2} cy={size / 2} r={radius} className="ring-bg" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        className="ring-progress"
        style={{
          strokeDasharray: circumference,
          strokeDashoffset: dashOffset,
          stroke: color,
        }}
      />
      <text x={size / 2} y={size / 2 + 3} className="ring-text" fontSize="14">
        {Math.round(progress)}%
      </text>
    </svg>
  );
}

// Mini Chart Component
function MiniChart({ data, color = '#06b6d4' }) {
  const max = Math.max(...data);
  const width = 140;
  const height = 60;
  const barWidth = width / data.length;

  return (
    <svg width={width} height={height} className="mini-chart">
      {data.map((value, i) => {
        const barHeight = (value / max) * (height - 10);
        const x = i * barWidth;
        const y = height - barHeight;
        return (
          <rect key={i} x={x + 2} y={y} width={barWidth - 4} height={barHeight} fill={color} opacity="0.8" />
        );
      })}
    </svg>
  );
}

// Live Clock
function LiveClock() {
  const [time, setTime] = useState('00:00:00');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const ss = String(now.getSeconds()).padStart(2, '0');
      setTime(`${hh}:${mm}:${ss}`);
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  return <div className="live-clock">{time}</div>;
}

export default function Dashboard({ setSection, currentUser, onUserUpdate }) {
  const [tasks, setTasks] = useState([]);
  const [vgasData, setVgasData] = useState([]);
  const [trades, setTrades] = useState([]);
  const [routineProgress, setRoutineProgress] = useState(0);
  const [nextTask, setNextTask] = useState(null);
  const [initialCapital, setInitialCapital] = useState(currentUser?.capitalInicial || 4000);
  const [showEditCapital, setShowEditCapital] = useState(false);
  const [taxiStats, setTaxiStats] = useState({
    totalBalance: 0,
    startingCapital: 0,
    dailyChange: 0,
    todayEarnings: 0,
    lastRide: null,
  });
  const [tradingStats, setTradingStats] = useState({
    totalTrades: 0,
    profitToday: 0,
    winRate: 0,
    lastTrade: null,
  });
  const [externalIncome, setExternalIncome] = useState({
    totalIncome: 0,
    lastEntry: null,
  });

  useEffect(() => {
    // Actualizar capital inicial cuando el usuario cambia
    if (currentUser?.capitalInicial) {
      setInitialCapital(currentUser.capitalInicial);
    }
  }, [currentUser?.capitalInicial]);

  useEffect(() => {
    // Load MiCuidado Tasks
    const storedTasks = localStorage.getItem('mi-cuidado-tasks');
    if (storedTasks) {
      const allTasks = JSON.parse(storedTasks);
      setTasks(allTasks);

      // Calculate routine progress
      const mandatoryTasks = allTasks.filter(t => t.isMandatory);
      const completed = mandatoryTasks.filter(t => t.completedAt).length;
      const total = mandatoryTasks.length;
      setRoutineProgress(total > 0 ? (completed / total) * 100 : 0);

      // Find next incomplete task
      const incomplete = allTasks.find(t => !t.completedAt && t.isMandatory);
      setNextTask(incomplete || null);
    }

    // Load V-GAS Data
    const vgasRecords = localStorage.getItem('vgas-records');
    if (vgasRecords) {
      const records = JSON.parse(vgasRecords);
      const last7Days = records.slice(-7).map(r => r.total || 0);
      setVgasData(last7Days);
    }

    // Load Trading Data
    const tradesData = localStorage.getItem('trades');
    if (tradesData) {
      const allTrades = JSON.parse(tradesData);
      setTrades(allTrades);

      // Calculate trading stats
      const today = new Date().toDateString();
      const todayTrades = allTrades.filter(t => new Date(t.date).toDateString() === today);
      const profitable = todayTrades.filter(t => {
        const pl = (t.closingPrice - t.entryPrice) * t.volume;
        return pl > 0;
      });

      const totalProfit = todayTrades.reduce((sum, t) => {
        const pl = (t.closingPrice - t.entryPrice) * t.volume;
        return sum + pl;
      }, 0);

      setTradingStats({
        totalTrades: allTrades.length,
        profitToday: totalProfit,
        winRate: todayTrades.length > 0 ? (profitable.length / todayTrades.length) * 100 : 0,
        lastTrade: allTrades[allTrades.length - 1] || null,
      });
    }

    // Load Taxi Carreras Data
    const carrerasData = localStorage.getItem('carreras');
    const initialCapital = parseFloat(localStorage.getItem('taxi-initial-capital') || 0);
    if (carrerasData) {
      const allCarreras = JSON.parse(carrerasData);
      
      // Calculate total balance (all ganancias)
      const totalBalance = allCarreras.reduce((sum, c) => sum + (c.ganancia || 0), 0);
      
      // Calculate today's rides
      const today = new Date().toDateString();
      const todayRides = allCarreras.filter(c => new Date(c.fecha).toDateString() === today);
      const todayEarnings = todayRides.reduce((sum, c) => sum + (c.ganancia || 0), 0);
      
      // Calculate yesterday's rides
      const yesterday = new Date(new Date().getTime() - 24 * 60 * 60 * 1000).toDateString();
      const yesterdayRides = allCarreras.filter(c => new Date(c.fecha).toDateString() === yesterday);
      const yesterdayEarnings = yesterdayRides.reduce((sum, c) => sum + (c.ganancia || 0), 0);
      
      const dailyChange = todayEarnings - yesterdayEarnings;

      setTaxiStats({
        totalBalance: totalBalance,
        startingCapital: initialCapital,
        dailyChange: dailyChange,
        todayEarnings: todayEarnings,
        lastRide: allCarreras[allCarreras.length - 1] || null,
      });
    } else if (initialCapital) {
      // Even if no carreras, show initial capital
      setTaxiStats(prev => ({
        ...prev,
        startingCapital: initialCapital,
      }));
    }

    // Load External Income
    const ingresoData = localStorage.getItem('ingresos-externos');
    if (ingresoData) {
      const allIngresos = JSON.parse(ingresoData);
      const totalIncome = allIngresos.reduce((sum, i) => sum + (i.monto || 0), 0);
      setExternalIncome({
        totalIncome: totalIncome,
        lastEntry: allIngresos[0] || null,
      });
    }
  }, []);

  const vgasBalance = vgasData.length > 0 ? vgasData[vgasData.length - 1] : 0;
  const vgasTrend = vgasData.length > 1 ? vgasData[vgasData.length - 1] - vgasData[vgasData.length - 2] : 0;

  return (
    <div className="dashboard-page">
      {/* Animated Background */}
      <div className="dashboard-bg"></div>

      {/* Content */}
      <div className="dashboard-content">
        {/* Header */}
        <header className="dashboard-header">
          <div className="header-title">
            <h1 className="dash-title">📊 Dashboard Privado</h1>
            <p className="dash-subtitle">Bienvenido! Resumen en tiempo real de tu progreso</p>
          </div>
          <LiveClock />
        </header>

        {/* Total General Widget */}
        <div className="total-widget">
          <div className="total-bg"></div>
          <div className="total-content">
            <h2>💎 Balance Total</h2>
            <div className="total-breakdown">
              <div className="breakdown-item">
                <span className="breakdown-label">Capital Inicial</span>
                <span className="breakdown-value">Bs {initialCapital.toFixed(2)}</span>
                <button 
                  className="btn-edit-capital"
                  onClick={() => setShowEditCapital(true)}
                  title="Editar capital inicial"
                >
                  ✎
                </button>
              </div>
              <div className="breakdown-icon">+</div>
              <div className="breakdown-item">
                <span className="breakdown-label">Taxi Carreras</span>
                <span className="breakdown-value">Bs {taxiStats.totalBalance.toFixed(2)}</span>
              </div>
              <div className="breakdown-icon">+</div>
              <div className="breakdown-item">
                <span className="breakdown-label">V-GAS</span>
                <span className="breakdown-value">Bs {vgasBalance.toFixed(2)}</span>
              </div>
              <div className="breakdown-icon">+</div>
              <div className="breakdown-item">
                <span className="breakdown-label">Ingresos Externos</span>
                <span className="breakdown-value">Bs {externalIncome.totalIncome.toFixed(2)}</span>
              </div>
              <div className="breakdown-icon">+</div>
              <div className="breakdown-item">
                <span className="breakdown-label">Trading</span>
                <span className={`breakdown-value ${tradingStats.profitToday >= 0 ? 'positive' : 'negative'}`}>
                  Bs {Math.max(0, tradingStats.profitToday).toFixed(2)}
                </span>
              </div>
            </div>
            <div className="total-line"></div>
            <div className="total-final">
              <span>TOTAL GENERAL</span>
              <span className="total-amount">
                Bs {(initialCapital + taxiStats.totalBalance + vgasBalance + externalIncome.totalIncome + Math.max(0, tradingStats.profitToday)).toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="dashboard-grid">
          {/* Mi Cuidado Card */}
          <div className="card micuidado-card">
            <div className="card-header">
              <h2>🌅 Rutina Matutina</h2>
              <span className="status-badge good">En Progreso</span>
            </div>
            <div className="card-content">
              <div className="progress-widget">
                <MiniRing progress={routineProgress} size={70} color="#f59e0b" />
                <div className="progress-info">
                  <div className="progress-stat">
                    <span className="label">Tareas Completadas</span>
                    <span className="value">{tasks.filter(t => t.isMandatory && t.completedAt).length}/{tasks.filter(t => t.isMandatory).length}</span>
                  </div>
                  {nextTask && (
                    <div className="next-task">
                      <span className="label">Siguiente:</span>
                      <span className="task-name">{nextTask.title}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="card-action">
              <button onClick={() => setSection('micuidado')} className="action-link">
                Ir a Mi Cuidado →
              </button>
            </div>
          </div>

          {/* V-GAS Card */}
          <div className="card vgas-card">
            <div className="card-header">
              <h2>⛽ V-GAS Balance</h2>
              <span className={`status-badge ${vgasTrend >= 0 ? 'good' : 'caution'}`}>
                {vgasTrend >= 0 ? '↑' : '↓'} Bs {Math.abs(vgasTrend).toFixed(2)}
              </span>
            </div>
            <div className="card-content">
              <div className="balance-display">
                <div className="balance-number">Bs {vgasBalance.toFixed(2)}</div>
                <div className="balance-label">Balance Actual</div>
              </div>
              {vgasData.length > 1 && (
                <div className="chart-container">
                  <MiniChart data={vgasData} color="#ef4444" />
                  <p className="chart-label">Últimos 7 días</p>
                </div>
              )}
            </div>
            <div className="card-action">
              <button onClick={() => setSection('vgas')} className="action-link">
                Ver Detalles →
              </button>
            </div>
          </div>

          {/* Trading Card */}
          <div className="card trading-card">
            <div className="card-header">
              <h2>📈 Trading Stats</h2>
              <span className={`status-badge ${tradingStats.winRate >= 50 ? 'good' : 'caution'}`}>
                {tradingStats.winRate.toFixed(0)}% Win Rate
              </span>
            </div>
            <div className="card-content">
              <div className="stats-grid">
                <div className="stat">
                  <div className="stat-label">Total Trades</div>
                  <div className="stat-value">{tradingStats.totalTrades}</div>
                </div>
                <div className="stat">
                  <div className="stat-label">Profit Today</div>
                  <div className={`stat-value ${tradingStats.profitToday >= 0 ? 'positive' : 'negative'}`}>
                    Bs {tradingStats.profitToday.toFixed(2)}
                  </div>
                </div>
              </div>
              {tradingStats.lastTrade && (
                <div className="last-trade">
                  <p><strong>Última Operación:</strong> {tradingStats.lastTrade.pair}</p>
                  <p><strong>Vol:</strong> {tradingStats.lastTrade.volume} lots</p>
                </div>
              )}
            </div>
            <div className="card-action">
              <button onClick={() => setSection('trading')} className="action-link">
                Ver Trading →
              </button>
            </div>
          </div>

          {/* Taxi Carreras Card */}
          <div className="card taxi-card">
            <div className="card-header">
              <h2>🚕 Taxi Carreras</h2>
              <span className={`status-badge ${taxiStats.dailyChange >= 0 ? 'good' : 'caution'}`}>
                {taxiStats.dailyChange >= 0 ? '↑' : '↓'} Bs {Math.abs(taxiStats.dailyChange).toFixed(2)}
              </span>
            </div>
            <div className="card-content">
              <div className="taxi-widget">
                <div className="taxi-stat capital">
                  <span className="label">Capital Inicial</span>
                  <span className="value">Bs {taxiStats.startingCapital.toFixed(2)}</span>
                </div>
                <div className="taxi-stat balance">
                  <span className="label">Balance Total</span>
                  <span className="value">Bs {taxiStats.totalBalance.toFixed(2)}</span>
                </div>
                <div className="taxi-stat daily">
                  <span className="label">Ganancias Hoy</span>
                  <span className="value positive">Bs {taxiStats.todayEarnings.toFixed(2)}</span>
                </div>
              </div>
              {taxiStats.lastRide && (
                <div className="last-ride-info">
                  <p><strong>Última Carrera:</strong> Bs {taxiStats.lastRide.monto.toFixed(2)}</p>
                  <p><strong>Ganancia:</strong> Bs {taxiStats.lastRide.ganancia.toFixed(2)}</p>
                  <p><strong>KM:</strong> {taxiStats.lastRide.km}</p>
                </div>
              )}
            </div>
            <div className="card-action">
              <button onClick={() => setSection('carreras')} className="action-link">
                Ver Detalles →
              </button>
            </div>
          </div>

          {/* External Income Card */}
          <div className="card external-income-card">
            <div className="card-header">
              <h2>💰 Ingresos Externos</h2>
              <span className="status-badge good">
                ↑ Bs {externalIncome.totalIncome.toFixed(2)}
              </span>
            </div>
            <div className="card-content">
              {externalIncome.totalIncome > 0 ? (
                <>
                  <div className="income-display">
                    <div className="income-number">Bs {externalIncome.totalIncome.toFixed(2)}</div>
                    <div className="income-label">Total Acumulado</div>
                  </div>
                  {externalIncome.lastEntry && (
                    <div className="last-income-info">
                      <p><strong>Último Ingreso:</strong> {externalIncome.lastEntry.descripcion}</p>
                      <p><strong>Monto:</strong> Bs {externalIncome.lastEntry.monto.toFixed(2)}</p>
                    </div>
                  )}
                </>
              ) : (
                <div className="empty-income">
                  <p>Sin ingresos registrados aún</p>
                </div>
              )}
            </div>
            <div className="card-action">
              <button onClick={() => setSection('notas')} className="action-link">
                Registrar Ingreso →
              </button>
            </div>
          </div>

          {/* Alerts Card */}
          <div className="card alerts-card">
            <div className="card-header">
              <h2>⚡ Alertas & Hitos</h2>
            </div>
            <div className="card-content alerts-list">
              {routineProgress >= 100 && (
                <div className="alert alert-success">
                  🎉 ¡Rutina matutina completada! Excelente día.
                </div>
              )}
              {tradingStats.profitToday > 0 && (
                <div className="alert alert-success">
                  💚 ¡Operación rentable hoy! +${tradingStats.profitToday.toFixed(2)}
                </div>
              )}
              {vgasData.length > 0 && vgasTrend > 100 && (
                <div className="alert alert-success">
                  📈 Aumento en ingresos V-GAS
                </div>
              )}
              {nextTask && (
                <div className="alert alert-info">
                  🎯 Próxima tarea: {nextTask.title}
                </div>
              )}
              {tasks.length === 0 && (
                <div className="alert alert-neutral">
                  Comienza tu rutina matutina →
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showEditCapital && currentUser && (
        <EditCapital 
          currentUser={currentUser}
          onClose={() => setShowEditCapital(false)}
          onCapitalChanged={(updatedUser) => {
            if (onUserUpdate) {
              onUserUpdate(updatedUser);
            }
          }}
        />
      )}
    </div>
  );
}

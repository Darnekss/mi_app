export default function AuthGuard({ children, currentUser }) {
  if (!currentUser) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        background: 'linear-gradient(135deg, #0f172a 0%, #1a1f3a 100%)',
        color: '#e2e8f0',
        textAlign: 'center'
      }}>
        <div>
          <h2>🔒 No autorizado</h2>
          <p>Por favor inicia sesión para continuar</p>
        </div>
      </div>
    );
  }

  return children;
}

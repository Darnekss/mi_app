import React from 'react'

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { error: null, info: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    this.setState({ error, info })
    console.error('ErrorBoundary caught', error, info)
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{padding:20,color:'#fff',background:'#2b0b0b',minHeight:'100vh'}}>
          <h2>Se ha producido un error al renderizar la sección.</h2>
          <pre style={{whiteSpace:'pre-wrap',color:'#ffdcdc'}}>{String(this.state.error && this.state.error.toString())}</pre>
          <details style={{color:'#ffdcdc'}}>
            {this.state.info && this.state.info.componentStack}
          </details>
        </div>
      )
    }
    return this.props.children
  }
}

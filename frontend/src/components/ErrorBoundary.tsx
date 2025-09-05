
import React from 'react'

type State = { hasError: boolean, msg?: string }
export default class ErrorBoundary extends React.Component<React.PropsWithChildren, State> {
  state: State = { hasError: false }
  static getDerivedStateFromError(error: any){ return { hasError: true, msg: error?.message || 'Error' } }
  componentDidCatch(error: any, info: any){ console.error('[ErrorBoundary]', error, info) }
  render(){
    if (this.state.hasError){
      return <div role="alert" style={{ padding: 16 }}>
        <h2>Algo salió mal</h2>
        <p>{this.state.msg}</p>
      </div>
    }
    return this.props.children
  }
}

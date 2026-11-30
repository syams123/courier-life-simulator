import { Component } from 'react'
import type { ReactNode } from 'react'

export class GameBoundary extends Component<{ children: ReactNode; leave: () => void }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return <div className="game-overlay"><div className="game-dialog" role="alert">
      <h1>Dunia gagal dimuat</h1>
      <p>Kembali ke menu untuk mencoba membuka checkpoint.</p>
      <button type="button" onClick={this.props.leave}>Kembali ke menu</button>
    </div></div>
  }
}

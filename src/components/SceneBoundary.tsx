import { Component, type ReactNode } from 'react'

type Props = { children: ReactNode; onBreak: () => void }

/**
 * Catches anything that goes wrong inside the 3D kitchen, also a failed
 * download of its code, so the board keeps working. React needs a class for this.
 */
export class SceneBoundary extends Component<Props, { broken: boolean }> {
  state = { broken: false }

  static getDerivedStateFromError() {
    return { broken: true }
  }

  componentDidCatch(error: unknown) {
    console.error('The 3D kitchen stopped:', error)
    this.props.onBreak()
  }

  render() {
    return this.state.broken ? null : this.props.children
  }
}

import { Component, type ReactNode } from 'react';
import { exportSave } from '../state/store';

/** Catches a crash anywhere in the app, so the user gets a way out instead of a blank screen. Progress is already saved. */
export class Crash extends Component<{ children: ReactNode }, { failed: boolean; copied: boolean }> {
  state = { failed: false, copied: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="over">
        <div className="over-in">
          <div className="lbody center">
            <h1>Something went wrong</h1>
            <p className="muted">Your progress is saved on this device. Reloading usually fixes it.</p>
          </div>
          <div className="col">
            <button className="btn wide" onClick={() => location.reload()}>
              Reload Money Sim
            </button>
            <button className="btn ghost wide" onClick={() => navigator.clipboard?.writeText(exportSave()).then(() => this.setState({ copied: true }))}>
              {this.state.copied ? 'Backup code copied' : 'Copy a backup code first'}
            </button>
          </div>
        </div>
      </div>
    );
  }
}

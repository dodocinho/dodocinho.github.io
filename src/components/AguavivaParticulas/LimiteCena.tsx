import { Component, type ReactNode } from "react";

type LimiteCenaProps = { children: ReactNode; fallback: ReactNode };

export default class LimiteCena extends Component<LimiteCenaProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }

  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

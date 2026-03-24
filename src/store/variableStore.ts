type Listener = () => void;

class VariableStore {
  private vars: Record<string, unknown> = {};
  private listeners = new Set<Listener>();

  set(key: string, value: unknown) {
    if (this.vars[key] === value) return;
    this.vars[key] = value;
    this.listeners.forEach((fn) => fn());
  }

  getAll() {
    return { ...this.vars };
  }

  reset() {
    this.vars = {};
    this.listeners.forEach((fn) => fn());
  }

  subscribe(fn: Listener) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
}

export const variableStore = new VariableStore();

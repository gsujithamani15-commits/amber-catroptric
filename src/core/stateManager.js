/**
 * Finite state machine for managing game states (menu, playing, paused, etc.).
 */
export class StateManager {
  /**
   * @param {Object} context - Shared game context (canvas, input, stateManager, etc.).
   */
  constructor(context = {}) {
    this.context = context;
    this.states = new Map();
    this.currentState = null;
    this.currentName = null;
  }

  /**
   * Registers a state instance under a unique name.
   * @param {string} name
   * @param {{ enter?: Function, exit?: Function, update?: Function, render?: Function }} state
   */
  register(name, state) {
    this.states.set(name, state);
  }

  /**
   * Transitions to a registered state.
   * @param {string} name
   * @param {any} [payload] - Optional data passed to the new state's enter().
   */
  change(name, payload) {
    const nextState = this.states.get(name);
    if (!nextState) {
      throw new Error(`State "${name}" is not registered.`);
    }

    if (this.currentState && typeof this.currentState.exit === 'function') {
      this.currentState.exit(this.context);
    }

    this.currentName = name;
    this.currentState = nextState;

    if (typeof this.currentState.enter === 'function') {
      this.currentState.enter(this.context, payload);
    }
  }

  update(dt) {
    if (this.currentState && typeof this.currentState.update === 'function') {
      this.currentState.update(dt, this.context);
    }
  }

  render() {
    if (this.currentState && typeof this.currentState.render === 'function') {
      this.currentState.render(this.context);
    }
  }
}

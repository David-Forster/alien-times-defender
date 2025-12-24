/** TestMode enables deterministic testing features for E2E tests. Provides seeded RNG, state exposure to window, and event emission for test automation. */

export class TestMode {
  private static instance: TestMode;
  private isEnabled: boolean = false;
  private eventEmitter: Phaser.Events.EventEmitter | null = null;

  private constructor() {}

  static getInstance(): TestMode {
    if (!TestMode.instance) {
      TestMode.instance = new TestMode();
    }
    return TestMode.instance;
  }

  /**
   * Initialize test mode from URL parameters
   */
  initialize(): void {
    const urlParams = new URLSearchParams(window.location.search);
    this.isEnabled = urlParams.has('testMode');

    if (this.isEnabled) {
      // Create event emitter for test events
      this.eventEmitter = new Phaser.Events.EventEmitter();
      (window as any).gameEvents = this.eventEmitter;
    }
  }

  /**
   * Seed the RNG for deterministic test behavior
   */
  seedRNG(): void {
    if (!this.isEnabled) return;

    const testSeed = (window as any).testSeed || [12345];
    Phaser.Math.RND.sow(testSeed.map(String));

    // Expose reseed function
    (window as any).reseedRNG = (seeds: number[]) => {
      Phaser.Math.RND.sow(seeds.map(String));
    };
  }

  /**
   * Check if test mode is enabled
   */
  isTestMode(): boolean {
    return this.isEnabled;
  }

  /**
   * Expose game state to window for test assertions
   */
  exposeGameState(state: Record<string, any>): void {
    if (!this.isEnabled) return;

    Object.assign(window as any, state);
  }

  /**
   * Add test-specific functions to window
   */
  addTestFunctions(functions: Record<string, (...args: any[]) => any>): void {
    if (!this.isEnabled) return;

    Object.assign(window as any, functions);
  }

  /**
   * Emit test event
   */
  emit(event: string, data?: any): void {
    if (!this.isEnabled || !this.eventEmitter) return;

    this.eventEmitter.emit(event, data);
  }

  /**
   * Get the event emitter for listening to events
   */
  getEventEmitter(): Phaser.Events.EventEmitter | null {
    return this.eventEmitter;
  }
}

// Global instance
export const testMode = TestMode.getInstance();

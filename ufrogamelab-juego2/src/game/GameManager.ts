/**
 * The GameManager class holds global state about the current run of
 * the game.  It tracks the current level, total deaths, remaining
 * time, per‑level scores and exposes methods for modifying these
 * values.  When adding new levels, extend the `levelKeys` array.
 */
export class GameManager {
  /** Index of the currently loaded level.  Zero‑based. */
  static currentLevel: number = 0;
  /** Keys of the tilemap JSONs that make up the game.  Extend this
   * array to support additional levels. */
  static levelKeys: string[] = ['tutorial','level0','level2','level3','level4','level5'];
  /** Total deaths across all levels. */
  static deaths: number = 0;
  /** Remaining time (in seconds) for the current level. */
  static timeLeft: number = 90;
  /** Array storing the score achieved for each level.  Index
   * matches currentLevel. */
  static scores: number[] = [];

  // Prueba para jugador
  static playerId: string = "usr_12345";
  static playerName: string = "Willyrex";

  /** Reset state for starting a new game.  Clears scores and sets
   * current level to zero. */
  static resetGame(): void {
    this.currentLevel = 0;
    this.deaths = 0;
    this.timeLeft = 90;
    this.scores = [];
  }

  /** Prepare state for a specific level.  Sets the current level and
   * resets the timer.  Deaths are not reset between levels
   * because they contribute to the final score calculation. */
  static resetForLevel(levelIndex: number): void {
    this.currentLevel = levelIndex;
    this.timeLeft = 90;
  }

  /** Increments the global death counter. */
  static addDeath(): void {
    this.deaths++;
  }

  /** Decrements the remaining time by one second and clamps to zero. */
  static decrementTime(): void {
    this.timeLeft = Math.max(0, this.timeLeft - 1);
  }

  /** Computes the score for the current level based on remaining
   * time and total deaths.  The formula is `(timeLeft * 100) / deaths`,
   * using 1 as a divisor when there are zero deaths to avoid
   * division by zero.  The score is stored in the `scores` array.
   */
  static completeLevel(): number {
    const divisor = this.deaths > 0 ? this.deaths : 1;
    const score = Math.floor((this.timeLeft * 100) / divisor);
    this.scores[this.currentLevel] = score;
    return score;
  }

  /** Returns true if there is another level after the current one. */
  static hasNextLevel(): boolean {
    return this.currentLevel + 1 < this.levelKeys.length;
  }

  /** Advances to the next level and resets the timer. */
  static advanceToNextLevel(): void {
    this.currentLevel++;
    this.timeLeft = 90;
  }
}

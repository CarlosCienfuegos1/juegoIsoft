import { Scene } from 'phaser';
import { GameManager } from '../GameManager';
import { Game } from './Game';

/**
 * GameOver overlay displayed when the player dies either by trap or
 * running out of time.  It shows an appropriate message and waits
 * for the player to press the R key to restart the current level.
 */
export class GameOver extends Scene {
  /** Reason for death passed from the Game scene. */
  private reason!: 'trap' | 'time';

  constructor() {
    super({ key: 'GameOver' });
  }

  /** Crea el overlay con el motivo y escucha la tecla R para reiniciar. */
  create(data: { reason: 'trap' | 'time' }): void {
    this.reason = data.reason;

    // Dark semi‑transparent overlay
    this.add.rectangle(
      0,
      0,
      this.scale.width,
      this.scale.height,
      0x000000,
      0.6
    ).setOrigin(0);

    // Determine message based on death reason
    const msg = this.reason === 'trap' ? '¡Moriste!' : '¡Se agotó el tiempo!';
    this.add.text(this.scale.width / 2, this.scale.height / 2 - 40, msg, {
      fontFamily: 'Arial',
      fontSize: '48px',
      color: '#ffffff',
    }).setOrigin(0.5);

    // Prompt to restart
    this.add.text(this.scale.width / 2, this.scale.height / 2 + 40, 'Pulsa R para reiniciar', {
      fontFamily: 'Arial',
      fontSize: '28px',
      color: '#cccccc',
    }).setOrigin(0.5);

    // Listen for R key press once to restart level
    this.input.keyboard.once('keydown-R', () => {
      // Reset timer for current level
      GameManager.resetForLevel(GameManager.currentLevel);
      // Stop UI and overlay
      this.scene.stop('GameOver');
      this.scene.stop('UIScene');
      // Tell the Game scene to restart the level via its API
      const gameScene = this.scene.get('Game') as Game;
      gameScene.restartLevel();
    });
  }
}

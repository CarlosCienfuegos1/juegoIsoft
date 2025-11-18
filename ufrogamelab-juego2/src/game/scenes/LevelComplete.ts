import { Scene } from 'phaser';
import { GameManager } from '../GameManager';
import { Game } from './Game';

/**
 * Overlay scene displayed when the player reaches the goal.  Shows
 * the score for the current level and provides buttons to proceed
 * either to the next level or to the final score summary if all
 * levels are complete.
 */
export class LevelComplete extends Scene {
  private score: number = 0;

  constructor() {
    super({ key: 'LevelComplete' });
  }

  /** Construye el overlay y maneja el clic en el botón. */
  create(data: { score: number }): void {
    this.score = data.score;

    // Dark semi‑transparent overlay
    this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x000000, 0.6)
      .setOrigin(0);

    // Title text
    this.add.text(this.scale.width / 2, this.scale.height / 2 - 120, '¡Nivel completado!', {
      fontFamily: 'Arial',
      fontSize: '48px',
      color: '#ffffff'
    }).setOrigin(0.5);

    // Display score for this level
    this.add.text(this.scale.width / 2, this.scale.height / 2 - 40,
      `Puntaje del nivel: ${this.score}`, {
        fontFamily: 'Arial',
        fontSize: '32px',
        color: '#ffffff'
      }).setOrigin(0.5);

    // Determine button label based on whether more levels remain
    const hasNext = GameManager.hasNextLevel();
    const buttonText = hasNext ? 'Siguiente nivel' : 'Ver puntaje final';

    // Create a button (simple text with a rectangle background)
    const button = this.add.text(this.scale.width / 2, this.scale.height / 2 + 60, buttonText, {
      fontFamily: 'Arial',
      fontSize: '32px',
      color: '#000000',
      backgroundColor: '#ffffff',
      padding: { x: 20, y: 10 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    button.on('pointerdown', () => {
      if (hasNext) {
        // Proceed to next level: instruct the Game scene to load it
        const gameScene = this.scene.get('Game') as Game;
        gameScene.startNextLevel();
      } else {
        // No more levels; go to final score summary
        this.scene.stop('UIScene');
        this.scene.stop('Game');
        this.scene.start('FinalScore');
      }
      // Close this overlay
      this.scene.stop('LevelComplete');
    });
  }
}

import { GameObjects, Scene } from 'phaser';
import { GameManager } from '../GameManager';
import type { GamePlatformAPI } from '../../api-connetion/GamePlatformAPI';

/**
 * Final score scene presented after all levels have been completed.
 * Sends the score to the backend via GamePlatformAPI.
 */

export class FinalScore extends Scene {
  backgroundScore!: GameObjects.Image;
  
  // Usamos la API del SDK
  private api: GamePlatformAPI;

  constructor() {
    super({ key: 'FinalScore' });
    // Recuperamos la instancia global
    this.api = (window as any).gameApi;
  }

  create(): void {
    // background
    this.backgroundScore = this.add.image(this.scale.width / 2, this.scale.height / 2, 'backgroundScore')
        .setDisplaySize(this.scale.width, this.scale.height)
        .setOrigin(0.5);

    const w = 500, h = 600, r = 24; // ancho, alto, radio
    const cx = this.scale.width / 2;
    const cy = this.scale.height / 2;

    const g = this.add.graphics();
    g.lineStyle(4, 0x000000, 1);   // borde negro
    g.fillStyle(0x4A0000, 1);      // relleno rojo
    g.fillRoundedRect(-w/2, -h/2, w, h, r);
    g.strokeRoundedRect(-w/2, -h/2, w, h, r);
    g.setPosition(cx, cy);         // centrado

    // Title
    this.add.text(this.scale.width / 2, 180, 'Resultados finales', {
      fontFamily: 'Arial',
      fontSize: '48px',
      color: '#ffffff'
    }).setOrigin(0.5);

    // Compute total score (sum of all level scores)
    const totalScore = GameManager.scores.reduce((acc, s) => acc + s, 0);

    // Display per-level scores
    const startY = 250;
    const lineHeight = 40;
    GameManager.scores.forEach((score, index) => {
      this.add.text(this.scale.width / 2, startY + index * lineHeight,
        `Nivel ${index + 1}: ${score}`, {
          fontFamily: 'Arial',
          fontSize: '32px',
          color: '#ffffff'
        }).setOrigin(0.5);
    });

    // Display total deaths
    const deathsY = startY + GameManager.scores.length * lineHeight + 20;
    this.add.text(this.scale.width / 2, deathsY, `Muertes totales: ${GameManager.deaths}`, {
      fontFamily: 'Arial',
      fontSize: '32px',
      color: '#ffffff'
    }).setOrigin(0.5);

    // Display final score (aggregate)
    const finalY = deathsY + 40;
    this.add.text(this.scale.width / 2, finalY, `Puntaje final: ${totalScore}`, {
      fontFamily: 'Arial',
      fontSize: '40px',
      color: '#ffff00'
    }).setOrigin(0.5);

    // Enviar los datos usando el SDK
    this.sendDataToBackend(totalScore);

    // Button to see ranking / restart
    const button = this.add.text(this.scale.width / 2, finalY + 80, 'Siguiente', {
      fontFamily: 'Arial',
      fontSize: '40px',
      color: '#ffffff',
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    button.on('pointerdown', () => {
      this.scene.stop('UIScene');
      // Go to Ranking Scene
      this.scene.start('RankingScene');
    });
  }

  async sendDataToBackend(totalScore: number) {
        
        // Preparamos el payload que espera tu backend (SessionUpdate)
        // Nota: Si tienes un cálculo de tiempo real, úsalo. Si no, enviamos un estimado o 0.
        const payload = {
            gameSessionDurationSeconds: 300, // Puedes intentar calcular esto con GameManager si guardas timestamps
            scoreAchieved: totalScore
        };

        if (this.api) {
            try {
                await this.api.updateSession(payload);
                console.log("¡Puntaje enviado al sistema UFROGameLab con éxito!");
            } catch (error) {
                console.error("Error enviando puntaje:", error);
            }
        } else {
            console.warn("API no inicializada (Modo offline o error de carga)");
        }
    }
}
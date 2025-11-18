import { Scene } from 'phaser';
import { EventBus } from '../EventBus';
import { GameManager } from '../GameManager';

export class UIScene extends Scene {
  private timerText!: Phaser.GameObjects.Text;
  private deathText!: Phaser.GameObjects.Text;
  private settingsButton!: Phaser.GameObjects.Image;
  private skull!: Phaser.GameObjects.Image;
  private hourglass!: Phaser.GameObjects.Image;
  /** Timer event to decrement the time remaining each second. */
  private timerEvent!: Phaser.Time.TimerEvent;

  constructor() {
    super({ key: 'UIScene' });
  }

  create() {
    // Fondo de la barra superior y cajas del UI
    const bar = this.add.rectangle(0, 0, this.scale.width, 176, 0x2F2649, 1)
      .setOrigin(0)
      .setScrollFactor(0);

    const box = this.add.rectangle(108, 55, 70, 70, 0x0b0912, 1)
      .setOrigin(0)
      .setScrollFactor(0);     
    this.timerText = this.add.text(120, 70, '90', {
      fontFamily: 'Arial',
      fontSize: '40px',
      color: '#ffffff',
    }).setScrollFactor(0);

    const box2 = this.add.rectangle(777, 55, 70, 70, 0x0b0912, 1)
      .setOrigin(0)
      .setScrollFactor(0);
    this.deathText = this.add.text(800, 70, '0', {
      fontFamily: 'Arial',
      fontSize: '40px',
      color: '#ffffff',
    }).setScrollFactor(0);


    // Botón de pausa (no modificado)
    this.settingsButton = this.add.image(this.scale.width - 30, 35, 'settings')
      .setScrollFactor(0)
      .setInteractive({ useHandCursor: true })
      .setScale(0.1)
      .on('pointerdown', () => EventBus.emit('pauseGame'));

    
    this.skull = this.add.image(this.scale.width - 130, 85, 'skull')
      .setScale(2.5);
    this.hourglass = this.add.image(this.scale.width - 955, 85, 'hourglass')
      .setScale(0.25);
    
    

    // Inicializa textos
    this.updateTimeText();
    this.updateDeathText();

    // Evento del temporizador: decrementa un segundo y emite timeOver si llega a 0
    this.timerEvent = this.time.addEvent({
      delay: 1000,
      loop: true,
      callback: () => {
        GameManager.decrementTime();
        this.updateTimeText();
        if (GameManager.timeLeft <= 0) {
          this.timerEvent.remove(false);
          EventBus.emit('timeOver');
        }
      },
    });

    // Escucha playerDied (con razón, pero aquí no importa)
    EventBus.on('playerDied', this.onPlayerDied, this);
    // Limpia la suscripción al cerrarse la escena
    this.events.once('shutdown', () => {
      EventBus.off('playerDied', this.onPlayerDied, this);
    });
  }

  /** Actualiza el contador de muertes cuando llega el evento. */
  private onPlayerDied(_reason: any) {
    this.updateDeathText();
  }

  /** Actualiza el texto del tiempo desde GameManager.timeLeft. */
  private updateTimeText(): void {
    this.timerText.setText(`${GameManager.timeLeft}`);
  }

  /** Actualiza el texto de muertes desde GameManager.deaths. */
  private updateDeathText(): void {
    this.deathText.setText(`${GameManager.deaths}`);
  }

  private togglePause() {
    const gameScene = this.scene.get('Game');
    if (gameScene.scene.isPaused()) {
      gameScene.scene.resume();
      this.timerEvent.paused = false;
    } else {
      gameScene.scene.pause();
      this.timerEvent.paused = true;
    }
  }
}

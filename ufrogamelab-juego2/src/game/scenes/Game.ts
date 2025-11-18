import { Scene } from 'phaser';
import { EventBus } from '../EventBus';
import { GameManager } from '../GameManager';
import { Player, DeathReason } from '../objects/Player';
import { TrapPool } from '../objects/TrapPool';

/**
 * The main gameplay scene.  It is responsible for constructing the
 * level from a Tiled map, creating the player and traps, handling
 * overlaps with the goal and traps and reacting to global events such
 * as the timer running out.  This scene works in concert with the
 * UIScene (for UI display) and overlay scenes such as GameOver
 * and LevelComplete.
 */
export class Game extends Scene {
  /** The currently loaded tilemap. */
  private map!: Phaser.Tilemaps.Tilemap;
  /** Layer that contains the solid tiles the player can walk on. */
  private groundLayer!: Phaser.Tilemaps.TilemapLayer;
  /** Player instance for this level. */
  private player!: Player;
  /** Pool of trap zones reused across levels. */
  private trapPool = new TrapPool();
  /** Active trap zones in the current level. */
  private traps: Phaser.GameObjects.Zone[] = [];
  /** The goal zone for the current level.  Touching it completes the level. */
  private goalZone!: Phaser.GameObjects.Zone;

  private deathHandled = false;

  constructor() {
    super({ key: 'Game' });
  }

  /**
   * Preloads assets required for the current level.  The tilemap JSON
   * for the current level is loaded based on the current index in
   * GameManager.levelKeys.  All levels should share the same tileset
   * image.
   */
  preload(): void {
    // Determine the key for the current level
    const levelKey = GameManager.levelKeys[GameManager.currentLevel];
    // Load the tilemap JSON for this level
    this.load.tilemapTiledJSON(levelKey, `assets/maps/${levelKey}.json`);
    // Load the dungeon tileset.  If already loaded in another scene,
    // subsequent calls have no effect.
    this.load.image('tileset', 'assets/Dungeon Tile Set.png');
    // Ensure the character sprite sheets are loaded.
    this.load.spritesheet('caballero', 'assets/character/_Idle.png', { frameWidth: 120, frameHeight: 80 });
    this.load.spritesheet('caballero-correr', 'assets/character/_Run.png', { frameWidth: 120, frameHeight: 80 });
    this.load.spritesheet('caballero-saltar', 'assets/character/_Jump.png', { frameWidth: 120, frameHeight: 80 });
    this.load.spritesheet('caballero-caer', 'assets/character/_Fall.png', { frameWidth: 120, frameHeight: 80 });
  }

  /**
   * Called when the scene is ready to be created.  Constructs the
   * tilemap, player, traps and goal based on objects defined in the
   * Tiled map.  Registers global event listeners and launches the
   * UIScene to display time and death counters.
   */
  create(): void {
    this.deathHandled = false; 

    
    const initialVolume = parseFloat(localStorage.getItem('musicVolume') || '1');
    this.sound.volume = initialVolume;

    if (!this.sound.get('MusicaJuego')?.isPlaying) {
        this.sound.play('MusicaJuego', {
            loop: true,
            ignoreListenerPause: true 
        });
    }

    // Build the tilemap for this level
    const levelKey = GameManager.levelKeys[GameManager.currentLevel];
    this.map = this.make.tilemap({ key: levelKey });
    const yOffset = 176;
    const tileset = this.map.addTilesetImage('mapa', 'tileset')!;
    // Create layers.  Only 'bordes' requires collisions.
    this.map.createLayer('fondo', tileset);
    this.map.createLayer('objetos', tileset);
    this.groundLayer = this.map.createLayer('bordes', tileset)!;
    this.groundLayer.setCollisionByProperty({ collision: true });

    this.map.layers.forEach(layer=>{
      layer.tilemapLayer.setPosition(0,176)
    });

    // Find spawn and goal points in the 'items' object layer
    const spawnPoint = this.map.findObject('items', obj => obj.name === 'spawn');
    const goalPoint = this.map.findObject('items', obj => obj.name === 'goal');
    const spawnX = spawnPoint?.x ?? 50;
    const spawnY = (spawnPoint?.y ?? 100)+yOffset;

    // Create the player at the spawn location
    this.player = new Player(this, spawnX, spawnY);
    // Collide the player with the ground layer
    this.physics.add.collider(this.player, this.groundLayer);

    // Create traps using a pool.  Look for objects named 'trap'
    const trapObjects = this.map.filterObjects('items', obj => obj.name === 'trap');
    this.traps = [];
    trapObjects.forEach(trap => {

        const trapZone = this.add.zone(
        trap.x! + (trap.width || 32) / 2,
        trap.y! - ((trap.height || 32) / 2)+yOffset,
        trap.width || 32,
        trap.height || 32);

        this.physics.world.enable(trapZone);
        (trapZone.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
        (trapZone.body as Phaser.Physics.Arcade.Body).setImmovable(true);


      this.traps.push(trapZone);
      const collider = this.physics.add.overlap(this.player, trapZone, () => {
      this.physics.world.removeCollider(collider); // evita múltiples triggers en el mismo frame
      this.player.die('trap'); });
    });

    // Create the goal zone
    if (goalPoint) {
      const width = goalPoint.width || 32;
      const height = goalPoint.height || 32;
      this.goalZone = this.add.zone(goalPoint.x! + width / 2, (goalPoint.y! - height / 2)+yOffset, width, height);
      this.physics.world.enable(this.goalZone);
      const body = this.goalZone.body as Phaser.Physics.Arcade.Body;
      body.setAllowGravity(false);
      body.setImmovable(true);
      // When the player overlaps the goal, complete the level
      this.physics.add.overlap(this.player, this.goalZone, () => this.onReachGoal());
    }

    const textoObjects = this.map.filterObjects('items', (o: any) =>
      o.text !== undefined && o.visible === true
    );
    textoObjects.forEach((obj: any) => {
      const x = obj.x! + (obj.width! / 2);
      const y = (obj.y! - (obj.height! / 2)) + yOffset;

      const content = obj.text.text;
      const fontFamily = obj.text.fontfamily || 'Arial';
      const fontSize   = obj.text.pixelsize   || 16;
      const color      = obj.text.color       || '#ffffff';
      const align      = obj.text.halign      || 'left';
      const wrap       = obj.text.wrap;
      const width      = obj.width;

      const style: Phaser.Types.GameObjects.Text.TextStyle = {
        fontFamily: `"${fontFamily}"`,
        fontSize:   `${fontSize}px`,
        color:      color,
        align:      align as any
      };
      if (wrap && width) {
        (style as any).wordWrap = { width: width, useAdvancedWrap: true };
      }

      const textObj = this.add.text(x, y, content, style);
      textObj.setOrigin(0.5);

      // Si quieres fijar al HUD/cámara:
      if (obj.text.fixedToCamera) {
        textObj.setScrollFactor(0);
      }
  });

    // Listen for global events
    EventBus.on('timeOver', this.onTimeOver, this);
    EventBus.on('playerDied', this.onPlayerDied, this);
        this.events.once('shutdown', () => {
      EventBus.off('timeOver', this.onTimeOver, this);
      EventBus.off('playerDied', this.onPlayerDied, this);
    });
    
    this.events.once('shutdown', () => {
      EventBus.off('timeOver', this.onTimeOver, this);
      EventBus.off('playerDied', this.onPlayerDied, this);

      this.sound.stopByKey('MusicaJuego');
    });


    // Launch the UI overlay which handles the timer and death counter
    this.scene.launch('UIScene');

    //Pulsar tecla ESC para pausar
    this.input.keyboard.on('keydown-ESC', () => {
        this.pauseGame();
    });

    EventBus.on('pauseGame', this.pauseGame, this);

    this.events.on('shutdown', () => {
        EventBus.off('pauseGame', this.pauseGame, this);
    });
    
  }

  /**
   * The update loop is called on every frame.  Delegate movement and
   * animation to the Player instance.  If the scene is paused
   * (GameOver o LevelComplete), update is skipped.
   */
  update(): void {
    if (this.scene.isPaused()) {
      return;
    }
    this.player.update();
  }

  // Pausa el juego y lanza el menú de pausa
  private pauseGame(): void {
      if (!this.scene.isPaused('Game')) {
          this.scene.pause('Game'); 
          this.scene.pause('UIScene');
          this.scene.launch('PauseMenu');
      }
  }

  /** Completa el nivel, calcula la puntuación y muestra la escena LevelComplete. */
  private onReachGoal(): void {
    if (this.deathHandled) return;
    // Calculate score and store it in GameManager
    const score = GameManager.completeLevel();
    // Pause gameplay and UI
    this.scene.pause();
    // Launch overlay with data
    this.scene.launch('LevelComplete', { score });
  }

  /** Se ejecuta cuando se agota el tiempo; provoca la muerte por tiempo. */
  private onTimeOver(): void {
    if (!this.scene.isPaused()) {
      this.player.die('time');
    }
  }

  /**
   * Llamado cuando el jugador muere.  Muestra la escena GameOver.
   */
  private onPlayerDied(reason: DeathReason): void {
    // ⬅️ Guardas para evitar reentradas / listeners duplicados
    if (this.deathHandled) return;
    this.deathHandled = true;

    this.time.delayedCall(0, () => {
    // Si la escena ya no está activa, no hacer nada
    if (!this.scene.isActive('Game')) return;
    // Pausa el mundo físico en vez de pausar la escena aquí
    this.physics.world.pause();
    // Lanza el overlay una sola vez
    if (!this.scene.isActive('GameOver')) {
    this.scene.launch('GameOver', { reason });
  }});
}

  /** Reinicia el nivel actual. Se invoca desde GameOver al pulsar R. */
  public restartLevel(): void {
    // Reset timer for this level
    GameManager.resetForLevel(GameManager.currentLevel);
    // Stop UI scene and any overlays
    this.scene.stop('UIScene');
    // Release all trap zones back into the pool
    this.trapPool.destroyAll(this.traps);
    this.traps = [];
    // Restart this Game scene
    this.scene.restart();
  }

  /** Avanza al siguiente nivel cuando el jugador finaliza uno. */
  public startNextLevel(): void {
    GameManager.advanceToNextLevel();
    // Stop UI scene and overlays
    this.scene.stop('UIScene');

    this.trapPool.destroyAll(this.traps);
    this.traps = [];
    // Restart this Game scene
    this.scene.restart();
  }
}

import { Scene } from 'phaser';
import { EventBus } from '../EventBus';
import { GameManager } from '../GameManager';

/**
 lógica del personaje jugable
 */

export type DeathReason = 'trap' | 'time';

export class Player extends Phaser.Physics.Arcade.Sprite {
  private dead: boolean = false;
  /** Cursor keys for controlling the player. */
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys;
  /** Horizontal movement speed in pixels per second. */
  private speed: number = 170;

  constructor(scene: Scene, x: number, y: number) {
    super(scene, x, y, 'caballero');

    // Add to scene and enable physics
    scene.add.existing(this);
    scene.physics.add.existing(this);

    // Configure physics body
    this.setOrigin(0, 1);
    this.setGravityY(500);
    // Use a smaller hitbox for better collisions
    this.setSize(20, 38);
    this.setOffset(45, 42);

    // Capture cursor keys
    this.cursors = scene.input.keyboard.createCursorKeys();

    // Create animations if they do not already exist
    this.createAnimations();
  }

  /**
   * Define all the animations used by the player.  Animations are only
   * created if they haven't been defined previously on the Animation
   * Manager.
   */
  private createAnimations(): void {
    const anims = this.scene.anims;
    // Running
    if (!anims.exists('caballero-correr')) {
      anims.create({
        key: 'caballero-correr',
        frames: anims.generateFrameNumbers('caballero-correr', { start: 0, end: 9 }),
        frameRate: 12,
        repeat: -1
      });
    }
    // Idle
    if (!anims.exists('caballero-quieto')) {
      anims.create({
        key: 'caballero-quieto',
        frames: anims.generateFrameNumbers('caballero', { start: 0, end: 9 }),
        frameRate: 12,
        repeat: -1
      });
    }
    // Jumping
    if (!anims.exists('caballero-saltar')) {
      anims.create({
        key: 'caballero-saltar',
        frames: anims.generateFrameNumbers('caballero-saltar', { start: 0, end: 2 }),
        frameRate: 12,
        repeat: -1
      });
    }
    // Falling
    if (!anims.exists('caballero-caer')) {
      anims.create({
        key: 'caballero-caer',
        frames: anims.generateFrameNumbers('caballero-caer', { start: 0, end: 1 }),
        frameRate: 12,
        repeat: -1
      });
    }
  }

  /**
   * Called every frame from the owning Scene.  Handles input,
   * movement and playing the appropriate animation.
   */
  public update(): void {
    if (this.dead) return;
    const body = this.body as Phaser.Physics.Arcade.Body;

    // Determine if the player is on the floor.
    const onFloor = body.blocked.down || body.onFloor();
    const velY = body.velocity.y;

    // Reset horizontal velocity each frame before applying input
    body.setVelocityX(0);

    // Horizontal movement
    if (this.cursors.left?.isDown) {
      this.flipX = true;
      body.setVelocityX(-this.speed);
      // Adjust hitbox when flipped
      this.setOffset(55, 42);
    } else if (this.cursors.right?.isDown) {
      this.flipX = false;
      body.setVelocityX(this.speed);
      this.setOffset(45, 42);
    } else {
      // Maintain offset based on facing direction
      this.setOffset(this.flipX ? 55 : 45, 42);
    }

    // Jumping: either up arrow or space bar can trigger a jump
    if ((this.cursors.up?.isDown || this.cursors.space?.isDown) && onFloor) {
      body.setVelocityY(-430);
    }

    // Play animations based on the player's state
    this.playAnimation(onFloor, velY, body.velocity.x);
  }

  /**
   * Plays the correct animation depending on whether the player is on
   * the ground, jumping, falling or running.
   */
  private playAnimation(onFloor: boolean, velY: number, velX: number): void {
    if (!onFloor) {
      // Air animations
      if (velY < 0) {
        this.anims.play('caballero-saltar', true);
      } else {
        this.anims.play('caballero-caer', true);
      }
      return;
    }
    // Running
    if (Math.abs(velX) > 0) {
      this.anims.play('caballero-correr', true);
      return;
    }
    // Idle
    this.anims.play('caballero-quieto', true);
  }

  
  /**
   * Handles the player's death.  Emits a global event with the reason
   * for death and updates the GameManager death count.
   */
  public die(reason: DeathReason): void {
    
        if (this.dead) return;                 // ⬅️ idempotencia
    this.dead = true;

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.enable = false;                    // ⬅️ corta overlaps futuros

    // Increase death count
    GameManager.addDeath();
    // Emit event so UI and scenes can respond
    EventBus.emit('playerDied', reason);
  }

  
}

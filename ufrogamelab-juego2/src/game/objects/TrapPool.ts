import { Scene } from 'phaser';

/**
 * Simple object pool for Phaser Zones used as traps.  When creating
 * traps from a tilemap it's common to instantiate many Zones.  Using a
 * pool avoids constantly allocating and destroying these Zones each
 * time a level is loaded.
 */
export class TrapPool {
  /** Internal storage for unused Zones */
  private pool: Phaser.GameObjects.Zone[] = [];

  /**
   * Returns a Zone from the pool if available, otherwise creates a
   * new one.  The caller is responsible for repositioning and
   * resizing the Zone to match the trap location.  The Zone's
   * physics body will be static and unaffected by gravity.
   */
  public get(scene: Scene): Phaser.GameObjects.Zone {
    let zone: Phaser.GameObjects.Zone;
    if (this.pool.length > 0) {
      zone = this.pool.pop()!;
      zone.active = true;
      zone.visible = true;
    } else {
      zone = scene.add.zone(0, 0, 32, 32);
      scene.physics.world.enable(zone);
      const body = zone.body as Phaser.Physics.Arcade.Body;
      body.setAllowGravity(false);
      body.setImmovable(true);
    }
    return zone;
  }

  /**
   * Returns a Zone back into the pool so it can be reused.  The
   * Zone will be deactivated and hidden.  Call this when a level
   * finishes or traps are no longer needed.
   */
  public release(zone: Phaser.GameObjects.Zone): void {
    zone.active = false;
    zone.visible = false;
    this.pool.push(zone);
  }

  /**
   * Releases all currently active zones.  Useful when switching
   * levels or restarting the game.
   */
  public releaseAll(zones: Phaser.GameObjects.Zone[]): void {
    zones.forEach(zone => this.release(zone));
  }
  public destroyAll(zones: Phaser.GameObjects.Zone[]): void {
    zones.forEach(z => z.destroy());
    this.pool.length = 0;
  }
}

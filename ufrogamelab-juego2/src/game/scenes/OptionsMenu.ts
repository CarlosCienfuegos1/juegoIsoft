import { Scene, GameObjects } from 'phaser';
import { EventBus } from '../EventBus';

export class OptionsMenu extends Scene {
    
    private sliderFillGraphics: GameObjects.Graphics | null = null;

    private returnToScene: string;

    constructor() {
        super('OptionsMenu');
    }

    init(data: { returnTo?: string }) {
        this.returnToScene = data.returnTo || 'MainMenu';
    }

    create() {
        const { width, height } = this.scale;

        // Fondo
        this.add.image(width / 2, height / 2, 'background')
            .setDisplaySize(width, height)
            .setOrigin(0.5);

        // Panel de Opciones
        const cartelOpciones = this.add.image(width / 2, height / 2, 'MenuOpciones')
            .setScale(0.5)
            .setDepth(10); 

        const uiDepth = 11; 

        // Título "Opciones"
        this.add.text(cartelOpciones.x, cartelOpciones.y - 110, 'Opciones', {
            fontFamily: 'Arial Black', fontSize: 30, color: '#ffffff',
        }).setOrigin(0.5).setDepth(uiDepth);

        // Crear el slider de volumen
        this.createVolumeSlider(cartelOpciones.x, cartelOpciones.y - 15, 'Volumen de la música', uiDepth);

        // Botón "Salir al menu"
        const backButton = this.add.text(cartelOpciones.x, cartelOpciones.y + 135, 'Salir al menu', {
            fontFamily: 'Arial Black', fontSize: 30, color: '#ffffff',
            stroke: '#000000', strokeThickness: 8,
        }).setOrigin(0.5).setDepth(uiDepth);

        backButton.setInteractive({ useHandCursor: true })
            .on('pointerover', () => backButton.setStyle({ color: '#4A0000' }))
            .on('pointerout', () => backButton.setStyle({ color: '#fff' }))
            .on('pointerdown', () => {
                this.scene.stop();
                this.scene.resume(this.returnToScene);
            });

        EventBus.emit('current-scene-ready', this);
    }

    createVolumeSlider(x: number, y: number, label: string, depth: number) {
        // Etiqueta
        this.add.text(x, y - 35, label, {
            fontFamily: 'Arial Black', fontSize: 28, color: '#ffffff'
        }).setOrigin(0.5).setDepth(depth);

        const sliderWidth = 300;
        const sliderHeight = 15;

        // Fondo de la barra 
        const sliderBg = this.add.image(x, y, 'slider-bg')
            .setDisplaySize(sliderWidth, sliderHeight)
            .setOrigin(0.5)
            .setDepth(depth);

        // Relleno de la barra 
        this.sliderFillGraphics = this.add.graphics().setDepth(depth);

        // Cargar y aplicar el volumen inicial
        const initialVolume = parseFloat(localStorage.getItem('musicVolume') || '1');
        this.sound.volume = initialVolume;
        this.drawVolumeFill(sliderBg, initialVolume); 

        // Zona interactiva
        const hitArea = this.add.zone(x, y, sliderWidth, sliderHeight * 4)
            .setInteractive()
            .setDepth(depth + 1); 

        // Eventos de arrastre
        hitArea.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
            this.updateSlider(pointer, sliderBg);
        });
        
        hitArea.on('pointermove', (pointer: Phaser.Input.Pointer) => {
            if (pointer.isDown) {
                this.updateSlider(pointer, sliderBg);
            }
        });
    }
    
    // Función para dibujar/redibujar el relleno
    drawVolumeFill(bg: GameObjects.Image, volume: number) {
        if (!this.sliderFillGraphics) return;

        this.sliderFillGraphics.clear();
        this.sliderFillGraphics.fillStyle(0x4A0000);
        this.sliderFillGraphics.fillRoundedRect(
            bg.getTopLeft().x,
            bg.y - bg.displayHeight / 2,
            bg.displayWidth * volume,
            bg.displayHeight,
            5.5 
        );
    }

    //función para actualizar el volumen 
    updateSlider(pointer: Phaser.Input.Pointer, bg: GameObjects.Image) {
        const relativeX = pointer.x - bg.getTopLeft().x;
        const newVolume = Phaser.Math.Clamp(relativeX / bg.displayWidth, 0, 1);
        
        this.sound.volume = newVolume;
        localStorage.setItem('musicVolume', newVolume.toString());

        this.drawVolumeFill(bg, newVolume);
    }
}
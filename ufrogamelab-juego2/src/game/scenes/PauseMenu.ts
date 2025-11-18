import { Scene, GameObjects } from 'phaser';
import { EventBus } from '../EventBus';

export class PauseMenu extends Scene {
    
    // ✨ 1. Referencia para el slider (copiado de OptionsMenu)
    private sliderFillGraphics: GameObjects.Graphics | null = null;

    // ✨ 2. Arreglos para guardar los elementos de cada "vista"
    private mainButtons: GameObjects.GameObject[] = [];
    private optionsUI: GameObjects.GameObject[] = [];

    constructor() {
        super('PauseMenu');
    }

    create() {
        const { width, height } = this.scale;

        // Fondo semi-transparente
        this.add.rectangle(0, 0, width, height, 0x000000, 0.7).setOrigin(0);

        // Panel (tu imagen PNG)
        const panel = this.add.image(width / 2, height / 2, 'MenuOpciones')
            .setScale(0.5)
            .setDepth(10);
        const uiDepth = 11;

        // --- ✨ 3. VISTA PRINCIPAL (Botones de Pausa) ---
        
        const pauseTitle = this.add.text(panel.x, panel.y - 110, 'Pausa', {
            fontFamily: 'Arial Black', fontSize: 42, color: '#ffffff'
        }).setOrigin(0.5).setDepth(uiDepth);

        const resumeButton = this.createButton(panel.x, panel.y - 15, 'Reanudar', () => {
            this.resumeGame();
        }).setDepth(uiDepth);

        const optionsButton = this.createButton(panel.x, panel.y + 50, 'Opciones', () => {
            // ✨ CAMBIO: Ahora llama a la función para mostrar la otra vista
            this.showOptionsView(true);
        }).setDepth(uiDepth);

        const exitButton = this.createButton(panel.x, panel.y + 135, 'Salir al Menú', () => {
            this.sound.stopByKey('MusicaJuego'); // Asumo que así se llama la música del juego
            this.scene.stop('Game');
            this.scene.stop('UIScene');
            this.scene.stop();
            this.scene.start('MainMenu');
        }).setDepth(uiDepth);

        // Guardamos los botones principales en su lista
        this.mainButtons = [pauseTitle, resumeButton, optionsButton, exitButton];

        // --- ✨ 4. VISTA DE OPCIONES (Oculta al inicio) ---

        const optionsTitle = this.add.text(panel.x, panel.y - 110, 'Opciones', {
            fontFamily: 'Arial Black', fontSize: 42, color: '#ffffff'
        }).setOrigin(0.5).setDepth(uiDepth);

        // Creamos el slider (usando las funciones que copiaremos más abajo)
        // Guardamos el slider y su etiqueta para poder ocultarlos
        const sliderObjects = this.createVolumeSlider(panel.x, panel.y - 15, 'Volumen de la música', uiDepth);

        const backButton = this.createButton(panel.x, panel.y + 135, 'Volver', () => {
            // ✨ CAMBIO: Vuelve a la vista de pausa
            this.showOptionsView(false);
        }).setDepth(uiDepth);

        // Guardamos los elementos de opciones en su lista
        this.optionsUI = [optionsTitle, backButton, ...sliderObjects];

        // --- ✨ 5. Ocultamos las opciones al inicio ---
        this.showOptionsView(false);

        // Listener de la tecla ESC (solo para reanudar)
        this.input.keyboard.once('keydown-ESC', () => {
            this.resumeGame();
        });
    }

    /** Muestra u oculta la vista de opciones usando setVisible */
    private showOptionsView(show: boolean) {
        this.mainButtons.forEach(obj => obj.setVisible(!show));
        this.optionsUI.forEach(obj => obj.setVisible(show));
    }

    resumeGame() {
        this.scene.resume('Game');
        this.scene.resume('UIScene');
        this.scene.stop();
    }

    // Fábrica de botones (igual que antes)
    createButton(x: number, y: number, text: string, onClick: () => void) {
        // ... (tu código de createButton es perfecto, no lo cambies) ...
        const button = this.add.text(x, y, text, {
            fontFamily: 'Arial Black', fontSize: 28, color: '#ffffff',
            stroke: '#000000', strokeThickness: 6
        }).setOrigin(0.5);

        button.setInteractive({ useHandCursor: true })
            .on('pointerdown', onClick)
            .on('pointerover', () => button.setStyle({ color: '#4A0000' }))
            .on('pointerout', () => button.setStyle({ color: '#fff' }));
        return button;
    }

    // --- ✨ 6. COPIA Y PEGA ESTAS 3 FUNCIONES DE TU OptionsMenu.ts ✨ ---

    createVolumeSlider(x: number, y: number, label: string, depth: number): GameObjects.GameObject[] {
        // Etiqueta
        const labelText = this.add.text(x, y - 35, label, {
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

        hitArea.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
            this.updateSlider(pointer, sliderBg);
        });
        
        hitArea.on('pointermove', (pointer: Phaser.Input.Pointer) => {
            if (pointer.isDown) {
                this.updateSlider(pointer, sliderBg);
            }
        });
        
        // ✨ Devolvemos los objetos creados para poder ocultarlos
        return [labelText, sliderBg, this.sliderFillGraphics, hitArea];
    }
    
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

    updateSlider(pointer: Phaser.Input.Pointer, bg: GameObjects.Image) {
        const relativeX = pointer.x - bg.getTopLeft().x;
        const newVolume = Phaser.Math.Clamp(relativeX / bg.displayWidth, 0, 1);
        
        this.sound.volume = newVolume;
        localStorage.setItem('musicVolume', newVolume.toString());
        this.drawVolumeFill(bg, newVolume);
    }
}
import { Scene, GameObjects } from 'phaser';
// Quitamos GameManager porque ya no se usa (no hay botón de "Volver a Jugar")
// import { GameManager } from '../GameManager'; 
import { EventBus } from '../EventBus';
// Importamos la interfaz y la clase (como tipo)
import type { GamePlatformAPI, LeaderboardEntry } from '../../api-connetion/GamePlatformAPI';

export class RankingMenu extends Scene {

    private loadingText!: GameObjects.Text; 
    // Usamos la API del SDK
    private api: GamePlatformAPI;

    constructor() {
        // 1. Nombre de escena cambiado
        super('RankingMenu');
        // Recuperamos la instancia global inicializada en main.ts
        this.api = (window as any).gameApi;
    }

    async create() {
        const { width, height } = this.scale;

        // 2. Fondo de pantalla cambiado al del menú principal
        this.add.image(width / 2, height / 2, 'background')
            .setDisplaySize(width, height)
            .setOrigin(0.5);

        const panel = this.add.image(width / 2, height / 2, 'MenuRanking')
            .setScale(0.75) 
            .setDepth(10);
        const uiDepth = 11;

        this.add.text(panel.x, panel.y - 240, 'Ranking', {
            fontFamily: 'Arial Black', fontSize: 48, color: '#ffffff',
            stroke: '#000000', strokeThickness: 8,
        }).setOrigin(0.5).setDepth(uiDepth);

        this.loadingText = this.add.text(panel.x, panel.y - 50, 'Cargando...', {
            fontFamily: 'Arial', fontSize: 32, color: '#ffffff',
        }).setOrigin(0.5).setDepth(uiDepth);

        // 3. Botón "Volver a Jugar" eliminado
        
        // 4. Botón "Salir al Menú" modificado, centrado y con nueva acción
        this.createButton(panel.x, panel.y + 180, 'Volver', () => {
            // Detenemos esta escena modal
            this.scene.stop('RankingMenu');
            // Reanudamos la escena que la llamó (MainMenu)
            this.scene.resume('MainMenu');
        }).setDepth(uiDepth);
            
        EventBus.emit('current-scene-ready', this);

        this.loadRankingData(panel);
    }

    // El resto de la lógica (loadRankingData y createButton) es idéntica 
    // ya que su funcionalidad no necesita cambiar.

    async loadRankingData(panel: GameObjects.Image) {
        try {
            // 1. Usamos el SDK para obtener el ranking real
            const rankingList: LeaderboardEntry[] = await this.api.getLeaderboard();

            if (this.loadingText && this.loadingText.active) {
                this.loadingText.destroy();
            }
            
            if (rankingList.length === 0) {
                this.add.text(panel.x, panel.y - 50, '¡Sé el primero en el ranking!', {
                    fontFamily: 'Arial', fontSize: 24, color: '#ffff00',
                }).setOrigin(0.5).setDepth(11);
                return;
            }

            let yPos = panel.y - 160; 
            
            // 2. Ordenamos y mostramos (El backend suele devolver ordenado, pero aseguramos)
            // Nota: Asumimos que LeaderboardEntry tiene { rank, username, score }
            rankingList.slice(0, 5).forEach((entry, index) => {
                const rank = entry.rank || index + 1;
                const playerName = entry.username || 'Anónimo';
                const score = entry.score;

                const text = `${rank}.      ${playerName}     -    ${score}`;

                this.add.text(panel.x, yPos, text, {
                    fontFamily: 'Arial', fontSize: 28, color: '#ffffff',
                }).setOrigin(0.5).setDepth(11);

                yPos += 60; 
            });

        } catch (error) {
            console.error('Error al cargar el ranking:', error);
            if (this.loadingText && this.loadingText.active) {
                this.loadingText.setText('No se pudo cargar el ranking');
                this.loadingText.setColor('#ff0000');
            }
        }
    }

    createButton(x: number, y: number, text: string, onClick: () => void): GameObjects.Text {
        const button = this.add.text(x, y, text, {
            fontFamily: 'Arial Black',
            fontSize: 30,
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 6,
        }).setOrigin(0.5);

        button.setInteractive({ useHandCursor: true })
            .on('pointerdown', onClick)
            .on('pointerover', () => button.setStyle({ color: '#4A0000' }))
            .on('pointerout', () => button.setStyle({ color: '#fff' }));
        
        return button;
    }
}
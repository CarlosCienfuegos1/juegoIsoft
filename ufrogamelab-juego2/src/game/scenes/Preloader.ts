import { Scene } from 'phaser';
declare const WebFont: any;

export class Preloader extends Scene
{
    constructor ()
    {
        super('Preloader');
    }

    preload ()
    {
        this.load.setPath('assets');
        this.load.image('background', 'bg2.png');
        this.load.image('backgroundScore','bgScore.png')
        this.load.image('logo', 'logo.png');
        this.load.image('star', 'star.png');
        this.load.image('settings', 'settings.png');
        this.load.image('skull', 'skull.png');
        this.load.image('hourglass', 'hourglass.gif');
        this.load.image('MenuRanking', 'MenuRanking.png'); 

        this.load.image('knight','knight.png')
        this.load.image('MenuOpciones', 'MenuOpciones.png');
        this.load.image('slider-bg', 'slider-bg.png');
        this.load.image('slider-fill', 'slider-fill.png');
        this.load.audio('MusicaMenuPrincipal', '/Musica/EscapeTheDungeonMainTheme.mp3');
        this.load.audio('MusicaJuego', '/Musica/GameplayTheme.mp3');

        // progreso de carga
        const barOutline = this.add.rectangle(512, 384, 468, 32).setStrokeStyle(1, 0xffffff);
        const bar = this.add.rectangle(512 - 230, 384, 4, 28, 0xffffff);

        this.load.on('progress', (progress: number) => {
            bar.width = 4 + (460 * progress);
        });
    }

    create (){
        const bg = this.add.image(this.scale.width / 2, this.scale.height / 2, 'background');

        const scaleX = this.scale.width / bg.width;
        const scaleY = this.scale.height / bg.height;
        const scale = Math.min(scaleX, scaleY);

        bg.setScale(scale).setOrigin(0.5);

        this.scene.start('MainMenu');

        

    }
}

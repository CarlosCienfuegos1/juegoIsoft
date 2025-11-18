import { GameObjects, Scene } from 'phaser';

import { EventBus } from '../EventBus';
import { GameManager } from '../GameManager';

export class MainMenu extends Scene
{
    background: GameObjects.Image;
    logo: GameObjects.Image;
    title: GameObjects.Text;
    logoTween: Phaser.Tweens.Tween | null;
    knight: GameObjects.Image;

    constructor ()
    {
        super('MainMenu');
    }

    create (){

        const initialVolume = parseFloat(localStorage.getItem('musicVolume') || '1');
        this.sound.volume = initialVolume;
        
        if (!this.sound.get('MusicaMenuPrincipal')?.isPlaying) {
                    this.sound.play('MusicaMenuPrincipal', {
                        loop: true,
                    });
        }
        

        this.background = this.add.image(this.scale.width / 2, this.scale.height / 2, 'background')
        .setDisplaySize(this.scale.width, this.scale.height)
        .setOrigin(0.5);

        
        this.knight = this.add.image(290,490,'knight').setDepth(100).setScale(2.5);

        this.title = this.add.text(812, 200, 'Escape The\nDungeon', {
            fontFamily: 'Arial Black', fontSize: 50, color: '#ffffff',
            stroke: '#000000', strokeThickness: 13,
            align: 'center'
        }).setOrigin(0.5).setDepth(100);

        this.createButton(812, 480, 'Jugar', () => this.changeScene());
        this.createButton(812, 580, 'Opciones', () => {
        this.scene.pause();
        this.scene.launch('OptionsMenu', { returnTo: 'MainMenu' }); 
        });
        this.createButton(812, 680, 'Ranking', () => {
            this.scene.pause();
            this.scene.launch('RankingMenu', { returnTo: 'MainMenu' }); 
        });


        EventBus.emit('current-scene-ready', this);
    }
    
    changeScene (){
        if (this.logoTween)
        {
            this.logoTween.stop();
            this.logoTween = null;
        }

        this.sound.stopByKey('MusicaMenuPrincipal');
        GameManager.resetGame();
        this.scene.start('Game');
    }

    createButton(x: number, y: number, text: string, onClick: () => void) {
    const button = this.add.text(x, y, text, {
        fontFamily: 'Arial Black', fontSize: 38, color: '#ffffff',
        stroke: '#000000', strokeThickness: 8,
        align: 'center'
    }).setOrigin(0.5).setDepth(100);

    button.setInteractive({ useHandCursor: true })
        .on('pointerdown', onClick)
        .on('pointerover', () => button.setStyle({ color: '#4A0000' }))
        .on('pointerout', () => button.setStyle({ color: '#fff' }));

    return button;
}


    /*
    moveLogo (vueCallback: ({ x, y }: { x: number, y: number }) => void)
    {
        if (this.logoTween)
        {
            if (this.logoTween.isPlaying())
            {
                this.logoTween.pause();
            }
            else
            {
                this.logoTween.play();
            }
        } 
        else
        {
            this.logoTween = this.tweens.add({
                targets: this.logo,
                x: { value: 750, duration: 3000, ease: 'Back.easeInOut' },
                y: { value: 80, duration: 1500, ease: 'Sine.easeOut' },
                yoyo: true,
                repeat: -1,
                onUpdate: () => {
                    if (vueCallback)
                    {
                        vueCallback({
                            x: Math.floor(this.logo.x),
                            y: Math.floor(this.logo.y)
                        });
                    }
                }
            });
        }
    }*/
}

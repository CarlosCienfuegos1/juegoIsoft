import { Boot } from './scenes/Boot';
import { GameOver } from './scenes/GameOver';
import { Game as MainGame } from './scenes/Game';
import { LevelComplete } from './scenes/LevelComplete';
import { FinalScore } from './scenes/FinalScore';
import { MainMenu } from './scenes/MainMenu';
import { AUTO, Game } from 'phaser';
import { Preloader } from './scenes/Preloader';
import { OptionsMenu } from './scenes/OptionsMenu';
import { UIScene } from './scenes/UIScene';
import { PauseMenu } from './scenes/PauseMenu';
import { RankingScene } from './scenes/RankingScene';
import { RankingMenu } from './scenes/RankingMenu';

// Find out more information about the Game Config at:
// https://docs.phaser.io/api-documentation/typedef/types-core#gameconfig
const config: Phaser.Types.Core.GameConfig = {
    type: AUTO,
    width: 1024,
    height: 768,
    parent: 'game-container',
    backgroundColor: '#028af8',
    physics: {
        default: 'arcade',
        arcade: {
            gravity: {x:0, y: 500 }, // Puedes establecer una gravedad global por defecto.
            debug: false 
        }
    },
    scene: [
        Boot,
        Preloader,
        MainMenu,
        MainGame,
        GameOver,
        LevelComplete,
        FinalScore,
        OptionsMenu,
        UIScene,
        PauseMenu,
        RankingScene,
        RankingMenu
    ]
};

const StartGame = (parent: string) => {

    return new Game({ ...config, parent });

}

export default StartGame;

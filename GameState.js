export const GameState = {
  TITLE: 0,
  PLAYING: 1,
  GAME_OVER: 2
};

export let gameState = GameState.TITLE;

export function setPlaying() {
  gameState = GameState.PLAYING;
}
export function setGameOver() {
  gameState = GameState.GAME_OVER;
}

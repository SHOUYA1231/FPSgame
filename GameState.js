export const GameState = {
  TITLE: 0,
  PLAYING: 1,
  GAME_OVER: 2,
  UNDERGROUND: 3
};

export let gameState = GameState.TITLE;
export function setTitle() {
  gameState = GameState.TITLE;
}
export function setPlaying() {
  gameState = GameState.PLAYING;
}
export function setUnder() {
  gameState = GameState.UNDERGROUND;
}
export function setGameOver() {
  gameState = GameState.GAME_OVER;
}
export function setGameClear() {
  gameState = GameState.GAME_CLEAR;
}

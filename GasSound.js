import { SFX } from "/GoodGame/FPSGame/sound.js";
import { GAS_MAX, isInStartRoom } from "/GoodGame/FPSGame/Gas/toxicGas.js";

let heartOn = false;
let breathOn = false;

export function updateGasSound(player, startRoom) {
  const ratio = player.gasLevel / GAS_MAX;
  const safe = isInStartRoom(Math.floor(player.px), Math.floor(player.py), startRoom);

  // 安全部屋では全部止める
  if (safe) {
    stopAll();
    return;
  }

  // 心音（中危険）
  if (ratio > 0.6 && !heartOn) {
    SFX.heartbeat.audio.loop = true;
    SFX.heartbeat.audio.play();
    heartOn = true;
  }
  if (ratio <= 0.6 && heartOn) {
    SFX.heartbeat.audio.pause();
    heartOn = false;
  }

  // 呼吸（高危険）
  if (ratio > 0.85 && !breathOn) {
    SFX.breathing.audio.loop = true;
    SFX.breathing.audio.play();
    breathOn = true;
  }
  if (ratio <= 0.85 && breathOn) {
    SFX.breathing.audio.pause();
    breathOn = false;
  }

  // 音量をガス量で制御
  SFX.heartbeat.gain.gain.value = ratio * 0.6;
  SFX.breathing.gain.gain.value = Math.max(0, (ratio - 0.8) * 2);
}

function stopAll() {
  for (const k in SFX) {
    if (k > 0) {
        SFX[k].audio.pause();
    }
  }
  SFX.heartbeat.audio.loop = false;
  SFX.breathing.audio.loop = false;
  heartOn = false;
  breathOn = false;
}

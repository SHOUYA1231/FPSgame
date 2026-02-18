const audioCtx = new AudioContext();

function loadSound(src) {
  const audio = new Audio(src);
  const source = audioCtx.createMediaElementSource(audio);
  const gain = audioCtx.createGain();

  source.connect(gain);
  gain.connect(audioCtx.destination);

  return { audio, gain };
}

function loadMusic(src) {
    const audio = new Audio(src);
    audio.loop = true;
    audio.volume = 0.2;

    const source = audioCtx.createMediaElementSource(audio);
    const filter = audioCtx.createBiquadFilter();

    filter.type = "lowpass";
    filter.frequency.value = 800; // 低音寄り

    source.connect(filter);
    filter.connect(audioCtx.destination);
    
    return { audio };
}

export function stopAllSounds() {
  for (const k in SFX) {
    SFX[k].audio.pause();
    SFX[k].audio.currentTime = 0;
  }
}

export const SFX = {
  bgm: loadMusic("/material/alices/Lounge.mp3"),
  heartbeat: loadSound("/material/alices/Heartbeat.mp3"),
  breathing: loadSound("/material/alices/breathing.mp3"),
  healing: loadSound("/material/alices/Healing.mp3"),
  brokenwall: loadSound("/material/alices/brokenWall.mp3")
};

export function resumeAudio() {
  if (audioCtx.state !== "running") audioCtx.resume();
}

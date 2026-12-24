window.WeddingApp = window.WeddingApp || {};

window.WeddingApp.Audio = (function () {
  let ctx = null;
  let timer = null;
  let playing = false;
  let step = 0;

  // Progresi nada pentatonik hangat (C major 7 / F major 7)
  const NOTES = [261.63, 329.63, 392.0, 493.88, 349.23, 440.0, 523.25, 392.0];

  function playNote(freq) {
    if (!ctx || ctx.state !== "running") return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.032, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 2.3);
  }

  function start() {
    if (playing) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === "suspended") ctx.resume().catch(() => {});

    playing = true;
    playNote(NOTES[step++ % NOTES.length]);
    timer = setInterval(() => {
      if (playing && !document.hidden) {
        playNote(NOTES[step++ % NOTES.length]);
      }
    }, 1100);
  }

  function stop() {
    playing = false;
    clearInterval(timer);
    timer = null;
  }

  function toggle() {
    if (playing) stop();
    else start();
    return playing;
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && ctx && ctx.state === "running") {
      ctx.suspend().catch(() => {});
    } else if (!document.hidden && playing && ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
  });

  return { start, stop, toggle, isPlaying: () => playing };
})();

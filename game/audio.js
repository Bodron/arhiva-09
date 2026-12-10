let context;

export function playCue(type) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  try {
    context ??= new Audio();
    if (context.state === 'suspended') context.resume().catch(() => {});
    const notes = type === 'good' ? [392, 523, 659] : type === 'bad' ? [148, 115] : [294];
    const start = context.currentTime;
    notes.forEach((pitch, index) => {
      const when = start + index * .081;
      const osc = context.createOscillator();
      const volume = context.createGain();
      osc.type = type === 'bad' ? 'triangle' : 'sine';
      osc.frequency.value = pitch;
      volume.gain.setValueAtTime(.0001, when);
      volume.gain.exponentialRampToValueAtTime(.09, when + .018);
      volume.gain.exponentialRampToValueAtTime(.0001, when + .17);
      osc.connect(volume).connect(context.destination);
      osc.start(when);
      osc.stop(when + .18);
    });
  } catch {}
}

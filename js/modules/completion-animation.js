const JUMP_DURATION = 320;
const STAGGER_DELAY = 70;
const JUMP_HEIGHT = 0.42;

export function createCompletionAnimation() {
  let bars = [];
  let basePositions = [];
  let phase = 'idle';
  let elapsed = 0;

  function cancel() {
    bars = [];
    basePositions = [];
    phase = 'idle';
    elapsed = 0;
  }

  function start(nextBars) {
    if (phase !== 'idle') return false;

    bars = nextBars.slice();
    basePositions = bars.map((bar) => bar.position.y);
    phase = bars.length ? 'running' : 'done';
    elapsed = 0;
    return true;
  }

  function update(delta, speed = 1) {
    if (phase !== 'running') return;

    elapsed += delta * speed;
    bars.forEach((bar, index) => {
      const progress = (elapsed - index * STAGGER_DELAY) / JUMP_DURATION;
      if (progress < 0) return;

      bar.position.y = basePositions[index]
        + Math.sin(Math.min(progress, 1) * Math.PI) * JUMP_HEIGHT;
    });

    const totalDuration = (bars.length - 1) * STAGGER_DELAY + JUMP_DURATION;
    if (elapsed >= totalDuration) {
      bars.forEach((bar, index) => {
        bar.position.y = basePositions[index];
      });
      phase = 'done';
    }
  }

  return { start, update, cancel };
}

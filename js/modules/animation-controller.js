import { getElement } from '../utils/dom.js';

const SPEED_LEVELS = [0.5, 1, 1.5, 2, 4];

export function getAnimationSpeed() {
  return SPEED_LEVELS[Number(getElement('speed').value)];
}

export function bindAnimationControls({ onPlay, onPause, onReset, onStep, onApply }) {
  const speed = getElement('speed');
  const speedValue = getElement('speedValue');
  const updateSpeedValue = () => {
    const multiplier = getAnimationSpeed();
    speedValue.value = `${multiplier}x`;
    speed.setAttribute('aria-valuetext', `${multiplier}x`);
  };

  speed.addEventListener('input', updateSpeedValue);
  updateSpeedValue();
  getElement('play').addEventListener('click', onPlay);
  getElement('pause').addEventListener('click', onPause);
  getElement('reset').addEventListener('click', onReset);
  getElement('step').addEventListener('click', onStep);
  getElement('apply').addEventListener('click', onApply);
}

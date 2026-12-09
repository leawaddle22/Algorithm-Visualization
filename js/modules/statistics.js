import { formatArray } from '../utils/helpers.js';
import { getElement } from '../utils/dom.js';

function setStatistic(id, label, value, separator = ': ') {
  const labelElement = document.createElement('span');
  labelElement.className = 'stat-label';
  labelElement.textContent = label;

  const valueElement = document.createElement('strong');
  valueElement.className = 'stat-value';
  valueElement.textContent = value;

  getElement(id).replaceChildren(labelElement, document.createTextNode(separator), valueElement);
}

export function updateComparisonStatistics(frame, algorithm) {
  getElement('length').textContent = String(frame.order.length);
  getElement('arrayText').textContent = formatArray(frame.order.map((bar) => bar.userData.value));
  getElement('operationStat').textContent = frame.operation;
  setStatistic('comparisonStat', 'Comparisons', String(frame.comparisons));
  setStatistic('swapStat', 'Swaps', String(frame.swaps));
  getElement('phaseText').textContent = frame.phase;

  if (algorithm === 'bubble') {
    setStatistic('passStat', 'Pass', String(frame.pass ?? '—'));
    setStatistic(
      'indicesStat',
      'Indices',
      frame.comparisonIndices
        ? `${frame.comparisonIndices[0] + 1}, ${frame.comparisonIndices[1] + 1}`
        : '—'
    );
    return;
  }

  setStatistic(
    'minimumStat',
    'Minimum',
    frame.minimumIndex === null
      ? '—'
      : `${frame.order[frame.minimumIndex].userData.value} (index ${frame.minimumIndex + 1})`
  );
  setStatistic(
    'destinationStat',
    'Destination',
    frame.currentIndex === null ? '—' : String(frame.currentIndex + 1)
  );
}

export function updateInsertionStatistics({ values, key, index, cursor, phase }) {
  const displayedValues = values.filter((value) => value !== null);
  if (key) displayedValues.splice(cursor + 1, 0, key.userData.value);
  const arrayText = formatArray(displayedValues);
  getElement('arrayText').textContent = arrayText;
  setStatistic('arrayStat', 'a', arrayText, ' = ');
  getElement('length').textContent = String(values.length);
  setStatistic('iStat', 'i', String(Math.min(index, values.length)), ' = ');
  setStatistic('jStat', 'j', String(key ? cursor : '—'), ' = ');
  setStatistic('keyStat', 'key', String(key ? key.userData.value : '—'), ' = ');
  getElement('phaseText').textContent = phase[0].toUpperCase() + phase.slice(1);
}

export const relayNames = {
  manual: 'Manualul de comutare',
  report: 'Raportul de avarie',
  calibration: 'Fișa de calibrare',
  breakers: 'Panoul de siguranțe',
  r1: 'Releul R1',
  r2: 'Releul R2',
  r3: 'Releul R3',
  access: 'Consola de deblocare',
  exit: 'Ecluza de ieșire',
};

export const relayClues = {
  manual: 'Manual',
  report: 'Raport',
  calibration: 'Calibrare',
};

export const channels = {
  r1: ['lung', 'lung', 'scurt', 'scurt'],
  r2: ['scurt', 'lung', 'lung', 'scurt'],
  r3: ['lung', 'lung', 'lung', 'scurt'],
};

export const pulseDigit = { scurt: '1', lung: '3' };
const safeChannel = Object.keys(channels).find(id => {
  const pulses = channels[id];
  return pulses[0] === 'lung' && pulses.at(-1) === 'scurt' && pulses.filter(pulse => pulse === 'lung').length === 2;
});
const unlockCode = [...channels[safeChannel]].reverse().map(pulse => pulseDigit[pulse]).join('');

export const relayInitial = {
  clues: [], switches: [false, false, false, false], powered: false,
  readings: [], unlocked: false, exitOpen: false,
};

export function relayProgress(state, action) {
  switch (action.type) {
    case 'clue':
      return Object.hasOwn(relayClues, action.id) && !state.clues.includes(action.id)
        ? { ...state, clues: [...state.clues, action.id] } : state;
    case 'switch':
      return state.powered ? state : {
        ...state, switches: state.switches.map((on, index) => index === action.index ? !on : on),
      };
    case 'power': {
      const [a, b, c, d] = state.switches;
      const active = state.switches.filter(Boolean).length;
      return !state.powered && a === c && b !== a && d && active === 2 ? { ...state, powered: true } : state;
    }
    case 'reading':
      return state.powered && Object.hasOwn(channels, action.id) && !state.readings.includes(action.id)
        ? { ...state, readings: [...state.readings, action.id] } : state;
    case 'unlock':
      return !state.unlocked && state.powered && state.readings.length === Object.keys(channels).length &&
        action.channel === safeChannel && action.code === unlockCode ? { ...state, unlocked: true } : state;
    default:
      return state;
  }
}

export function relayStage(state) {
  if (state.unlocked) return 3;
  if (state.readings.length === Object.keys(channels).length) return 2;
  return state.powered ? 1 : 0;
}

export const relayObjectives = [
  'Consultă documentele și repornește stația.',
  'Măsoară semnalul celor trei relee.',
  'Identifică releul sigur și decodează semnalul.',
  'Deschide ecluza către galeria tehnică.',
];

export function relayHint(state) {
  if (state.unlocked) return state.exitOpen ? 'Urmează luminile din galeria tehnică.' : 'Consola a eliberat ecluza. Deschide ușa și urmează galeria.';
  if (state.readings.length === 3) return 'Compară înregistrările din dosar cu criteriul din raport. Apoi traduce impulsurile în cifre, în ordinea precizată în fișa de calibrare.';
  if (state.powered) return 'Activează măsurarea pe fiecare dintre stațiile marcate R1, R2 și R3. Dosarul păstrează lungimea impulsurilor.';
  if (state.clues.includes('manual') && state.clues.includes('report')) return 'Raportul fixează starea lui D. Dacă A și C ar fi active împreună, câte circuite ai avea deja pornite?';
  return 'Caută manualul lângă panoul de siguranțe și raportul pe biroul din dreapta. Ai nevoie de ambele pentru a reporni stația.';
}

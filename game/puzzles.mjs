export const symbols = [
  { id: 'sun', icon: '☀', name: 'Soare', digit: '7' },
  { id: 'moon', icon: '☾', name: 'Lună', digit: '2' },
  { id: 'triangle', icon: '△', name: 'Triunghi', digit: '4' },
  { id: 'star', icon: '✦', name: 'Stea', digit: '9' },
];
export const indexOrder = ['triangle', 'moon', 'star', 'sun'];
export const scannerSequence = ['moon', 'triangle', 'sun'];
const cabinetCode = indexOrder.map(id => symbols.find(symbol => symbol.id === id).digit).join('');

export const initialGame = {
  note: false, index: false, cabinet: false, fuse: 'missing', scan: [], unlocked: false, exitOpen: false,
};

export function progress(state, action) {
  switch (action.type) {
    case 'note': return { ...state, note: true };
    case 'index': return { ...state, index: true };
    case 'cabinet':
      return !state.cabinet && action.code === cabinetCode ? { ...state, cabinet: true, fuse: 'available' } : state;
    case 'pickup':
      return state.fuse === 'available' ? { ...state, fuse: 'carried' } : state;
    case 'power':
      return state.fuse === 'carried' ? { ...state, fuse: 'installed' } : state;
    case 'scan': {
      if (state.fuse !== 'installed' || state.unlocked) return state;
      if (action.id !== scannerSequence[state.scan.length]) return { ...state, scan: [] };
      const scan = [...state.scan, action.id];
      return { ...state, scan, unlocked: scan.length === scannerSequence.length };
    }
    default: return state;
  }
}

export const targetNames = {
  note: 'Jurnalul tehnicianului',
  index: 'Indexul arhivei',
  cabinet: 'Seiful de inventar',
  fuse: 'Siguranța din seif',
  power: 'Tabloul electric',
  scanner: 'Terminalul de acces',
  exit: 'Ușa de ieșire',
};

export const hints = [
  'Pe biroul luminat găsești jurnalul tehnicianului. Caută și indexul de pe peretele din stânga ieșirii.',
  'Indexul indică ordinea simbolurilor. Înlocuiește fiecare simbol cu cifra din jurnal și introdu codul în seif.',
  'Siguranța din seif încape în tabloul electric din stânga ușii.',
  'Terminalul are curent. Jurnalul conține o a doua instrucțiune, scrisă ca o ghicitoare.',
  'Terminalul a eliberat încuietoarea. Deschide ușa și urmează coridorul.',
  'Seiful este deschis. Privește înăuntru și ridică siguranța.',
  'Continuă înainte prin coridorul întunecat.',
];

export function hintIndex(state) {
  if (state.unlocked) return state.exitOpen ? 6 : 4;
  if (state.fuse === 'installed') return 3;
  if (state.fuse === 'carried') return 2;
  if (state.fuse === 'available') return 5;
  return state.note && state.index ? 1 : 0;
}

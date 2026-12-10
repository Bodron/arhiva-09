export const stations = {
  west: { letter: 'V', name: 'Vest', digit: 1 },
  south: { letter: 'S', name: 'Sud', digit: 3 },
  east: { letter: 'E', name: 'Est', digit: 6 },
  north: { letter: 'N', name: 'Nord', digit: 8 },
};

const route = ['west', 'south', 'east', 'north'];
const code = [...route].reverse().map((id, index) => String((stations[id].digit + index % 2) % 10)).join('');

const document = (title, kind, sections, intro) => ({
  title, kind, category: 'OBSERVATOR / NIVELUL 03', sections, intro,
});

export const observatoryDocuments = {
  balance: document('Registrul de sarcină', 'report', [
    { title: 'Bilanțul de pornire', text: 'Suma celor trei cadrane A, B și C trebuie să fie 11.' },
  ]),
  ratio: document('Fișa multiplicatorului', 'manual', [
    { title: 'Raportul de transmisie', text: 'Cadranul B are valoarea dublă a cadranului A.' },
  ]),
  offset: document('Carnetul tehnicianului', 'field', [
    { title: 'Reglajul optic', text: 'Cadranul C are cu o unitate mai mult decât B.' },
    { title: 'Corecția codului de ieșire', text: 'După ordonare, adaugă 1 la cifrele de pe pozițiile 2 și 4.' },
  ]),
  survey: document('Fișa de orientare', 'calibration', [
    { title: 'Punctul de plecare', text: 'Începe din Vest. Activează fiecare direcție exact o dată.' },
  ]),
  routeLog: document('Jurnalul de urmărire', 'field', [
    { title: 'Ordinea de urmărire', text: 'Estul urmează imediat după Sud.' },
    { title: 'Confirmarea finală', text: 'Nordul se activează după Est.' },
  ]),
  atlas: {
    ...document('Atlasul receptoarelor', 'index', [], 'Cifrele asociate celor patru direcții.'),
    symbols: Object.values(stations).map(({ letter, name, digit }) => ({ id: letter, icon: letter, name, digit: String(digit) })),
  },
  slip: document('Biletul de calibrare', 'report', [
    { title: 'Ordinea pentru cod', text: 'Citește cifrele receptoarelor în ordinea inversă activării. Aplică apoi corecția din carnetul tehnicianului.' },
  ]),
};

export const observatoryNames = {
  ...Object.fromEntries(Object.entries(observatoryDocuments).map(([id, entry]) => [id, entry.title])),
  ...Object.fromEntries(Object.entries(stations).map(([id, { name }]) => [id, `Receptorul ${name}`])),
  optics: 'Consola optică', partition: 'Ușa către sala de observație',
  printer: 'Imprimanta de calibrare', final: 'Consola de evacuare', exit: 'Ieșirea observatorului',
};

export const observatoryInitial = { clues: [], dials: [1, 1, 1], aligned: false, route: [], calibrated: false, unlocked: false, exitOpen: false };

export function observatoryProgress(state, action) {
  switch (action.type) {
    case 'clue':
      if (!Object.hasOwn(observatoryDocuments, action.id) || state.clues.includes(action.id)) return state;
      if (action.id === 'slip' && !state.calibrated) return state;
      return { ...state, clues: [...state.clues, action.id] };
    case 'dial':
      if (state.aligned) return state;
      return { ...state, dials: state.dials.map((value, index) => index === action.index ? (value + action.step + 5) % 6 + 1 : value) };
    case 'align': {
      const [a, b, c] = state.dials;
      return !state.aligned && a + b + c === 11 && b === 2 * a && c === b + 1 ? { ...state, aligned: true } : state;
    }
    case 'receive': {
      if (!state.aligned || state.calibrated || !Object.hasOwn(stations, action.id)) return state;
      const nextRoute = action.id === route[state.route.length] ? [...state.route, action.id] : [];
      return { ...state, route: nextRoute, calibrated: nextRoute.length === route.length };
    }
    case 'unlock':
      return state.clues.includes('slip') && !state.unlocked && code === action.code ? { ...state, unlocked: true } : state;
    default:
      return state;
  }
}

export const observatoryObjectives = [
  'Găsește cele trei documente și aliniază consola optică.',
  'Intră în sala de observație și activează receptoarele în ordine.',
  'Ridică biletul de la imprimanta de calibrare.',
  'Dedu codul din documentele celor două camere.',
  'Deschide ieșirea și urmează coridorul.',
];

export function observatoryStage(state) {
  if (state.unlocked) return 4;
  if (state.clues.includes('slip')) return 3;
  if (state.calibrated) return 2;
  return state.aligned ? 1 : 0;
}

const hints = [
  'În atelier, caută registrul de sarcină, fișa multiplicatorului și carnetul tehnicianului. Încearcă să exprimi B și C în funcție de A.',
  'Fișa de orientare îți spune de unde să începi. Jurnalul de urmărire îți spune care două direcții sunt consecutive și când vine Nordul.',
  'Cele patru receptoare au pornit imprimanta de calibrare din sala de observație.',
  'Combină biletul imprimat, atlasul și carnetul din prima cameră. Inversează ordinea înainte de a face corecția.',
  'Apasă pe ușa de ieșire și continuă până la capătul coridorului.',
];

export function observatoryHint(state) {
  return hints[observatoryStage(state)];
}

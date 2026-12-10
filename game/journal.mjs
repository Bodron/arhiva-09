import { indexOrder, symbols, targetNames } from './puzzles.mjs';
import { channels, pulseDigit, relayNames } from './relay-puzzle.mjs';
import { observatoryDocuments } from './observatory-puzzle.mjs';

const entries = {
  ...observatoryDocuments,
  note: {
    title: targetNames.note,
    kind: 'field',
    category: 'ARHIVA 09 / JURNAL DE SERVICE',
    intro: 'Tabel de conversie pentru seiful de inventar. Ordinea este afișată în indexul arhivei.',
    symbols,
    sections: [{ title: 'Repornirea terminalului', text: 'Începe cu lumina nopții. Continuă cu semnul cu trei laturi. Încheie cu lumina zilei.' }],
  },
  index: {
    title: targetNames.index,
    kind: 'index',
    category: 'ARHIVA 09 / REGISTRU DE INVENTAR',
    intro: 'Ordinea de inventariere, de la stânga la dreapta.',
    symbols: indexOrder.map((id, index) => ({ ...symbols.find(symbol => symbol.id === id), digit: String(index + 1) })),
  },
  fuse: {
    title: targetNames.fuse,
    kind: 'fuse',
    category: 'ARHIVA 09 / INVENTAR',
  },
  manual: {
    title: relayNames.manual,
    kind: 'manual',
    category: 'STAȚIA DE RELEE / MANUAL DE SERVICE',
    sections: [
      { title: 'Circuitele A și C', text: 'Circuitele A și C trebuie să fie în aceeași poziție.' },
      { title: 'Circuitul B', text: 'Circuitul B trebuie să fie în poziția opusă lui A.' },
    ],
  },
  report: {
    title: relayNames.report,
    kind: 'report',
    category: 'STAȚIA DE RELEE / RAPORT DE AVARIE',
    sections: [
      { title: 'Alimentare de urgență', text: 'Lasă exact două circuite active. Circuitul D trebuie să fie unul dintre ele.' },
      { title: 'Identificarea canalului sigur', text: 'Canalul sigur are exact două impulsuri lungi. Primul său impuls este lung, iar ultimul este scurt.' },
    ],
  },
  calibration: {
    title: relayNames.calibration,
    kind: 'calibration',
    category: 'STAȚIA DE RELEE / FIȘĂ DE CALIBRARE',
    intro: 'Transformă fiecare impuls de pe canalul sigur în cifra corespunzătoare.',
    values: [{ label: 'Scurt', digit: pulseDigit.scurt }, { label: 'Lung', digit: pulseDigit.lung }],
    sections: [{ title: 'Ordinea de citire', text: 'Codul se introduce citind impulsurile de la ultimul spre primul.' }],
  },
  ...Object.fromEntries(Object.entries(channels).map(([id, sequence]) => [
    id, { title: relayNames[id], category: 'STAȚIA DE RELEE / TELEMETRIE', kind: 'signal', sequence },
  ])),
};

export function journalEntries(level, state) {
  const ids = level === 3 ? state.clues : level === 2 ? [...state.clues, ...state.readings] : [
    ...(state.note ? ['note'] : []),
    ...(state.index ? ['index'] : []),
    ...(['carried', 'installed'].includes(state.fuse) ? ['fuse'] : []),
  ];
  return ids.map(id => ({
    id, ...entries[id],
    ...(id === 'fuse' ? { condition: state.fuse === 'installed' ? 'Instalată în tabloul electric' : 'În inventar' } : {}),
  }));
}

export function describeEntry(entry) {
  return [
    entry.title,
    entry.intro,
    entry.symbols?.map(symbol => `${symbol.name} ${symbol.digit}`).join(', '),
    entry.values?.map(value => `${value.label} ${value.digit}`).join(', '),
    ...(entry.sections?.map(section => `${section.title}. ${section.text}`) ?? []),
    entry.sequence ? `Impulsuri în ordinea recepției. ${entry.sequence.join(', ')}` : null,
    entry.condition,
  ].filter(Boolean).map(part => part.replace(/\.$/, '')).join('. ') + '.';
}

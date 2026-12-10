'use client';

import { useEffect, useRef, useState } from 'react';
import { channels, relayNames } from '../game/relay-puzzle.mjs';
import Keypad from './keypad';

function PulseTrace({ sequence, count = sequence.length }) {
  return <ol className="pulse-trace" aria-label="Impulsuri în ordinea recepției">
    {sequence.map((duration, i) => <li key={i} className={i < count ? duration : 'pending'}>
      <span className="pulse-number" aria-hidden="true">{i + 1}</span>
      <i aria-hidden="true" /><span>{i < count ? duration : '·'}</span>
    </li>)}
  </ol>;
}

function RelayReading({ id, recorded, record, action }) {
  const [pulse, setPulse] = useState(null);
  const [measuring, setMeasuring] = useState(false);
  const [seen, setSeen] = useState(0);
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const sequence = channels[id];
  const captured = recorded && !measuring ? sequence.length : seen;

  function begin() {
    setMeasuring(true);
    setSeen(0);
    let time = 180;
    for (const [index, duration] of sequence.entries()) {
      timers.current.push(setTimeout(() => setPulse(duration), time));
      time += duration === 'lung' ? 620 : 190;
      timers.current.push(setTimeout(() => {
        setPulse(null);
        setSeen(index + 1);
      }, time));
      time += 235;
    }
    timers.current.push(setTimeout(() => {
      setMeasuring(false);
      record(id);
      timers.current = [];
    }, time));
  }

  return <>
    <p>{recorded ? 'Înregistrarea este în dosar.' : 'Pornește măsurarea pentru a înregistra cele patru impulsuri.'}</p>
    <div className="pulse-screen" aria-hidden="true">
      {sequence.map((duration, index) => <span key={index} className={index < captured ? duration : index === seen && pulse ? 'live' : ''}>
        <i />
      </span>)}
    </div>
    <PulseTrace sequence={sequence} count={captured} />
    <div className="panel-actions">
      <button className="primary" type="button" onClick={begin} disabled={measuring}>{measuring ? 'Se măsoară…' : recorded ? 'Repetă măsurarea' : 'Măsoară semnalul'}</button>
      {recorded && <button className="secondary" type="button" onClick={action}>Înapoi în cameră</button>}
    </div>
  </>;
}

function RelayAccess({ submit, digits, updateDigits, status }) {
  const [channel, setChannel] = useState('');
  return <>
    <p>Selectează canalul sigur și introdu codul său de patru cifre.</p>
    <div className="tabs channel-select" role="group" aria-label="Canal">
      {Object.keys(channels).map(id => (
        <button key={id} type="button" aria-pressed={channel === id} className={channel === id ? 'selected' : ''}
          onClick={() => setChannel(id)}>{id.toUpperCase()}</button>
      ))}
    </div>
    <Keypad label="Codul canalului" digits={digits} update={updateDigits} locked={!channel}
      submit={event => { event.preventDefault(); if (channel && digits.length === 4) submit(channel); }}
      status={status} button="Deblochează ecluza" />
  </>;
}

export function relayPanel({ overlay, state, panel, action, status, resume, relayAction, digits, updateDigits }) {
  if (Object.hasOwn(channels, overlay)) {
    return panel('Telemetrie', relayNames[overlay], state.powered ?
      <RelayReading id={overlay} recorded={state.readings.includes(overlay)} record={id => relayAction({ type: 'reading', id })} action={resume} />
      : <><p>Releul nu primește curent. Repornește stația de la panoul de siguranțe.</p>{action('Înapoi în cameră')}</>);
  }
  if (overlay === 'breakers') {
    return panel('Alimentare de urgență', relayNames.breakers, <>
      <p>{state.powered ? 'Stația este alimentată. Poți măsura semnalele de la R1, R2 și R3.' : 'Configurează circuitele conform manualului și raportului de avarie.'}</p>
      <div className="breaker-switches">
        {state.switches.map((on, index) => <button key={index} type="button" aria-pressed={on} disabled={state.powered}
          onClick={() => relayAction({ type: 'switch', index })}>
          <strong>{'ABCD'[index]}</strong><i aria-hidden="true" /><span>{on ? 'Activ' : 'Oprit'}</span>
        </button>)}
      </div>
      {status}
      {state.powered ? action('Înapoi în cameră') : action('Testează configurația', () => relayAction({ type: 'power' }))}
    </>);
  }
  if (overlay === 'access') {
    return panel('Control acces', relayNames.access, state.unlocked
      ? <><p>Ecluza poate fi deschisă.</p>{action('Mergi la ecluză')}</>
      : state.readings.length === 3
        ? <RelayAccess submit={channel => relayAction({ type: 'unlock', channel, code: digits })}
            digits={digits} updateDigits={updateDigits} status={status} />
        : <><p>Consola are nevoie de măsurători de la toate cele trei relee.</p>{action('Înapoi în cameră')}</>);
  }
  if (overlay === 'exit') {
    return panel('Ieșire', relayNames.exit, <><p>Ecluza este blocată. Folosește consola din stânga ușii.</p>{action('Înapoi în cameră')}</>);
  }
  return null;
}

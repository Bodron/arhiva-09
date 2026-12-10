'use client';

import { useEffect, useRef, useState } from 'react';
import { initialGame, progress, symbols, hints, hintIndex, targetNames } from '../game/puzzles.mjs';
import { relayInitial, relayProgress, relayStage, relayObjectives, relayNames, relayClues, relayHint } from '../game/relay-puzzle.mjs';
import { observatoryDocuments, observatoryHint, observatoryInitial, observatoryNames, observatoryObjectives, observatoryProgress, observatoryStage } from '../game/observatory-puzzle.mjs';
import { playCue } from '../game/audio';
import { journalEntries } from '../game/journal.mjs';
import Keypad from './keypad';
import Journal from './journal';
import Inspection, { DocumentText } from './inspection';
import { relayPanel } from './relay-panels';
import { observatoryPanel } from './observatory-panels';

const zero = () => ({ x: 0, y: 0 });
const axis = () => ({ move: zero(), look: zero() });
const led = (on, label) => <span className={'led-label' + (on ? ' on' : '')}><i />{label}</span>;

function timeLabel(seconds) {
  const minutes = Math.floor(seconds / 60);
  return `${String(minutes).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

function Joystick({ name, label, onMove }) {
  const pointer = useRef(null);
  const stick = useRef(null);

  function update(event) {
    const { x, y, travel } = pointer.current;
    const dx = (event.clientX - x) / travel;
    const dy = (event.clientY - y) / travel;
    const distance = Math.hypot(dx, dy);
    const directionLength = distance || 1;
    const reach = Math.min(1, distance);
    const strength = Math.max(0, (reach - .13) / .87) ** (name === 'look' ? 1.5 : 1);
    const offset = reach * travel / directionLength;
    stick.current.style.transform = `translate(${dx * offset}px, ${dy * offset}px)`;
    onMove(name, { x: dx / directionLength * strength, y: dy / directionLength * strength });
  }

  function release(event) {
    if (pointer.current?.id !== event.pointerId) return;
    pointer.current = null;
    event.currentTarget.removeAttribute('data-held');
    stick.current.style.transform = '';
    onMove(name, zero());
  }

  return (
    <div className={'joystick joystick-' + name} role="group" aria-label={label}
      onPointerDown={event => {
        if (pointer.current || event.button !== 0) return;
        const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
        pointer.current = { id: event.pointerId, x: left + width / 2, y: top + height / 2, travel: width * .31 };
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.setAttribute('data-held', '');
        update(event);
      }}
      onPointerMove={event => pointer.current?.id === event.pointerId && update(event)}
      onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}
      onContextMenu={event => event.preventDefault()}>
      <span className="joystick-knob" ref={stick}>{name === 'move' ? '✥' : '⌖'}</span>
      <small>{label}</small>
    </div>
  );
}

export default function EscapeRoom() {
  const host = useRef(null);
  const engine = useRef(null);
  const input = useRef({ ...axis(), active: false, game: initialGame, touch: null });
  const live = useRef({});
  const clock = useRef({ elapsed: 0, since: null });
  const [screen, setScreen] = useState('intro');
  const [touchMode, setTouchMode] = useState(false);
  const [level, setLevel] = useState(1);
  const [overlay, setOverlay] = useState(null);
  const [ready, setReady] = useState(false);
  const [failure, setFailure] = useState(false);
  const [target, setTarget] = useState(null);
  const [state, setState] = useState(initialGame);
  const [seconds, setSeconds] = useState(0);
  const [sound, setSound] = useState(true);
  const [message, setMessage] = useState('');
  const [digits, setDigits] = useState('');
  const [feedback, setFeedback] = useState('');
  const [clue, setClue] = useState('note');
  const toastTimer = useRef(null);
  const primary = useRef(null);

  useEffect(() => {
    const coarsePointer = window.matchMedia('(any-pointer: coarse)');
    function syncPointer() {
      Object.assign(input.current, axis(), { touch: coarsePointer.matches });
      setTouchMode(coarsePointer.matches);
    }
    syncPointer();
    coarsePointer.addEventListener('change', syncPointer);
    return () => coarsePointer.removeEventListener('change', syncPointer);
  }, []);

  useEffect(() => {
    let cancelled = false;
    import('../game/engine').then(({ createEngine }) => {
      if (cancelled) return;
      engine.current = createEngine(host.current, input, {
        focus: setTarget,
        interact: id => live.current.interact(id),
        menu: id => live.current.menu(id),
        pause: () => live.current.pause(),
        win: () => live.current.win(),
      });
      setReady(true);
    }).catch(() => {
      if (!cancelled) setFailure(true);
    });
    return () => {
      cancelled = true;
      engine.current?.destroy();
      engine.current = null;
      clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    if (screen !== 'play' || overlay === 'pause') return;
    const interval = setInterval(() => {
      const { elapsed, since } = clock.current;
      setSeconds(Math.floor((elapsed + (since === null ? 0 : performance.now() - since)) / 1000));
    }, 250);
    return () => clearInterval(interval);
  }, [screen, overlay]);

  useEffect(() => {
    if (screen === 'won') primary.current?.focus();
  }, [screen]);

  function cue(type) { if (sound) playCue(type); }
  function commit(next) {
    input.current.game = next;
    setState(next);
  }
  function suspend(pauseTimer) {
    const timer = clock.current;
    if (pauseTimer && timer.since !== null) {
      timer.elapsed += performance.now() - timer.since;
      timer.since = null;
      setSeconds(Math.floor(timer.elapsed / 1000));
    }
    Object.assign(input.current, axis(), { active: false });
    engine.current?.release();
    setTarget(null);
  }
  function resume() {
    setOverlay(null);
    input.current.active = true;
    clock.current.since ??= performance.now();
    engine.current?.lock();
  }
  function start(nextLevel = level) {
    clock.current = { elapsed: 0, since: null };
    setSeconds(0);
    clearTimeout(toastTimer.current);
    setMessage('');
    setDigits('');
    setClue(null);
    engine.current?.setLevel(nextLevel);
    commit(nextLevel === 3 ? observatoryInitial : nextLevel === 2 ? relayInitial : initialGame);
    setLevel(nextLevel);
    setScreen('play');
    cue('tap');
    resume();
  }
  function open(id) {
    suspend(id === 'pause');
    if (id !== 'pause') clock.current.since ??= performance.now();
    setDigits('');
    setFeedback('');
    setOverlay(id);
  }
  function notify(text) {
    clearTimeout(toastTimer.current);
    setMessage(text);
    toastTimer.current = setTimeout(() => setMessage(''), 3900);
  }

  function interact(id) {
    if (!input.current.active) return;
    const game = input.current.game;
    if (id === 'exit' && game.unlocked) {
      if (!game.exitOpen) {
        commit({ ...game, exitOpen: true });
        notify(level === 2 ? 'Ecluza este deschisă. Urmează luminile!' : 'Ușa este deschisă. Urmează coridorul!');
        cue('good');
      }
      return;
    }
    if (id === 'fuse') {
      const next = progress(game, { type: 'pickup' });
      if (next !== game) {
        commit(next);
        setClue('fuse');
        notify('Ai ridicat siguranța.');
        cue('good');
      }
      return;
    }
    cue('tap');
    const foundClue = isDocument(id);
    if (foundClue) {
      if (level === 3) commit(observatoryProgress(game, { type: 'clue', id }));
      else if (level === 2) commit(relayProgress(game, { type: 'clue', id }));
      else commit(progress(game, { type: id }));
      setClue(id);
    }
    open(id);
  }
  live.current = {
    interact,
    menu: open,
    pause: () => { if (input.current.active) open('pause'); },
    win: () => {
      suspend(true);
      setScreen('won');
      setOverlay(null);
      cue('good');
    },
  };

  function enterCode(event) {
    event.preventDefault();
    if (digits.length !== 4) return;
    const game = input.current.game;
    const next = progress(game, { type: 'cabinet', code: digits });
    if (next === game) {
      cue('bad');
      setFeedback('Cod incorect. Verifică ordinea din index.');
      setDigits('');
      return;
    }
    commit(next);
    cue('good');
    notify('Seiful s-a deschis. Ridică siguranța dinăuntru.');
    resume();
  }
  function insertFuse() {
    commit(progress(input.current.game, { type: 'power' }));
    cue('good');
    setFeedback('Terminalul a fost alimentat.');
  }
  function scan(id) {
    const game = input.current.game;
    const next = progress(game, { type: 'scan', id });
    commit(next);
    cue(next.unlocked ? 'good' : next.scan.length ? 'tap' : 'bad');
    setFeedback(next.unlocked ? 'Încuietoarea ușii s-a deblocat.' : next.scan.length ? '' : 'Secvență incorectă. Terminalul a revenit la primul simbol.');
  }

  function relayAction(action) {
    const game = input.current.game;
    const next = relayProgress(game, action);
    if (next !== game) commit(next);
    if (action.type === 'switch') {
      cue('tap');
      setFeedback('');
    } else if (action.type === 'power') {
      cue(next.powered ? 'good' : 'bad');
      setFeedback(next.powered ? 'Circuitele sunt stabile.' : 'Configurație respinsă. Verifică manualul și raportul.');
    } else if (action.type === 'reading' && next !== game) {
      cue('good');
      setClue(action.id);
    } else if (action.type === 'unlock') {
      cue(next.unlocked ? 'good' : 'bad');
      if (!next.unlocked) {
        setDigits('');
        setFeedback('Acces respins. Verifică alegerea canalului și ordinea impulsurilor.');
      }
    }
  }

  function updateDigits(value) {
    setFeedback('');
    setDigits(value);
  }

  function observatoryAction(action) {
    const previous = input.current.game;
    const next = observatoryProgress(previous, action);
    if (next !== previous) commit(next);
    if (action.type === 'dial') {
      cue('tap');
      setFeedback('');
    } else if (action.type === 'align') {
      cue(next.aligned ? 'good' : 'bad');
      setFeedback(next.aligned ? 'Aliniere confirmată.' : 'Aliniere respinsă. Verifică relațiile dintre cadrane.');
    } else if (action.type === 'receive') {
      const accepted = next.route.length > previous.route.length;
      cue(accepted ? 'good' : 'bad');
      setFeedback(accepted ? '' : 'Ordinea este greșită. Receptoarele au fost resetate.');
    } else if (action.type === 'unlock') {
      cue(next.unlocked ? 'good' : 'bad');
      if (!next.unlocked) {
        setDigits('');
        setFeedback('Cod incorect. Verifică ordinea și corecția din atelier.');
      }
    }
  }

  function isDocument(id) {
    if (level === 3) return Object.hasOwn(observatoryDocuments, id);
    if (level === 2) return Object.hasOwn(relayClues, id);
    return id === 'note' || id === 'index';
  }

  const playing = screen === 'play';
  const relay = level === 2;
  const observatory = level === 3;
  const overlayOpen = playing && overlay !== null;
  const showJournal = overlayOpen && overlay === 'journal';
  const stage = observatory ? observatoryStage(state) : relay ? relayStage(state) : state.unlocked ? 3 : state.fuse === 'installed' ? 2 : state.cabinet ? 1 : 0;
  const totalStages = observatory ? 4 : 3;
  const archiveObjectives = [
    'Găsește indiciile și deschide seiful.',
    state.fuse === 'available' ? 'Ridică siguranța din seif.' : 'Instalează siguranța în tabloul electric.',
    'Descifrează secvența terminalului.',
    state.exitOpen ? 'Urmează coridorul întunecat.' : 'Deschide ușa către coridor.',
  ];
  const objective = state.exitOpen && (relay || observatory) ? (relay ? 'Urmează galeria tehnică.' : 'Urmează coridorul observatorului.')
    : (observatory ? observatoryObjectives : relay ? relayObjectives : archiveObjectives)[stage];
  const objectName = (observatory ? observatoryNames : relay ? relayNames : targetNames)[target];
  const collected = journalEntries(level, state);

  function getPanel() {
    if (!overlay || showJournal) return null;
    const entry = collected.find(item => item.id === overlay);
    if (entry && isDocument(overlay)) {
      return <Inspection key={overlay} title={entry.title} close={resume} showJournal={() => open('journal')}>
        <DocumentText entry={entry} />
      </Inspection>;
    }
    const action = (text, handler = resume) => <button className="primary" type="button" onClick={handler}>{text}<span aria-hidden="true">↗</span></button>;
    const panel = (label, title, children) => <Inspection key={overlay} label={label} title={title} close={resume}>{children}</Inspection>;
    const status = <p className="feedback" aria-live="polite">{feedback}</p>;
    if (relay && overlay !== 'pause' && overlay !== 'hint') {
      return relayPanel({ overlay, state, panel, action, status, resume, relayAction, digits, updateDigits });
    }
    if (observatory && overlay !== 'pause' && overlay !== 'hint') {
      return observatoryPanel({ overlay, state, panel, action, advance: observatoryAction, status, digits, updateDigits });
    }
    switch (overlay) {
      case 'pause':
        return panel('Meniu', 'Joc în pauză', <>
          <p>{objective}</p><div className="panel-actions">{action('Continuă')}
          <button className="secondary" onClick={() => open('journal')}>Dosar</button>
          <button className="secondary" onClick={() => open('hint')}>Indiciu</button>
          <button className="secondary" onClick={() => setSound(!sound)}>{sound ? 'Oprește sunetul' : 'Pornește sunetul'}</button>
          <button className="secondary" onClick={() => start()}>Reîncepe nivelul</button></div>
        </>);
      case 'hint':
        return panel('Ajutor', 'Indiciu', <><p>{observatory ? observatoryHint(state) : relay ? relayHint(state) : hints[hintIndex(state)]}</p>{action('Înapoi în cameră')}</>);
      case 'cabinet':
        return panel('Sistem mecanic', targetNames.cabinet, state.cabinet ? <>
          <p>{state.fuse === 'available' ? 'Siguranța este înăuntru.' : 'Siguranța a fost deja recuperată.'}</p>{action('Înapoi în cameră')}
        </> : <>
          <p>Introdu codul de patru cifre.</p>
          <Keypad label="Codul seifului" digits={digits} update={updateDigits} submit={enterCode} status={status} />
        </>);
      case 'power':
        return panel('Circuit de alimentare', targetNames.power, <>
          <p>{state.fuse === 'installed' ? 'Circuitul funcționează. Terminalul are curent.'
            : state.fuse === 'carried' ? 'Slot liber. Siguranța din inventar este compatibilă.'
            : 'Lipsește o siguranță. Verifică inventarul de pe birou.'}</p>
          <div className="device-state">{led(state.fuse === 'installed', state.fuse === 'installed' ? 'Alimentat' : 'Circuit întrerupt')}</div>
          {state.fuse === 'carried' ? action('Instalează siguranța', insertFuse) : action('Înapoi în cameră')}
        </>);
      case 'scanner':
        return panel('Control acces', targetNames.scanner, state.fuse !== 'installed' ? <>
          <p>Terminalul nu are curent. Verifică tabloul electric din stânga ușii.</p>{action('Înapoi în cameră')}
        </> : <>
          <p>{state.unlocked ? 'Acces permis. Ușa poate fi deschisă.' : 'Atinge cele trei simboluri în ordinea corectă.'}</p>
          <div className="scan-progress" aria-label={`${state.scan.length} din 3 simboluri corecte`}>
            {[0, 1, 2].map(i => <i className={state.scan.length > i ? 'filled' : ''} key={i} />)}
          </div>
          {!state.unlocked && <div className="scan-pad">{symbols.map(symbol =>
            <button key={symbol.id} onClick={() => scan(symbol.id)}><span aria-hidden="true">{symbol.icon}</span>{symbol.name}</button>)}</div>}
          {status}
          {state.unlocked && action('Mergi la ușă')}
        </>);
      case 'exit':
        return panel('Ieșire', targetNames.exit, <><p>Încuietoarea este blocată. Terminalul din dreapta ușii controlează accesul.</p>{action('Înapoi în cameră')}</>);
      default: return null;
    }
  }

  return (
    <main className={`experience ${screen}${observatory ? ' observatory' : relay ? ' relay' : ''}${overlayOpen ? ' scene-overlay-open' : ''}${touchMode ? ' touch-mode' : ''}`}
      onPointerDownCapture={event => {
        const touch = event.pointerType !== 'mouse';
        if (input.current.touch === touch) return;
        Object.assign(input.current, axis(), { touch });
        setTouchMode(touch);
      }}>
      <div className="world" ref={host} />
      <div className="vignette" aria-hidden="true" />
      {screen !== 'intro' && <header className="topbar">
        <div className="brand"><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
          <span>{observatory ? 'OBS' : relay ? 'RELEE' : 'ARHIVA'}<span className="brand-number">{observatory ? '03' : relay ? '02' : '09'}</span></span>
        </div>
        <div className="top-actions">
          {playing && <time className="timer" aria-label="Timp de joc">{timeLabel(seconds)}</time>}
          <button className="icon-button sound-toggle" aria-label={sound ? 'Oprește sunetul' : 'Pornește sunetul'}
            title={sound ? 'Oprește sunetul' : 'Pornește sunetul'} aria-pressed={sound}
            onClick={() => { if (!sound) playCue('tap'); setSound(!sound); }}>
            <span aria-hidden="true">{sound ? '♪' : '♩'}</span>
          </button>
          {playing && <button className="icon-button" onClick={() => open('pause')} aria-label="Pauză" title="Pauză">Ⅱ</button>}
        </div>
      </header>}

      {screen === 'intro' && (
        <section className="cover">
          <h1>ESCAPE ROOM <span>{level}</span></h1>
          <button className="primary start-button" type="button" onClick={() => start()} disabled={!ready} aria-busy={!ready && !failure}>Play</button>
          {touchMode && !failure && <p className="touch-instructions">Mergi cu joystickul din stânga și privește cu cel din dreapta. Țintește un obiect și apasă „Interacționează”.</p>}
          {failure && <p role="alert" className="load-error">Camera 3D nu a pornit. Verifică dacă browserul acceptă WebGL 2 și reîncarcă pagina.</p>}
        </section>
      )}

      {playing && <>
        <div className="mission">
          <span className="eyebrow">OBIECTIV <span>{stage} / {totalStages}</span></span>
          <p>{objective}</p>
          <div className="mission-progress" aria-hidden="true">{Array.from({ length: totalStages }, (_, index) => <i key={index} className={stage > index ? 'filled' : ''} />)}</div>
        </div>
        {!overlay && <>
          <div className={'crosshair' + (target ? ' aimed' : '')} aria-hidden="true" />
          <button className="interact" disabled={!target}
            aria-label={target === 'fuse' ? 'Ridică siguranța' : target ? `Interacționează cu ${objectName}` : 'Interacționează'}
            onClick={() => interact(target)}>
            <kbd className="interact-key" aria-hidden="true">E</kbd>
            <span className="interact-object">{target === 'fuse' ? 'Ridică siguranța' : objectName}</span>
            <span className="interact-touch" aria-hidden="true">{target === 'fuse' ? 'Ridică' : 'Interacționează'}</span>
          </button>
          {target && <span className="touch-target" aria-hidden="true">{objectName}</span>}
          {touchMode && <div className="touch-controls">
            <Joystick name="move" label="Mișcare" onMove={(name, vector) => { input.current[name] = vector; }} />
            <Joystick name="look" label="Privire" onMove={(name, vector) => { input.current[name] = vector; }} />
          </div>}
        </>}
        <div className="game-tools">
          <button className="tool" aria-keyshortcuts="Q J" title="Dosar (Q)" onClick={() => open('journal')}><span aria-hidden="true">▤</span> Dosar <small>{collected.length}/{observatory ? Object.keys(observatoryDocuments).length : relay ? 6 : 3}</small></button>
          <button className="tool" aria-keyshortcuts="H" title="Indiciu (H)" onClick={() => open('hint')}><span aria-hidden="true">?</span> Indiciu</button>
          {state.fuse === 'carried' && <span className="inventory"><i /> Siguranță</span>}
        </div>
        <div className="toast" role="status">{message}</div>
        {showJournal && <Journal entries={collected} selected={clue} onSelect={setClue} close={resume} />}
        {getPanel()}
      </>}

      {screen === 'won' && <section className="cover victory">
        <div className="eyebrow level-tag"><span /> NIVELUL {String(level).padStart(2, '0')} FINALIZAT</div>
        <h1>Ai găsit<span>ieșirea<span className="terminal-dot">.</span></span></h1>
        <p className="synopsis">Timp de evacuare <strong>{timeLabel(seconds)}</strong></p>
        <div className="level-actions">
          <button className="primary" onClick={() => start(observatory ? 3 : level + 1)} ref={primary}>{observatory ? 'Joacă din nou' : `Continuă la nivelul 0${level + 1}`} <span aria-hidden="true">↗</span></button>
          <button className="secondary" onClick={() => start(observatory ? 1 : level)}>{observatory ? 'Joacă nivelul 01' : 'Joacă din nou'}</button>
        </div>
      </section>}
    </main>
  );
}

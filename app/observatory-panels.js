import { observatoryNames, stations } from '../game/observatory-puzzle.mjs';
import Keypad from './keypad';

export function observatoryPanel({ overlay, state, panel, action, advance, status, digits, updateDigits }) {
  const back = () => action('Înapoi în cameră');
  if (overlay === 'optics') {
    return panel('Atelier optic', observatoryNames.optics, <>
      <p>{state.aligned ? 'Consola este aliniată. Ușa către sala de observație s-a deschis.'
        : 'Reglează cele trei cadrane după documentele din atelier. Fiecare cadran are valori de la 1 la 6.'}</p>
      <div className="optic-dials">
        {state.dials.map((value, index) => {
          const letter = 'ABC'[index];
          return <div key={letter}>
            <strong>{letter}</strong>
            <output aria-label={`Cadranul ${letter}`}>{value}</output>
            {!state.aligned && <div className="dial-buttons">
              <button type="button" aria-label={`Scade cadranul ${letter}`} onClick={() => advance({ type: 'dial', index, step: -1 })}>−</button>
              <button type="button" aria-label={`Crește cadranul ${letter}`} onClick={() => advance({ type: 'dial', index, step: 1 })}>+</button>
            </div>}
          </div>;
        })}
      </div>
      {status}
      {state.aligned ? back() : action('Verifică alinierea', () => advance({ type: 'align' }))}
    </>);
  }
  if (Object.hasOwn(stations, overlay)) {
    const engaged = state.route.includes(overlay);
    return panel('Sala de observație', observatoryNames[overlay], <>
      <p>{state.calibrated ? 'Calibrarea s-a terminat. Ridică biletul imprimat.'
        : engaged ? 'Receptor memorat. Continuă cu următoarea direcție.'
        : 'Activează receptorul în ordinea indicată de însemnările din sală.'}</p>
      <div className="scan-progress" aria-hidden="true">
        {Object.keys(stations).map((id, index) => <i className={state.route.length > index ? 'filled' : ''} key={id} />)}
      </div>
      <p className="receiver-count" aria-live="polite">{state.route.length} din 4 receptoare memorate</p>
      {status}
      <div className="panel-actions">
        {!state.calibrated && !engaged && action('Activează receptorul', () => advance({ type: 'receive', id: overlay }))}
        {back()}
      </div>
    </>);
  }
  if (overlay === 'final') {
    return panel('Sala de observație', observatoryNames.final, state.unlocked
      ? <><p>Ieșirea a fost deblocată.</p>{back()}</>
      : state.clues.includes('slip')
        ? <>
          <p>Introdu codul de patru cifre folosind atlasul, biletul și carnetul tehnicianului.</p>
          <Keypad label="Codul de evacuare" digits={digits} update={updateDigits} status={status}
            submit={event => { event.preventDefault(); if (digits.length === 4) advance({ type: 'unlock', code: digits }); }} />
        </>
        : <><p>Ridică biletul de calibrare înainte de a verifica un cod.</p>{back()}</>);
  }
  const messages = {
    partition: 'Pentru a deschide ușa trebuie să aliniezi consola optică din dreapta.',
    printer: state.calibrated ? 'Biletul de calibrare se află în dosar.' : 'Imprimanta pornește după calibrarea celor patru receptoare.',
    exit: 'Consola din dreapta controlează accesul la coridor.',
  };
  return Object.hasOwn(messages, overlay)
    ? panel(null, observatoryNames[overlay], <><p>{messages[overlay]}</p>{back()}</>) : null;
}

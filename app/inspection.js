'use client';

import { useLayoutEffect, useRef } from 'react';
import SceneLayer from './scene-layer';

export default function Inspection({ children, label, title, close, showJournal }) {
  const heading = useRef(null);
  useLayoutEffect(() => { heading.current.focus({ preventScroll: true }); }, []);

  function keyboard(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) close();
    } else if (showJournal && ['KeyQ', 'KeyJ'].includes(event.code) && !event.metaKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) showJournal();
    }
  }

  return <SceneLayer className="inspection" close={close} aria-labelledby="inspection-title" onKeyDown={keyboard}>
    <div className="inspection-body" data-scene-backdrop="">
      <div className="panel">
        {label && <div className="eyebrow">{label}</div>}
        <h2 id="inspection-title" ref={heading} tabIndex={-1}>{title}</h2>
        {children}
      </div>
    </div>
    <button className="icon-button journal-close" type="button" aria-label="Închide" onClick={close}>×</button>
  </SceneLayer>;
}

export function DocumentText({ entry }) {
  return <div className="document-text">
    {entry.intro && <p>{entry.intro}</p>}
    {entry.symbols && <ul className="document-symbols">
      {entry.symbols.map(symbol => <li key={symbol.id}>
        <span aria-label={symbol.name}>{symbol.icon}</span><strong>{symbol.digit}</strong>
      </li>)}
    </ul>}
    {entry.values && <dl className="document-values">
      {entry.values.map(({ label, digit }) => <div key={label}><dt>{label}</dt><dd>{digit}</dd></div>)}
    </dl>}
    {entry.sections?.map(section => <div key={section.title} className="document-section">
      {entry.kind !== 'manual' && <h3>{section.title}</h3>}
      <p>{section.text}</p>
    </div>)}
    <small className="document-saved">Salvat în dosar</small>
  </div>;
}

'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { describeEntry } from '../game/journal.mjs';
import { entryImage } from '../game/journal-art';
import SceneLayer from './scene-layer';

export default function Journal({ entries, selected, onSelect, close }) {
  const initialIndex = useRef(Math.max(0, entries.findIndex(entry => entry.id === selected)));
  const [index, setIndex] = useState(initialIndex.current);
  const track = useRef(null);
  const closeButton = useRef(null);
  const indexRef = useRef(initialIndex.current);

  function scrollToSlide(nextIndex, smooth) {
    const rail = track.current;
    const slide = rail?.children[nextIndex];
    if (!slide) return;
    const left = slide.offsetLeft - (rail.clientWidth - slide.offsetWidth) / 2;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    rail.scrollTo({ left, behavior: smooth && !reduceMotion ? 'smooth' : 'instant' });
  }

  function updateIndex() {
    const rail = track.current;
    if (!rail?.children.length) return;
    const middle = rail.scrollLeft + rail.clientWidth / 2;
    let nearest = 0;
    let distance = Infinity;
    for (const [i, slide] of Array.from(rail.children).entries()) {
      const offset = Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - middle);
      if (offset < distance) {
        nearest = i;
        distance = offset;
      }
    }
    if (nearest !== indexRef.current) {
      indexRef.current = nearest;
      setIndex(nearest);
      onSelect(entries[nearest].id);
    }
  }

  useLayoutEffect(() => {
    closeButton.current.focus({ preventScroll: true });
    scrollToSlide(initialIndex.current, false);
    if (!track.current) return;
    const observer = new ResizeObserver(() => scrollToSlide(indexRef.current, false));
    observer.observe(track.current);
    return () => observer.disconnect();
  }, []);

  function keyboard(event) {
    const key = event.key;
    const journalShortcut = ['KeyQ', 'KeyJ'].includes(event.code) && !event.metaKey && !event.ctrlKey && !event.altKey;
    if (key === 'Escape' || journalShortcut) {
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) close();
      return;
    }
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)) return;
    event.preventDefault();
    event.stopPropagation();
    const last = entries.length - 1;
    const next = key === 'Home' ? 0 : key === 'End' ? last : indexRef.current + (key === 'ArrowLeft' ? -1 : 1);
    scrollToSlide(Math.max(0, Math.min(last, next)), true);
  }

  return <SceneLayer className="journal" close={close} aria-label="Dosar" aria-roledescription="carusel" onKeyDown={keyboard}>
    <button className="icon-button journal-close" type="button" ref={closeButton} onClick={close} aria-label="Închide dosarul">×</button>
    {entries.length ? <>
      <div className="journal-track" ref={track} onScroll={updateIndex} data-scene-backdrop="">
        {entries.map((entry, i) => <figure key={entry.id} className="journal-slide"
          data-entry={entry.id} data-current={i === index ? '' : undefined} aria-hidden={i !== index}>
          <img src={entryImage(entry)} alt={describeEntry(entry)} width={640} height={680} draggable={false} />
        </figure>)}
      </div>
      {entries.length > 1 && <>
        <button className="journal-arrow journal-previous" type="button" disabled={index === 0}
          aria-label="Elementul anterior" onClick={() => scrollToSlide(index - 1, true)}>‹</button>
        <button className="journal-arrow journal-next" type="button" disabled={index === entries.length - 1}
          aria-label="Elementul următor" onClick={() => scrollToSlide(index + 1, true)}>›</button>
      </>}
      <p className="journal-position" role="status" aria-label={`Elementul ${index + 1} din ${entries.length}`}>
        {String(index + 1).padStart(2, '0')} / {String(entries.length).padStart(2, '0')}
      </p>
    </> : <p className="journal-empty">Dosarul se completează pe măsură ce găsești indicii.</p>}
  </SceneLayer>;
}

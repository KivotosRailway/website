"use client";

import { useRef, useState, type ReactNode } from "react";
import styles from "./line.module.css";

type Props = {
  names: string[];
  initial: number;
  labels: { stations: string; services: string; previous: string; next: string };
  services: ReactNode;
  children: ReactNode[];
};

export function RouteExplorer({ names, initial, labels, services, children }: Props) {
  const [showServices, setShowServices] = useState(false);
  const [selected, setSelected] = useState(initial);
  const route = useRef<HTMLDivElement>(null);
  const size = Math.ceil(names.length / Math.ceil(names.length / 8));
  const start = Math.floor(selected / size) * size;
  const end = Math.min(start + size, names.length);

  function choose(index: number) {
    route.current?.querySelectorAll<HTMLInputElement>('input[name="station"]')[index]?.click();
  }

  return (
    <>
      <div className={styles.toolbar}>
        {services && <div className={styles.views}>
          <button type="button" aria-pressed={!showServices} onClick={() => setShowServices(false)}>{labels.stations}</button>
          <button type="button" aria-pressed={showServices} onClick={() => setShowServices(true)}>{labels.services}</button>
        </div>}
        {!showServices && <div className={styles.pager}>
          {size < names.length && <button type="button" aria-label={labels.previous} disabled={!start} onClick={() => choose(start - size)}>←</button>}
          <select aria-label={labels.stations} value={selected} onChange={event => choose(Number(event.target.value))}>
            {names.map((name, index) => <option key={index} value={index}>{name}</option>)}
          </select>
          {size < names.length && <>
            <span aria-live="polite">{start + 1}–{end} / {names.length}</span>
            <button type="button" aria-label={labels.next} disabled={end === names.length} onClick={() => choose(end)}>→</button>
          </>}
        </div>}
      </div>
      <div hidden={showServices}>
        <div ref={route} className={styles.route} role="radiogroup" aria-labelledby="route-title" style={{ gridTemplateRows: 'repeat(' + (end - start) + ', auto)' }}>
          {children.map((child, index) => (
            <div className={styles.slot} key={index} hidden={index < start || index >= end} onChange={() => setSelected(index)}>{child}</div>
          ))}
        </div>
      </div>
      <div hidden={!showServices}>{services}</div>
    </>
  );
}

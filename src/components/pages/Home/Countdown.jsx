"use client";

import { useEffect, useState } from "react";

const MINUTE = 60 * 1000;

// Temps restant avant `start`, découpé en jours, heures et minutes.
export function timeLeft(start, now) {
  const ms = Math.max(0, new Date(start).getTime() - now);
  return {
    days: Math.floor(ms / (24 * 60 * MINUTE)),
    hours: Math.floor(ms / (60 * MINUTE)) % 24,
    minutes: Math.floor(ms / MINUTE) % 60,
  };
}

// L'heure courante n'est connue qu'une fois la page affichée dans le
// navigateur : le HTML rendu côté serveur (mis en cache une heure) affiche
// des tirets, puis le compte à rebours se met à jour chaque minute.
function useNow() {
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), MINUTE);
    return () => clearInterval(id);
  }, []);
  return now;
}

const pad = (n) => String(n).padStart(2, "0");

// Compte à rebours en trois cases : jours, heures, minutes.
export default function Countdown({ start }) {
  const now = useNow();
  const left = now === null ? null : timeLeft(start, now);
  const cells = [
    { value: left?.days, label: "jours" },
    { value: left?.hours, label: "heures" },
    { value: left?.minutes, label: "min" },
  ];

  return (
    <ul className="grid grid-cols-3 gap-2" aria-label="Temps restant avant le départ">
      {cells.map(({ value, label }) => (
        <li
          key={label}
          className="rounded-lg bg-[var(--f1-surface)] py-3 text-center"
        >
          <span className="block text-2xl font-black text-white tabular-nums">
            {value === undefined ? "--" : pad(value)}
          </span>
          <span className="block text-xs text-[var(--f1-muted)] mt-1">{label}</span>
        </li>
      ))}
    </ul>
  );
}

// « J-9 » : nombre de jours avant le départ.
export function DaysLeft({ start }) {
  const now = useNow();
  if (now === null) return <>J-…</>;
  const { days } = timeLeft(start, now);
  return <>{days === 0 ? "Aujourd'hui" : `J-${days}`}</>;
}

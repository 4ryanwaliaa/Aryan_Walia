import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { useMotionSettings } from './Motion';

/* ─── The MyPentest replay ───
   A real run against a practice target, replayed line by line on a timer. It only runs while it
   is on screen, and it is a few lines of text: nothing here is tied to the scroll position. */
const CONSOLE = [
  { t: 'cmd', s: 'mypentest scan practice-lab.test' },
  { t: 'ok', s: 'scope verified · DNS proof of control' },
  { t: 'ok', s: 'network guard pinned to approved IP' },
  { t: 'run', s: 'mapping attack surface', r: '148 endpoints' },
  { t: 'run', s: 'signing in as 2 test identities', r: 'isolated' },
  { t: 'run', s: 'running 56 checks', r: 'passive + safe-active' },
  { t: 'crit', s: "IDOR  bob can read alice's /api/orders/{id}", r: 'CVSS 8.1' },
  { t: 'high', s: 'session survives logout', r: 'CVSS 6.5' },
  { t: 'med', s: 'CORS reflects arbitrary origin', r: 'CVSS 5.3' },
  { t: 'ok', s: 'report ready · PDF · SARIF · HTML' },
];
const TONE = {
  cmd: 'text-[var(--text)]',
  ok: 'text-[var(--sev-ok)]',
  run: 'text-[var(--text-dim)]',
  crit: 'text-[var(--sev-crit)]',
  high: 'text-[var(--sev-high)]',
  med: 'text-[var(--sev-med)]',
};
const MARK = { cmd: '$', ok: '+', run: '·', crit: '!', high: '!', med: '·' };

export default function ScanReplay() {
  const ref = useRef(null);
  const onScreen = useInView(ref, { margin: '-10% 0px' });
  const { enabled } = useMotionSettings();
  const reduce = !enabled;
  const [shown, setShown] = useState(reduce ? CONSOLE.length : 1);

  useEffect(() => {
    if (reduce || !onScreen) return undefined;
    const t = window.setTimeout(
      () => setShown((n) => (n >= CONSOLE.length + 3 ? 1 : n + 1)),
      shown >= CONSOLE.length ? 1600 : 520
    );
    return () => window.clearTimeout(t);
  }, [shown, onScreen, reduce]);

  const visible = reduce ? CONSOLE.length : shown;
  const count = (t) => (visible > CONSOLE.findIndex((l) => l.t === t) ? 1 : 0);

  return (
    <div ref={ref} className="bg-[var(--bg)] mb-6 rounded-md border border-[var(--line)] overflow-hidden" data-xray="mypentest replay">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--line)] mono text-[10px] tracking-[0.14em] uppercase">
        <span className="text-[var(--text-faint)]">mypentest · practice-lab.test</span>
        <span className="text-[var(--accent)] flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-[var(--accent)]" />
          replay
        </span>
      </div>
      <div className="p-4 md:p-5 mono text-[10px] md:text-[12.5px] leading-[1.95] min-h-[286px]">
        {CONSOLE.slice(0, Math.min(visible, CONSOLE.length)).map((l, i) => (
          <div key={i} className={`flex items-baseline gap-3 ${TONE[l.t]} replay-line`}>
            <span className="w-2.5 flex-shrink-0 text-center font-semibold">{MARK[l.t]}</span>
            <span className="break-words min-w-0 flex-1">{l.s}</span>
            {l.r && <span className="text-[var(--text-faint)] flex-shrink-0 hidden sm:inline">{l.r}</span>}
          </div>
        ))}
        {visible < CONSOLE.length && (
          <div className="flex items-center gap-3">
            <span className="w-2.5" />
            <span className="inline-block w-[8px] h-[2px] bg-[var(--accent)] animate-blink" />
          </div>
        )}
      </div>
      <div className="grid grid-cols-3 border-t border-[var(--line)] mono text-[10px]">
        {[
          ['critical', 'var(--sev-crit)', count('crit')],
          ['high', 'var(--sev-high)', count('high')],
          ['medium', 'var(--sev-med)', count('med')],
        ].map(([k, c, v]) => (
          <div key={k} className="px-2 sm:px-4 py-3 border-l first:border-l-0 border-[var(--line)] flex items-center justify-between">
            <span className="text-[var(--text-faint)] uppercase tracking-[0.04em] text-[9px] sm:text-[10px]">{k}</span>
            <span style={{ color: c }} className="text-sm font-semibold tabular-nums">
              {v}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

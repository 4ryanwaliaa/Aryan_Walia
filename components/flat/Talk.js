import { useCallback, useEffect, useRef, useState } from 'react';
import styles from '../../styles/Talk.module.css';

/* What Aryan says, in a bubble over his head, and what you can say back. The lines are in flat/objects/me.js;
   Flat.js moves the bubble. line: { text, replies: [[text, function], ...], hold: seconds, then: function } */
export default function Talk({ flat, bubble, hidden }) {
  const [line, setLine] = useState(null), row = useRef(null), typed = useRef(false);
  useEffect(() => flat.on((type, data) => { if (type === 'say') setLine(data?.text ? { ...data, n: performance.now() } : null); }), [flat]);
  useEffect(() => {
    if (!line?.hold) return undefined;
    const id = setTimeout(() => { setLine((l) => (l === line ? null : l)); line.then?.(); }, line.hold * 1000);
    return () => clearTimeout(id);
  }, [line]);
  const answer = useCallback((e, fn) => { typed.current = e.detail === 0; fn(); }, []);
  // Someone answering with the keyboard stays in the conversation.
  useEffect(() => { if (typed.current && line?.replies) row.current?.querySelector('button')?.focus({ preventScroll: true }); }, [line]);
  const show = line && !hidden;
  return (
    <>
      <p className="sr-only" role="status">{show ? `Aryan says: ${line.text}` : ''}</p>
      {show && <div className={styles.bubble} ref={bubble} aria-hidden="true"><p key={line.n}>{line.text}</p></div>}
      {show && line.replies && (
        <div className={styles.replies} ref={row} role="group" aria-label="Answer Aryan" key={line.n}>
          {line.replies.map(([text, fn]) => <button key={text} type="button" onClick={(e) => answer(e, fn)}>{text}</button>)}
        </div>
      )}
    </>
  );
}

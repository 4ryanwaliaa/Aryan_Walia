/* One full-width page of the book. `tone` picks the paper: ink, red or bone.
   Each tone redefines the colour tokens, so components inside only ever use var(--…). */
export default function Sheet({ id, tone = 'ink', className = '', wrap = true, children, ...rest }) {
  return (
    <section id={id} className={`sheet tone-${tone} ${className}`} {...rest}>
      {wrap ? <div className="wrap">{children}</div> : children}
    </section>
  );
}

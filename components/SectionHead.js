/* `align="end"` sets the title on the right and the action on the left. */
export default function SectionHead({ title, align = 'start', children }) {
  return (
    <header className="section-head" data-align={align}>
      <h2 className="display">{title}</h2>
      {children && <div className="section-action">{children}</div>}
    </header>
  );
}

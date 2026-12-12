export default function SectionHead({ title, children }) {
  return (
    <header className="section-head">
      <h2 className="display"><span className="slashes" aria-hidden="true" />{title}</h2>
      <span className="head-rule" aria-hidden="true" />
      {children}
    </header>
  );
}

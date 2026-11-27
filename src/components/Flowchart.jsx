// Draws a top-to-bottom flowchart from [[shape, text, branchNote?], ...].
export default function Flowchart({ title, steps, note }) {
  return (
    <figure className="flow" aria-label={title}>
      {title && <figcaption className="flow-title">{title}</figcaption>}
      {steps.map(([shape, text, branch], i) => (
        <div key={i} className="flow-step">
          {i > 0 && <div className="flow-arrow" aria-hidden="true" />}
          <div className={`flow-shape ${shape}`}><span>{text}</span></div>
          {branch && <div className="flow-branch">{branch}</div>}
        </div>
      ))}
      {note && <p className="flow-note">{note}</p>}
    </figure>
  );
}

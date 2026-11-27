import Illustration, { ILLUSTRATIONS } from "../components/Illustrations.jsx";
import Pip from "../components/Pip.jsx";

export default function Pictures() {
  return (
    <div className="page">
      <div className="row" style={{ alignItems: "flex-end" }}>
        <Pip size={70} mood="happy" />
        <div className="grow">
          <div className="eyebrow">Picture guide</div>
          <h1 style={{ fontSize: "2.1rem", marginTop: 6 }}>Programming in pictures</h1>
          <p className="muted" style={{ margin: "6px 0 0" }}>Hi, I'm Pip! These cartoons show the big ideas of coding as everyday things. You'll also meet them inside the lessons.</p>
        </div>
      </div>
      <div className="grid g2" style={{ marginTop: 24 }}>
        {ILLUSTRATIONS.map((n) => <Illustration key={n} name={n} />)}
      </div>
    </div>
  );
}

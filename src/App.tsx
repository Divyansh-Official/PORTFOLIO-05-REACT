
import HeaderParallax from './Parallax/Header_Parallax';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">

      {/* ── Hero / Parallax section ── */}
      <HeaderParallax />
      {/* <FbxSpiderStage modelPath="/3D/Spiderman.fbx" /> */}

      {/* ── Rest of your portfolio sections go here ─────────── */}
      {/*
        <About />
        <Projects />
        <Skills />
        <Contact />
      */}

      {/* Placeholder — delete once you add real sections */}
      <section className="min-h-screen flex items-center justify-center">
        <p className="text-white/20 text-sm tracking-widest uppercase">
          — more sections coming —
        </p>
      </section>

    </div>
  );
}
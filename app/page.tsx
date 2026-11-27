import Link from "next/link";
import { MODELS, isLive } from "@/lib/models";

export default function Home() {
  return (
    <main className="wrap">
      <header className="hero">
        <div className="hero-emoji" aria-hidden>
          🤖
        </div>
        <h1>Final Project</h1>
        <p>
          Pick a model, type in some clues, and see what the computer guesses!
        </p>
      </header>

      <section className="grid" aria-label="Models">
        {MODELS.map((m) =>
          isLive(m) ? (
            <Link key={m.id} href={`/models/${m.id}`} className={`card model-card ${m.color}`}>
              <span className="model-emoji" aria-hidden>
                {m.emoji}
              </span>
              <h2>{m.title}</h2>
              <p>{m.blurb}</p>
              <span className="pill">Let&apos;s play! →</span>
            </Link>
          ) : (
            <div key={m.id} className={`card model-card soon ${m.color}`} aria-disabled="true">
              <span className="model-emoji" aria-hidden>
                {m.emoji}
              </span>
              <h2>{m.title}</h2>
              <p>{m.blurb}</p>
              <span className="pill muted-pill">Coming soon</span>
            </div>
          ),
        )}
      </section>

      <footer className="footer">
        Made by kids · Models run on Hugging Face Spaces
      </footer>
    </main>
  );
}

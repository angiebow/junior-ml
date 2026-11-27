"use client";

import { useState, type FormEvent } from "react";
import { getModel, toPayload, type Result } from "@/lib/models";

// Takes only the id: functions in the model (describe) cannot cross the server/client boundary.
export default function ModelForm({ modelId }: { modelId: string }) {
  const model = getModel(modelId);
  if (!model || !model.fields) return null;
  const fields = model.fields;
  const [values, setValues] = useState<string[]>(() =>
    fields.map((f) => String(f.defaultValue)),
  );
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function update(index: number, value: string) {
    setValues((prev) => prev.map((v, i) => (i === index ? value : v)));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (values.some((v) => v.trim() === "")) {
      setResult(null);
      setError("Fill in every box first!");
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: modelId, values: toPayload(model!, values) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      if (data.error) throw new Error(data.error);
      setResult(data as Result);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  const description = result && model.describe ? model.describe(result) : null;

  return (
    <div className="play">
      <form className="card form-card" onSubmit={onSubmit}>
        <h2>Type in the clues</h2>
        <div className="fields">
          {fields.map((field, i) => (
            <label key={field.key} className="field">
              <span className="field-label">{field.label}</span>
              <span className="field-hint">{field.hint}</span>
              {field.type === "text" ? (
                <textarea
                  className="input"
                  rows={2}
                  value={values[i]}
                  onChange={(e) => update(i, e.target.value)}
                />
              ) : field.choices ? (
                <select
                  className="input"
                  value={values[i]}
                  onChange={(e) => update(i, e.target.value)}
                >
                  {field.choices.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  className="input"
                  type="number"
                  inputMode="decimal"
                  step="any"
                  min={field.min}
                  max={field.max}
                  value={values[i]}
                  onChange={(e) => update(i, e.target.value)}
                />
              )}
            </label>
          ))}
        </div>
        <button className="btn" type="submit" disabled={busy}>
          {busy ? "Thinking… 🤔" : "Ask the model 🔮"}
        </button>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </form>

      <section className="card result-card" aria-live="polite">
        <h2>The model says</h2>
        {!result && !busy && (
          <p className="muted">Press the big button and the answer will pop up here!</p>
        )}
        {busy && <p className="muted bounce">Crunching numbers…</p>}
        {result && description && (
          <>
            <div className="result-emoji" aria-hidden>
              {description.emoji}
            </div>
            <p className="result-headline">{description.headline}</p>
            <p className="muted">{description.detail}</p>
            {description.facts?.map((fact) => (
              <p key={fact} className="note">
                {fact}
              </p>
            ))}
            {result.confidence && (
              <>
                <h3>How sure is it?</h3>
                <ul className="bars">
                  {Object.entries(result.confidence)
                    .sort(([, a], [, b]) => b - a)
                    .map(([label, p]) => (
                      <li key={label}>
                        <span className="bar-label">{label}</span>
                        <span className="bar-track">
                          <span
                            className={`bar-fill ${model.color}`}
                            style={{ width: `${Math.round(p * 100)}%` }}
                          />
                        </span>
                        <span className="bar-value">{Math.round(p * 100)}%</span>
                      </li>
                    ))}
                </ul>
              </>
            )}
          </>
        )}
        {model.id === "heart-disease" && (
          <p className="note">
            🩺 This is for learning only. It never replaces a real check-up with a doctor.
          </p>
        )}
      </section>
    </div>
  );
}

// Minimal client for a Gradio Space's REST API (server-side only).
// Flow: POST /call/<endpoint> -> { event_id }, then GET /call/<endpoint>/<event_id>
// which streams Server-Sent Events ending with an "event: complete" block.

const BASE =
  process.env.HF_SPACE_API ?? "https://angiebow-ml-theme-projects.hf.space/gradio_api";

const TIMEOUT_MS = 60_000;

export async function callModel<T = unknown>(endpoint: string, data: unknown[]): Promise<T> {
  const start = await fetch(`${BASE}/call/${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data }),
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!start.ok) {
    throw new Error(`The model space answered with status ${start.status}.`);
  }
  const { event_id } = (await start.json()) as { event_id: string };

  const stream = await fetch(`${BASE}/call/${endpoint}/${event_id}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!stream.ok) {
    throw new Error(`Could not read the model's answer (status ${stream.status}).`);
  }

  const text = await stream.text();
  for (const block of text.split("\n\n")) {
    let event = "";
    let payload = "";
    for (const line of block.split("\n")) {
      if (line.startsWith("event:")) event = line.slice(6).trim();
      if (line.startsWith("data:")) payload = line.slice(5).trim();
    }
    if (event === "error") {
      throw new Error("The model could not answer that. Try again!");
    }
    if (event === "complete") {
      // Gradio wraps each output in an array; this app has one output.
      return JSON.parse(payload)[0] as T;
    }
  }
  throw new Error("The model did not send an answer.");
}

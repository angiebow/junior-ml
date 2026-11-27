import { callModel } from "@/lib/gradio";
import { getModel, isLive, validateValues, type Result } from "@/lib/models";

// POST /api/predict  { "model": "heart-disease", "values": [55, 1, 140, 260, 120, 1] }
// Text models take a string instead, e.g. { "model": "language-detection", "values": ["Bonjour!"] }
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    model?: unknown;
    values?: unknown;
  } | null;

  const model = typeof body?.model === "string" ? getModel(body.model) : undefined;
  if (!model || !isLive(model) || !model.endpoint) {
    return Response.json({ error: "That model is not ready yet." }, { status: 404 });
  }

  const problem = validateValues(model, body?.values);
  if (problem) {
    return Response.json({ error: problem }, { status: 400 });
  }

  try {
    const result = await callModel<Result>(model.endpoint, body!.values as unknown[]);
    return Response.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "The model is sleeping. Try again!";
    return Response.json({ error: message }, { status: 502 });
  }
}

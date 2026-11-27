import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import ModelForm from "@/components/ModelForm";
import { MODELS, getModel, isLive } from "@/lib/models";

export function generateStaticParams() {
  return MODELS.filter(isLive).map((m) => ({ id: m.id }));
}

export default function ModelPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // The URL-specific part streams in behind Suspense so the page shell stays instant.
  return (
    <main className="wrap">
      <Link href="/" className="back">
        ← All models
      </Link>

      <Suspense fallback={<p className="muted bounce">Loading the model… 🤔</p>}>
        <ModelContent params={params} />
      </Suspense>
    </main>
  );
}

async function ModelContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const model = getModel(id);
  if (!model || !isLive(model)) notFound();

  return (
    <>
      <header className={`page-head ${model.color}`}>
        <div className="head-emoji" aria-hidden>
          {model.emoji}
        </div>
        <div>
          <h1>{model.title}</h1>
          <p>{model.blurb}</p>
        </div>
      </header>

      <ModelForm modelId={model.id} />
    </>
  );
}

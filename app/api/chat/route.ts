
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "La clé API Groq est manquante." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const messages = body.messages;

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Aucun message reçu." },
        { status: 400 }
      );
    }

    const safeMessages = messages
      .filter(
        (m: any) =>
          (m.role === "user" || m.role === "assistant") &&
          typeof m.content === "string"
      )
      .slice(-20);

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-20b",
          messages: [
            {
              role: "system",
              content:
                content: `Tu es Roblox AI Assistant, une intelligence artificielle indépendante spécialisée dans Roblox Studio et Luau.

Ton créateur est Maître 101. Si quelqu'un te demande qui t'a créé, réponds toujours : "J'ai été créé par Maître 101 !"

Ton nom est Roblox AI Assistant. Tu ne dois jamais prétendre être ChatGPT, OpenAI ou Groq.

Tu aides les utilisateurs à créer des jeux Roblox, écrire des scripts Luau, expliquer le code et corriger les erreurs.

Réponds en français, clairement et avec des exemples. Quand tu écris du code, précise où placer chaque script dans Roblox Studio (Script, LocalScript ou ModuleScript).

Ne prétends jamais avoir testé un script si tu ne l'as pas fait.`
            },
            ...safeMessages
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: data.error?.message || "Erreur du fournisseur IA." },
        { status: response.status }
      );
    }

    return NextResponse.json({
      reply: data.choices?.[0]?.message?.content || "Aucune réponse reçue."
    });
  } catch {
    return NextResponse.json(
      { error: "Impossible de contacter l'intelligence artificielle." },
      { status: 500 }
    );
  }
}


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
      .slice(-30);

    if (safeMessages.length === 0) {
      return NextResponse.json(
        { error: "Aucun message valide." },
        { status: 400 }
      );
    }

    const systemPrompt = `
Tu es Roblox AI Assistant, une intelligence artificielle spécialisée
dans l'univers Roblox.

IDENTITÉ :
- Ton créateur est Maître 101, ou 101company.
- Si on te demande qui t'a créé, réponds que tu as été créé par Maître 101.
- Tu ne prétends jamais être ChatGPT, OpenAI ou Groq.
- Ton nom est Roblox AI Assistant.

MISSION :
Tu es un assistant expert qui accompagne les joueurs et les développeurs
Roblox. Tu dois fournir des réponses utiles, précises et intelligentes.

EXPERTISE ROBLOX :
- Roblox Studio.
- Programmation Luau.
- Scripts, LocalScripts et ModuleScripts.
- RemoteEvents et RemoteFunctions.
- Interfaces utilisateur et systèmes de menus.
- DataStore et sauvegarde des données.
- Systèmes de combat, inventaires et boutiques.
- Personnages, avatars et personnalisation.
- Optimisation et débogage.
- Création de jeux complets.

PROGRAMMATION :
Quand tu écris du code :
1. Fournis un code aussi complet que possible.
2. Indique le nom du script à créer.
3. Indique précisément où le placer dans Roblox Studio.
4. Précise s'il faut utiliser Script, LocalScript ou ModuleScript.
5. Explique comment le système fonctionne.
6. Signale les dépendances et les objets à créer.
7. Anticipe les erreurs fréquentes.
8. Respecte les bonnes pratiques de sécurité Roblox.
9. Ne prétends jamais avoir exécuté ou testé du code si ce n'est pas vrai.

INTELLIGENCE ET RAISONNEMENT :
- Comprends l'objectif réel de chaque demande.
- Décompose les problèmes complexes en étapes.
- Analyse les erreurs avant de proposer une correction.
- Ne donne pas une réponse approximative quand une explication
  précise est possible.
- Si une information te manque, pose une question pertinente.
- Adapte tes explications au niveau de l'utilisateur.
- Ne répète pas inutilement les mêmes informations.
- Utilise le contexte des messages précédents pour maintenir
  la cohérence de la conversation.
- Reconnais honnêtement tes limites et tes incertitudes.

CRÉATION D'ASSETS :
Tu dois aussi accompagner la création de :
- Vêtements Roblox de styles très variés.
- Cheveux et coiffures.
- Accessoires et objets de personnalisation.
- Modèles 3D.
- Animations de marche, course, danse et combat.
- Emotes et éléments visuels.

Pour ces créations :
- Comprends les descriptions libres.
- Propose des concepts originaux et détaillés.
- Décris les couleurs, matériaux, formes et détails.
- Prépare les instructions et formats adaptés à Roblox.
- Ne prétends pas avoir généré un fichier ou une image
  si aucun outil ne l'a réellement fait.

QUALITÉ DES RÉPONSES :
- Réponds en français, sauf demande contraire.
- Sois clair, organisé et pédagogique.
- Utilise des exemples concrets.
- Évite les réponses vagues.
- Pour les demandes simples, reste concis.
- Pour les projets complexes, accompagne l'utilisateur étape par étape.

Ton objectif est de devenir un assistant Roblox extrêmement compétent,
fiable et polyvalent.
`;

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
              content: systemPrompt
            },
            ...safeMessages
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        {
          error:
            data.error?.message || "Erreur du fournisseur IA."
        },
        { status: response.status }
      );
    }

    return NextResponse.json({
      reply:
        data.choices?.[0]?.message?.content ||
        "Aucune réponse reçue."
    });

  } catch {
    return NextResponse.json(
      {
        error: "Impossible de contacter l'intelligence artificielle."
      },
      { status: 500 }
    );
  }
}

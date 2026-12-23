
"use client";

import { useState } from "react";
import { Bot, Send, Code2, Bug, Sparkles, Plus } from "lucide-react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendMessage() {
    const question = input.trim();

    if (!question || loading) return;

    const newMessages: Message[] = [
      ...messages,
      { role: "user", content: question }
    ];

    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: newMessages
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erreur de connexion.");
      }

      setMessages([
        ...newMessages,
        {
          role: "assistant",
          content: data.reply
        }
      ]);
    } catch (error) {
      setMessages([
        ...newMessages,
        {
          role: "assistant",
          content: error instanceof Error
            ? "Erreur : " + error.message
            : "Impossible de contacter l'IA."
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">
          ROBLOX <span>AI</span>
        </div>

        <button className="new-chat" onClick={() => setMessages([])}>
          <Plus size={17} /> Nouveau chat
        </button>

        <p className="sidebar-label">TON ASSISTANT</p>
        <div className="history">🎮 Roblox Assistant</div>
        <div className="history">💻 Scripts Luau</div>
        <div className="history">🛠️ Aide au développement</div>
      </aside>

      <main className="main">
        <header className="topbar">
          <Bot size={20} /> Roblox AI Assistant
        </header>

        <section className="chat">
          {messages.length === 0 ? (
            <div className="welcome">
              <h1>
                Salut, <span className="purple">développeur !</span>
              </h1>
              <p>
                Ton assistant intelligent spécialisé Roblox.
                <br />
                Que veux-tu créer aujourd'hui ?
              </p>

              <div className="tools">
                <button className="tool" onClick={() => setInput("Crée un système de sprint Roblox")}>
                  <Code2 size={17} /> Générer un script
                </button>

                <button className="tool" onClick={() => setInput("Aide-moi à corriger ce script Luau")}>
                  <Bug size={17} /> Corriger du code
                </button>

                <button className="tool" onClick={() => setInput("Donne-moi une idée de jeu Roblox")}>
                  <Sparkles size={17} /> Idée de jeu
                </button>
              </div>
            </div>
          ) : (
            <div className="messages">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`message ${message.role}`}
                >
                  {message.content}
                </div>
              ))}

              {loading && (
                <div className="message">
                  🤖 Roblox AI réfléchit...
                </div>
              )}
            </div>
          )}

          <form
            className="composer"
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage();
            }}
          >
            <textarea
              placeholder="Demande quelque chose à Roblox AI..."
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  sendMessage();
                }
              }}
            />

            <button className="send" type="submit" disabled={loading}>
              <Send size={19} />
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}

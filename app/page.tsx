"use client";

import {
  useEffect,
  useRef,
  useState,
  Children,
  isValidElement,
  type ReactNode
} from "react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";

import {
  Bot,
  Send,
  Code2,
  Bug,
  Sparkles,
  Plus,
  Copy,
  Check,
  User
} from "lucide-react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

// BLOC DE CODE AVEC BOUTON COPIER
function CodeBlock({ children }: { children: ReactNode }) {
  const codeRef = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);

  const child = Children.toArray(children).find(isValidElement);

  const props = child && isValidElement(child)
    ? child.props as {
        className?: string;
        children?: ReactNode;
      }
    : undefined;

  const language =
    props?.className?.replace("language-", "") || "code";

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(
        codeRef.current?.textContent || ""
      );

      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      alert("Impossible de copier le code.");
    }
  }

  return (
    <div className="code-block">
      <div className="code-header">
        <span className="code-language">
          {language.toUpperCase()}
        </span>

        <button
          className="copy-button"
          onClick={copyCode}
          type="button"
        >
          {copied ? <Check size={15} /> : <Copy size={15} />}
          {copied ? "Copié !" : "Copier le code"}
        </button>
      </div>

      <pre ref={codeRef}>
        <code className={props?.className}>
          {props?.children}
        </code>
      </pre>
    </div>
  );
}

// AFFICHAGE MARKDOWN
function MarkdownMessage({ content }: { content: string }) {
  return (
    <div className="markdown-content">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{
          pre: ({ children }) => (
            <CodeBlock>{children}</CodeBlock>
          ),

          code: ({ className, children }) =>
            className ? (
              <code className={className}>{children}</code>
            ) : (
              <code className="inline-code">{children}</code>
            )
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

// MESSAGE DE L'ASSISTANT
function AssistantMessage({ content }: { content: string }) {
  const [copied, setCopied] = useState(false);

  async function copyAnswer() {
    try {
      await navigator.clipboard.writeText(content);

      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      alert("Impossible de copier la réponse.");
    }
  }

  return (
    <div className="assistant-message">
      <MarkdownMessage content={content} />

      <button
        className="answer-copy"
        onClick={copyAnswer}
        type="button"
      >
        {copied ? <Check size={15} /> : <Copy size={15} />}
        {copied ? "Réponse copiée" : "Copier la réponse"}
      </button>
    </div>
  );
}

// APPLICATION PRINCIPALE
export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);

  // DEFILEMENT AUTOMATIQUE
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, loading]);

  // ENVOYER UN MESSAGE
  async function sendMessage() {
    const question = input.trim();

    if (!question || loading) return;

    const newMessages: Message[] = [
      ...messages,
      {
        role: "user",
        content: question
      }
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
        throw new Error(
          data.error || "Erreur de connexion."
        );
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
          content:
            error instanceof Error
              ? "Erreur : " + error.message
              : "Impossible de contacter l'IA."
        }
      ]);

    } finally {
      setLoading(false);
    }
  }

  // INTERFACE
  return (
    <div className="app">

      <aside className="sidebar">

        <div className="logo">
          ROBLOX <span>AI</span>
        </div>

        <button
          className="new-chat"
          onClick={() => {
            setMessages([]);
            setInput("");
          }}
          type="button"
        >
          <Plus size={17} />
          Nouveau chat
        </button>

        <p className="sidebar-label">
          TON ASSISTANT
        </p>

        <div className="history">
          🎮 Roblox Assistant
        </div>

        <div className="history">
          💻 Scripts Luau
        </div>

        <div className="history">
          🛠️ Aide au développement
        </div>

        <div className="sidebar-bottom">
          <div className="profile-icon">
            <Bot size={19} />
          </div>

          <div>
            <strong>Roblox AI</strong>
            <span>Créé par Maître 101</span>
          </div>
        </div>

      </aside>

      <main className="main">

        <header className="topbar">
          <Bot size={21} />
          <span>Roblox AI Assistant</span>

          <span className="online-indicator">
            ● En ligne
          </span>
        </header>

        <section className="chat">

          {messages.length === 0 ? (

            <div className="welcome">

              <div className="welcome-icon">
                <Bot size={34} />
                <Sparkles size={17} />
              </div>

              <h1>
                Salut, <span className="purple">développeur !</span>
              </h1>

              <p>
                Ton assistant intelligent spécialisé Roblox.
                <br />
                Que veux-tu créer aujourd'hui ?
              </p>

              <div className="tools">

                <button
                  className="tool"
                  onClick={() =>
                    setInput("Crée un système de sprint Roblox")
                  }
                  type="button"
                >
                  <Code2 size={17} />
                  Générer un script
                </button>

                <button
                  className="tool"
                  onClick={() =>
                    setInput("Aide-moi à corriger ce script Luau")
                  }
                  type="button"
                >
                  <Bug size={17} />
                  Corriger du code
                </button>

                <button
                  className="tool"
                  onClick={() =>
                    setInput("Donne-moi une idée de jeu Roblox")
                  }
                  type="button"
                >
                  <Sparkles size={17} />
                  Idée de jeu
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

                  <div className="message-avatar">
                    {message.role === "assistant" ? (
                      <Bot size={19} />
                    ) : (
                      <User size={18} />
                    )}
                  </div>

                  <div className="message-body">

                    <div className="message-author">
                      {message.role === "assistant"
                        ? "Roblox AI"
                        : "Toi"}
                    </div>

                    {message.role === "assistant" ? (

                      <AssistantMessage
                        content={message.content}
                      />

                    ) : (

                      <div className="user-content">
                        {message.content}
                      </div>

                    )}

                  </div>
                </div>

              ))}

              {loading && (

                <div className="message assistant">

                  <div className="message-avatar">
                    <Bot size={19} />
                  </div>

                  <div className="message-body">

                    <div className="message-author">
                      Roblox AI
                    </div>

                    <div className="thinking">
                      <span />
                      <span />
                      <span />

                      <small>
                        Roblox AI réfléchit...
                      </small>
                    </div>

                  </div>
                </div>

              )}

              <div ref={bottomRef} />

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
              onChange={(event) =>
                setInput(event.target.value)
              }
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  !event.shiftKey
                ) {
                  event.preventDefault();
                  sendMessage();
                }
              }}
              rows={1}
            />

            <button
              className="send"
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Envoyer"
            >
              <Send size={19} />
            </button>

          </form>

          <p className="disclaimer">
            Roblox AI peut faire des erreurs.
            Vérifie les scripts avant de les utiliser dans ton jeu.
          </p>

        </section>
      </main>
    </div>
  );
}

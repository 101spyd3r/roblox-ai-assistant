"use client";

import {
  useEffect,
  useRef,
  useState,
  Children,
  isValidElement,
  type ReactNode,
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
  User,
  Trash2,
  MessageSquare,
} from "lucide-react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

type Conversation = {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: number;
};

const STORAGE_KEY = "roblox-ai-conversations-v2";

// BLOC DE CODE AVEC BOUTON COPIER
function CodeBlock({ children }: { children: ReactNode }) {
  const codeRef = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);

  const child = Children.toArray(children).find(isValidElement);

  const props = child && isValidElement(child)
    ? (child.props as {
        className?: string;
        children?: ReactNode;
      })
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
          {props?.children ?? children}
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

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      alert("Impossible de copier le message.");
    }
  }

  return (
    <div className="assistant-message">
      <div className="message-avatar assistant-avatar">
        <Bot size={19} />
      </div>

      <div className="message-content">
        <div className="message-author">Roblox AI Assistant</div>

        <MarkdownMessage content={content} />

        <button
          className="message-copy"
          type="button"
          onClick={copyMessage}
          title="Copier la réponse"
        >
          {copied ? <Check size={15} /> : <Copy size={15} />}
          {copied ? "Copié" : "Copier"}
        </button>
      </div>
    </div>
  );
}

// MESSAGE DE L'UTILISATEUR
function UserMessage({ content }: { content: string }) {
  return (
    <div className="user-message">
      <div className="message-avatar user-avatar">
        <User size={18} />
      </div>

      <div className="message-content">
        <div className="message-author">Vous</div>
        <div className="user-text">{content}</div>
      </div>
    </div>
  );
}

// PAGE PRINCIPALE
export default function Home() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const activeConversation = conversations.find(
    (conversation) => conversation.id === activeId
  );

  const messages = activeConversation?.messages ?? [];

  // CHARGER LES CONVERSATIONS SAUVEGARDÉES
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          setConversations(parsed);
        }
      }
    } catch (error) {
      console.error("Erreur de chargement des conversations :", error);
    }

    setHydrated(true);
  }, []);

  // SAUVEGARDER LES CONVERSATIONS
  useEffect(() => {
    if (!hydrated) return;

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(conversations)
    );
  }, [conversations, hydrated]);

  // SCROLL VERS LE DERNIER MESSAGE
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  // NOUVELLE CONVERSATION
  function newChat() {
    setActiveId(null);
    setInput("");
    textareaRef.current?.focus();
  }

  // OUVRIR UNE CONVERSATION
  function openConversation(id: string) {
    setActiveId(id);
    setInput("");
  }

  // SUPPRIMER UNE CONVERSATION
  function deleteConversation(
    event: React.MouseEvent<HTMLButtonElement>,
    id: string
  ) {
    event.stopPropagation();

    setConversations((previous) =>
      previous.filter((conversation) => conversation.id !== id)
    );

    if (activeId === id) {
      setActiveId(null);
    }
  }

  // ENVOYER UN MESSAGE
  async function sendMessage() {
    const text = input.trim();

    if (!text || loading) return;

    const conversationId = activeId ?? crypto.randomUUID();

    const userMessage: Message = {
      role: "user",
      content: text,
    };

    const newMessages = [...messages, userMessage];

    const conversationTitle =
      text.length > 35 ? text.slice(0, 35) + "..." : text;

    const updatedConversation: Conversation = {
      id: conversationId,
      title: activeConversation?.title || conversationTitle,
      messages: newMessages,
      updatedAt: Date.now(),
    };

    setActiveId(conversationId);
    setInput("");
    setLoading(true);

    setConversations((previous) => {
      const exists = previous.some(
        (conversation) => conversation.id === conversationId
      );

      if (exists) {
        return previous.map((conversation) =>
          conversation.id === conversationId
            ? updatedConversation
            : conversation
        );
      }

      return [updatedConversation, ...previous];
    });

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: newMessages,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const errorMessage =
          typeof data?.error === "string"
            ? data.error
            : typeof data?.error?.message === "string"
              ? data.error.message
              : "Une erreur est survenue. Réessaie.";

        throw new Error(errorMessage);
      }

      const assistantContent =
        typeof data?.reply === "string"
          ? data.reply
          : typeof data?.message === "string"
            ? data.message
            : null;

      if (!assistantContent) {
        throw new Error(
          "La réponse de l'IA est vide ou dans un format inattendu."
        );
      }

      const assistantMessage: Message = {
        role: "assistant",
        content: assistantContent,
      };

      const finalMessages = [
        ...newMessages,
        assistantMessage,
      ];

      setConversations((previous) =>
        previous.map((conversation) =>
          conversation.id === conversationId
            ? {
                ...conversation,
                messages: finalMessages,
                updatedAt: Date.now(),
              }
            : conversation
        )
      );
    } catch (error) {
      const errorText =
        error instanceof Error
          ? error.message
          : "Une erreur inconnue est survenue.";

      const errorMessage: Message = {
        role: "assistant",
        content: `**Erreur :** ${errorText}`,
      };

      setConversations((previous) =>
        previous.map((conversation) =>
          conversation.id === conversationId
            ? {
                ...conversation,
                messages: [...newMessages, errorMessage],
                updatedAt: Date.now(),
              }
            : conversation
        )
      );
    } finally {
      setLoading(false);
      textareaRef.current?.focus();
    }
  }

  // ENVOI AVEC LA TOUCHE ENTRÉE
  function handleKeyDown(
    event: React.KeyboardEvent<HTMLTextAreaElement>
  ) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  }

  // AFFICHAGE DE L'ACCUEIL
  const showWelcome = messages.length === 0;

  return (
    <main className="app-container">
      {/* BARRE LATÉRALE */}
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="brand">
            <div className="brand-icon">
              <Bot size={23} />
            </div>

            <div className="brand-text">
              <span className="brand-name">Roblox AI</span>
              <span className="brand-version">ASSISTANT</span>
            </div>
          </div>

          <button
            className="new-chat-button"
            onClick={newChat}
            type="button"
          >
            <Plus size={18} />
            Nouvelle conversation
          </button>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-label">
            <MessageSquare size={14} />
            HISTORIQUE
          </div>

          <div className="conversation-list">
            {conversations.length === 0 ? (
              <div className="empty-history">
                Aucune conversation pour le moment.
              </div>
            ) : (
              conversations
                .slice()
                .sort((a, b) => b.updatedAt - a.updatedAt)
                .map((conversation) => (
                  <div
                    key={conversation.id}
                    className={`history-item ${
                      activeId === conversation.id ? "active" : ""
                    }`}
                    onClick={() => openConversation(conversation.id)}
                  >
                    <MessageSquare size={16} />

                    <span className="history-title">
                      {conversation.title}
                    </span>

                    <button
                      className="delete-chat"
                      type="button"
                      title="Supprimer"
                      onClick={(event) =>
                        deleteConversation(event, conversation.id)
                      }
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))
            )}
          </div>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-profile">
            <div className="profile-icon">
              <Bot size={19} />
            </div>

            <div>
              <div className="profile-name">Maître 101</div>
              <div className="profile-status">Roblox AI Assistant</div>
            </div>
          </div>
        </div>
      </aside>

      {/* ZONE PRINCIPALE */}
      <section className="main-panel">
        {/* BARRE DU HAUT */}
        <header className="topbar">
          <div className="topbar-title">
            <span>Roblox AI Assistant</span>
            <span className="topbar-separator">/</span>
            <span className="topbar-current">
              {showWelcome
                ? "Nouvelle conversation"
                : activeConversation?.title || "Conversation"}
            </span>
          </div>

          <div className="online-status">
            <span className="online-dot" />
            Assistant disponible
          </div>
        </header>

        {/* CONTENU DE LA CONVERSATION */}
        <div className="chat-scroll-area">
          {showWelcome ? (
            <div className="welcome-screen">
              <div className="welcome-icon">
                <Bot size={34} />
              </div>

              <h1>
                Ton assistant <span>Roblox</span>
              </h1>

              <p className="welcome-description">
                Pose tes questions, développe tes jeux et améliore
                tes scripts avec ton assistant Roblox.
              </p>

              <div className="suggestion-grid">
                <button
                  className="suggestion-card"
                  type="button"
                  onClick={() =>
                    setInput("Explique-moi comment fonctionne Roblox Studio.")
                  }
                >
                  <div className="suggestion-icon purple">
                    <Code2 size={20} />
                  </div>

                  <div>
                    <strong>Développement Luau</strong>
                    <span>Créer et comprendre des scripts Roblox.</span>
                  </div>
                </button>

                <button
                  className="suggestion-card"
                  type="button"
                  onClick={() =>
                    setInput("Aide-moi à corriger une erreur dans mon script Roblox.")
                  }
                >
                  <div className="suggestion-icon orange">
                    <Bug size={20} />
                  </div>

                  <div>
                    <strong>Corriger un script</strong>
                    <span>Comprendre et résoudre tes erreurs.</span>
                  </div>
                </button>

                <button
                  className="suggestion-card"
                  type="button"
                  onClick={() =>
                    setInput("Donne-moi une idée de jeu Roblox originale.")
                  }
                >
                  <div className="suggestion-icon blue">
                    <Sparkles size={20} />
                  </div>

                  <div>
                    <strong>Créer un jeu</strong>
                    <span>Imaginer des mécaniques et des systèmes.</span>
                  </div>
                </button>

                <button
                  className="suggestion-card"
                  type="button"
                  onClick={() =>
                    setInput("Explique-moi les dernières nouveautés Roblox.")
                  }
                >
                  <div className="suggestion-icon green">
                    <Bot size={20} />
                  </div>

                  <div>
                    <strong>Actualités Roblox</strong>
                    <span>Découvrir les nouveautés et fonctionnalités.</span>
                  </div>
                </button>
              </div>
            </div>
          ) : (
            <div className="messages-container">
              {messages.map((message, index) => (
                <div key={`${activeId}-${index}`}>
                  {message.role === "user" ? (
                    <UserMessage content={message.content} />
                  ) : (
                    <AssistantMessage content={message.content} />
                  )}
                </div>
              ))}

              {loading && (
                <div className="assistant-message loading-message">
                  <div className="message-avatar assistant-avatar">
                    <Bot size={19} />
                  </div>

                  <div className="message-content">
                    <div className="message-author">
                      Roblox AI Assistant
                    </div>

                    <div className="typing-indicator">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* ZONE DE SAISIE */}
        <div className="composer-area">
          <div className="composer">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Pose une question sur Roblox..."
              rows={1}
              disabled={loading}
            />

            <button
              className="send-button"
              type="button"
              onClick={sendMessage}
              disabled={!input.trim() || loading}
              title="Envoyer"
            >
              <Send size={19} />
            </button>
          </div>

          <p className="composer-footer">
            Roblox AI Assistant · Créé par Maître 101 ·
            Vérifie les informations importantes avant de les utiliser.
          </p>
        </div>
      </section>
    </main>
  );
}

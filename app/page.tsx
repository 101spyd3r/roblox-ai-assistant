
{"language":"tsx"}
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
  User,
  Trash2,
  MessageSquare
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
            <CodeBlock>{children}

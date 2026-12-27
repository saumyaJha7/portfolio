import { useEffect, useRef, useState } from "react";
import { Send, Sparkles, Square } from "lucide-react";
import { questionLimit, sessionLimit, type Message } from "@/lib/chat";
import { faqFor, questions } from "@/lib/faq";
import { ServiceError, streamAnswer } from "./stream";
import "./ask.css";

type FAQ = (typeof questions)[number];

export default function Ask() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState<{ question: string; answer: string }>();
  const [error, setError] = useState("");
  const active = useRef<AbortController | null>(null);
  const log = useRef<HTMLDivElement>(null);
  const follow = useRef(true);
  const full = messages.length >= sessionLimit;

  useEffect(
    () => () => {
      active.current?.abort();
      active.current = null;
    },
    [],
  );
  useEffect(() => {
    const el = log.current!;
    if (!messages.length && !pending && !error) el.scrollTop = 0;
    else if (follow.current) el.scrollTop = el.scrollHeight;
  }, [messages, pending, error]);
  useEffect(() => {
    const el = log.current!;
    const observer = new ResizeObserver(() => {
      if (follow.current && el.querySelector(".turn")) el.scrollTop = el.scrollHeight;
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  async function send(text: string, choice?: FAQ) {
    const content = text.trim();
    if (!content || full || active.current) return;
    const turns: Message[] = [...messages, { role: "user", content }];
    setError("");
    setInput("");
    follow.current = true;
    const match = choice ?? faqFor(content);
    if (match) {
      setMessages([...turns, { role: "assistant", content: match.answer }]);
      return;
    }

    const request = new AbortController();
    active.current = request;
    setPending({ question: content, answer: "" });
    try {
      const answer = await streamAnswer(
        turns,
        AbortSignal.any([request.signal, AbortSignal.timeout(32000)]),
        (partial) => {
          if (active.current === request) setPending({ question: content, answer: partial });
        },
      );
      if (active.current === request) setMessages([...turns, { role: "assistant", content: answer }]);
    } catch (e) {
      if (active.current !== request) return;
      setInput(content);
      setError(
        request.signal.aborted
          ? "Reply stopped."
          : e instanceof ServiceError
            ? e.message
            : "The reply was interrupted. Send again or choose a suggested question.",
      );
    } finally {
      if (active.current === request) {
        active.current = null;
        setPending(undefined);
      }
    }
  }

  return (
    <div className="chat">
      <div
        ref={log}
        className="transcript"
        tabIndex={0}
        role="region"
        aria-label="Chat history"
        onScroll={(e) => {
          const el = e.currentTarget;
          follow.current = el.scrollHeight - el.clientHeight - el.scrollTop < 70;
        }}
      >
        <div className="conversation">
          <h2>
            <Sparkles size={20} />
            Ask me about Saumya
          </h2>
          <div className="questions">
            {questions.map((q) => (
              <button disabled={!!pending || full} key={q.id} onClick={() => send(q.question, q)}>
                {q.question}
              </button>
            ))}
          </div>
          <div role="log" aria-label="Conversation">
            {messages.map((m, i) => (
              <p key={i} className={"turn " + m.role}>
                <span className="sr-only">{m.role === "user" ? "You" : "Ask Me"} — </span>
                {m.content}
              </p>
            ))}
          </div>
          {pending && (
            <>
              <p className="turn user">{pending.question}</p>
              <p className="turn assistant busy">{pending.answer || "Thinking…"}</p>
              <span role="status" className="sr-only">
                Generating answer
              </span>
            </>
          )}
          {error && (
            <p className="chat-error" role="alert">
              {error}
            </p>
          )}
          {full && (
            <div role="status" className="chat-error">
              You’ve reached 20 questions in this chat.
              <button
                onClick={() => {
                  setMessages([]);
                  setInput("");
                  setError("");
                }}
              >
                Start a new chat
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="composer">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!pending) void send(input);
          }}
        >
          <input
            data-focus
            placeholder="Type a message…"
            aria-label="Ask about Saumya"
            autoComplete="off"
            maxLength={questionLimit}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            enterKeyHint="send"
            readOnly={!!pending}
            disabled={full}
          />
          {pending ? (
            <button type="button" key="stop" title="Stop reply" onClick={() => active.current?.abort()}>
              <Square size={14} fill="currentColor" />
            </button>
          ) : (
            <button key="send" title="Send question" disabled={full || !input.trim()}>
              <Send size={18} />
            </button>
          )}
        </form>
        <p>
          {input.length > questionLimit - 100
            ? input.length + " / " + questionLimit + " characters"
            : "Custom questions use Gemini or Groq. Closing clears this chat."}
        </p>
      </div>
    </div>
  );
}

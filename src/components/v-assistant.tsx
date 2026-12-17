import { useEffect, useRef, useState } from "react";
import { useHydrated } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import type { UIMessage } from "ai";
import { ArrowRight, Mic, MicOff, PhoneOff, X } from "lucide-react";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { askAssistant } from "@/lib/assistant.functions";
import { useLiveVoice, type LiveEvent } from "@/hooks/use-live-voice";

function Mascot({ mini = false }: { mini?: boolean }) {
  return (
    <span className={`v-mascot${mini ? " mini" : ""}`} aria-hidden="true">
      <span className="v-letter">V</span>
      <span className="v-eyes">
        <i />
        <i />
      </span>
    </span>
  );
}

const greeting: UIMessage = {
  id: "welcome",
  role: "assistant",
  parts: [
    {
      type: "text",
      text: "Hello, I’m V, your Vin Vinto AI assistant. I can help with cleaning, pest control and planning your booking. What does your space need?",
    },
  ],
};

export function VAssistant() {
  const hydrated = useHydrated();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<UIMessage[]>([greeting]);
  const [chatError, setChatError] = useState("");
  const [captions, setCaptions] = useState<
    { speaker: string; text: string; start: number; end: number }[]
  >([]);
  const [voiceFeedback, setVoiceFeedback] = useState("");
  const [seconds, setSeconds] = useState<number | null>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const send = useServerFn(askAssistant);
  const mutation = useMutation({ mutationFn: send });
  const busy = mutation.isPending;
  const voice = useLiveVoice({
    onEvent(event: LiveEvent) {
      if (
        event.type === "session.input_transcript.delta" ||
        event.type === "session.output_transcript.delta"
      ) {
        const text = event["delta"];
        if (typeof text !== "string") return;
        const speaker = event.type === "session.input_transcript.delta" ? "You" : "V";
        const start = typeof event["start_ms"] === "number" ? event["start_ms"] : 0;
        const end = typeof event["end_ms"] === "number" ? event["end_ms"] : start;
        setCaptions((rows) => {
          const match = rows.findIndex(
            (row) => row.speaker === speaker && start <= row.end + 500 && end >= row.start,
          );
          if (match < 0) return [...rows, { speaker, text, start, end }].slice(-20);
          return rows.map((row, index) =>
            index === match
              ? {
                  ...row,
                  text: row.text + text,
                  start: Math.min(row.start, start),
                  end: Math.max(row.end, end),
                }
              : row,
          );
        });
      }
      if (event.type === "app.greeting.error")
        setVoiceFeedback(event.error?.message ?? "The opening greeting could not be confirmed.");
      if (event.type === "session.usage.updated" || event.type === "session.closed") {
        const value = event.usage?.seconds;
        if (typeof value === "number" && Number.isFinite(value) && value >= 0)
          setSeconds(Math.max(15, value));
      }
    },
  });
  const activeCall =
    voice.status === "connecting" || voice.status === "connected" || voice.status === "stopping";
  useEffect(() => {
    if (open && !busy) textarea.current?.focus();
  }, [open, busy]);
  function closeChat() {
    voice.stop();
    setOpen(false);
    launcher.current?.focus();
  }
  async function sendQuestion(text: string) {
    const question = text.trim();
    if (!question || busy || activeCall) return;
    const user: UIMessage = {
      id: crypto.randomUUID(),
      role: "user",
      parts: [{ type: "text", text: question }],
    };
    const next = [...messages, user];
    setMessages(next);
    setInput("");
    setChatError("");
    textarea.current?.focus();
    try {
      const result = await mutation.mutateAsync({
        data: {
          messages: next.slice(-12).map((message) => ({
            role: message.role === "user" ? "user" : "assistant",
            content: message.parts
              .flatMap((part) => (part.type === "text" ? [part.text] : []))
              .join("\n"),
          })),
        },
      });
      if (result.error) {
        setChatError(result.text);
        setMessages(messages);
        setInput(question);
        return;
      }
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          parts: [{ type: "text", text: result.text }],
        },
      ]);
    } catch {
      setChatError("V couldn’t reply. Your question is still here; please try again later.");
      setMessages(messages);
      setInput(question);
    }
  }
  return (
    <div className="chat-container">
      <div
        className="chat-panel"
        role="dialog"
        aria-label="Vin Vinto service assistant"
        hidden={!open}
        style={!open ? { display: "none" } : undefined}
        onKeyDown={(event) => {
          if (event.key === "Escape") closeChat();
        }}
      >
        <div className="chat-heading">
          <Mascot mini />
          <div>
            <strong>Meet V</strong>
            <small>Your AI service assistant</small>
          </div>
          <button onClick={closeChat} aria-label="Close chat">
            <X size={18} />
          </button>
        </div>
        <small className="chat-disclaimer">
          AI guidance, not a live team member. Chat lasts for this visit. Please keep personal
          details in the booking form.
        </small>
        <Conversation className="v-conversation" aria-label="Conversation with V">
          <ConversationContent className="v-conversation-content">
            {messages.map((message) => (
              <Message key={message.id} from={message.role}>
                <MessageContent>
                  {message.parts.map((part, index) =>
                    part.type === "text" ? (
                      <MessageResponse key={index}>{part.text}</MessageResponse>
                    ) : null,
                  )}
                </MessageContent>
              </Message>
            ))}
            {busy && (
              <div role="status">
                <Shimmer>V is thinking…</Shimmer>
              </div>
            )}
          </ConversationContent>
          <ConversationScrollButton />
        </Conversation>
        {messages.length === 1 && (
          <div className="v-suggestions">
            {["Explore services", "Fumigation pricing"].map((question) => (
              <button
                key={question}
                disabled={busy || activeCall}
                onClick={() => void sendQuestion(question)}
              >
                {question}
              </button>
            ))}
          </div>
        )}
        {chatError && (
          <p className="v-error" role="alert">
            {chatError}
          </p>
        )}
        <PromptInput
          className="v-composer"
          onSubmit={async ({ text }) => {
            await sendQuestion(text);
          }}
        >
          <PromptInputTextarea
            ref={textarea}
            aria-label="Ask V a question"
            placeholder="Ask about your space…"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            maxLength={1600}
            disabled={activeCall}
          />
          <PromptInputFooter className="v-composer-footer">
            <small>English · Kiswahili</small>
            <PromptInputSubmit
              aria-label="Send message"
              status={busy ? "submitted" : "ready"}
              disabled={busy || activeCall || !input.trim()}
            />
          </PromptInputFooter>
        </PromptInput>
        <div className="v-voice">
          <div className="v-voice-controls">
            {!activeCall ? (
              <button
                disabled={busy}
                onClick={() => {
                  setCaptions([]);
                  setVoiceFeedback("");
                  setSeconds(null);
                  voice.start();
                }}
              >
                <Mic size={14} />
                Talk to V
              </button>
            ) : (
              <>
                <button disabled={voice.status === "stopping"} onClick={voice.stop}>
                  <PhoneOff size={14} />
                  End call
                </button>
                <button
                  className="secondary"
                  disabled={voice.status !== "connected"}
                  onClick={() => voice.setMuted(!voice.muted)}
                >
                  {voice.muted ? <MicOff size={14} /> : <Mic size={14} />}
                  {voice.muted ? "Unmute" : "Mute"}
                </button>
              </>
            )}
            {voice.playbackBlocked && <button onClick={voice.resumePlayback}>Play voice</button>}
          </div>
          <p className="v-voice-status" role="status">
            {voice.status === "idle"
              ? "Voice uses your microphone only when you start."
              : voice.status === "connecting"
                ? "Connecting voice…"
                : voice.status === "connected"
                  ? "Voice connected — you can speak."
                  : voice.status === "stopping"
                    ? "Ending call…"
                    : "Call ended."}
            {seconds !== null && ` · ${seconds}s voice usage`}
            {voice.finalized === false && " · Final usage unconfirmed"}
          </p>
          <audio ref={voice.audioRef} controls aria-label="V voice playback" />
          {captions.length > 0 && (
            <p className="v-voice-caption" aria-live="polite">
              {captions.slice(-2).map((row, index) => (
                <span key={index}>
                  <strong>{row.speaker}: </strong>
                  {row.text}
                  <br />
                </span>
              ))}
            </p>
          )}
          {(voice.error || voiceFeedback) && (
            <p role="alert" className="v-error">
              {voice.error || voiceFeedback}
            </p>
          )}
        </div>
        <a href="#booking" className="chat-book" onClick={closeChat}>
          Request a booking <ArrowRight size={16} />
        </a>
      </div>
      {hydrated && (
        <button
          ref={launcher}
          className="chat-launch"
          onClick={() => (open ? closeChat() : setOpen(true))}
          aria-expanded={open}
          aria-label={open ? "Hide service assistant" : "Open service assistant"}
        >
          <span className="chat-label">
            Ask V<small>Text or talk with me</small>
          </span>
          <Mascot />
        </button>
      )}
    </div>
  );
}

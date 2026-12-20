"use client";

import { useEffect, useRef, useState } from "react";
import "./SupportAgentWidget.css";

interface Msg { role: "user" | "agent"; text: string; suggestions?: string[] }
interface AgentResponse { reply: string; intent: string; escalate: boolean; suggestions: string[] }

export default function SupportAgentWidget() {
  const [open, setOpen] = useState(false);
  const [voiceMode, setVoiceMode] = useState(false);
  const [listening, setListening] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      role: "agent",
      text: "আসসালামু আলাইকুম! আমি Delta Software LTD-এর AI সাপোর্ট এজেন্ট। কীভাবে সাহায্য করতে পারি?",
      suggestions: ["নতুন সংযোগ নিতে চাই", "প্যাকেজ কী কী আছে?", "ইন্টারনেট চলছে না"],
    },
  ]);
  const recognitionRef = useRef<any>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [msgs, open]);

  async function send(text: string) {
    const clean = text.trim();
    if (!clean || busy) return;
    setMsgs((m) => [...m, { role: "user", text: clean }]);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: clean, channel: voiceMode ? "voice" : "chat" }),
      });
      const data: AgentResponse = await res.json();
      setMsgs((m) => [...m, { role: "agent", text: data.reply, suggestions: data.suggestions }]);
      if (data.escalate) {
        await fetch("/api/tickets", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ channel: voiceMode ? "voice" : "chat", issue: clean, intent: data.intent }),
        });
      }
      if (voiceMode && "speechSynthesis" in window) {
        const u = new SpeechSynthesisUtterance(data.reply);
        u.lang = "bn-BD";
        window.speechSynthesis.speak(u);
      }
    } catch {
      setMsgs((m) => [...m, { role: "agent", text: "দুঃখিত, সংযোগে সমস্যা হচ্ছে। 01719394430 নম্বরে কল করুন।" }]);
    } finally {
      setBusy(false);
    }
  }

  function toggleListening() {
    const SR = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition;
    if (!SR) {
      setMsgs((m) => [...m, { role: "agent", text: "এই ব্রাউজারে ভয়েস সাপোর্ট নেই। অনুগ্রহ করে Chrome ব্যবহার করুন অথবা টাইপ করুন।" }]);
      return;
    }
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    const rec = new SR();
    recognitionRef.current = rec;
    rec.lang = "bn-BD";
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onresult = (e: any) => {
      const said = e.results[0][0].transcript;
      void send(said);
    };
    rec.start();
  }

  return (
    <>
      {!open && (
        <button className="fab" onClick={() => setOpen(true)} aria-label="AI সাপোর্ট চ্যাট খুলুন">
          💬 AI সাপোর্ট
        </button>
      )}
      {open && (
        <div className="widget" role="dialog" aria-label="AI কাস্টমার সাপোর্ট">
          <div className="widget-head">
            <strong>Delta AI সাপোর্ট এজেন্ট</strong>
            <div className="head-btns">
              <button className={voiceMode ? "chip on" : "chip"} onClick={() => setVoiceMode((v) => !v)} title="ভয়েস মোড">
                🎙 ভয়েস {voiceMode ? "ON" : "OFF"}
              </button>
              <button className="chip" onClick={() => setOpen(false)} aria-label="বন্ধ করুন">✕</button>
            </div>
          </div>
          <div className="msg-list" ref={listRef}>
            {msgs.map((m, i) => (
              <div key={i} className={m.role === "user" ? "msg user" : "msg agent"}>
                <span>{m.text}</span>
                {m.suggestions && m.suggestions.length > 0 && (
                  <div className="sugg">
                    {m.suggestions.map((s) => (
                      <button key={s} onClick={() => void send(s)}>{s}</button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {busy && <div className="msg agent"><span>টাইপ করছি…</span></div>}
          </div>
          <form
            className="input-row"
            onSubmit={(e) => { e.preventDefault(); void send(input); }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="আপনার প্রশ্ন লিখুন…"
              aria-label="মেসেজ"
            />
            <button type="button" className={listening ? "mic listening" : "mic"} onClick={toggleListening} aria-label="ভয়েস ইনপুট">
              🎙
            </button>
            <button type="submit" disabled={busy}>পাঠান</button>
          </form>
        </div>
      )}
    </>
  );
}

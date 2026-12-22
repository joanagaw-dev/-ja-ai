"use client";

import { useRef, useState } from "react";
import {
  MessageSquare, House, Boxes, Bot, Clapperboard, Folder, ChartNoAxesColumn,
  Settings, LogOut, Sun, Bell, Paperclip, Mic, Send, Plus, Menu, X, ChevronRight, AudioLines, Volume2, VolumeX, Square, Sparkles
} from "lucide-react";

const projects = [
  { name: "JA Academy Intelligence", color: "blue" },
  { name: "ABAY GLOBAL AI BUSINESS", color: "green" },
  { name: "ETHIO AFRICA ERP", color: "purple" },
];

const items = [
  { label: "Dashboard", icon: House },
  { label: "AI Workspace", icon: Boxes, arrow: true },
  { label: "Agent Center", icon: Bot, arrow: true },
  { label: "Creator Studio", icon: Clapperboard, arrow: true },
  { label: "My Projects", icon: Folder, arrow: true },
  { label: "Analytics", icon: ChartNoAxesColumn },
  { label: "Settings", icon: Settings, arrow: true },
];

export default function Home() {
  const [active, setActive] = useState("New Chat");
  const [prompt, setPrompt] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [voiceState, setVoiceState] = useState("idle");
  const [voiceNotice, setVoiceNotice] = useState("Start JA Robot to begin. Browser speech support varies by device.");
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [messages, setMessages] = useState<Array<{role: string; content: string}>>([]);
  const recognitionRef = useRef<any>(null);

  function speak(text: string, after?: () => void) {
    if (!voiceEnabled || !("speechSynthesis" in window)) { if (after) after(); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = /[ሀ-ፐ]/.test(text) ? "am-ET" : (navigator.language || "en-US");
    utterance.rate = 1;
    const voices = window.speechSynthesis.getVoices();
    const sameLanguage = voices.filter(v => v.lang.toLowerCase().startsWith(utterance.lang.toLowerCase().split("-")[0]));
    const male = sameLanguage.find(v => /male|david|mark|alex|daniel|george/i.test(v.name));
    if (male) utterance.voice = male;
    utterance.onstart = () => setVoiceState("speaking");
    utterance.onend = () => { setVoiceState("idle"); if (after) after(); };
    utterance.onerror = () => { setVoiceState("idle"); setVoiceNotice("Speech playback is not available on this device."); };
    window.speechSynthesis.speak(utterance);
  }

  async function sendVoiceMessage(text: string) {
    const clean = text.trim();
    if (!clean) return;
    setPrompt("");
    setMessages(previous => [...previous, { role: "user", content: clean }]);
    setVoiceState("thinking");
    const base = process.env.NEXT_PUBLIC_JA_API_URL;
    if (!base) {
      const note = "JA Robot ዝግጁ ነው፣ ግን የAI Backend ገና አልተገናኘም። እባክህ Backend ከተገናኘ በኋላ ጥያቄህን እመልሳለሁ።";
      setMessages(previous => [...previous, { role: "assistant", content: note }]);
      setVoiceNotice("Backend pending. Your voice was recognized, but no AI provider received it.");
      speak(note);
      setVoiceState("idle");
      return;
    }
    try {
      const response = await fetch(base.replace(/\/$/, "") + "/api/v1/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: "auto", task_type: "general", messages: [{ role: "user", content: clean }] })
      });
      if (!response.ok) throw new Error("Backend HTTP " + response.status);
      const data = await response.json();
      if (!data.content) throw new Error("Empty AI response");
      setMessages(previous => [...previous, { role: "assistant", content: data.content }]);
      setVoiceNotice("Reply received from " + (data.provider || "JA AI") + ". Listening again after the reply.");
      speak(data.content, listen);
    } catch (error) {
      setMessages(previous => [...previous, { role: "assistant", content: "I could not connect to the JA AI backend. Please check its deployment and try again." }]);
      setVoiceNotice(error instanceof Error ? error.message : "Connection error");
      setVoiceState("idle");
    }
  }

  function listen() {
    const Speech = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!Speech) { setVoiceNotice("Speech recognition is not supported by this browser. You can type below."); return; }
    const recognition = new Speech();
    recognition.lang = navigator.language || "en-US";
    let submitted = false;
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onresult = (event: any) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) transcript += event.results[i][0].transcript;
      setPrompt(transcript.trim());
      const finalResult = event.results[event.results.length - 1];
      if (finalResult && finalResult.isFinal && transcript.trim()) {
        submitted = true;
        recognition.stop();
        void sendVoiceMessage(transcript.trim());
      }
    };
    recognition.onerror = (event: any) => { setVoiceState("idle"); setVoiceNotice("Microphone / speech error: " + event.error); };
    recognition.onend = () => { if (!submitted) setVoiceState("idle"); };
    recognitionRef.current = recognition;
    try {
      recognition.start();
      setVoiceState("listening");
      setVoiceNotice("Listening with device language " + recognition.lang + ". True Amharic-English auto detection needs a connected speech service.");
    } catch { setVoiceState("idle"); setVoiceNotice("Could not start microphone. Check browser permission."); }
  }

  function startRobot() {
    setVoiceNotice("JA Robot is introducing itself. After the greeting, it will ask for your command and listen.");
    setMessages(previous => previous.length ? previous : [{ role: "assistant", content: "ሰላም! እኔ JA Robot ነኝ። እንኳን ወደ ጃJa AI በደህና መጣህ። ዛሬ በምን ልረዳህ? ምን ልታዘዝ?" }]);
    speak("ሰላም! እኔ JA Robot ነኝ። እንኳን ወደ ጃJa AI በደህና መጣህ። ዛሬ በምን ልረዳህ? ምን ልታዘዝ?", listen);
  }

  function stopVoice() {
    recognitionRef.current?.stop();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setVoiceState("idle");
    setVoiceNotice("Voice interaction stopped.");
  }

  return (
    <main className="ja-screen">
      <aside className={`ja-sidebar ${menuOpen ? "open" : ""}`}>
        <div className="ja-brand">
          <div className="ja-crown">♛</div>
          <div className="ja-brand-name"><span>JA</span> AI</div>
          <button className="ja-close" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={18}/></button>
        </div>
        <button className={`ja-new-chat ${active === "New Chat" ? "selected" : ""}`} onClick={() => { setActive("New Chat"); setPrompt(""); setMenuOpen(false); }}>
          <MessageSquare size={19} fill="currentColor"/> <span>New Chat</span>
        </button>
        <nav className="ja-nav">
          {items.map(({label, icon: Icon, arrow}) => (
            <button key={label} className={`ja-nav-item ${active === label ? "selected" : ""}`} onClick={() => { setActive(label); setMenuOpen(false); }}>
              <Icon size={20} fill={label === "Dashboard" ? "currentColor" : "none"}/><span>{label}</span>{arrow && <ChevronRight className="ja-chevron" size={17}/>}
            </button>
          ))}
          <button className="ja-nav-item" onClick={() => setActive("Logout")}><LogOut size={20}/><span>Logout</span></button>
        </nav>
        <section className="ja-projects">
          <div className="ja-project-heading"><strong>My Projects</strong><button onClick={() => setActive("My Projects")}>View All →</button></div>
          {projects.map(project => <button className="ja-project" key={project.name} onClick={() => setActive(project.name)}><span className={`project-folder ${project.color}`}/><span>{project.name}</span></button>)}
        </section>
        <div className="ja-sidebar-foot">ጃJa AI Premium</div>
      </aside>

      {menuOpen && <button className="ja-scrim" onClick={() => setMenuOpen(false)} aria-label="Close menu"/>}

      <section className="ja-main">
        <header className="ja-topbar">
          <button className="ja-menu-toggle" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={21}/></button>
          <div className="ja-top-spacer"/>
          <button className="ja-top-icon sun" aria-label="Theme"><Sun size={27}/></button>
          <button className="ja-top-icon bell" aria-label="Notifications"><Bell size={26}/><i>3</i></button>
          <button className="ja-user-avatar" aria-label="Profile">J<span/></button>
        </header>

        <div className="ja-artwork" aria-label="JA intelligence artwork">
          <div className="ja-globe-motion"><i/><i/><i/></div>
          <div className="ja-center-glow"/>
        </div>

        <section className="ja-robot-panel" aria-label="JA Robot voice assistant">
          <div className="ja-robot-heading"><div className="ja-robot-mark"><Bot size={25}/></div><div><span>CONVERSATIONAL INTELLIGENCE</span><h1>JA Robot</h1><p>Your voice-first AI companion</p></div><b className="ja-backend-label">BACKEND PENDING</b></div>
          <div className={"ja-robot-orb " + voiceState}><AudioLines size={38}/></div>
          <div className="ja-voice-state">{voiceState.toUpperCase()}</div>
          <p className="ja-voice-notice" aria-live="polite">{voiceNotice}</p>
          <div className="ja-voice-settings"><span><b>VOICE</b> Male preferred</span><span><b>LANGUAGE</b> Auto / device-assisted</span><span><b>SPEED</b> 1.0×</span></div>
          <div className="ja-voice-actions"><button className="ja-start-robot" onClick={startRobot}><Sparkles size={17}/> Start JA Robot</button><button className="ja-stop-voice" onClick={stopVoice}><Square size={14}/> Stop</button><button className="ja-voice-toggle" onClick={() => setVoiceEnabled(v => !v)}>{voiceEnabled ? <Volume2 size={17}/> : <VolumeX size={17}/>} {voiceEnabled ? "Voice on" : "Voice off"}</button></div>
          <div className="ja-chat-log">{messages.length === 0 ? <span>Start a conversation. Messages will appear here.</span> : messages.map((m, i) => <div className={"ja-chat-message " + m.role} key={i}><b>{m.role === "user" ? "YOU" : "JA ROBOT"}</b><p>{m.content}</p></div>)}</div>
        </section>
        <div className="ja-composer-frame">
          <div className="ja-composer">
            <button className="ja-add" aria-label="Add attachment"><Plus size={27}/></button>
            <span className="ja-input-divider"/>
            <textarea value={prompt} onChange={e => setPrompt(e.target.value)} rows={1} placeholder="Message ጃJa AI..."/>
            <button className="ja-tool" aria-label="Attach file"><Paperclip size={27}/></button>
            <button className="ja-tool" aria-label="Voice input" onClick={listen}><Mic size={28}/></button>
            <button className="ja-send" aria-label="Send message" onClick={() => { void sendVoiceMessage(prompt); if (prompt.trim()) setActive("AI Workspace"); }}><Send size={25} fill="currentColor"/></button>
          </div>
          <div className="ja-composer-note">{active === "New Chat" ? "Your private intelligence workspace" : active}</div>
        </div>
      </section>
    </main>
  );
}

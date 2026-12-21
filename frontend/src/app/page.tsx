"use client";

import { useState } from "react";
import {
  Activity,
  ArrowDown,
  ArrowRight,
  AudioLines,
  Bell,
  Bot,
  ChevronDown,
  CircleHelp,
  Command,
  Compass,
  FileText,
  Film,
  Image as ImageIcon,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Mic,
  MoreHorizontal,
  Paperclip,
  Plus,
  Search,
  Send,
  Settings2,
  ShieldCheck,
  Sparkles,
  WandSparkles,
  X,
} from "lucide-react";

const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "AI Workspace", icon: MessageSquare },
  { label: "Creator Studio", icon: WandSparkles },
  { label: "My Projects", icon: FileText },
  { label: "Agent Center", icon: Bot },
];

const quickTools = [
  { label: "Write a script", detail: "Turn an idea into a story", icon: FileText },
  { label: "Create an image", detail: "Explore a visual concept", icon: ImageIcon },
  { label: "Make a video", detail: "Plan your next video", icon: Film },
  { label: "Audio & music", detail: "Shape a sound direction", icon: AudioLines },
];

export default function HomePage() {
  const [activeNav, setActiveNav] = useState("Overview");
  const [prompt, setPrompt] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [model, setModel] = useState("Auto · Hybrid");
  const [notice, setNotice] = useState("");

  function submitPrompt(value = prompt) {
    if (!value.trim()) return;
    setNotice("Your workspace is ready. Connect an AI provider to enable live responses.");
    setPrompt(value);
  }

  return (
    <main className="app-shell">
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand-row">
          <div className="brand-mark">ጃ</div>
          <div className="brand-copy">
            <strong>ጃJa <span>AI</span></strong>
            <small>INTELLIGENCE, AMPLIFIED</small>
          </div>
          <button className="icon-button mobile-close" aria-label="Close menu" onClick={() => setMobileOpen(false)}><X size={18} /></button>
        </div>

        <button className="workspace-switch">
          <div className="workspace-avatar">J</div>
          <div className="workspace-label"><strong>My workspace</strong><small>Personal · Creator</small></div>
          <ChevronDown size={15} />
        </button>

        <div className="nav-caption">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          {navigation.map(({ label, icon: Icon }) => (
            <button key={label} className={`nav-item ${activeNav === label ? "active" : ""}`} onClick={() => { setActiveNav(label); setMobileOpen(false); }}>
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
              {label === "Agent Center" && <span className="nav-soon">SOON</span>}
            </button>
          ))}
        </nav>

        <div className="nav-caption tools-caption">PREFERENCES</div>
        <nav className="main-nav" aria-label="Preferences">
          <button className="nav-item" onClick={() => setNotice("Model preferences will be available when provider routing is connected.")}><Settings2 size={18} /><span>Models & routing</span></button>
          <button className="nav-item" onClick={() => setNotice("Usage and activity analytics are planned for a later release.")}><Activity size={18} /><span>Usage & activity</span></button>
        </nav>

        <div className="sidebar-bottom">
          <div className="security-note"><ShieldCheck size={17} /><div><strong>Privacy by design</strong><small>Your data. Your control.</small></div></div>
          <button className="profile-button">
            <div className="profile-avatar">J</div>
            <div className="profile-copy"><strong>Creator account</strong><small>Personal workspace</small></div>
            <MoreHorizontal size={18} />
          </button>
        </div>
      </aside>

      {mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}

      <section className="main-panel">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu" aria-label="Open menu" onClick={() => setMobileOpen(true)}><Menu size={20} /></button>
            <div className="breadcrumb">Workspace <span>/</span> <strong>{activeNav}</strong></div>
          </div>
          <div className="topbar-actions">
            <button className="search-trigger" onClick={() => setNotice("Search across chats and projects is coming soon.")}><Search size={16} /><span>Search</span><kbd>⌘ K</kbd></button>
            <button className="icon-button notification-button" aria-label="Notifications" onClick={() => setNotice("You are all caught up.")}><Bell size={18} /><i /></button>
            <div className="topbar-divider" />
            <button className="help-button" onClick={() => setNotice("Help center is planned for the public beta.")}><CircleHelp size={17} /></button>
          </div>
        </header>

        <div className="content-wrap">
          <div className="welcome-row">
            <div>
              <div className="eyebrow"><span className="eyebrow-dot" /> YOUR INTELLIGENCE WORKSPACE</div>
              <h1>Make room for <span>what&apos;s possible.</span></h1>
              <p className="welcome-subtitle">Think clearly. Create boldly. Build what matters.</p>
            </div>
            <div className="date-chip"><Sparkles size={15} /> Your ideas, in motion</div>
          </div>

          <section className="hero-card">
            <div className="hero-glow glow-one" /><div className="hero-glow glow-two" />
            <div className="hero-content">
              <div className="hero-kicker"><span className="sparkle-mini">✳</span> ONE WORKSPACE. MANY INTELLIGENCES.</div>
              <h2>A better way to<br /><em>think, create & build.</em></h2>
              <p>Bring your ideas to one intelligent workspace. Choose your model, shape your workflow, and move from thought to creation.</p>
              <button className="hero-button" onClick={() => { setActiveNav("AI Workspace"); document.getElementById("prompt-box")?.focus(); }}>
                Open AI workspace <ArrowRight size={16} />
              </button>
            </div>
            <div className="orbit-art" aria-hidden="true">
              <div className="orbit orbit-a" /><div className="orbit orbit-b" /><div className="orbit orbit-c" />
              <div className="orbit-core"><span>ጃ</span><small>AI</small></div>
              <div className="orbit-node node-a"><Bot size={18} /></div>
              <div className="orbit-node node-b"><Sparkles size={17} /></div>
              <div className="orbit-node node-c"><Compass size={17} /></div>
              <div className="orbit-node node-d"><AudioLines size={17} /></div>
            </div>
            <div className="hero-footer"><span>HYBRID INTELLIGENCE</span><span>HUMAN-LED. AI-POWERED.</span></div>
          </section>

          <section className="section-block">
            <div className="section-heading"><div><h3>Start creating</h3><p>Turn a spark of an idea into something real.</p></div><button className="text-link" onClick={() => setActiveNav("Creator Studio")}>Explore studio <ArrowRight size={15} /></button></div>
            <div className="tool-grid">
              {quickTools.map(({ label, detail, icon: Icon }, index) => (
                <button className="tool-card" key={label} onClick={() => { setActiveNav("Creator Studio"); setNotice(`${label} workspace selected. Provider integration is not connected yet.`); }}>
                  <div className={`tool-icon tool-icon-${index}`}><Icon size={19} strokeWidth={1.8} /></div>
                  <div className="tool-card-copy"><strong>{label}</strong><small>{detail}</small></div>
                  <ArrowUpRightIcon />
                </button>
              ))}
            </div>
          </section>

          <section className="workspace-grid">
            <div className="chat-card">
              <div className="card-heading"><div className="card-heading-icon"><MessageSquare size={17} /></div><div><h3>Start a conversation</h3><p>Your ideas deserve a thinking partner.</p></div><span className="beta-label">PREVIEW</span></div>
              <div className="prompt-area">
                <textarea id="prompt-box" value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="What would you like to think through today?" rows={3} />
                <div className="prompt-toolbar">
                  <div className="prompt-tools"><button aria-label="Attach file" onClick={() => setNotice("File attachments will be enabled in a future release.")}><Paperclip size={17} /></button><button aria-label="Voice input" onClick={() => setNotice("Voice input is planned; microphone access is not active.")}><Mic size={17} /></button><button className="model-select" onClick={() => setModel(model === "Auto · Hybrid" ? "Manual selection · coming soon" : "Auto · Hybrid")}><span className="model-dot" />{model}<ChevronDown size={13} /></button></div>
                  <button className="send-button" aria-label="Send message" onClick={() => submitPrompt()}><Send size={16} /></button>
                </div>
              </div>
              {notice && <div className="inline-notice" role="status"><span>{notice}</span><button aria-label="Dismiss notice" onClick={() => setNotice("")}><X size={14} /></button></div>}
              <div className="chat-footnote"><ShieldCheck size={13} /> Your conversations stay under your control.</div>
            </div>

            <div className="model-card">
              <div className="model-card-top"><div><div className="model-overline">INTELLIGENCE LAYER</div><h3>Hybrid by design.</h3></div><div className="hybrid-icon"><Command size={19} /></div></div>
              <p>Different models bring different strengths. The right intelligence for the task — with you in control.</p>
              <div className="provider-list">
                <div><span className="provider-symbol openai-symbol">✳</span><span><strong>OpenAI</strong><small>GPT models</small></span><span className="provider-state">PLANNED</span></div>
                <div><span className="provider-symbol claude-symbol">✳</span><span><strong>Anthropic</strong><small>Claude models</small></span><span className="provider-state">PLANNED</span></div>
                <div><span className="provider-symbol gemini-symbol">✦</span><span><strong>Google</strong><small>Gemini models</small></span><span className="provider-state">PLANNED</span></div>
              </div>
              <button className="model-card-link" onClick={() => setNotice("Hybrid routing is designed but not connected to live providers yet.")}>How hybrid routing works <ArrowRight size={14} /></button>
            </div>
          </section>

          <footer className="page-footer"><span>ጃJa AI <span className="footer-dot">·</span> BUILDING AN INTELLIGENCE-LED WORLD</span><span>Designed for human potential.</span></footer>
        </div>
      </section>
    </main>
  );
}

function ArrowUpRightIcon() {
  return <span className="card-arrow"><ArrowDown size={15} /></span>;
}

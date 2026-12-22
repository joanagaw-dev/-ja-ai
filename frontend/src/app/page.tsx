"use client";

import { useState } from "react";
import {
  Activity, ArrowDownRight, ArrowRight, AudioLines, Bot, Boxes, BriefcaseBusiness,
  Check, ChevronDown, CircleHelp, Clapperboard, Command, Compass, FileText,
  FolderKanban, Image, LayoutDashboard, Menu, MessageSquare, Mic2, Plus,
  Search, Settings2, ShieldCheck, Sparkles, WandSparkles, X
} from "lucide-react";

const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "AI Workspace", icon: MessageSquare },
  { label: "Creator Studio", icon: Clapperboard },
  { label: "Projects", icon: FolderKanban },
  { label: "Agent Center", icon: Bot },
];

const workflows = [
  { title: "Social video script", detail: "Hooks, scenes, and a clear call to action", icon: Clapperboard, tag: "VIDEO" },
  { title: "Business advertisement", detail: "Customer-ready copy for your offer", icon: BriefcaseBusiness, tag: "BUSINESS" },
  { title: "Image concept", detail: "Develop a visual direction and prompt", icon: Image, tag: "IMAGE" },
  { title: "Audio brief", detail: "Plan narration, voice, and sound", icon: AudioLines, tag: "AUDIO" },
];

export default function Home() {
  const [active, setActive] = useState("Overview");
  const [workspace, setWorkspace] = useState("Personal");
  const [menuOpen, setMenuOpen] = useState(false);
  const [prompt, setPrompt] = useState("");

  const startPrompt = (value: string) => {
    setPrompt(value);
    setActive("AI Workspace");
  };

  return (
    <main className="app-shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><Sparkles size={21} /></div>
          <div><strong>ጃJa AI</strong><span>PREMIUM WORKSPACE</span></div>
          <button className="icon-button mobile-close" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={19}/></button>
        </div>
        <div className="workspace-switch">
          <div className="workspace-avatar">{workspace === "Personal" ? "P" : "B"}</div>
          <div className="workspace-label"><small>WORKSPACE</small><strong>{workspace}</strong></div>
          <ChevronDown size={16} />
        </div>
        <div className="nav-caption">WORKSPACE</div>
        <nav className="nav-list">
          {navigation.map((item) => {
            const Icon = item.icon;
            return <button key={item.label} className={`nav-item ${active === item.label ? "active" : ""}`} onClick={() => { setActive(item.label); setMenuOpen(false); }}>
              <Icon size={18}/><span>{item.label}</span>{item.label === "Agent Center" && <span className="soon">SOON</span>}
            </button>;
          })}
        </nav>
        <div className="nav-caption tools-caption">TOOLS</div>
        <button className="nav-item" onClick={() => setActive("Model selection")}><Boxes size={18}/><span>Model selection</span></button>
        <button className="nav-item" onClick={() => setActive("Settings")}><Settings2 size={18}/><span>Settings</span></button>
        <div className="sidebar-bottom">
          <div className="security-note"><ShieldCheck size={17}/><div><strong>Your workspace, your control</strong><span>Privacy-first by design.</span></div></div>
          <div className="profile"><div className="profile-avatar">JA</div><div><strong>My account</strong><span>Personal workspace</span></div><ChevronDown size={15}/></div>
        </div>
      </aside>

      {menuOpen && <button className="scrim" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}

      <section className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button menu-toggle" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={20}/></button>
            <div className="breadcrumb">Workspace <span>/</span> <strong>{active}</strong></div>
          </div>
          <div className="topbar-actions">
            <div className="status-pill"><span className="status-dot"/> Workspace preview</div>
            <button className="icon-button" aria-label="Help"><CircleHelp size={19}/></button>
          </div>
        </header>

        <div className="content">
          {active === "Overview" ? (
            <>
              <section className="welcome-row">
                <div><div className="eyebrow"><span className="eyebrow-line"/> YOUR INTELLIGENCE WORKSPACE</div><h1>Make your next idea<br/><em>happen.</em></h1><p className="welcome-copy">One workspace to create, build, automate, and grow — with AI working alongside you.</p></div>
                <div className="welcome-orb"><div className="orb-ring ring-one"/><div className="orb-ring ring-two"/><div className="orb-core robot-core" role="img" aria-label="JA AI silver robot assistant">
                    <svg className="ja-robot-art" viewBox="0 0 180 210" aria-hidden="true">
                      <defs>
                        <linearGradient id="botMetal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff"/><stop offset=".28" stopColor="#cbd3da"/><stop offset=".58" stopColor="#68737d"/><stop offset=".82" stopColor="#eef1f4"/><stop offset="1" stopColor="#59636d"/></linearGradient>
                        <linearGradient id="botDark" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#323a43"/><stop offset="1" stopColor="#080b10"/></linearGradient>
                        <filter id="botGlow"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
                      </defs>
                      <ellipse cx="90" cy="195" rx="52" ry="8" fill="#e3424a" opacity=".35"/>
                      <path d="M90 22V9" stroke="#d9b45d" strokeWidth="5" strokeLinecap="round"/><circle cx="90" cy="8" r="7" fill="#ed3444" filter="url(#botGlow)"/>
                      <path d="M50 65Q50 35 80 32H100Q130 35 130 65V112Q130 128 114 132H66Q50 128 50 112Z" fill="url(#botMetal)" stroke="#f3d27b" strokeWidth="2.5"/>
                      <path d="M59 69Q59 49 79 47H101Q121 49 121 69V100Q121 112 108 115H72Q59 112 59 100Z" fill="url(#botDark)" stroke="#697783" strokeWidth="2"/>
                      <path d="M70 80Q78 72 86 80" fill="none" stroke="#ff3448" strokeWidth="4" strokeLinecap="round" filter="url(#botGlow)"/>
                      <path d="M94 80Q102 72 110 80" fill="none" stroke="#ff3448" strokeWidth="4" strokeLinecap="round" filter="url(#botGlow)"/>
                      <path d="M80 98Q90 105 100 98" fill="none" stroke="#e8c56c" strokeWidth="3" strokeLinecap="round"/>
                      <path d="M44 73L31 83V108L47 113M136 73L149 83V108L133 113" fill="none" stroke="url(#botMetal)" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M66 132L58 147V176Q58 186 69 186H111Q122 186 122 176V147L114 132Z" fill="url(#botMetal)" stroke="#d9b45d" strokeWidth="2"/>
                      <path d="M73 143H107V170H73Z" rx="8" fill="#10151c" stroke="#74818c" strokeWidth="2"/>
                      <path d="M82 155H98" stroke="#ed3444" strokeWidth="4" strokeLinecap="round" filter="url(#botGlow)"/>
                      <path d="M62 153L45 164V179M118 153L135 164V179" fill="none" stroke="#aeb8c1" strokeWidth="9" strokeLinecap="round"/>
                      <path d="M76 187V197M104 187V197" stroke="#d8b45d" strokeWidth="8" strokeLinecap="round"/>
                    </svg>
                  </div><span className="orb-label">HYBRID<br/>INTELLIGENCE</span></div>
              </section>

              <section className="prompt-card">
                <div className="prompt-heading"><div className="prompt-icon"><WandSparkles size={18}/></div><div><strong>What would you like to create?</strong><span>Describe your goal. JA will help shape the next steps.</span></div><span className="private-label"><ShieldCheck size={13}/> PRIVATE WORKSPACE</span></div>
                <div className="prompt-input-wrap"><textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="E.g. Create a 30-second video script to introduce my business..." rows={2}/><button className="send-button" onClick={() => setActive("AI Workspace")} disabled={!prompt.trim()} aria-label="Continue to AI Workspace"><ArrowRight size={19}/></button></div>
                <div className="prompt-footer"><span><Command size={13}/> Your idea starts here</span><span>AI responses will be connected in a later build step</span></div>
              </section>

              <div className="section-heading"><div><div className="eyebrow">START WITH A WORKFLOW</div><h2>Bring your ideas to life</h2></div><button className="text-link" onClick={() => setActive("Creator Studio")}>Explore Creator Studio <ArrowRight size={15}/></button></div>
              <section className="workflow-grid">
                {workflows.map((flow) => { const Icon = flow.icon; return <button className="workflow-card" key={flow.title} onClick={() => startPrompt("Help me create: " + flow.title.toLowerCase())}><div className="workflow-top"><div className="workflow-icon"><Icon size={19}/></div><span>{flow.tag}</span></div><strong>{flow.title}</strong><p>{flow.detail}</p><div className="card-arrow"><ArrowDownRight size={17}/></div></button>; })}
              </section>

              <section className="lower-grid">
                <div className="panel focus-panel"><div className="panel-heading"><div><div className="eyebrow">YOUR WORKSPACE</div><h3>Designed around your work</h3></div><Compass size={19}/></div><div className="workspace-options"><button onClick={() => setWorkspace("Personal")} className={workspace === "Personal" ? "selected" : ""}><div className="option-icon personal"><Sparkles size={18}/></div><div><strong>Personal</strong><span>Ideas, learning, and everyday tasks</span></div>{workspace === "Personal" && <Check size={16}/>}</button><button onClick={() => setWorkspace("Business")} className={workspace === "Business" ? "selected" : ""}><div className="option-icon business"><BriefcaseBusiness size={18}/></div><div><strong>Business</strong><span>Projects, operations, and growth</span></div>{workspace === "Business" && <Check size={16}/>}</button></div></div>
                <div className="panel architecture-panel"><div className="panel-heading"><div><div className="eyebrow">BUILT WITH INTENTION</div><h3>Hybrid by design</h3></div><Activity size={19}/></div><p>JA is designed to coordinate capable AI models and specialist agents, with you in control.</p><div className="provider-row"><span>OpenAI</span><span>Anthropic</span><span>Google</span></div><div className="architecture-foot"><ShieldCheck size={15}/> Provider connections are not active yet.</div></div>
              </section>
              <footer className="page-footer"><span>ጃJa AI <b>·</b> Create. Build. Automate. Grow.</span><span>Human-led. Intelligence-powered.</span></footer>
            </>
          ) : (
            <section className="empty-state"><div className="empty-icon"><Sparkles size={25}/></div><div className="eyebrow">JA JA AI WORKSPACE</div><h1>{active}</h1><p>This area is part of the product roadmap. The dashboard foundation is being built first; live AI, agent execution, and provider connections will be added and verified in later stages.</p><button className="back-button" onClick={() => setActive("Overview")}>Back to overview <ArrowRight size={16}/></button></section>
          )}
        </div>
      </section>
    </main>
  );
}

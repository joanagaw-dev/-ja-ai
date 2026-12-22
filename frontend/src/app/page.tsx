"use client";

import { useState } from "react";
import {
  MessageSquare, House, Boxes, Bot, Clapperboard, Folder, ChartNoAxesColumn,
  Settings, LogOut, Sun, Bell, Paperclip, Mic, Send, Plus, Menu, X, ChevronRight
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

        <div className="ja-composer-frame">
          <div className="ja-composer">
            <button className="ja-add" aria-label="Add attachment"><Plus size={27}/></button>
            <span className="ja-input-divider"/>
            <textarea value={prompt} onChange={e => setPrompt(e.target.value)} rows={1} placeholder="Message ጃJa AI..."/>
            <button className="ja-tool" aria-label="Attach file"><Paperclip size={27}/></button>
            <button className="ja-tool" aria-label="Voice input"><Mic size={28}/></button>
            <button className="ja-send" aria-label="Send message" onClick={() => { if (prompt.trim()) setActive("AI Workspace"); }}><Send size={25} fill="currentColor"/></button>
          </div>
          <div className="ja-composer-note">{active === "New Chat" ? "Your private intelligence workspace" : active}</div>
        </div>
      </section>
    </main>
  );
}

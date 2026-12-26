"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { GoogleGenAI } from "@google/genai";
import JaRobotAvatar from "./ja-robot-avatar";
import { AudioLines, Bot, Download, FileText, Mic, Sparkles, Square, Volume2, VolumeX } from "lucide-react";

type ChatMessage = { role: "user" | "assistant"; content: string };
type RobotState = "idle" | "connecting" | "listening" | "speaking" | "thinking" | "error";

const API_BASE = process.env.NEXT_PUBLIC_JA_API_URL;
const GREETING = "ሰላም! እኔ JA Robot ነኝ። የጃJa AI ኩባንያ ሮቦት እና Digital Brand Ambassador ነኝ። JA ማለት John Anagaw ሲሆን AI ማለት Artificial Intelligence ማለት ነው። John Anagaw የጃJa AI መስራችና ባለቤት ነው። ምን ልታዘዝ?";

function bytesToBase64(bytes: Uint8Array) {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToBytes(value: string) {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export default function JaRobotLive() {
  const [state, setState] = useState<RobotState>("idle");
  const [notice, setNotice] = useState("Start JA Robot to connect securely to Gemini Live.");
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const sessionRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<AudioWorkletNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const playbackContextRef = useRef<AudioContext | null>(null);
  const nextPlaybackTimeRef = useRef(0);
  const stoppedRef = useRef(false);
  const voiceEnabledRef = useRef(true);

  useEffect(() => { voiceEnabledRef.current = voiceEnabled; }, [voiceEnabled]);

  const stopAudioCapture = useCallback(() => {
    try { processorRef.current?.port.postMessage({ type: "flush" }); } catch {}
    processorRef.current?.port.close();
    processorRef.current?.disconnect();
    sourceRef.current?.disconnect();
    streamRef.current?.getTracks().forEach(track => track.stop());
    processorRef.current = null;
    sourceRef.current = null;
    streamRef.current = null;
    void audioContextRef.current?.close();
    audioContextRef.current = null;
  }, []);

  const stopRobot = useCallback(() => {
    stoppedRef.current = true;
    stopAudioCapture();
    try { sessionRef.current?.close(); } catch {}
    sessionRef.current = null;
    void playbackContextRef.current?.close();
    playbackContextRef.current = null;
    nextPlaybackTimeRef.current = 0;
    setState("idle");
    setNotice("Voice interaction stopped.");
  }, [stopAudioCapture]);

  useEffect(() => () => {
    stoppedRef.current = true;
    stopAudioCapture();
    try { sessionRef.current?.close(); } catch {}
    void playbackContextRef.current?.close();
  }, [stopAudioCapture]);

  const appendMessage = useCallback((role: ChatMessage["role"], content: string) => {
    const clean = content.replace(/\s+/g, " ").trim();
    if (!clean) return;
    setMessages(previous => {
      const lastIndex = previous.length - 1;
      const last = previous[lastIndex];
      if (last?.role !== role) return [...previous, { role, content: clean }];

      // Live transcription can arrive in small cumulative chunks. Replace a
      // previous prefix instead of duplicating it; otherwise join readable text.
      if (clean.startsWith(last.content)) {
        return [...previous.slice(0, lastIndex), { role, content: clean }];
      }
      if (last.content.startsWith(clean) || last.content.endsWith(clean)) return previous;
      const separator = /[\s]$/.test(last.content) || /^[,.;:!?።፣፤፥፦]/.test(clean) ? "" : " ";
      return [...previous.slice(0, lastIndex), { role, content: last.content + separator + clean }];
    });
  }, []);

  const playPcm = useCallback(async (base64: string, mimeType?: string) => {
    if (!voiceEnabledRef.current) return;
    const sampleRateMatch = mimeType?.match(/rate=(\d+)/);
    const sampleRate = sampleRateMatch ? Number(sampleRateMatch[1]) : 24000;
    const context = playbackContextRef.current ?? new AudioContext();
    playbackContextRef.current = context;
    if (context.state === "suspended") await context.resume();
    const bytes = base64ToBytes(base64);
    const pcm = new Int16Array(bytes.buffer, bytes.byteOffset, Math.floor(bytes.byteLength / 2));
    const audioBuffer = context.createBuffer(1, pcm.length, sampleRate);
    const channel = audioBuffer.getChannelData(0);
    for (let i = 0; i < pcm.length; i++) channel[i] = pcm[i] / 32768;
    const source = context.createBufferSource();
    source.buffer = audioBuffer;
    // Slightly slow generated speech for a calmer, more natural pace.
    // This also lowers pitch slightly; validate voice quality on the target device.
    source.playbackRate.value = 1.0;
    source.connect(context.destination);
    const startAt = Math.max(context.currentTime + 0.02, nextPlaybackTimeRef.current);
    source.start(startAt);
    nextPlaybackTimeRef.current = startAt + audioBuffer.duration;
    setState("speaking");
    source.onended = () => {
      if (sessionRef.current && !stoppedRef.current) setState("listening");
    };
  }, []);

  const startMicrophone = useCallback(async () => {
    if (!("AudioWorkletNode" in window) || !("audioWorklet" in AudioContext.prototype)) {
      throw new Error("This browser does not support AudioWorklet. Please use an up-to-date browser.");
    }
    const media = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 },
    });
    if (stoppedRef.current) { media.getTracks().forEach(track => track.stop()); return; }
    streamRef.current = media;
    const context = new AudioContext();
    audioContextRef.current = context;
    await context.audioWorklet.addModule("/worklets/pcm-processor.js");
    await context.resume();
    if (stoppedRef.current) { media.getTracks().forEach(track => track.stop()); return; }

    const source = context.createMediaStreamSource(media);
    const processor = new AudioWorkletNode(context, "pcm-processor", {
      numberOfInputs: 1,
      numberOfOutputs: 1,
      outputChannelCount: [1],
      channelCount: 1,
      channelCountMode: "explicit",
      channelInterpretation: "speakers",
      processorOptions: { targetSampleRate: 16000, chunkSize: 2048 },
    });
    const silentGain = context.createGain();
    silentGain.gain.value = 0;
    sourceRef.current = source;
    processorRef.current = processor;
    processor.port.onmessage = event => {
      const session = sessionRef.current;
      if (!session || stoppedRef.current || !(event.data instanceof ArrayBuffer)) return;
      session.sendRealtimeInput({
        audio: {
          data: bytesToBase64(new Uint8Array(event.data)),
          mimeType: "audio/pcm;rate=16000",
        },
      });
    };
    processor.onprocessorerror = () => {
      setState("error");
      setNotice("Microphone audio processor stopped unexpectedly. Please restart JA Robot.");
    };
    source.connect(processor);
    processor.connect(silentGain);
    silentGain.connect(context.destination);
  }, []);

  const startRobot = useCallback(async () => {
    if (sessionRef.current) return;
    if (!API_BASE) {
      setState("error");
      setNotice("Backend URL is missing from this Preview deployment. Check NEXT_PUBLIC_JA_API_URL.");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setState("error");
      setNotice("Microphone access requires HTTPS and a supported browser.");
      return;
    }
    stoppedRef.current = false;
    setState("connecting");
    setNotice("Connecting securely to JA Robot Live...");
    try {
      const tokenResponse = await fetch(API_BASE.replace(/\/$/, "") + "/api/v1/live/token", {
        method: "POST",
        headers: { Accept: "application/json" },
        cache: "no-store",
      });
      if (!tokenResponse.ok) {
        const errorData = await tokenResponse.json().catch(() => ({}));
        throw new Error(errorData.detail || "Live token request failed (HTTP " + tokenResponse.status + ").");
      }
      const tokenData = await tokenResponse.json();
      if (!tokenData.token || !tokenData.model) throw new Error("Backend returned an incomplete Live token response.");
      const ai = new GoogleGenAI({ apiKey: tokenData.token, httpOptions: { apiVersion: "v1alpha" } });
      const session = await ai.live.connect({
        model: tokenData.model,
        callbacks: {
          onopen: () => {
            setNotice("Gemini Live connected. Speak naturally in Amharic, English, or both.");
          },
          onmessage: message => {
            const serverContent = message.serverContent;
            if (!serverContent) return;
            // Gemini Live can emit interim input transcription while the user
            // is speaking, followed by finalized input/output transcription.
            // Read both interim and final events so text appears during the turn.
            const liveContent = serverContent as typeof serverContent & {
              interimInputTranscription?: { text?: string };
              input_transcription?: { text?: string };
              interim_input_transcription?: { text?: string };
              output_transcription?: { text?: string };
            };
            const interimInput = liveContent.interimInputTranscription?.text
              ?? liveContent.interim_input_transcription?.text;
            const inputText = liveContent.inputTranscription?.text
              ?? liveContent.input_transcription?.text;
            const outputText = liveContent.outputTranscription?.text
              ?? liveContent.output_transcription?.text;
            if (interimInput) appendMessage("user", interimInput);
            if (inputText) appendMessage("user", inputText);
            if (outputText) appendMessage("assistant", outputText);
            const parts = serverContent.modelTurn?.parts ?? [];
            for (const part of parts) {
              if (part.inlineData?.data) void playPcm(part.inlineData.data, part.inlineData.mimeType);
              if (part.text) appendMessage("assistant", part.text);
            }
            if (serverContent.turnComplete && sessionRef.current) {
              setState("listening");
            }
          },
          onerror: event => {
            setState("error");
            setNotice("Gemini Live connection error: " + (event.message || "Please restart JA Robot."));
          },
          onclose: event => {
            if (!stoppedRef.current) {
              setState("idle");
              setNotice("Live session closed: " + (event.reason || "Please start JA Robot again."));
              stopAudioCapture();
              sessionRef.current = null;
            }
          },
        },
      });
      if (stoppedRef.current) { session.close(); return; }
      sessionRef.current = session;
      await startMicrophone();
      session.sendRealtimeInput({
        text: "Greet the user now in Amharic using exactly this greeting, then invite them to speak: " + GREETING,
      });
      setState("listening");
      setNotice("JA Robot is live and listening. Talk naturally; tap Stop to end the session.");
    } catch (error) {
      stopAudioCapture();
      try { sessionRef.current?.close(); } catch {}
      sessionRef.current = null;
      setState("error");
      setNotice(error instanceof Error ? error.message : "Could not start JA Robot Live.");
    }
  }, [appendMessage, playPcm, startMicrophone, stopAudioCapture]);

  const transcriptText = messages.map(message => {
    const speaker = message.role === "user" ? "YOU" : "JA ROBOT";
    return speaker + "\n" + message.content;
  }).join("\n\n");

  const saveTranscript = useCallback(() => {
    if (!messages.length) return;
    const header = "ጃJa AI — JA Robot Conversation Transcript\nSaved: " + new Date().toLocaleString() + "\n\n";
    const blob = new Blob(["\uFEFF" + header + transcriptText + "\n"], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "JA-Robot-Transcript-" + new Date().toISOString().replace(/[:.]/g, "-") + ".txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }, [messages.length, transcriptText]);

  const printTranscript = useCallback(() => {
    if (messages.length) window.print();
  }, [messages.length]);

  const sendText = useCallback(() => {
    const clean = draft.trim();
    if (!clean || !sessionRef.current) return;
    appendMessage("user", clean);
    sessionRef.current.sendRealtimeInput({ text: clean });
    setDraft("");
    setState("thinking");
  }, [appendMessage, draft]);

  return (
    <section className="ja-robot-panel" aria-label="JA Robot live voice assistant">
      <div className="ja-robot-heading">
        <div className="ja-robot-mark"><Bot size={25}/></div>
        <div><span>CONVERSATIONAL INTELLIGENCE</span><h1>JA Robot</h1><p>Your voice-first AI companion</p></div>
        <b className="ja-backend-label">GEMINI LIVE</b>
      </div>
      <JaRobotAvatar state={state} />
      <div className="ja-voice-state">{state.toUpperCase()}</div>
      <p className="ja-voice-notice" aria-live="polite">{notice}</p>
      <div className="ja-voice-settings"><span><b>VOICE</b> Orus · Calm & Natural</span><span><b>LANGUAGE</b> Auto · AM / EN</span><span><b>SPEED</b> 1.0×</span></div>
      <div className="ja-voice-actions">
        {state === "idle" || state === "error" ? <button className="ja-start-robot" onClick={() => void startRobot()}><Sparkles size={17}/> Start JA Robot</button> : <button className="ja-start-robot" disabled><AudioLines size={17}/> Live session active</button>}
        <button className="ja-stop-voice" onClick={stopRobot}><Square size={14}/> Stop</button>
        <button className="ja-voice-toggle" onClick={() => setVoiceEnabled(value => !value)}>{voiceEnabled ? <Volume2 size={17}/> : <VolumeX size={17}/>} {voiceEnabled ? "Voice on" : "Voice off"}</button>
      </div>
      <div className="ja-chat-log" aria-live="polite">
        {messages.length === 0 ? <span>Start a conversation. Live transcriptions will appear here.</span> : messages.map((message, index) => <div className={"ja-chat-message " + message.role} key={index}><b>{message.role === "user" ? "YOU" : "JA ROBOT"}</b><p>{message.content}</p></div>)}
      </div>
      <div className="ja-transcript-actions">
        <span><FileText size={14}/> Live transcript · {messages.length} entries</span>
        <div>
          <button type="button" onClick={saveTranscript} disabled={!messages.length}><Download size={14}/> Save TXT</button>
          <button type="button" onClick={printTranscript} disabled={!messages.length}><FileText size={14}/> Save PDF</button>
        </div>
      </div>
      <form className="ja-live-text-entry" onSubmit={event => { event.preventDefault(); sendText(); }}>
        <input value={draft} onChange={event => setDraft(event.target.value)} placeholder="Type a message while connected..." disabled={state === "idle" || state === "error" || state === "connecting"}/>
        <button type="submit" disabled={!draft.trim() || !sessionRef.current}>Send</button>
        <button type="button" aria-label="Microphone status" disabled><Mic size={16}/></button>
      </form>
    </section>
  );
}

"use client";

type AvatarState = "idle" | "connecting" | "listening" | "speaking" | "thinking" | "error";

export default function JaRobotAvatar({ state }: { state: AvatarState }) {
  const expression = state === "speaking" ? "speaking" : state === "listening" ? "listening" : state === "thinking" || state === "connecting" ? "thinking" : state === "error" ? "error" : "idle";

  return (
    <div className={`ja-avatar-stage ja-avatar-${expression}`} role="img" aria-label={`JA Robot animated face, ${expression}`}>
      <div className="ja-avatar-aura" />
      <div className="ja-avatar-shadow" />
      <div className="ja-avatar-antenna"><i /></div>
      <div className="ja-avatar-ear ja-avatar-ear-left" />
      <div className="ja-avatar-ear ja-avatar-ear-right" />
      <div className="ja-avatar-head">
        <div className="ja-avatar-forehead"><span>JA</span><i /></div>
        <div className="ja-avatar-eyes">
          <div className="ja-avatar-eye"><i /></div>
          <div className="ja-avatar-eye"><i /></div>
        </div>
        <div className="ja-avatar-cheek ja-avatar-cheek-left" />
        <div className="ja-avatar-cheek ja-avatar-cheek-right" />
        <div className="ja-avatar-mouth"><i /></div>
        <div className="ja-avatar-chin"><i /></div>
      </div>
      <div className="ja-avatar-neck" />
      <div className="ja-avatar-shoulders"><span /><i /><b /></div>
      <div className="ja-avatar-state">{expression === "idle" ? "READY TO HELP" : expression.toUpperCase()}</div>
    </div>
  );
}

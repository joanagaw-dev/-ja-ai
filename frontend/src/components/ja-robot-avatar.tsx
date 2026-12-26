"use client";

import dynamic from "next/dynamic";

type AvatarState = "idle" | "connecting" | "listening" | "speaking" | "thinking" | "error";

const JaRobot3DScene = dynamic(() => import("./ja-robot-3d-scene"), {
  ssr: false,
  loading: () => <div className="ja-avatar-loading" aria-label="Loading JA Robot 3D avatar"><span /></div>,
});

const labels: Record<AvatarState, string> = {
  idle: "READY TO HELP",
  connecting: "CONNECTING",
  listening: "LISTENING",
  speaking: "SPEAKING",
  thinking: "THINKING",
  error: "CONNECTION ISSUE",
};

export default function JaRobotAvatar({ state }: { state: AvatarState }) {
  return (
    <div className={`ja-avatar-stage ja-avatar-${state}`} role="img" aria-label={`JA Robot 3D humanoid avatar, ${state}`}>
      <div className="ja-avatar-aura" />
      <JaRobot3DScene state={state} />
      <div className="ja-avatar-state" aria-live="polite">{labels[state]}</div>
    </div>
  );
}

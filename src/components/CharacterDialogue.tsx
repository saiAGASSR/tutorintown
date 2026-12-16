"use client";

import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { useReadAloud } from "./useReadAloud";
import { scripts, type Scene, type Speaker } from "./dialogueLines";

const Conversation = createContext<ReturnType<typeof useReadAloud> | null>(null);

export function ConversationProvider({ children }: { children: ReactNode }) {
  const player = useReadAloud();
  return (
    <Conversation.Provider value={player}>
      {children}
      <span role="status" className="sr-only">
        {player.failed ? "Audio unavailable. The conversation will continue with captions." : ""}
      </span>
    </Conversation.Provider>
  );
}

function useConversation() {
  const player = useContext(Conversation);
  if (!player) throw new Error("Characters need a ConversationProvider");
  return player;
}

export function VoiceSwitch() {
  const { sound, toggle } = useConversation();
  const label = sound ? "Mute voices" : "Play voices";
  return (
    <button
      className="voice-switch"
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={sound}
      onClick={() => toggle()}
    >
      {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
      <span>{label}</span>
    </button>
  );
}

// The two class badges share a single script and always show matching lines.
export function useDialogue(scene: Scene, badge?: Speaker) {
  const player = useConversation();
  const { register } = player;
  const ref = useRef<HTMLSpanElement>(null);
  // A pop-up can appear or fold away after scrolling has already stopped.
  useEffect(() => register(ref.current!, scene), [register, scene]);
  const selected = player.scene === scene;
  const turn = selected ? player.index : 0;
  const index = badge ? turn - turn % 2 + (badge === "teacher" ? 1 : 0) : turn;
  const { speaker, text } = scripts[scene][index];
  const current = selected && index === turn;
  const talking = current && player.busy;
  const who = speaker === "teacher" ? "Tutor" : "Student";
  const bubble = (
    <span ref={ref} className={`speech speech-${speaker}`} data-dialogue={scene} data-visible={current} data-speaking={talking}>
      <button
        type="button"
        className="speech-button"
        aria-label={`${player.sound ? "Mute voices" : "Play conversation"} — ${who} says “${text}”`}
        onClick={() => player.toggle(scene, index)}
      >
        <span key={index} className="speech-paper">
          <span>{text}</span>
          <span className="speech-audio" aria-hidden="true">
            {player.sound && talking
              ? <span className="voice-bars"><i /><i /><i /></span>
              : <Volume2 size={16} />}
          </span>
        </span>
      </button>
      <span className="sr-only" role="status">{current && player.manual ? `${who} says “${text}”` : ""}</span>
    </span>
  );
  return { say: (who?: Speaker) => player.say(scene, who), bubble };
}

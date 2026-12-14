"use client";

import { useEffect, useRef, useState } from "react";

// Speech synthesis has a shared queue. Only cancel a reading started by a bubble.
let stopReading: (() => void) | null = null;

export function useReadAloud(speaker: "teacher" | "student", text: string, visible: boolean) {
  const [voice, setVoice] = useState<SpeechSynthesisVoice>();
  const [playing, setPlaying] = useState(false);
  const stop = useRef<(() => void) | null>(null);

  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth || !window.SpeechSynthesisUtterance) return;

    function loadVoices() {
      const english = synth.getVoices().filter(v => /^en([-_]|$)/i.test(v.lang));
      const local = english.filter(v => v.localService);
      const voices = local.length ? local : english;
      const indian = voices.filter(v => /^en[-_]IN$/i.test(v.lang));
      const choices = indian.length ? indian : voices;
      setVoice(speaker === "student" ? choices[1] ?? choices[0] : choices[0]);
    }

    loadVoices();
    synth.addEventListener("voiceschanged", loadVoices);
    return () => synth.removeEventListener("voiceschanged", loadVoices);
  }, [speaker]);

  useEffect(() => {
    return () => stop.current?.();
  }, [speaker, text, visible]);

  function read() {
    if (!visible || !voice) return;
    if (stop.current) return stop.current();
    stopReading?.();

    const synth = window.speechSynthesis;
    const line = new SpeechSynthesisUtterance(text.replace("3 + 4", "three plus four"));
    line.voice = voice;
    line.lang = voice.lang;
    line.pitch = speaker === "student" ? 1.23 : 1;
    line.rate = speaker === "student" ? 1 : .93;

    function finish() {
      if (stop.current !== cancel) return;
      stopReading = stop.current = null;
      document.removeEventListener("visibilitychange", cancel);
      setPlaying(false);
    }
    function cancel() {
      finish();
      synth.cancel();
    }

    stopReading = stop.current = cancel;
    document.addEventListener("visibilitychange", cancel);
    line.onend = finish;
    line.onerror = () => {
      if (stop.current !== cancel) return;
      setVoice(undefined);
      finish();
    };
    setPlaying(true);
    try {
      synth.speak(line);
    } catch {
      setVoice(undefined);
      finish();
    }
  }

  return { available: !!voice, playing, read };
}

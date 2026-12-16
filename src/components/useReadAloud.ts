"use client";

import { useEffect, useState } from "react";
import { mouthOpen, nextLine, scripts, type Scene, type Speaker } from "./dialogueLines";

const initial = {
  scene: null as Scene | null,
  index: 0,
  sound: false,
  busy: false,
  manual: false,
  failed: false,
};

// One player for the page. Only the scene in view may advance or speak.
function createPlayer(publish: (value: typeof initial) => void) {
  let state = initial;
  let audio: HTMLAudioElement | undefined;
  let timer = 0;
  let frame = 0;
  let generation = 0;
  let lastScroll = 0;
  let pending = 0;
  let watching = false;
  let faces: SVGElement[] = [];
  let reaction: Animation[] = [];
  const positions = new Map<Scene, number>();
  const bubbles = new Map<HTMLElement, Scene>();

  // Only mounted characters participate. In particular, scrolling through a
  // directory or a long form shouldn't search the whole page on each frame.
  function register(bubble: HTMLElement, scene: Scene) {
    bubbles.set(bubble, scene);
    schedule();
    return () => {
      bubbles.delete(bubble);
      schedule();
    };
  }

  function update(changes: Partial<typeof initial>) {
    state = { ...state, ...changes };
    publish(state);
  }

  function resetFaces() {
    cancelAnimationFrame(frame);
    for (const face of faces) {
      delete face.dataset.mouth;
      delete face.dataset.listening;
    }
    for (const gesture of reaction) gesture.cancel();
    reaction = [];
  }

  function stop() {
    generation++;
    clearTimeout(timer);
    resetFaces();
    if (audio) {
      audio.onended = audio.onerror = audio.onplaying = null;
      audio.pause();
    }
  }

  function play(scene: Scene, index: number, remaining: number, manual = false) {
    stop();
    const id = generation;
    const line = scripts[scene][index];
    positions.set(scene, index);
    lastScroll = window.scrollY;
    update({ scene, index, busy: true, manual });

    function finish() {
      if (generation !== id) return;
      resetFaces();
      if (remaining > 1) {
        timer = window.setTimeout(() => play(scene, nextLine(scene, index), remaining - 1, manual), 410);
      } else {
        update({ busy: false });
        lastScroll = window.scrollY;
      }
    }

    function perform(track?: HTMLAudioElement) {
      if (generation !== id) return;
      const speech = Array.from(bubbles.keys()).find(node => bubbles.get(node) === scene);
      const stage = speech?.closest(".class-greeting") ?? speech?.parentElement;
      if (!stage) return;
      faces = Array.from(stage.querySelectorAll<SVGElement>("[data-face]"));
      const speaker = faces.find(face => face.dataset.face === line.speaker);
      const listener = faces.find(face => face !== speaker);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
      if (!speaker || reduced.matches) return;

      if (listener) {
        listener.dataset.listening = "true";
        // A thoughtful blink, followed by a wide smile at the answer.
        const excited = line.text.endsWith("!");
        for (const eye of listener.querySelectorAll(".eyelids")) {
          reaction.push(eye.animate({ opacity: [0, 1, 1, 0] }, {
            delay: line.duration * .49, duration: excited ? 210 : 135,
          }));
        }
        reaction.push(listener.querySelector(".quiet-smile")!.animate(
          { opacity: [1, 1, 0, 0], offset: [0, .45, .5, 1] }, { duration: line.duration }
        ));
      }

      const start = performance.now();
      let previous: string | undefined;
      function sync() {
        if (generation !== id) return;
        if (reduced.matches) return resetFaces();
        // Follow actual playback, including stalls. Silent captions use the
        // same cues against a monotonic clock and never fetch the audio.
        const ms = track ? track.currentTime * 1000 : performance.now() - start;
        const pose = mouthOpen(line, ms) ? "open" : "closed";
        if (speaker && pose !== previous) speaker.dataset.mouth = pose;
        previous = pose;
        if (ms < line.duration) frame = requestAnimationFrame(sync);
      }
      sync();
    }

    function silent() {
      // Allow a clicked character's replay to mount its new portrait first.
      frame = requestAnimationFrame(() => perform());
      timer = window.setTimeout(finish, Math.max(line.duration + 80, 1190));
    }

    if (!state.sound) return silent();

    function fallback() {
      if (generation !== id || !state.sound) return;
      resetFaces();
      update({ sound: false, failed: true });
      silent();
    }
    // Reuse the same media element unlocked by the user's first button press.
    if (typeof Audio === "undefined") return fallback();
    audio ??= new Audio();
    const track = audio;
    track.onplaying = () => {
      track.onplaying = null;
      perform(track);
    };
    track.onended = finish;
    track.onerror = fallback;
    track.src = `/voices/${scene}-${index}.wav`;
    track.play().catch(fallback);
  }

  function run(scene: Scene, index: number, manual: boolean) {
    const solo = scene === "student" || scene === "teacher";
    const remaining = solo ? 1 : state.sound ? Math.max(2, scripts[scene].length - index) : 2;
    play(scene, index, remaining, manual);
  }

  function say(scene: Scene, who?: Speaker) {
    const start = state.scene === scene ? state.index : positions.get(scene) ?? -1;
    run(scene, nextLine(scene, start, who), true);
  }

  function toggle(scene = state.scene, index = 0) {
    if (state.sound) {
      stop();
      update({ sound: false, busy: false });
      return;
    }
    update({ sound: true, failed: false });
    if (scene) run(scene, index, true);
  }

  function check() {
    pending = 0;
    let best: Scene | null = null;
    let distance = Infinity;
    if (!document.hidden) {
      for (const [bubble, scene] of bubbles) {
        if (!bubble.parentElement) continue;
        const rect = bubble.parentElement.getBoundingClientRect();
        const faceY = rect.top + rect.height * .36;
        if (faceY < 64 || faceY > window.innerHeight - 12) continue;
        const d = Math.abs(faceY - window.innerHeight * .48);
        if (d < distance) {
          distance = d;
          best = scene;
        }
      }
    }
    if (best !== state.scene) {
      stop();
      if (best) {
        // The book reopens at the beginning of the maths exercise.
        const last = best === "classmates" ? undefined : positions.get(best);
        run(best, last === undefined ? 0 : nextLine(best, last), false);
      } else {
        update({ scene: null, busy: false });
      }
    } else if (best && !state.busy && Math.abs(window.scrollY - lastScroll) >= 105) {
      run(best, nextLine(best, state.index), false);
    }
  }

  function schedule() {
    if (watching && !pending && (bubbles.size || state.scene)) pending = requestAnimationFrame(check);
  }

  function watch() {
    watching = true;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    function visibility() {
      if (document.hidden) {
        stop();
        update({ scene: null, sound: false, busy: false });
      } else schedule();
    }
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    document.addEventListener("visibilitychange", visibility);
    reduced.addEventListener("change", resetFaces);
    return () => {
      watching = false;
      cancelAnimationFrame(pending);
      pending = 0;
      stop();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("visibilitychange", visibility);
      reduced.removeEventListener("change", resetFaces);
    };
  }
  return { say, toggle, watch, register };
}

export function useReadAloud() {
  const [state, setState] = useState(initial);
  const [player] = useState(() => createPlayer(setState));
  useEffect(player.watch, [player]);
  return { ...player, ...state };
}

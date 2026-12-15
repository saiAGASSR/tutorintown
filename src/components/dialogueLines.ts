export type Speaker = "teacher" | "student";

// Each line maps to /voices/{scene}-{index}.wav. Pairs of milliseconds mark
// open-mouth intervals measured from the voice track and adjusted for syllables.
export type Line = { speaker: Speaker; text: string; duration: number; open: number[] };
export const scripts = {
  lesson: [
    { speaker: "teacher", text: "Ready to play?", duration: 1043, open: [50, 425, 500, 575, 675, 875] },
    { speaker: "student", text: "You bet!", duration: 797, open: [50, 219, 285, 520] },
    { speaker: "teacher", text: "What’s 3 + 4?", duration: 1721, open: [75, 275, 400, 475, 725, 900, 1000, 1150, 1325, 1500] },
    { speaker: "student", text: "Seven!", duration: 702, open: [130, 277, 350, 535] },
    { speaker: "teacher", text: "You got it!", duration: 1043, open: [75, 325, 400, 550, 625, 725] },
    { speaker: "student", text: "One more?", duration: 792, open: [60, 209, 300, 625] },
  ],
  classmates: [
    { speaker: "student", text: "My turn!", duration: 772, open: [65, 258, 345, 604] },
    { speaker: "teacher", text: "Go for it!", duration: 828, open: [70, 275, 340, 482, 547, 655] },
    { speaker: "student", text: "Six plus two…", duration: 1155, open: [200, 275, 500, 650, 850, 975] },
    { speaker: "teacher", text: "Take your time.", duration: 976, open: [75, 200, 274, 426, 499, 739] },
    { speaker: "student", text: "Eight!", duration: 457, open: [50, 250] },
    { speaker: "teacher", text: "You nailed it!", duration: 891, open: [45, 194, 258, 446, 506, 682] },
  ],
  highFive: [
    { speaker: "student", text: "High five!", duration: 843, open: [100, 250, 375, 575] },
    { speaker: "teacher", text: "Up high!", duration: 650, open: [50, 100, 225, 375] },
    { speaker: "student", text: "We did it!", duration: 727, open: [40, 190, 250, 350, 405, 530] },
    { speaker: "teacher", text: "What a team!", duration: 843, open: [75, 325, 400, 575] },
  ],
  teacher: [
    { speaker: "teacher", text: "Welcome!", duration: 653, open: [75, 225, 325, 375] },
    { speaker: "teacher", text: "Let’s begin!", duration: 954, open: [75, 225, 475, 700] },
    { speaker: "teacher", text: "Nice start!", duration: 933, open: [75, 300, 500, 650] },
    { speaker: "teacher", text: "Ask away!", duration: 709, open: [50, 175, 325, 475] },
  ],
  student: [
    { speaker: "student", text: "Hi there!", duration: 664, open: [85, 241, 332, 530] },
    { speaker: "student", text: "Pick me!", duration: 616, open: [100, 175, 250, 450] },
    { speaker: "student", text: "I’m ready!", duration: 687, open: [50, 175, 230, 368, 430, 535] },
    { speaker: "student", text: "Let’s go!", duration: 699, open: [50, 200, 375, 525] },
  ],
} satisfies Record<string, Line[]>;

export type Scene = keyof typeof scripts;

export function nextLine(scene: Scene, current: number, who?: Speaker) {
  const lines = scripts[scene];
  for (let step = 1; step <= lines.length; step++) {
    const index = (current + step) % lines.length;
    if (!who || lines[index].speaker === who) return index;
  }
  return current;
}

export function mouthOpen(line: Line, ms: number) {
  return line.open.some((start, i) => i % 2 === 0 && ms >= start && ms < line.open[i + 1]);
}

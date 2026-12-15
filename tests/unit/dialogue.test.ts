import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import test from "node:test";
import { mouthOpen, nextLine, scripts } from "../../src/components/dialogueLines";

test("every line has a matching PCM recording and ordered mouth cues", () => {
  for (const [scene, lines] of Object.entries(scripts)) {
    lines.forEach((line, index) => {
      const file = `public/voices/${scene}-${index}.wav`;
      const wav = readFileSync(file);
      assert.equal(wav.toString("ascii", 8, 12), "WAVE", file);
      const data = wav.indexOf("data");
      assert.ok(data > 0, file);
      const duration = wav.readUInt32LE(data + 4) * 1000 / wav.readUInt32LE(28);
      assert.ok(Math.abs(duration - line.duration) < 1, file);
      assert.ok(line.open.length > 0 && line.open.length % 2 === 0, file);
      let previous = -1;
      line.open.forEach((time, i) => {
        assert.ok(time > previous && time < duration, file);
        assert.equal(mouthOpen(line, time), i % 2 === 0, file);
        previous = time;
      });
      assert.equal(mouthOpen(line, line.duration), false);
    });
  }
});

test("duets alternate speakers, support targeted taps and wrap to the first line", () => {
  for (const scene of ["lesson", "classmates", "highFive"] as const) {
    const lines = scripts[scene];
    lines.forEach(({ speaker }, i) => {
      assert.notEqual(lines[nextLine(scene, i)].speaker, speaker);
      assert.equal(nextLine(scene, i, speaker), (i + 2) % lines.length);
    });
    assert.equal(nextLine(scene, lines.length - 1), 0);
  }
  assert.equal(scripts.classmates[0].speaker, "student");
});

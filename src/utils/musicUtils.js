// ── Krumhansl-Schmuckler key profiles ─────────────────────────────────────
// These are the standard musicology weights for how strongly each pitch class
// belongs to a major or minor key. Higher = more characteristic of that key.

const MAJOR_PROFILE = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const MINOR_PROFILE = [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

// Correlate observed pitch class distribution against a key profile
function correlate(observed, profile) {
  const n = 12;
  const meanO = observed.reduce((a, b) => a + b, 0) / n;
  const meanP = profile.reduce((a, b) => a + b, 0) / n;
  let num = 0, denomO = 0, denomP = 0;
  for (let i = 0; i < n; i++) {
    const o = observed[i] - meanO;
    const p = profile[i] - meanP;
    num += o * p;
    denomO += o * o;
    denomP += p * p;
  }
  return denomO === 0 || denomP === 0 ? 0 : num / Math.sqrt(denomO * denomP);
}

// Given a sequence of MIDI notes, detect the most likely key
export function detectKey(sequence) {
  // Build pitch class histogram
  const counts = new Array(12).fill(0);
  sequence.forEach(({ midi }) => counts[midi % 12]++);

  let bestScore = -Infinity;
  let bestKey = { root: 0, mode: 'major' };

  for (let root = 0; root < 12; root++) {
    // Rotate the profile to match this root
    const rotatedMajor = [...MAJOR_PROFILE.slice(root), ...MAJOR_PROFILE.slice(0, root)];
    const rotatedMinor = [...MINOR_PROFILE.slice(root), ...MINOR_PROFILE.slice(0, root)];

    const majorScore = correlate(counts, rotatedMajor);
    const minorScore = correlate(counts, rotatedMinor);

    if (majorScore > bestScore) {
      bestScore = majorScore;
      bestKey = { root, mode: 'major' };
    }
    if (minorScore > bestScore) {
      bestScore = minorScore;
      bestKey = { root, mode: 'minor' };
    }
  }

  return bestKey;
}

// Get the scale degrees for a key (which pitch classes belong to it)
function getScaleNotes(root, mode) {
  const majorIntervals = [0, 2, 4, 5, 7, 9, 11];
  const minorIntervals = [0, 2, 3, 5, 7, 8, 10];
  const intervals = mode === 'major' ? majorIntervals : minorIntervals;
  return intervals.map(i => (root + i) % 12);
}

// Snap a MIDI note to the nearest note in the detected scale
function snapToScale(midi, scaleNotes) {
  const pc = midi % 12;
  if (scaleNotes.includes(pc)) return midi; // already in scale

  // Find closest scale note by pitch class distance
  let bestDist = Infinity;
  let bestPc = pc;
  for (const sn of scaleNotes) {
    const dist = Math.min(Math.abs(pc - sn), 12 - Math.abs(pc - sn));
    if (dist < bestDist) {
      bestDist = dist;
      bestPc = sn;
    }
  }

  // Apply the pitch class correction to the original midi number
  let diff = bestPc - pc;
  if (diff > 6) diff -= 12;
  if (diff < -6) diff += 12;
  return midi + diff;
}

// ── Quantization ───────────────────────────────────────────────────────────

// Estimate tempo from note onset spacing
function estimateTempo(sequence) {
  if (sequence.length < 2) return 120;
  const gaps = [];
  for (let i = 1; i < sequence.length; i++) {
    const gap = sequence[i].time - sequence[i - 1].time;
    if (gap > 0.1 && gap < 2.0) gaps.push(gap);
  }
  if (gaps.length === 0) return 120;
  const avgGap = gaps.reduce((a, b) => a + b, 0) / gaps.length;
  // Convert average gap to BPM, clamped to a musical range
  const bpm = Math.round(60 / avgGap);
  return Math.max(60, Math.min(180, bpm));
}

// Snap a time value to the nearest beat subdivision
function quantizeTime(time, beatDuration) {
  const subdivisions = [1, 0.5, 0.25, 0.125]; // whole, half, quarter, eighth beat
  let bestTime = time;
  let bestDist = Infinity;
  for (const sub of subdivisions) {
    const grid = beatDuration * sub;
    const snapped = Math.round(time / grid) * grid;
    const dist = Math.abs(time - snapped);
    if (dist < bestDist) {
      bestDist = dist;
      bestTime = snapped;
    }
  }
  return bestTime;
}

// ── Note deduplication ─────────────────────────────────────────────────────

// Merge consecutive notes with the same MIDI value that are very close together
function deduplicateNotes(sequence) {
  if (sequence.length === 0) return [];
  const result = [{ ...sequence[0] }];
  for (let i = 1; i < sequence.length; i++) {
    const prev = result[result.length - 1];
    const curr = sequence[i];
    const gap = curr.time - prev.time;
    // If same note and close together, skip — it's the same held note
    if (curr.midi === prev.midi && gap < 0.25) continue;
    result.push({ ...curr });
  }
  return result;
}

// ── Main export: process a raw sequence ───────────────────────────────────

export function processSequence(rawSequence) {
  if (!rawSequence || rawSequence.length < 2) return rawSequence;

  // Step 1 — detect key
  const key = detectKey(rawSequence);
  const scaleNotes = getScaleNotes(key.root, key.mode);

  // Step 2 — snap all notes to the detected scale
  const keySnapped = rawSequence.map(note => {
    const snappedMidi = snapToScale(note.midi, scaleNotes);
    const pc = snappedMidi % 12;
    const octave = Math.floor(snappedMidi / 12) - 1;
    const noteName = `${NOTE_NAMES[pc]}${octave}`;
    return { ...note, midi: snappedMidi, noteName };
  });

  // Step 3 — deduplicate consecutive same notes
  const deduplicated = deduplicateNotes(keySnapped);

  // Step 4 — quantize timings to a musical grid
  const bpm = estimateTempo(deduplicated);
  const beatDuration = 60 / bpm;
  const quantized = deduplicated.map(note => ({
    ...note,
    time: quantizeTime(note.time, beatDuration),
  }));

  // Step 5 — sort by time and remove any duplicates created by quantization
  const sorted = quantized.sort((a, b) => a.time - b.time);
  const final = deduplicateNotes(sorted);

  return final;
}

export function getKeyName(sequence) {
  if (!sequence || sequence.length < 2) return null;
  const { root, mode } = detectKey(sequence);
  return `${NOTE_NAMES[root]} ${mode}`;
}
export interface TimeSignature {
  beats: number;
  beatType: number;
}

export interface Segment {
  segmentIndex: number;
  startMeasure: number;
  startPosition: number;
  startBeatInMeasure: number;
  startTick: number;
  endMeasure: number;
  endPosition: number;
  endBeatInMeasure: number;
  endTick: number;
}

export interface MarkerEvent {
  text: "[" | "]";
  tick: number;
  segmentIndex: number;
  kind: "segmentStart" | "segmentEnd";
  measure: number;
  beatInMeasure: number;
}

export interface MarkerStreamEvent {
  symbol: "⌜" | "⌝";
  measure: number;
  position: number;
  beatInMeasure: number;
  tick: number;
}

export interface Intro {
  ok: boolean;
  errorCode: string | null;
  message: string | null;
  ppq: number;
  partIndex: number;
  division: number;
  timeSignature: TimeSignature;
  ticksPerQuarter: number;
  ticksPerDivision: number;
  ticksPerMeasure: number;
  segmentCount: number;
  segments: Segment[];
  markerEvents: MarkerEvent[];
  markerStream?: MarkerStreamEvent[];
}

export interface Meter {
  syllablesPerLine: number[];
  meterPattern: string;
  meterName: string;
  meterType: string;
  timeSignature: TimeSignature;
}

export interface SongData {
  number: string;
  title: string;
  tuneName: string;
  hymnal: string;
  bookSlug: string;
  slug: string;
  lyricist: string;
  composer: string;
  textCopyright: string;
  musicCopyright: string;
  verses: number;
  tempoRange: string;
  midiUrl: string;
  intro: Intro;
  meter: Meter;
  markers: Record<string, unknown>[];
  songUrl?: string;
  creditsRaw?: string;
  credits?: string[];
  lyrics?: Record<string, string[]>;
}

export interface SongEntry {
  number: string;
  title: string;
  slug: string;
  url: string;
  collection: string;
  hymnal: string;
}

export interface Collection {
  title: string;
  slug: string;
  collectionUrl: string;
  bookThumbnail: Record<string, unknown>;
}

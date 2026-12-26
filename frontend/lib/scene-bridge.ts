export type SceneBridge = {
  scroll: number;
  velocity: number;
  pointerX: number;
  pointerY: number;
  energy: number;
  morph: number;
  morphOverride: number | null;
  palette: [number, number, number, number, number, number, number, number, number];
  reduced: boolean;
};

export const sceneBridge: SceneBridge = {
  scroll: 0,
  velocity: 0,
  pointerX: 0,
  pointerY: 0,
  energy: 0.15,
  morph: 0,
  morphOverride: null,
  palette: [0.91, 0.64, 0.36, 0.49, 0.88, 0.84, 0.96, 0.94, 0.9],
  reduced: false,
};

export function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace("#", "");
  const n = Number.parseInt(value, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function setPalette(colors: [string, string, string]) {
  const a = hexToRgb(colors[0]);
  const b = hexToRgb(colors[1]);
  const c = hexToRgb(colors[2]);
  sceneBridge.palette = [...a, ...b, ...c];
}

export function setEnergy(value: number) {
  sceneBridge.energy = value;
}

export function setMorph(value: number) {
  sceneBridge.morph = value;
}

export function setMorphOverride(value: number | null) {
  sceneBridge.morphOverride = value;
}

export function setPointer(x: number, y: number) {
  sceneBridge.pointerX = x;
  sceneBridge.pointerY = y;
}

export function setScroll(progress: number, velocity: number) {
  sceneBridge.scroll = progress;
  sceneBridge.velocity = velocity;
}

export function setReduced(value: boolean) {
  sceneBridge.reduced = value;
}

export const defaultPalette: [string, string, string] = [
  "#e8a45c",
  "#7edcd4",
  "#f4efe6",
];

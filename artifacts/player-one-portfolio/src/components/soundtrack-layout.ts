type Bounds = { left: number; top: number; width: number; height: number };

/** Anchor to the photographed painting, keeping the widget above the sofa. */
export function soundtrackPosition(painting: Bounds, couchTop: number, viewportWidth: number, height: number) {
  const width = Math.min(246, viewportWidth - 16);
  return {
    left: Math.max(8, Math.min(painting.left + painting.width / 2 - width / 2, viewportWidth - width - 8)),
    top: Math.max(8, Math.min(painting.top + (painting.height - height) / 2, couchTop - height - 8)),
  };
}

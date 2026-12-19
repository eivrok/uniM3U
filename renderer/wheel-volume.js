/**
 * Pure rules for mouse-wheel volume over the picture. Kept DOM-free so they are
 * unit-testable; app.js owns the listener and applies the result to the video.
 */

/** One wheel notch changes the volume by this much. */
export const VOLUME_STEP = 0.05;

// Chromium reports a mouse notch as about 100px of deltaY, more under display
// scaling (125px at 125%). Trackpads send many small deltas instead.
const NOTCH_PX = 100;

/**
 * Whether a wheel event should change the volume. Only over the picture, the
 * same area that double-click toggles fullscreen in, so the search overlay and
 * EPG bar keep their own scrolling. Ctrl+wheel is how trackpads report a pinch.
 */
export function shouldAdjustVolumeOnWheel({ onPicture, ctrlKey }) {
  return onPicture && !ctrlKey;
}

/**
 * Turn one wheel event into volume steps (+1 up, -1 down, 0 none), carrying
 * small trackpad deltas over in `accumulated` until they add up to a notch.
 * At most one step per event: a scaled notch (125px) must not count as more
 * than one, and a coalesced burst jumping the volume by 20% reads as a glitch.
 */
export function wheelSteps(accumulated, deltaY, deltaMode) {
  if (deltaY === 0) return { steps: 0, accumulated };
  // Line and page modes come from real wheels on some drivers; each event is a notch.
  if (deltaMode !== 0) return { steps: -Math.sign(deltaY), accumulated: 0 };

  const carried = Math.sign(accumulated) === Math.sign(deltaY) ? accumulated : 0;
  const total = carried + deltaY;
  if (Math.abs(total) < NOTCH_PX) return { steps: 0, accumulated: total };
  return { steps: -Math.sign(total), accumulated: 0 };
}

/**
 * Apply volume steps the way the volume slider does: the starting point is
 * what the slider shows (0 while muted), and reaching 0 mutes. Stepping down
 * while muted changes nothing, so M still brings back the earlier level.
 */
export function stepVolume({ volume, muted }, steps) {
  if (steps === 0 || (muted && steps < 0)) return { volume, muted };
  const start = muted ? 0 : volume;
  // Rounded to hundredths so repeated 0.05 steps land on 0.35, not 0.35000000000000003.
  const next = Math.min(1, Math.max(0, Math.round((start + steps * VOLUME_STEP) * 100) / 100));
  return { volume: next, muted: next === 0 };
}

/**
 * Text for the label beside the volume slider. Muted reads 0%, the same as the
 * slider shows; the mute icon already says why.
 */
export function formatVolumePercent({ volume, muted }) {
  return `${muted ? 0 : Math.round(volume * 100)}%`;
}

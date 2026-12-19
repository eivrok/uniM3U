import { describe, it, expect } from 'vitest';
import { shouldAdjustVolumeOnWheel, wheelSteps, stepVolume, formatVolumePercent, VOLUME_STEP } from './wheel-volume.js';

describe('shouldAdjustVolumeOnWheel', () => {
  it('adjusts when the wheel turns over the picture', () => {
    expect(shouldAdjustVolumeOnWheel({ onPicture: true, ctrlKey: false })).toBe(true);
  });

  it('ignores the wheel outside the picture, such as the EPG bar or search overlay', () => {
    expect(shouldAdjustVolumeOnWheel({ onPicture: false, ctrlKey: false })).toBe(false);
  });

  it('ignores ctrl+wheel, which is how trackpads report a pinch', () => {
    expect(shouldAdjustVolumeOnWheel({ onPicture: true, ctrlKey: true })).toBe(false);
  });
});

describe('wheelSteps', () => {
  it('turns one mouse notch up into one step up', () => {
    expect(wheelSteps(0, -100, 0).steps).toBe(1);
  });

  it('turns one mouse notch down into one step down', () => {
    expect(wheelSteps(0, 100, 0).steps).toBe(-1);
  });

  it('counts a scaled notch as exactly one step', () => {
    expect(wheelSteps(0, -125, 0).steps).toBe(1);
  });

  it('caps a coalesced burst at one step per event', () => {
    expect(wheelSteps(0, -400, 0).steps).toBe(1);
  });

  it('holds back a small trackpad delta', () => {
    expect(wheelSteps(0, -10, 0).steps).toBe(0);
  });

  it('keeps a small trackpad delta for the next event', () => {
    expect(wheelSteps(0, -10, 0).accumulated).toBe(-10);
  });

  it('steps once trackpad deltas add up to a notch', () => {
    expect(wheelSteps(-95, -10, 0).steps).toBe(1);
  });

  it('starts over after a step', () => {
    expect(wheelSteps(-95, -10, 0).accumulated).toBe(0);
  });

  it('drops the carried delta when the direction reverses', () => {
    expect(wheelSteps(-95, 10, 0).accumulated).toBe(10);
  });

  it('treats a line-mode event as a full notch', () => {
    expect(wheelSteps(0, -3, 1).steps).toBe(1);
  });

  it('ignores a purely horizontal scroll', () => {
    expect(wheelSteps(0, 0, 0).steps).toBe(0);
  });
});

describe('stepVolume', () => {
  it('raises the volume by one step', () => {
    expect(stepVolume({ volume: 0.5, muted: false }, 1).volume).toBe(0.55);
  });

  it('lowers the volume by one step', () => {
    expect(stepVolume({ volume: 0.5, muted: false }, -1).volume).toBe(0.45);
  });

  it('does not go above full volume', () => {
    expect(stepVolume({ volume: 0.98, muted: false }, 1).volume).toBe(1);
  });

  it('does not go below silence', () => {
    expect(stepVolume({ volume: 0.02, muted: false }, -1).volume).toBe(0);
  });

  it('mutes when stepped down to silence, as the slider does', () => {
    expect(stepVolume({ volume: VOLUME_STEP, muted: false }, -1).muted).toBe(true);
  });

  it('unmutes when stepped up from muted', () => {
    expect(stepVolume({ volume: 0.6, muted: true }, 1).muted).toBe(false);
  });

  it('steps up from where the muted slider shows, not the hidden volume', () => {
    expect(stepVolume({ volume: 0.6, muted: true }, 1).volume).toBe(VOLUME_STEP);
  });

  it('leaves a muted player untouched when stepped down, so M still restores the old level', () => {
    expect(stepVolume({ volume: 0.6, muted: true }, -1)).toEqual({ volume: 0.6, muted: true });
  });

  it('does not drift after many steps', () => {
    let v = { volume: 0, muted: false };
    for (let i = 0; i < 7; i++) v = stepVolume(v, 1);
    expect(v.volume).toBe(0.35);
  });
});

describe('formatVolumePercent', () => {
  it('shows the volume as a whole percentage', () => {
    expect(formatVolumePercent({ volume: 0.55, muted: false })).toBe('55%');
  });

  it('shows full volume as 100%', () => {
    expect(formatVolumePercent({ volume: 1, muted: false })).toBe('100%');
  });

  it('shows 0% while muted, matching the slider', () => {
    expect(formatVolumePercent({ volume: 0.6, muted: true })).toBe('0%');
  });

  it('rounds a volume set by dragging the slider', () => {
    expect(formatVolumePercent({ volume: 0.567, muted: false })).toBe('57%');
  });
});

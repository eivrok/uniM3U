import { describe, it, expect } from 'vitest';
import { shouldExitFullscreenOnDblclick } from './fullscreen.js';

describe('shouldExitFullscreenOnDblclick', () => {
  it('exits when fullscreen and the double-click lands on the picture', () => {
    expect(shouldExitFullscreenOnDblclick({ isFullscreen: true, onControls: false, onSearch: false })).toBe(true);
  });

  it('does nothing when not fullscreen', () => {
    expect(shouldExitFullscreenOnDblclick({ isFullscreen: false, onControls: false, onSearch: false })).toBe(false);
  });

  it('ignores double-clicks on the transport bar', () => {
    expect(shouldExitFullscreenOnDblclick({ isFullscreen: true, onControls: true, onSearch: false })).toBe(false);
  });

  it('ignores double-clicks inside the search overlay', () => {
    expect(shouldExitFullscreenOnDblclick({ isFullscreen: true, onControls: false, onSearch: true })).toBe(false);
  });
});

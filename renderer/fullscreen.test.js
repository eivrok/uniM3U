import { describe, it, expect } from 'vitest';
import { shouldToggleFullscreenOnDblclick } from './fullscreen.js';

describe('shouldToggleFullscreenOnDblclick', () => {
  it('toggles when the double-click lands on the picture', () => {
    expect(shouldToggleFullscreenOnDblclick({ onPicture: true, onControls: false })).toBe(true);
  });

  it('ignores double-clicks on the transport bar', () => {
    expect(shouldToggleFullscreenOnDblclick({ onPicture: true, onControls: true })).toBe(false);
  });

  it('ignores double-clicks outside the picture, such as the EPG bar or search overlay', () => {
    expect(shouldToggleFullscreenOnDblclick({ onPicture: false, onControls: false })).toBe(false);
  });
});

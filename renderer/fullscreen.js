/**
 * Pure gate for double-click-to-toggle-fullscreen. Kept DOM-free so the rule is
 * unit-testable; app.js owns the listener and works out where the click landed.
 */

/**
 * Whether a double-click should toggle fullscreen, in either direction. Only on
 * the picture itself, and not on the transport bar: rapid clicks on the volume
 * slider must not flip fullscreen. Anything outside the picture (the EPG bar
 * below it, the search overlay where a word may be double-clicked) is left alone.
 */
export function shouldToggleFullscreenOnDblclick({ onPicture, onControls }) {
  return onPicture && !onControls;
}

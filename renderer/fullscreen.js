/**
 * Pure gate for double-click-to-leave-fullscreen. Kept DOM-free so the rule is
 * unit-testable; app.js owns the listener and works out where the click landed.
 */

/**
 * Whether a double-click should leave fullscreen. Only while fullscreen, and
 * not on the transport bar or the search overlay: rapid clicks on the volume
 * slider or a word double-clicked in the search box must not kick the viewer
 * out of fullscreen.
 */
export function shouldExitFullscreenOnDblclick({ isFullscreen, onControls, onSearch }) {
  if (!isFullscreen) return false;
  return !onControls && !onSearch;
}

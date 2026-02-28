export function hapticLight() {
  // Android + some browsers
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    navigator.vibrate(12);
    return;
  }
  // iOS Safari: no real vibration API; fallback = no-op
}
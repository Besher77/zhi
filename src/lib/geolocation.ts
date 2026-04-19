/**
 * Browser geolocation with a two-step strategy to reduce failures and noisy console warnings.
 *
 * Chrome may call Google's network location service (you might see
 * "Network location provider at https://www.googleapis.com/ ... 403" in the console).
 * That comes from the browser, not your Maps API key. A **low-accuracy** request often
 * avoids that path (Wi‑Fi/cell triangulation) while still returning coordinates.
 *
 * If you still see 403: check Google Cloud (Geolocation API enabled if you use that product),
 * ad blockers, HTTPS, and location permission. The message can also appear even when
 * `getCurrentPosition` still succeeds.
 */
const OPT_TRY_FIRST: PositionOptions = {
  enableHighAccuracy: false,
  maximumAge: 0,
  timeout: 12000,
};

const OPT_RETRY: PositionOptions = {
  enableHighAccuracy: true,
  maximumAge: 0,
  timeout: 20000,
};

/**
 * Tries low-accuracy first, then high-accuracy if the first attempt fails (except permission denied).
 */
export function getCurrentPositionWithRetry(
  onSuccess: PositionCallback,
  onFinalError: PositionErrorCallback,
): void {
  navigator.geolocation.getCurrentPosition(
    onSuccess,
    (firstErr) => {
      if (firstErr.code === firstErr.PERMISSION_DENIED) {
        onFinalError(firstErr);
        return;
      }
      navigator.geolocation.getCurrentPosition(onSuccess, onFinalError, OPT_RETRY);
    },
    OPT_TRY_FIRST,
  );
}

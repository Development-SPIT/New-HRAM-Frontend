import { toast } from "sonner";

/**
 * Tells the user that a list or a dropdown failed to load, so an empty screen
 * is not mistaken for "no data". The fixed id keeps several failures on the
 * same screen down to one message.
 */
export function notifyLoadError(error: unknown, what: "data" | "options" = "data") {
  const err = error as { name?: string; code?: string; status?: number; response?: { status?: number } } | undefined;
  // Cancelled requests are not failures; expired sessions and missing
  // permissions are already handled elsewhere.
  if (err?.name === "AbortError" || err?.code === "ERR_CANCELED") return;
  const status = err?.response?.status ?? err?.status;
  if (status === 401 || status === 403) return;

  toast.error(
    what === "options"
      ? "Couldn't load some dropdown options. Please refresh the page."
      : "Couldn't load the data. Please refresh the page.",
    { id: `load-error-${what}` }
  );
}

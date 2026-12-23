// Copy a system name to the clipboard.
// Chain: Clipboard API -> textarea/execCommand fallback (webviews) ->
// window.prompt last resort. Returns true only when a copy actually happened.
export async function copySystemName(name) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(name);
      return true;
    }
    throw new Error("no clipboard API");
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = name;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      // fall through to prompt
    }
  }
  try {
    if (typeof window.prompt === "function") window.prompt("Copy system name:", name);
  } catch {
    // nowhere left to copy to
  }
  return false;
}

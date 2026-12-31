/* Static citations remain selectable without JavaScript. This enhancement
 * reports success only after the clipboard operation actually succeeds.
 */
(function () {
  "use strict";
  if (typeof document === "undefined") return;
  const section = document.getElementById("reproducibility");
  if (!section) return;
  const input = section.querySelector("#article-bibtex-text");
  const button = section.querySelector(".article-copy-citation");
  const status = section.querySelector(".article-copy-status");
  if (!input || !button || !status) return;
  button.hidden = false;
  button.addEventListener("click", async function () {
    try {
      if (typeof navigator.clipboard?.writeText !== "function") throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(input.value);
      status.textContent = "BibTeX copied.";
    } catch (_) {
      input.focus();
      input.select();
      status.textContent = "Citation selected. Use your device’s copy command.";
    }
  });
})();

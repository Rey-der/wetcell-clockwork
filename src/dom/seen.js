// Has the reader seen the page? What a page can tell the engine for its quiet start (mount option quiet).
//
// An engine that is loaded as a module cannot find that out in time by itself: the browser's own record of paints
// arrives a few frames after the paint. One case is certain, though, and the page knows it: a script that the
// page loads with blocking="render" holds the first frame back until it has run. While such a script runs for the
// first time, nothing has been shown.
//
//   <script type="module" blocking="render" src="/site/layout.js"></script>
//
//   // layout.js, with mount and renderHeld imported from this folder's index.js
//   let unseen = renderHeld(import.meta.url);          // true where the browser honours the attribute
//   const engine = mount({contract, quiet: () => !unseen});
//   engine.on();                                       // the first run: a free choice if nothing was shown yet
//   unseen = false;                                    // from here on the reader may have seen the page
//
// The first run has to happen while the script is evaluated, not after an await or in a callback: once the script
// has run, the browser renders. A browser that does not know the attribute loads the script like any other
// module; renderHeld answers false there and the engine starts quietly.
//
// This needs no inline script, so it works under a content security policy that allows scripts from the page's
// own origin only. (A first version used an inline line that set an attribute in the first animation frame. The
// page it was tried on forbids inline scripts, and the line never ran.)

/**
 * Whether the browser holds the first frame back for the module script with this URL.
 * @param {string} url the script's own URL (import.meta.url)
 * @param {Document} [root]
 * @returns {boolean} true if a script element with that source carries blocking="render" and the browser supports it
 */
export function renderHeld(url, root = document) {
  for (const script of root.querySelectorAll('script[src][blocking]')) {
    let same = false;
    try { same = new URL(script.src, root.baseURI).href === new URL(url, root.baseURI).href; } catch { /* not a URL: not this script */ }
    if (same && script.blocking?.supports?.('render') && script.blocking.contains('render')) return true;
  }
  return false;
}

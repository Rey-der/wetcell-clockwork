// Chooses the architecture stylesheet from ?arch=a1|a2|a3 before the first paint. Without script the page uses A2.
// A3 is the engine: it keeps the A2 stylesheet as the baseline it falls back to, and engine.js arranges on top of it.
// Content variants for experiments are applied the same way: ?content=... adds a class the harness can use.
(function () {
  var params = new URLSearchParams(location.search), arch = params.get('arch');
  var sheets = {a1: '../baselines/a1-breakpoints.css', a2: '../baselines/a2-native.css', a3: '../baselines/a2-native.css'};
  var link = document.getElementById('cw-arch');
  if (link && sheets[arch]) link.setAttribute('href', sheets[arch]);
  document.documentElement.setAttribute('data-arch', sheets[arch] ? arch : 'a2');
})();

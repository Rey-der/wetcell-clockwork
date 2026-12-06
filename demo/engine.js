// Architecture A3 on the demo page: mounts the engine when the page is opened with ?arch=a3.
// For A1 and A2 this module does nothing. If anything fails, the A2 stylesheet stays in charge.
import {mount} from '../src/dom/index.js';

if (document.documentElement.getAttribute('data-arch') === 'a3') {
  try {
    const [contract, profile] = await Promise.all(['data/engine-contract.json', 'data/profile.json'].map(async url => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`${url}: ${response.status}`);
      return response.json();
    }));
    const engine = mount({contract, profile, onResult: result => { document.documentElement.setAttribute('data-cw-result', result.status); }});
    window.clockwork = engine;   // for the development console and the browser tests
    engine.on();
  } catch (error) {
    console.error(error);
    document.documentElement.setAttribute('data-cw-result', 'failed');
  }
}

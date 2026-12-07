// The pattern of src/dom/seen.js on a fixture page: the engine's first run happens while this module is evaluated.
import {mount, renderHeld} from '../../../src/dom/index.js';

const COLUMN = {id: 'column', tree: {stack: ['a', 'b']}}, ROW = {id: 'row', tree: {row: ['a', 'b'], splits: ['1:1']}};
const contract = {schema: 'cw/contract@1', id: 'fixture', components: ['a', 'b'].map(id => ({id, priority: 1, mandatory: true})),
  readingOrder: ['a', 'b'], spacing: {row: 16, column: 24}, arrangements: [COLUMN, ROW]};

let unseen = renderHeld(import.meta.url);
window.held = unseen;
window.framesAtFirstRun = window.frames;   // counted by the page from its head on
window.results = [];
window.engine = mount({contract, quiet: () => !unseen, onResult: result => window.results.push(result)});
window.engine.on();
window.first = window.engine.result;
unseen = false;

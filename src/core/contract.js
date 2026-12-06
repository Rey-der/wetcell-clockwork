// The contract of a section (cw/contract@1): what the author promises about its content, and which
// arrangements the engine may choose from. Pure functions: no DOM, no clock, no randomness.
//
// An arrangement is a slicing tree over the components:
//   "id"                                   a component
//   {stack: [node, ...]}                   top to bottom
//   {row: [node, node], splits?, align?}   side by side, start to end; the proportion is one of the
//                                          consonant splits (harmony.js), optionally restricted by `splits`
// An arrangement may carry a cost in 0..1: 0 for the forms the author designed, more for forms the engine
// may fall back on. The cost only enters the score, never the hard rules.
// The reading order of a slicing tree is its depth-first order, so the order rule is decided here, once,
// when the contract is checked: an arrangement that contradicts the declared reading order is not a
// candidate at all, and the DOM order never has to change.
import {splits as allSplits} from './harmony.js';
import {inversions} from './geometry.js';

export const CONTRACT_SCHEMA = 'cw/contract@1';
export const MAX_PROPORTIONS = 256;   // per arrangement: the product of the split choices of its rows
const SPLIT_IDS = new Set(allSplits().map(s => s.id));
const ALIGN = ['start', 'center', 'end'];

const isLeaf = node => typeof node === 'string';

/** Component ids of a tree in reading order. @param {any} tree @returns {string[]} */
export function leaves(tree) {
  if (isLeaf(tree)) return [tree];
  return (tree.stack ?? tree.row ?? []).flatMap(leaves);
}

/** The row nodes of a tree in depth-first order: the order in which a candidate lists its splits. */
export function rowNodes(tree, out = []) {
  if (isLeaf(tree)) return out;
  if (tree.row) out.push(tree);
  for (const child of tree.stack ?? tree.row ?? []) rowNodes(child, out);
  return out;
}

/** The oriented splits a row may use. @param {any} row @param {{ratios?: string[]|null}} [profile] */
export function allowedSplits(row, profile = {}) {
  if (row.splits) return [...row.splits];
  return allSplits(profile.ratios ?? undefined).map(s => s.id);
}

/**
 * Every combination of variant options an arrangement may use, in the contract's order.
 * A state says which attribute values the section and the components carry, how wide the gaps are and
 * what the combination costs (0 = the full form, 1 = the most reduced one).
 * @returns {{key: string, options: Record<string, string>, section: string, form: Record<string, string>,
 *            gap: {row: number, column: number}, scale: number, cost: number}[]}
 */
export function statesOf(contract, arrangement) {
  const dims = contract.variants ?? [], spacing = {row: 16, column: 24, ...contract.spacing};
  let combos = [[]];
  for (const dim of dims) {
    const allowed = arrangement?.with?.[dim.id];
    const options = dim.options.filter(o => !allowed || allowed.includes(o.id));
    combos = combos.flatMap(c => options.map(o => [...c, [dim, o]]));
  }
  return combos.map(combo => {
    const options = {}, form = {}, section = [];
    let scale = 1, cost = 0;
    for (const [dim, option] of combo) {
      options[dim.id] = option.id;
      if (dim.target === 'section') section.push(`${dim.id}=${option.id}`);
      else form[dim.target] = [form[dim.target], `${dim.id}=${option.id}`].filter(Boolean).join(';');
      scale *= option.scale ?? 1; cost += option.cost ?? 0;
    }
    return {
      key: combo.map(([dim, option]) => `${dim.id}=${option.id}`).join(';') || '-',
      options, section: section.join(';') || '-', form,
      gap: {row: spacing.row * scale, column: spacing.column * scale}, scale,
      cost: Math.min(1, cost),
    };
  });
}

/**
 * Check a contract. Nothing is repaired: a contract with errors is not used.
 * @returns {{ok: boolean, errors: string[]}}
 */
export function validateContract(contract) {
  const errors = [], err = message => errors.push(message);
  if (!contract || typeof contract !== 'object') return {ok: false, errors: ['the contract is not an object']};
  if (contract.schema !== CONTRACT_SCHEMA) err(`schema must be ${CONTRACT_SCHEMA}`);
  const components = Array.isArray(contract.components) ? contract.components : [];
  if (!components.length) err('components: at least one component is required');
  const ids = new Set();
  for (const c of components) {
    if (!c || typeof c.id !== 'string' || !c.id) { err('components: every component needs an id'); continue; }
    if (ids.has(c.id)) err(`components: id ${c.id} is used twice`);
    ids.add(c.id);
    if (!(c.priority > 0)) err(`components: ${c.id} needs a priority above 0`);
    if (typeof c.mandatory !== 'boolean') err(`components: ${c.id} must say whether it is mandatory`);
    if (c.measure && !(c.measure.min <= c.measure.ideal?.[0] && c.measure.ideal[0] <= c.measure.ideal[1] && c.measure.ideal[1] <= c.measure.max)) {
      err(`components: ${c.id} measure needs min <= ideal[0] <= ideal[1] <= max`);
    }
    for (const field of ['gapBefore', 'minInline']) if (c[field] != null && !(c[field] >= 0)) err(`components: ${c.id} ${field} must be a number of at least 0`);
  }
  const order = Array.isArray(contract.readingOrder) ? contract.readingOrder : [];
  if (new Set(order).size !== order.length) err('readingOrder: an id is listed twice');
  for (const id of order) if (!ids.has(id)) err(`readingOrder: ${id} is not a component`);
  for (const c of components) if (c?.id && !c.orderFree && !order.includes(c.id)) err(`readingOrder: ${c.id} is missing and not declared orderFree`);

  const dims = contract.variants ?? [], dimIds = new Set();
  if (!Array.isArray(dims)) err('variants: must be a list');
  else for (const dim of dims) {
    if (!dim?.id || dimIds.has(dim.id)) { err(`variants: every dimension needs its own id (${dim?.id})`); continue; }
    dimIds.add(dim.id);
    if (dim.target !== 'section' && !ids.has(dim.target)) err(`variants: ${dim.id} targets ${dim.target}, which is neither "section" nor a component`);
    if (typeof dim.attribute !== 'string' || !dim.attribute.startsWith('data-cw-')) err(`variants: ${dim.id} needs an attribute that starts with data-cw-`);
    const options = Array.isArray(dim.options) ? dim.options : [];
    if (!options.length) err(`variants: ${dim.id} has no options`);
    if (new Set(options.map(o => o?.id)).size !== options.length) err(`variants: ${dim.id} lists an option twice`);
    for (const o of options) {
      if (!o?.id) { err(`variants: ${dim.id} has an option without id`); continue; }
      if (o.cost != null && !(o.cost >= 0 && o.cost <= 1)) err(`variants: ${dim.id}.${o.id} cost must lie in 0..1`);
      if (o.scale != null && !(o.scale > 0 && o.scale <= 1)) err(`variants: ${dim.id}.${o.id} scale must lie in 0..1 and be above 0`);
    }
  }
  for (const field of ['row', 'column']) if (contract.spacing?.[field] != null && !(contract.spacing[field] >= 0)) err(`spacing: ${field} must be a number of at least 0`);

  const arrangements = Array.isArray(contract.arrangements) ? contract.arrangements : [];
  if (!arrangements.length) err('arrangements: at least one arrangement is required');
  const arrangementIds = new Set();
  for (const a of arrangements) {
    if (!a?.id || arrangementIds.has(a.id)) { err(`arrangements: every arrangement needs its own id (${a?.id})`); continue; }
    arrangementIds.add(a.id);
    if (a.cost != null && !(a.cost >= 0 && a.cost <= 1)) err(`arrangements: ${a.id} cost must lie in 0..1`);
    const before = errors.length;
    checkTree(a.tree, a.id);
    if (errors.length > before) continue;
    const found = leaves(a.tree);
    for (const id of ids) {
      const count = found.filter(f => f === id).length;
      if (count !== 1) err(`arrangements: ${a.id} places ${id} ${count} times; every component is placed exactly once`);
    }
    for (const id of found) if (!ids.has(id)) err(`arrangements: ${a.id} places ${id}, which is not a component`);
    for (const [first, second] of inversions(order, found)) err(`arrangements: ${a.id} shows ${second} before ${first}, against the reading order`);
    const proportions = rowNodes(a.tree).reduce((n, row) => n * allowedSplits(row).length, 1);
    if (proportions > MAX_PROPORTIONS) err(`arrangements: ${a.id} has ${proportions} proportions; restrict the splits of its rows to at most ${MAX_PROPORTIONS}`);
    for (const [dimId, allowed] of Object.entries(a.with ?? {})) {
      const dim = Array.isArray(dims) ? dims.find(d => d.id === dimId) : null;
      if (!dim) { err(`arrangements: ${a.id} restricts ${dimId}, which is not a variant`); continue; }
      if (!Array.isArray(allowed) || !allowed.length || allowed.some(o => !dim.options.some(x => x.id === o))) err(`arrangements: ${a.id} restricts ${dimId} to options it does not have`);
    }
  }
  for (const r of contract.relaxations ?? []) {
    if (!r?.id || !Array.isArray(r.release) || !r.release.length) { err('relaxations: every relaxation needs an id and a list to release'); continue; }
    for (const id of r.release) if (!components.some(c => c.id === id && c.mandatory)) err(`relaxations: ${r.id} releases ${id}, which is not a mandatory component`);
  }
  if (contract.fallback) {
    if (!arrangementIds.has(contract.fallback.arrangement)) err(`fallback: ${contract.fallback.arrangement} is not an arrangement`);
  }
  return {ok: errors.length === 0, errors};

  function checkTree(node, where) {
    if (isLeaf(node)) return;
    if (!node || typeof node !== 'object') { err(`arrangements: ${where} has a node that is neither a component nor a stack or row`); return; }
    const kinds = ['stack', 'row'].filter(k => Array.isArray(node[k]));
    if (kinds.length !== 1) { err(`arrangements: ${where} has a node that is not exactly one of stack and row`); return; }
    if (node.stack && node.stack.length < 1) err(`arrangements: ${where} has an empty stack`);
    if (node.row) {
      if (node.row.length !== 2) err(`arrangements: ${where} has a row of ${node.row.length}; a row has exactly two parts (nest rows for more columns)`);
      if (node.splits && (!node.splits.length || node.splits.some(s => !SPLIT_IDS.has(s)))) err(`arrangements: ${where} names a split that is not a consonant ratio`);
      if (node.align && !ALIGN.includes(node.align)) err(`arrangements: ${where} align must be one of ${ALIGN.join(', ')}`);
    }
    for (const child of node.stack ?? node.row) checkTree(child, where);
  }
}

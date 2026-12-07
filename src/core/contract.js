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
// An arrangement or a variant option may be marked reserve: true. That is a form the author accepts only where no
// other form keeps the rules, for example a very reduced one for a tiny box. A candidate that uses a reserve
// form is considered only if no candidate without one is feasible and still in the running; so adding a reserve
// form to a contract changes nothing wherever a form that is not a reserve can be taken. "In the running" matters
// on a page: a form the rendered page contradicted is excluded, and a reserve is then tried before the section
// is left without a verified form. A contract needs at least one form that uses no reserve, counted over what
// its arrangements can reach with their `with` restrictions. Reserve forms count towards LIMITS.candidates.
//
// Reading order is checked twice. Here, once per contract: the depth-first order of a tree must not contradict
// the declared reading order, so the DOM order never has to change. That is necessary, not sufficient: a short
// part beside a stack can sit level with the stack's first part and be read before its second. So the solver
// checks the order again on the geometry of every candidate (rule "order").
//
// A contract may permit more than one order: alternativeOrders lists further orders of the same components
// that the author accepts, for example the action before a long introduction where the box is very small.
// An arrangement and a candidate then have to follow one of the permitted orders as a whole; a mixture of two
// is not accepted. The DOM order still never changes: under an alternative the parts are shown in another order
// than the document has them, and the order of focus and of assistive technology stays the document's. An
// author who permits an alternative says that the section still reads meaningfully that way. The engine does not
// prefer the declared order by itself: whether a form in an alternative order is taken is decided by the cost or
// the reserve standing its arrangement carries.
//
// A contract that passes validateContract is one the solver can handle: ids are plain, every number is finite
// and inside LIMITS, and the number of candidates is bounded.
import {splits as allSplits} from './harmony.js';
import {nearestOrder} from './geometry.js';

export const CONTRACT_SCHEMA = 'cw/contract@1';
export const LIMITS = Object.freeze({
  components: 32,       // per contract
  arrangements: 64,     // per contract
  depth: 64,            // nesting of a slicing tree
  nodes: 4096,          // leaves, stacks and rows of one slicing tree
  proportions: 256,     // per arrangement: the product of the split choices of its rows
  orders: 8,            // per contract: alternative reading orders
  candidates: 2048,     // per contract: arrangements x proportions x variant states
  length: 100000,       // CSS pixels: the largest gap or minimum width
  characters: 10000,    // the largest number of characters per line in a measure
  priority: Object.freeze([0.001, 1000]),
  scale: 0.01,          // the smallest scale of a variant option
});
export const MAX_PROPORTIONS = LIMITS.proportions;
const SPLIT_IDS = new Set(allSplits().map(s => s.id));
const ALIGN = ['start', 'center', 'end'];
// Ids are joined into keys with | ; = and spaces, so none of those may occur in an id.
const ID = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$/;

const isLeaf = node => typeof node === 'string';
const isId = v => typeof v === 'string' && ID.test(v);
const num = (v, lo, hi) => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;

/** Component ids of a tree in reading order. @param {any} tree @returns {string[]} */
export function leaves(tree) {
  if (isLeaf(tree)) return [tree];
  return (tree.stack ?? tree.row ?? []).flatMap(leaves);
}

/** The reading orders a contract permits: the declared one, then the alternatives. @returns {string[][]} */
export function ordersOf(contract) {
  return [contract.readingOrder ?? [], ...(contract.alternativeOrders ?? [])];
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
 *            gap: {row: number, column: number}, scale: number, cost: number, reserve: boolean}[]}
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
      reserve: combo.some(([, option]) => option.reserve === true),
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
  if (components.length > LIMITS.components) err(`components: at most ${LIMITS.components} components`);
  const ids = new Set();
  for (const c of components) {
    if (!c || !isId(c.id)) { err('components: every component needs an id of letters, digits, "_", "." and "-"'); continue; }
    if (ids.has(c.id)) err(`components: id ${c.id} is used twice`);
    ids.add(c.id);
    if (!num(c.priority, ...LIMITS.priority)) err(`components: ${c.id} needs a priority from ${LIMITS.priority[0]} to ${LIMITS.priority[1]}`);
    if (typeof c.mandatory !== 'boolean') err(`components: ${c.id} must say whether it is mandatory`);
    if (c.measure != null) {
      const m = c.measure, values = [m?.min, m?.ideal?.[0], m?.ideal?.[1], m?.max];
      if (!(Array.isArray(m?.ideal) && m.ideal.length === 2 && values.every(v => num(v, 0, LIMITS.characters)) && values.every((v, i) => !i || values[i - 1] <= v) && m.max > 0)) {
        err(`components: ${c.id} measure needs numbers with min <= ideal[0] <= ideal[1] <= max`);
      }
    }
    for (const field of ['gapBefore', 'minInline']) if (c[field] != null && !num(c[field], 0, LIMITS.length)) err(`components: ${c.id} ${field} must be a number from 0 to ${LIMITS.length}`);
  }
  const order = Array.isArray(contract.readingOrder) ? contract.readingOrder : [];
  if (contract.readingOrder != null && !Array.isArray(contract.readingOrder)) err('readingOrder: must be a list of component ids');
  if (new Set(order).size !== order.length) err('readingOrder: an id is listed twice');
  for (const id of order) if (!ids.has(id)) err(`readingOrder: ${id} is not a component`);
  for (const c of components) if (c?.id && !c.orderFree && !order.includes(c.id)) err(`readingOrder: ${c.id} is missing and not declared orderFree`);
  const orders = [order];
  if (contract.alternativeOrders != null && !Array.isArray(contract.alternativeOrders)) err('alternativeOrders: must be a list of orders');
  else {
    const alternatives = contract.alternativeOrders ?? [];
    if (alternatives.length > LIMITS.orders) err(`alternativeOrders: at most ${LIMITS.orders} orders`);
    for (const [i, alt] of alternatives.slice(0, LIMITS.orders).entries()) {
      // spread first: every() skips the holes of a sparse list, and a hole would leave a component out of the order
      const same = Array.isArray(alt) && alt.length === order.length && new Set(alt).size === alt.length && [...alt].every(id => order.includes(id));
      if (!same) err(`alternativeOrders: order ${i + 1} must list the components of readingOrder, each once`);
      else if (orders.some(o => o.every((id, k) => id === alt[k]))) err(`alternativeOrders: order ${i + 1} is the reading order or is listed twice`);
      else orders.push(alt);
    }
  }

  const dims = Array.isArray(contract.variants ?? []) ? contract.variants ?? [] : [], dimIds = new Set();
  const beforeVariants = errors.length;
  if (!Array.isArray(contract.variants ?? [])) err('variants: must be a list');
  for (const dim of dims) {
    if (!dim || !isId(dim.id) || dimIds.has(dim.id)) { err(`variants: every dimension needs its own id of letters, digits, "_", "." and "-" (${dim?.id})`); continue; }
    dimIds.add(dim.id);
    if (dim.target !== 'section' && !ids.has(dim.target)) err(`variants: ${dim.id} targets ${dim.target}, which is neither "section" nor a component`);
    if (typeof dim.attribute !== 'string' || !/^data-cw-[a-z0-9-]+$/.test(dim.attribute)) err(`variants: ${dim.id} needs an attribute that starts with data-cw-`);
    const options = Array.isArray(dim.options) ? dim.options : [];
    if (!options.length) err(`variants: ${dim.id} has no options`);
    if (new Set(options.map(o => o?.id)).size !== options.length) err(`variants: ${dim.id} lists an option twice`);
    for (const o of options) {
      if (!o || !isId(o.id)) { err(`variants: ${dim.id} has an option without an id of letters, digits, "_", "." and "-"`); continue; }
      if (o.cost != null && !num(o.cost, 0, 1)) err(`variants: ${dim.id}.${o.id} cost must lie in 0..1`);
      if (o.scale != null && !num(o.scale, LIMITS.scale, 1)) err(`variants: ${dim.id}.${o.id} scale must lie in ${LIMITS.scale}..1`);
      if (o.minInline != null && !num(o.minInline, 0, LIMITS.length)) err(`variants: ${dim.id}.${o.id} minInline must be a number from 0 to ${LIMITS.length}`);
      if (o.reserve != null && typeof o.reserve !== 'boolean') err(`variants: ${dim.id}.${o.id} reserve must be true or false`);
    }
    if (options.length && options.every(o => o?.reserve === true)) err(`variants: ${dim.id} has only reserve options; at least one option is not a reserve`);
  }
  const variantsOk = errors.length === beforeVariants;
  for (const field of ['row', 'column']) if (contract.spacing?.[field] != null && !num(contract.spacing[field], 0, LIMITS.length)) err(`spacing: ${field} must be a number from 0 to ${LIMITS.length}`);

  const arrangements = Array.isArray(contract.arrangements) ? contract.arrangements : [];
  if (!arrangements.length) err('arrangements: at least one arrangement is required');
  if (arrangements.length > LIMITS.arrangements) err(`arrangements: at most ${LIMITS.arrangements} arrangements`);
  const arrangementIds = new Set();
  let total = 0, nodes = 0, counted = 0, designed = false;
  for (const a of arrangements) {
    if (!a || !isId(a.id) || arrangementIds.has(a.id)) { err(`arrangements: every arrangement needs its own id of letters, digits, "_", "." and "-" (${a?.id})`); continue; }
    arrangementIds.add(a.id);
    if (a.cost != null && !num(a.cost, 0, 1)) err(`arrangements: ${a.id} cost must lie in 0..1`);
    if (a.reserve != null && typeof a.reserve !== 'boolean') err(`arrangements: ${a.id} reserve must be true or false`);
    const before = errors.length;
    nodes = 0;
    checkTree(a.tree, a.id, 1);
    if (errors.length > before) continue;
    const found = leaves(a.tree);
    for (const id of ids) {
      const count = found.filter(f => f === id).length;
      if (count !== 1) err(`arrangements: ${a.id} places ${id} ${count} times; every component is placed exactly once`);
    }
    for (const id of found) if (!ids.has(id)) err(`arrangements: ${a.id} places ${id}, which is not a component`);
    for (const [first, second] of nearestOrder(orders, found).inversions) err(`arrangements: ${a.id} shows ${second} before ${first}, against ${orders.length > 1 ? 'every permitted reading order' : 'the reading order'}`);
    const proportions = rowNodes(a.tree).reduce((n, row) => n * allowedSplits(row).length, 1);
    if (proportions > LIMITS.proportions) err(`arrangements: ${a.id} has ${proportions} proportions; restrict the splits of its rows to at most ${LIMITS.proportions}`);
    let states = 1;
    if (a.with != null && (typeof a.with !== 'object' || Array.isArray(a.with))) { err(`arrangements: ${a.id} with must be an object of variant: [options]`); continue; }
    for (const [dimId, allowed] of Object.entries(a.with ?? {})) {
      const dim = dims.find(d => d?.id === dimId);
      if (!dim) { err(`arrangements: ${a.id} restricts ${dimId}, which is not a variant`); continue; }
      if (!Array.isArray(allowed) || !allowed.length || new Set(allowed).size !== allowed.length || allowed.some(o => !(dim.options ?? []).some(x => x?.id === o))) err(`arrangements: ${a.id} restricts ${dimId} to options it does not have`);
    }
    if (variantsOk && errors.length === before) {
      for (const dim of dims) states *= a.with?.[dim.id]?.length ?? dim.options.length;
      total += proportions * states;
      counted++;
      // a form without a reserve: the arrangement is none, and every variant leaves it an option that is none
      if (a.reserve !== true && dims.every(dim => dim.options.some(o => o.reserve !== true && (a.with?.[dim.id]?.includes(o.id) ?? true)))) designed = true;
    }
  }
  if (arrangements.length && arrangements.every(a => a?.reserve === true)) err('arrangements: every arrangement is a reserve; at least one is not');
  else if (counted && counted === arrangements.length && !designed) err('arrangements: every form of the contract uses a reserve; at least one arrangement must be usable without one');
  if (total > LIMITS.candidates) err(`arrangements: the contract has ${total} candidates (arrangements x proportions x variant states); at most ${LIMITS.candidates}. Restrict splits or variants`);
  const relaxationIds = new Set();
  if (contract.relaxations != null && !Array.isArray(contract.relaxations)) err('relaxations: must be a list');
  else for (const r of contract.relaxations ?? []) {
    if (!r || !isId(r.id) || relaxationIds.has(r.id) || !Array.isArray(r.release) || !r.release.length) { err('relaxations: every relaxation needs its own id and a list to release'); continue; }
    relaxationIds.add(r.id);
    for (const id of r.release) if (!components.some(c => c?.id === id && c.mandatory)) err(`relaxations: ${r.id} releases ${id}, which is not a mandatory component`);
  }
  if (contract.fallback != null) {
    const f = contract.fallback, a = arrangements.find(x => x?.id === f?.arrangement);
    if (!a) err(`fallback: ${f?.arrangement} is not an arrangement`);
    if (f?.options != null && (typeof f.options !== 'object' || Array.isArray(f.options))) err('fallback: options must be an object of variant: option');
    else for (const [dimId, optionId] of Object.entries(f?.options ?? {})) {
      const dim = dims.find(d => d?.id === dimId);
      if (!dim) { err(`fallback: ${dimId} is not a variant`); continue; }
      if (!(dim.options ?? []).some(o => o?.id === optionId)) err(`fallback: ${dimId} has no option ${optionId}`);
      else if (a?.with?.[dimId] && !a.with[dimId].includes(optionId)) err(`fallback: arrangement ${a.id} does not allow ${dimId}=${optionId}`);
    }
  }
  return {ok: errors.length === 0, errors};

  function checkTree(node, where, depth) {
    if (++nodes > LIMITS.nodes) { if (nodes === LIMITS.nodes + 1) err(`arrangements: ${where} has more than ${LIMITS.nodes} nodes`); return; }
    if (isLeaf(node)) return;
    if (!node || typeof node !== 'object') { err(`arrangements: ${where} has a node that is neither a component nor a stack or row`); return; }
    if (depth > LIMITS.depth) { err(`arrangements: ${where} is nested deeper than ${LIMITS.depth} levels`); return; }
    const kinds = ['stack', 'row'].filter(k => Array.isArray(node[k]));
    if (kinds.length !== 1) { err(`arrangements: ${where} has a node that is not exactly one of stack and row`); return; }
    if (node.stack && node.stack.length < 1) err(`arrangements: ${where} has an empty stack`);
    if (node.row) {
      if (node.row.length !== 2) err(`arrangements: ${where} has a row of ${node.row.length}; a row has exactly two parts (nest rows for more columns)`);
      if (node.splits != null && (!Array.isArray(node.splits) || !node.splits.length || node.splits.some(s => !SPLIT_IDS.has(s)))) err(`arrangements: ${where} names a split that is not a consonant ratio`);
      else if (node.splits && new Set(node.splits).size !== node.splits.length) err(`arrangements: ${where} names a split twice`);
      if (node.align && !ALIGN.includes(node.align)) err(`arrangements: ${where} align must be one of ${ALIGN.join(', ')}`);
    }
    for (const child of node.stack ?? node.row) {
      if (nodes > LIMITS.nodes || errors.length > 200) return;   // a broken tree does not have to be listed in full
      checkTree(child, where, depth + 1);
    }
  }
}

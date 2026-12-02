const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const presets = require('../data/ex_affixes.json');
const indexOf = name => {
  const i = presets.findIndex(p => p.n === name);
  assert.notEqual(i, -1, name);
  return i;
};
function fixture() {
  const nodes = new Map();
  function getElementById(id) {
    if (!nodes.has(id)) nodes.set(id, {textContent: '（なし）', value: '', style: {}});
    return nodes.get(id);
  }
  const context = vm.createContext({
    document: {getElementById, querySelector: () => null, addEventListener() {}},
    window: {addEventListener() {}},
  });
  vm.runInContext(script.replace(/\bloadData\(\);\s*$/, ''), context);
  Object.assign(context, {
    EX_PRESETS: presets,
    closeAll() {}, hideTT() {}, calc() {}, restoreAmuletState() {}, amuletDefaultState() {},
  });
  return {context, getElementById};
}

for (const a of presets.filter(p => /^EX.+A$/.test(p.n))) {
  const tier3 = a.n.slice(0, -1) + 'Ⅲ';
  for (const [first, competing] of [[tier3, a.n], [a.n, tier3]]) {
    const {context: c, getElementById: el} = fixture();
    c.selDD('weapon_ex0', indexOf(first));
    assert.equal(c.getN('weapon_ex0'), first);
    const other = first === 'EXウィークPBブーストⅢ' ? 'EXペインラウズⅢ' : 'EXウィークPBブーストⅢ';
    c.selDD('weapon_ex1', indexOf(other));

    assert.match(c.renderItems('weapon_ex1', [presets[indexOf(competing)]], ''), /class="dd-item disabled"/);
    c.selDD('weapon_ex1', indexOf(competing));
    assert.equal(c.getN('weapon_ex1'), other, 'blocked selection preserves the target slot');
    assert.equal(el('weapon_ex1_s').value, presets[indexOf(other)].s, 'blocked selection preserves stats');

    c.selDD('weapon_ex0', indexOf(competing));
    assert.equal(c.getN('weapon_ex0'), competing, 'grade can be replaced in the same slot');
    c.selDD('weapon_ex0', indexOf('（なし）'));
    c.selDD('weapon_ex1', indexOf(competing));
    assert.equal(c.getN('weapon_ex1'), competing, 'clearing first slot removes the conflict');
  }
}

const {context: legacy, getElementById: el} = fixture();
legacy.applyState({af: {weapon_ex0: 'EXターンオーバーA', weapon_ex1: 'EXターンオーバーⅢ'}});
assert.equal(legacy.getN('weapon_ex0'), 'EXターンオーバーA');
assert.equal(legacy.getN('weapon_ex1'), 'EXターンオーバーⅢ');
assert.equal(el('ex_dupe_warn').style.display, 'block');
assert.match(el('ex_dupe_warn').textContent, /同系統.*EXターンオーバー/);
legacy.selDD('weapon_ex1', indexOf('EXウィークPBブーストⅢ'));
assert.equal(el('ex_dupe_warn').style.display, 'none');

console.log('PASS: EX A/Ⅲ families are excluded in both orders; unrelated EX and same-slot replacement work; legacy saves warn without mutation.');

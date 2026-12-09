// ---------------------------------------------------------------- saved progress
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const Prog = {
  endless() { return store.get('cj_endless', '0') === '1'; },
  unlockEndless() { store.set('cj_endless', '1'); },
  best() { return { m: parseInt(store.get('cj_e_best_m', '0'), 10) || 0 }; },
  saveBest(m) { if (m > this.best().m) { store.set('cj_e_best_m', String(m)); return true; } return false; },
  wallet() { return parseInt(store.get('cj_wallet', '0'), 10) || 0; },
  addWallet(n) { store.set('cj_wallet', String(this.wallet() + n)); },
  owned() {
    try { const a = JSON.parse(store.get('cj_owned', '["joker"]')); if (Array.isArray(a)) return a.indexOf('joker') < 0 ? a.concat('joker') : a; } catch (e) { /* ignore */ }
    return ['joker'];
  },
  buy(id) {
    const c = CHARS.find(x => x.id === id), own = this.owned();
    if (!c || own.indexOf(id) >= 0 || this.wallet() < c.price) return false;
    store.set('cj_wallet', String(this.wallet() - c.price));
    store.set('cj_owned', JSON.stringify(own.concat(id)));
    return true;
  },
  char() {
    const id = store.get('cj_char', 'joker');
    return (this.owned().indexOf(id) >= 0 && CHARS.find(c => c.id === id)) || CHARS[0];
  },
  setChar(id) { store.set('cj_char', id); },
  tried() { try { const a = JSON.parse(store.get('cj_tried', '[]')); return Array.isArray(a) ? a : []; } catch (e) { return []; } },
  trialAvailable(id) { return this.tried().indexOf(id) < 0; },          // one free trial per character
  useTrial(id) { const t = this.tried(); if (t.indexOf(id) < 0) store.set('cj_tried', JSON.stringify(t.concat(id))); },
  spend(n) { if (this.wallet() < n) return false; store.set('cj_wallet', String(this.wallet() - n)); return true; },
  lv(id) { return parseInt(store.get('cj_up_' + id, '0'), 10) || 0; },
  upgrade(id) {
    const u = UPGRADES.find(x => x.id === id), l = this.lv(id);
    if (!u || l >= u.costs.length || !this.spend(u.costs[l])) return false;
    store.set('cj_up_' + id, String(l + 1)); return true;
  },
  stock(id) { return parseInt(store.get('cj_it_' + id, '0'), 10) || 0; },
  buyItem(id) {
    const it = ITEMS.find(x => x.id === id);
    if (!it || this.stock(id) >= ITEM_MAX || !this.spend(it.price)) return false;
    store.set('cj_it_' + id, String(this.stock(id) + 1)); return true;
  },
  useItem(id) { const n = this.stock(id); if (n <= 0) return false; store.set('cj_it_' + id, String(n - 1)); return true; },
  clv(id) { return parseInt(store.get('cj_cl_' + id, '0'), 10) || 0; },
  charUp(id) {
    const l = this.clv(id);
    if (!CHAR_UP[id] || l >= CHAR_MAX || this.owned().indexOf(id) < 0 || !this.spend(charUpCost(id, l + 1))) return false;
    store.set('cj_cl_' + id, String(l + 1)); return true;
  },
  cosOwned() { try { const a = JSON.parse(store.get('cj_cos', '[]')); return Array.isArray(a) ? a : []; } catch (e) { return []; } },
  hasCos(kind, id) { const list = kind === 'trail' ? TRAILS : BURSTS; return list[0].id === id || this.cosOwned().indexOf(kind + ':' + id) >= 0; },
  buyCos(kind, id) {
    const c = (kind === 'trail' ? TRAILS : BURSTS).find(x => x.id === id);
    if (!c || this.hasCos(kind, id) || !this.spend(c.price)) return false;
    store.set('cj_cos', JSON.stringify(this.cosOwned().concat(kind + ':' + id))); return true;
  },
  equipped(kind) {
    const list = kind === 'trail' ? TRAILS : BURSTS, id = store.get('cj_eq_' + kind, list[0].id);
    return (this.hasCos(kind, id) && list.find(c => c.id === id)) || list[0];
  },
  equip(kind, id) { if (this.hasCos(kind, id)) store.set('cj_eq_' + kind, id); },
  state() {
    try { const v = JSON.parse(store.get('cj_missions', 'null')); if (v && v.active) return v; } catch (e) { /* ignore */ }
    return { active: [0, 1, 2], next: 3 };
  },
  save(st) { store.set('cj_missions', JSON.stringify(st)); }
};
if (/[?&]unlock\b/.test(location.search)) Prog.unlockEndless();   // owner shortcut: add ?unlock to the URL

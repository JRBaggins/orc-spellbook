// Permanent zero-dependency behavioral regression tests exercising the real view/app.js
// controller in both panel and full-tab modes.
import assert from 'node:assert/strict';
import test from 'node:test';
import { BUILTIN_PROMPTS } from '../src/data/catalog.mjs';
import { validatePrompt } from '../src/data/schema.mjs';
import { startWorker } from '../src/worker.mjs';
import { ZH_SAMPLES } from './fixtures/bilingual-samples-zh.mjs';
import { makeBootstrap, mountController } from './helpers/mini-dom.mjs';

function makeCustom(id, body = 'original {{x}}', title = id) {
  return validatePrompt({ id, title, prompt: body, category: 'build-code' }, { origin: 'custom' }).prompt;
}

function createMemoryOrca() {
  const storage = new Map();
  const handlers = new Map();
  const orca = {
    api: { major: 1, minor: 10 },
    log: () => {},
    storage: {
      async get(key) { return storage.has(key) ? storage.get(key) : null; },
      async set(key, value) { storage.set(key, value); },
      async delete(key) { storage.delete(key); },
    },
    settings: { async get() { return undefined; } },
    statusBar: { update() {} },
    host: { has: () => true, call: async (m) => (m === 'workspace.readContext' ? { workspaceId: 'ws-1', displayName: 'demo', terminals: [] } : []) },
    panels: {
      handle(name, fn) {
        handlers.set(name, fn);
        return { dispose() { handlers.delete(name); } };
      },
      post() {},
    },
    commands: { register: () => ({ dispose() {} }) },
    events: { on: () => ({ dispose() {} }) },
  };
  return { orca, storage, handlers };
}

// #6 Overlapping exports & closing Packs (saveAs + <a download> fallback, panel + tab)
for (const mode of ['panel', 'tab']) {
  for (const withFiles of [true, false]) {
    test(`#6 overlapping exports fire once and closing Packs cancels delivery (${mode}, ${withFiles ? 'saveAs' : 'download'})`, async () => {
      const resolvers = [];
      const ctx = await mountController({
        mode,
        withFiles,
        handler: async (name) => {
          if (name === 'atlas.bootstrap') return makeBootstrap({ customPrompts: [makeCustom('init')], customTotal: 1 });
          if (name === 'atlas.listPromptsPage') {
            return new Promise((resolve) => {
              resolvers.push((id) => resolve({ ok: true, source: 'custom', offset: 0, total: 1, revision: `rev-${id}`, items: [makeCustom(id)], hasMore: false }));
            });
          }
          return { ok: true };
        },
      });
      try {
        ctx.click('[data-tab="library"]');
        ctx.click('[data-action="open-packs"]');
        ctx.click('[data-action="export-pack"]');
        ctx.click('[data-action="export-pack"]');
        assert.equal(resolvers.length, 2);

        // Superseded fetch #1 resolves first -> no save/download, no state mutation, no toast
        resolvers[0]('old');
        await ctx.flush();
        assert.equal(ctx.saves.length + ctx.downloads.length, 0);
        assert.equal(ctx.document.querySelector('[data-open-prompt="old"]'), null);
        assert.equal(ctx.document.getElementById('toast-root').textContent, '');

        // Current fetch #2 resolves -> exactly 1 delivery with newer snapshot
        resolvers[1]('new');
        await ctx.flush();
        assert.equal(ctx.saves.length + ctx.downloads.length, 1);
        if (withFiles) {
          assert.equal(JSON.parse(ctx.saves[0].data).prompts[0].id, 'new');
        }

        // Closing Packs while export #3 fetch is pending -> 0 extra deliveries
        ctx.click('[data-action="export-pack"]');
        ctx.click('[data-action="close-packs"]');
        resolvers[2]('closed');
        await ctx.flush();
        assert.equal(ctx.saves.length + ctx.downloads.length, 1);
      } finally {
        ctx.cleanup();
      }
    });
  }
}

// #2 Pending create ID edits (change slug, clear slug, normalized slug)
for (const mode of ['panel', 'tab']) {
  test(`#2 pending create preserves replaced/cleared #ed-id and promotes normalized IDs (${mode})`, async () => {
    const submitted = [];
    const resolvers = [];
    const ctx = await mountController({
      mode,
      handler: async (name, payload) => {
        if (name === 'atlas.bootstrap') return makeBootstrap({ customPrompts: [], customTotal: 0 });
        if (name === 'atlas.saveCustomPrompt') {
          submitted.push(payload);
          return new Promise((resolve) => resolvers.push(resolve));
        }
        return { ok: true };
      },
    });
    try {
      ctx.click('[data-tab="library"]');

      // A: submit "first", replace with "second" while pending -> stays create with "second"
      ctx.click('[data-action="new-prompt"]');
      ctx.input('#ed-title', 'One');
      ctx.input('#ed-id', 'first');
      ctx.input('#ed-prompt', 'Body 1');
      ctx.submit();
      ctx.input('#ed-id', 'second');
      const pFirst = makeCustom('first', 'Body 1', 'One');
      resolvers[0]({ ok: true, prompt: pFirst, customPrompts: [pFirst], customTotal: 1 });
      await ctx.flush();
      assert.equal(ctx.document.getElementById('ed-id').value, 'second');
      assert.equal(ctx.document.getElementById('ed-id').readOnly, false);
      ctx.click('[data-action="close-editor"]');

      // B: submit "first", clear #ed-id while pending -> stays create & empty
      ctx.click('[data-action="new-prompt"]');
      ctx.input('#ed-title', 'Two');
      ctx.input('#ed-id', 'first');
      ctx.input('#ed-prompt', 'Body 2');
      ctx.submit();
      ctx.input('#ed-id', '');
      resolvers[1]({ ok: true, prompt: pFirst, customPrompts: [pFirst], customTotal: 1 });
      await ctx.flush();
      assert.equal(ctx.document.getElementById('ed-id').value, '');
      assert.equal(ctx.document.getElementById('ed-id').readOnly, false);
      ctx.click('[data-action="close-editor"]');

      // C: submit "My ID" -> worker normalizes to "my-id", edit body while pending -> promotes cleanly to edit
      ctx.click('[data-action="new-prompt"]');
      ctx.input('#ed-title', 'Norm');
      ctx.input('#ed-id', 'My ID');
      ctx.input('#ed-prompt', 'Initial');
      ctx.submit();
      ctx.input('#ed-prompt', 'Edited while pending');
      const pNorm = makeCustom('my-id', 'Initial', 'Norm');
      resolvers[2]({ ok: true, prompt: pNorm, customPrompts: [pFirst, pNorm], customTotal: 2 });
      await ctx.flush();
      assert.equal(ctx.document.getElementById('ed-id').value, 'my-id');
      assert.equal(ctx.document.getElementById('ed-id').readOnly, true);
      assert.equal(ctx.document.getElementById('editor-modal-title').textContent, 'Edit Custom Prompt');
      ctx.submit();
      assert.equal(submitted.at(-1).mode, 'edit');
      assert.equal(submitted.at(-1).id, 'my-id');
      const pNorm2 = makeCustom('my-id', 'Edited while pending', 'Norm');
      resolvers[3]({ ok: true, prompt: pNorm2, customPrompts: [pFirst, pNorm2], customTotal: 2 });
      await ctx.flush();
    } finally {
      ctx.cleanup();
    }
  });
}

// #13 + P2-A + P2-B: Off-page import eviction, Load more recovery, open palette reconciliation
for (const mode of ['panel', 'tab']) {
  test(`#13/P2-A/P2-B failed off-page import refresh evicts stale record, updates open palette, and recovers via Load more (${mode})`, async () => {
    const mock = createMemoryOrca();
    const worker = await startWorker(mock.orca);
    const items = Array.from({ length: 60 }, (_, i) =>
      makeCustom(`long${i}`, `${'A'.repeat(17_000)}-${i} {{slot}}`, i === 54 ? 'unicornquartz54' : `Long ${i}`)
    );
    mock.storage.set('atlas.customIndex', items.map((p) => p.id));
    for (const p of items) mock.storage.set(`atlas.custom.${p.id}`, p);

    let failLong54Once = true;
    const ctx = await mountController({
      mode,
      handler: async (name, input) => {
        if (name === 'atlas.getPrompt' && input?.id === 'long54' && failLong54Once) {
          failLong54Once = false;
          return { ok: false, error: 'storage_read_failed' };
        }
        return mock.handlers.get(name)(input);
      },
    });
    try {
      ctx.click('[data-tab="library"]');
      ctx.click('[data-cat="custom"]');
      let guard = 0;
      while (ctx.document.querySelector('[data-load-more="custom"]') && guard++ < 6) {
        ctx.click('[data-load-more="custom"]');
        await ctx.flush();
      }
      assert.equal(ctx.document.querySelector('[data-cat="custom"] .pill-count').textContent, '60');

      // Store private unsaved variable on unrelated record long56
      ctx.click('[data-open-prompt="long56"]');
      ctx.input('[data-var-prompt="long56"]', 'KEEP_LONG56_VAR');
      if (mode === 'panel') ctx.click('[data-action="close-drawer"]');

      // Start import updating long1, long54, long55; while palette is open with long54 focused
      ctx.click('[data-action="open-packs"]');
      const packPayload = {
        prompts: [
          { id: 'long1', title: 'Long 1', prompt: 'fresh1 {{slot}}' },
          { id: 'long54', title: 'unicornquartz54', prompt: 'fresh54 {{slot}}' },
          { id: 'long55', title: 'Long 55', prompt: 'fresh55 {{slot}}' },
        ],
      };
      ctx.input('#pack-import-json', JSON.stringify(packPayload));

      // Open palette on top & focus unicornquartz54 before submitting underlying import
      ctx.keydown(ctx.document, 'k', { metaKey: true });
      ctx.input('#palette-input', 'unicornquartz54');
      const palOpt = ctx.document.querySelector('[data-palette-pick="long54"]');
      assert.ok(palOpt);
      palOpt.focus();

      // Trigger import beneath open palette (bypassing modal close via direct button click)
      ctx.click('[data-action="submit-import-pack"]');
      await ctx.flush(24);

      // P2-B: evicted long54 must be removed from both library AND open palette immediately
      assert.equal(ctx.document.querySelector('[data-open-prompt="long54"]'), null);
      assert.equal(ctx.document.querySelector('#palette-list [data-palette-pick="long54"]'), null);
      const ae = ctx.document.activeElement;
      const validFocus =
        ae?.id === 'palette-input' ||
        Boolean(ae?.classList?.contains('palette-item') && ae.dataset?.palettePick && ae.dataset.palettePick !== 'long54');
      assert.equal(validFocus, true, `unexpected focus after eviction: ${ae?.id || ae?.dataset?.palettePick || ae?.tagName}`);

      // Verify stale-click guard ignores a removed palette option without closing palette
      const staleBtn = ctx.document.createElement('button');
      staleBtn.dataset.palettePick = 'long54';
      ctx.document.getElementById('palette-list').appendChild(staleBtn);
      staleBtn.click();
      assert.ok(ctx.document.getElementById('palette-input'), 'palette must remain open after stale click');
      assert.equal(ctx.document.querySelector('#palette-list [data-palette-pick="long54"]'), null);

      // Close palette & Packs; verify Load more (1 left) is shown and long56 keeps unsaved var
      ctx.keydown(ctx.document.activeElement, 'Escape');
      ctx.click('[data-action="close-packs"]');
      assert.equal(ctx.document.querySelector('[data-cat="custom"] .pill-count').textContent, '59');
      assert.ok(ctx.document.querySelector('[data-load-more="custom"]'));

      // P2-A: clicking Load more retries evicted long54 and restores full 60/60 library with fresh body
      ctx.click('[data-load-more="custom"]');
      await ctx.flush(24);
      assert.equal(ctx.document.querySelector('[data-cat="custom"] .pill-count').textContent, '60');
      assert.equal(ctx.document.querySelector('[data-load-more="custom"]'), null);

      ctx.click('[data-open-prompt="long54"]');
      assert.match(ctx.document.getElementById('inspector-prompt-preview').textContent, /fresh54/);
      if (mode === 'panel') ctx.click('[data-action="close-drawer"]');

      ctx.click('[data-open-prompt="long56"]');
      assert.equal(ctx.document.querySelector('[data-var-prompt="long56"]').value, 'KEEP_LONG56_VAR');
    } finally {
      ctx.cleanup();
      await worker.stop();
    }
  });
}

// #21 + #7 + #6 (dock) + #9 + #10 combined controller invariants
test('#21/#7/#6/#9/#10 palette focus preservation, Packs draft isolation, dock pinning, theme focus, and live counts', async () => {
  let resolveImport;
  let resolveSave;
  const ctx = await mountController({
    mode: 'tab',
    handler: async (name) => {
      if (name === 'atlas.bootstrap') return makeBootstrap({ customPrompts: [], customTotal: 0 });
      if (name === 'atlas.importPack') return new Promise((r) => { resolveImport = r; });
      if (name === 'atlas.saveCustomPrompt') return new Promise((r) => { resolveSave = r; });
      return { ok: true };
    },
  });
  try {
    // Theme cycle preserves focus
    const themeBtn = ctx.document.querySelector('[data-action="cycle-theme"]');
    themeBtn.focus();
    themeBtn.click();
    assert.equal(ctx.document.activeElement?.dataset?.action, 'cycle-theme');

    // Reopened Packs draft survives older import & palette item focus is never stolen
    ctx.click('[data-tab="library"]');
    ctx.click('[data-action="open-packs"]');
    ctx.input('#pack-import-json', JSON.stringify([{ id: 'imp-1', title: 'Imp 1', prompt: 'Body' }]));
    ctx.click('[data-action="submit-import-pack"]');
    ctx.click('[data-action="close-packs"]');
    ctx.click('[data-action="open-packs"]');
    ctx.input('#pack-import-json', 'KEEP_NEW_DRAFT');

    ctx.keydown(ctx.document, 'k', { metaKey: true });
    const palItem = ctx.document.getElementById('palette-item-3');
    palItem.focus();
    const lockedId = palItem.dataset.palettePick;

    const pImp = makeCustom('imp-1', 'Body', 'Imp 1');
    resolveImport({ ok: true, added: 1, updated: 0, skipped: 0, customPrompts: [pImp], customTotal: 1, affectedIds: ['imp-1'], warnings: [] });
    await ctx.flush();
    assert.equal(ctx.document.getElementById('pack-import-json').value, 'KEEP_NEW_DRAFT');
    assert.equal(ctx.document.activeElement?.dataset?.palettePick, lockedId);
    assert.equal(ctx.document.querySelector('[data-cat="all"] .pill-count').textContent, String(BUILTIN_PROMPTS.length + 1));
    assert.equal(ctx.document.querySelector('[data-cat="custom"] .pill-count').textContent, '1');

    // Underlying editor save closing does not steal palette focus
    ctx.keydown(ctx.document.activeElement, 'Escape');
    ctx.click('[data-action="close-packs"]');
    ctx.click('[data-action="new-prompt"]');
    ctx.input('#ed-title', 'Bg Save');
    ctx.input('#ed-prompt', 'Bg Body');
    ctx.submit();
    ctx.keydown(ctx.document, 'k', { metaKey: true });
    const palItem2 = ctx.document.getElementById('palette-item-2');
    palItem2.focus();
    const lockedId2 = palItem2.dataset.palettePick;
    const pBg = makeCustom('bg-1', 'Bg Body', 'Bg Save');
    resolveSave({ ok: true, prompt: pBg, customPrompts: [pImp, pBg], customTotal: 2 });
    await ctx.flush();
    assert.equal(ctx.document.activeElement?.dataset?.palettePick, lockedId2);

    // Filtered full-tab dock pins explicit palette selection and clears on search
    ctx.keydown(ctx.document.activeElement, 'Escape');
    ctx.click('[data-cat="humanities-thinking"]');
    ctx.click('[data-action="open-palette"]');
    ctx.input('#palette-input', 'autoresearch');
    ctx.click('[data-palette-pick="leader-karpathy-autoresearch"]');
    assert.match(ctx.document.getElementById('dock-inspector-title').textContent, /Autoresearch/);
    ctx.input('#library-search', 'no-such-prompt-xyz');
    assert.equal(ctx.document.getElementById('dock-inspector-title'), null);
  } finally {
    ctx.cleanup();
  }
});

// Gate 3 Cycle 3 P2-B: deletion confirmed with reloadRequired reconciles open palette BEFORE refresh settles
for (const mode of ['panel', 'tab']) {
  test(`P2-B confirmed delete removes option from open palette before pending refresh settles (${mode})`, async () => {
    const mock = createMemoryOrca();
    const worker = await startWorker(mock.orca);
    const items = Array.from({ length: 60 }, (_, i) =>
      makeCustom(`long${i}`, `${'A'.repeat(17_000)}-${i} {{slot}}`, i === 54 ? 'unicornquartz54' : `Long ${i}`)
    );
    mock.storage.set('atlas.customIndex', items.map((p) => p.id));
    for (const p of items) mock.storage.set(`atlas.custom.${p.id}`, p);

    let deleteDone = false;
    let releaseDeleteAck = null;
    let releasePageRefresh = null;
    const ctx = await mountController({
      mode,
      handler: async (name, input) => {
        if (name === 'atlas.deleteCustomPrompt') {
          const res = await mock.handlers.get(name)(input);
          deleteDone = true;
          return new Promise((resolve) => {
            releaseDeleteAck = () => resolve(res);
          });
        }
        if (name === 'atlas.listPromptsPage' && deleteDone) {
          return new Promise((resolve) => {
            releasePageRefresh = async () => resolve(await mock.handlers.get(name)(input));
          });
        }
        return mock.handlers.get(name)(input);
      },
    });
    try {
      ctx.click('[data-tab="library"]');
      ctx.click('[data-cat="custom"]');
      let guard = 0;
      while (ctx.document.querySelector('[data-load-more="custom"]') && guard++ < 6) {
        ctx.click('[data-load-more="custom"]');
        await ctx.flush();
      }
      ctx.click('[data-open-prompt="long54"]');
      ctx.click('[data-drawer-action="delete"]');
      ctx.click('[data-action="accept-confirm"]');
      await ctx.flush();

      // Open palette & focus long54 while delete ack is still pending
      assert.equal(typeof releaseDeleteAck, 'function');
      ctx.keydown(ctx.document, 'k', { metaKey: true });
      ctx.input('#palette-input', 'unicornquartz54');
      const opt = ctx.document.querySelector('[data-palette-pick="long54"]');
      assert.ok(opt);
      opt.focus();

      // Release delete ack (reloadRequired: true) while holding page 0 refresh pending
      releaseDeleteAck();
      await ctx.flush();
      assert.equal(typeof releasePageRefresh, 'function');
      assert.equal(ctx.document.querySelector('#palette-list [data-palette-pick="long54"]'), null);
      const ae = ctx.document.activeElement;
      const validFocus =
        ae?.id === 'palette-input' ||
        Boolean(ae?.classList?.contains('palette-item') && ae.dataset?.palettePick && ae.dataset.palettePick !== 'long54');
      assert.equal(validFocus, true, `unexpected focus during pending delete refresh: ${ae?.id || ae?.dataset?.palettePick || ae?.tagName}`);

      releasePageRefresh();
      await ctx.flush(24);
    } finally {
      ctx.cleanup();
      await worker.stop();
    }
  });
}

test('zh-CN library search finds legacy Chinese keyword tags across expanded catalog', async () => {
  const boot = makeBootstrap();
  boot.settings.language = 'zh-CN';
  const ctx = await mountController({
    mode: 'tab',
    locale: 'zh-CN',
    handler: async (name) => (name === 'atlas.bootstrap' ? boot : { ok: true }),
  });
  try {
    ctx.click('[data-tab="library"]');
    for (const term of ZH_SAMPLES.legacyZhSearchTerms) {
      ctx.input('#library-search', term);
      const count = ctx.document.querySelectorAll('#library-results .prompt-card').length;
      assert.ok(count >= 1, `Expected >=1 zh-CN hit for legacy keyword, got ${count}`);
    }
  } finally {
    ctx.cleanup();
  }
});

test('direct source links appear on library cards, related rail, and inspector header and invoke openExternal', async () => {
  const ctx = await mountController({
    mode: 'tab',
    handler: async (name) => (name === 'atlas.bootstrap' ? makeBootstrap() : { ok: true }),
  });
  try {
    ctx.input('#studio-draft', 'claude code insights session facets extraction');
    const relLink = ctx.document.querySelector('#related-rail [data-open-url]');
    assert.ok(relLink, 'Expected direct source link inside Studio Matching Patterns');
    ctx.click('#related-rail [data-open-url]');
    await ctx.flush();
    assert.equal(ctx.openedUrls.length, 1);

    ctx.click('[data-tab="library"]');
    const cardLink = ctx.document.querySelector('#library-results .prompt-card [data-open-url]');
    const headLink = ctx.document.querySelector('#inspector-dock .drawer-head [data-open-url]');
    assert.ok(cardLink, 'Expected direct source link on Library card');
    assert.ok(headLink, 'Expected direct source link in Inspector header');
    ctx.click('#library-results .prompt-card [data-open-url]');
    await ctx.flush();
    ctx.click('#inspector-dock .drawer-head [data-open-url]');
    await ctx.flush();
    assert.equal(ctx.openedUrls.length, 3);
    assert.ok(ctx.openedUrls.every((u) => /^https?:\/\//.test(u)));
  } finally {
    ctx.cleanup();
  }
});

test('deep-search selection stays visible after clearing search and Show More restores keyboard focus', async () => {
  const ctx = await mountController({
    mode: 'tab',
    handler: async (name) => (name === 'atlas.bootstrap' ? makeBootstrap() : { ok: true }),
  });
  try {
    ctx.click('[data-tab="library"]');
    const beforeCards = ctx.document.querySelectorAll('#library-results .prompt-card').length;
    assert.equal(beforeCards, 60);

    // Show More moves focus to the first newly revealed card title button
    const showMore = ctx.document.querySelector('[data-action="show-more-library"]');
    assert.ok(showMore);
    showMore.focus();
    ctx.click('[data-action="show-more-library"]');
    const active = ctx.document.activeElement;
    const afterCards = [...ctx.document.querySelectorAll('#library-results .prompt-card')];
    assert.equal(afterCards.length, 120);
    assert.equal(active, afterCards[60].querySelector('.prompt-card-title-btn'));

    // Search a deep item (> index 200), clear search -> selected card remains visible in DOM
    ctx.input('#library-search', 'raphael');
    const raphaelCard = ctx.document.querySelector('#library-results .prompt-card');
    assert.ok(raphaelCard);
    const raphaelId = raphaelCard.dataset.cardId;
    ctx.click(`[data-open-prompt="${raphaelId}"]`);
    ctx.input('#library-search', '');
    const selected = ctx.document.querySelector(`#library-results .prompt-card.selected[data-card-id="${raphaelId}"]`);
    assert.ok(selected, 'Selected prompt card should remain visible after clearing search');
  } finally {
    ctx.cleanup();
  }
});

test('loading more pack prompts expands libraryVisibleLimit so new pack cards render immediately', async () => {
  const packAll = Array.from({ length: 80 }, (_, i) =>
    validatePrompt({ id: `pack--item-${i}`, title: `Pack Item ${i}`, prompt: `Body ${i}`, category: 'build-code' }, { origin: 'pack' }).prompt
  );
  const boot = makeBootstrap();
  boot.packPrompts = packAll.slice(0, 60);
  boot.packTotal = 80;
  const ctx = await mountController({
    mode: 'tab',
    handler: async (name) => {
      if (name === 'atlas.bootstrap') return boot;
      if (name === 'atlas.listPromptsPage') {
        return { ok: true, source: 'pack', offset: 60, total: 80, revision: 'r1', items: packAll.slice(60, 80), hasMore: false };
      }
      return { ok: true };
    },
  });
  try {
    ctx.click('[data-tab="library"]');
    assert.ok(ctx.document.querySelector('[data-load-more="pack"]'));
    ctx.click('[data-load-more="pack"]');
    await ctx.flush();
    assert.ok(ctx.document.querySelector('#library-results [data-card-id="pack--item-79"]'));
  } finally {
    ctx.cleanup();
  }
});

test('pack load-more recovers missing items via full scan when an external pack reorders', async () => {
  const mkPack = (id) =>
    validatePrompt({ id: `pack--${id}`, title: `Pack ${id}`, prompt: `Body ${id}`, category: 'build-code' }, { origin: 'pack' }).prompt;
  const boot = makeBootstrap();
  boot.packPrompts = [mkPack('a'), mkPack('b')];
  boot.packTotal = 3;
  const reordered = [mkPack('c'), mkPack('a'), mkPack('b')];
  const calls = [];
  const ctx = await mountController({
    mode: 'tab',
    handler: async (name, input) => {
      if (name === 'atlas.bootstrap') return boot;
      if (name === 'atlas.listPromptsPage') {
        calls.push(input.offset);
        return {
          ok: true,
          source: 'pack',
          offset: input.offset,
          total: 3,
          revision: 'r-reordered',
          items: reordered.slice(input.offset, input.offset + input.limit),
          hasMore: input.offset + input.limit < 3,
        };
      }
      return { ok: true };
    },
  });
  try {
    ctx.click('[data-tab="library"]');
    ctx.click('[data-load-more="pack"]');
    await ctx.flush();
    assert.deepEqual(calls, [2, 0]);
    assert.ok(ctx.document.querySelector('#library-results [data-card-id="pack--c"]'));
    assert.equal(ctx.document.querySelector('[data-load-more="pack"]'), null);
  } finally {
    ctx.cleanup();
  }
});

test('pack rescan failure preserves packTotal, Load more button, and renders an error toast', async () => {
  const mkPack = (id) =>
    validatePrompt({ id: `pack--${id}`, title: `Pack ${id}`, prompt: `Body ${id}`, category: 'build-code' }, { origin: 'pack' }).prompt;
  const boot = makeBootstrap();
  boot.packPrompts = [mkPack('a'), mkPack('b')];
  boot.packTotal = 3;
  const calls = [];
  const ctx = await mountController({
    mode: 'tab',
    handler: async (name, input) => {
      if (name === 'atlas.bootstrap') return boot;
      if (name === 'atlas.listPromptsPage') {
        calls.push(input.offset);
        if (input.offset === 2) {
          return { ok: true, source: 'pack', offset: 2, total: 3, revision: 'r1', items: [mkPack('b')], hasMore: false };
        }
        return { ok: false, error: 'pack_read_failed' };
      }
      return { ok: true };
    },
  });
  try {
    ctx.click('[data-tab="library"]');
    ctx.click('[data-load-more="pack"]');
    await ctx.flush();
    assert.deepEqual(calls, [2, 0]);
    assert.ok(ctx.document.querySelector('[data-load-more="pack"]'), 'Load more button must stay visible on rescan failure');
    assert.ok(ctx.document.querySelector('#toast-root .toast.error'), 'Expected .toast.error on rescan failure');
    assert.ok(ctx.document.getElementById('toast-root').textContent.trim().length > 0, 'Expected error toast on rescan failure');
  } finally {
    ctx.cleanup();
  }
});

test('Push auto-copies cleanly with + Terminal action when targets are empty (native chat mode)', async () => {
  const copied = [];
  const ctx = await mountController({
    mode: 'panel',
    handler: async (name, input) => {
      if (name === 'atlas.bootstrap') return makeBootstrap({ targets: [] });
      if (name === 'atlas.copyFallback') {
        copied.push(input.text);
        return { ok: true };
      }
      if (name === 'atlas.createTerminal') {
        return {
          ok: true,
          terminalId: 'term-new-1',
          workspace: { id: 'ws-1', name: 'orc-prompt-atlas' },
          targets: [{ terminalId: 'term-new-1', label: 'Prompt Atlas', state: 'terminal', isAgent: false, supportsBracketedPaste: false }],
          seq: 5,
        };
      }
      return { ok: true };
    },
  });
  try {
    assert.ok(ctx.document.querySelector('[data-action="create-terminal"]'));
    ctx.input('#studio-draft', 'Explain event loop internals clearly');
    ctx.click('[data-action="push-draft"]');
    await ctx.flush();
    assert.deepEqual(copied, ['Explain event loop internals clearly']);
    assert.equal(ctx.document.querySelector('#toast-root .toast.error'), null);
    assert.match(ctx.document.getElementById('toast-root').textContent, /native chat|copied/i);
    assert.ok(ctx.document.getElementById('toast-action-btn'));

    // Clicking + Terminal inside target bar creates and auto-selects the new terminal.
    ctx.click('[data-action="create-terminal"]');
    await ctx.flush();
    const sel = ctx.document.getElementById('target-select');
    assert.ok(sel);
    assert.equal(sel.value, 'term-new-1');
  } finally {
    ctx.cleanup();
  }
});

test('AI Deep Polish supports Diff view, explicit opt-in reverts on write failure, filters custom titles, and clears stale AI state', async () => {
  const realSetTimeout = globalThis.setTimeout;
  let resolveSuggest1;
  let resolveSuggest2;
  let rejectSuggest3;
  let resolveSuggest4;
  const suggestInputs = [];
  let setAiModeFails = true;
  const boot = makeBootstrap({
    customPrompts: [makeCustom('custom-go-secret', 'Optimize Go API secret internal runbook', 'SECRET_CUSTOM_GO_TITLE')],
    customTotal: 1,
  });
  boot.settings.aiPolishCli = 'claude';
  boot.detectedAiCli = 'claude';
  const ctx = await mountController({
    mode: 'tab',
    handler: async (name, input) => {
      if (name === 'atlas.bootstrap') return boot;
      if (name === 'atlas.setAiMode') {
        if (setAiModeFails) return { ok: false, error: 'settings_write_failed' };
        return {
          ok: true,
          aiSuggestCli: input.mode,
          aiPolishCli: 'claude',
          settings: { ...boot.settings, aiSuggestCli: input.mode, aiPolishCli: 'claude' },
          detectedAiCli: 'claude',
        };
      }
      if (name === 'atlas.aiSuggest') {
        suggestInputs.push(input);
        if (suggestInputs.length === 1) return new Promise((r) => { resolveSuggest1 = r; });
        if (suggestInputs.length === 2) return new Promise((r) => { resolveSuggest2 = r; });
        if (suggestInputs.length === 3) return new Promise((_r, rej) => { rejectSuggest3 = rej; });
        return new Promise((r) => { resolveSuggest4 = r; });
      }
      if (name === 'atlas.aiPolish') {
        return { ok: true, cli: 'claude', optimizedText: '<goal>\n' + input.draft + '\n</goal>\n<verify>Run npm test.</verify>' };
      }
      return { ok: true };
    },
  });
  try {
    // Starts explicitly Off with a 1-click opt-in pill when a local CLI is detected.
    const sel = ctx.document.getElementById('ai-mode-select');
    assert.ok(sel);
    assert.equal(sel.value, 'off');
    assert.match(ctx.document.querySelector('[data-action="enable-detected-ai"]').textContent, /Enable Claude/);

    // Failed persistence reverts select back to off and shows error toast.
    ctx.click('[data-action="enable-detected-ai"]');
    await ctx.flush();
    assert.equal(ctx.document.getElementById('ai-mode-select').value, 'off');
    assert.ok(ctx.document.querySelector('#toast-root .toast.error'));

    // Succeeding opt-in enables Claude cleanly.
    setAiModeFails = false;
    ctx.click('[data-action="enable-detected-ai"]');
    await ctx.flush();
    assert.equal(ctx.document.getElementById('ai-mode-select').value, 'claude');

    ctx.input('#studio-draft', 'Optimize Go API');
    assert.match(ctx.document.getElementById('ghost-hint-bar').textContent, /AI thinking/);
    await new Promise((r) => realSetTimeout(r, 620));
    await ctx.flush();
    assert.equal(suggestInputs.length, 1);
    assert.equal(suggestInputs[0].relatedTitles.includes('SECRET_CUSTOM_GO_TITLE'), false, 'custom prompt title must never be sent');

    ctx.input('#studio-draft', 'Optimize Go API latency');
    await new Promise((r) => realSetTimeout(r, 620));
    await ctx.flush();
    assert.equal(suggestInputs.length, 2);

    // Resolve stale #1 after #2 started -> must be ignored.
    resolveSuggest1({
      ok: true,
      cli: 'claude',
      suggestions: [{ id: 'ai-0', label: 'STALE', suffix: ' STALE_SUFFIX', isStarter: false, isAi: true, lang: 'en' }],
    });
    await ctx.flush();
    assert.equal(ctx.document.getElementById('ghost-backdrop').textContent.includes('STALE_SUFFIX'), false);

    // Resolve fresh #2 -> renders with AI badge.
    resolveSuggest2({
      ok: true,
      cli: 'claude',
      suggestions: [{ id: 'ai-0', label: 'Add pprof', suffix: ' using pprof CPU profile baseline.', isStarter: false, isAi: true, lang: 'en' }],
    });
    await ctx.flush();
    assert.match(ctx.document.getElementById('ghost-backdrop').textContent, /pprof CPU profile baseline/);
    assert.match(ctx.document.getElementById('ghost-hint-bar').textContent, /AI · Tab accept · Add pprof/);

    // Accepting ghost then immediately undoing cancels the accepted-draft request and reschedules for the restored draft.
    ctx.click('[data-action="ghost-accept"]');
    assert.match(ctx.document.getElementById('ghost-hint-bar').textContent, /AI thinking/);
    ctx.click('[data-action="ghost-undo"]');
    assert.match(ctx.document.getElementById('ghost-hint-bar').textContent, /AI thinking/);
    await new Promise((r) => realSetTimeout(r, 620));
    await ctx.flush();
    assert.equal(suggestInputs.length, 3);
    assert.equal(suggestInputs[2].draft, 'Optimize Go API latency');

    // Changing style clears previous-style AI state and ignores stale catch errors.
    ctx.click('[data-opt-style="openai-structured"]');
    assert.equal(ctx.document.getElementById('ghost-backdrop').textContent.includes('pprof CPU profile baseline'), false);
    rejectSuggest3(new Error('late_network_err'));
    await ctx.flush();
    assert.equal(ctx.document.getElementById('ghost-hint-bar').textContent.includes('late_network_err'), false);

    // Wait for style-change suggest #4 to settle so Refresh button appears, then assert force: true.
    await new Promise((r) => realSetTimeout(r, 620));
    await ctx.flush();
    assert.equal(suggestInputs.length, 4);
    resolveSuggest4({
      ok: true,
      cli: 'claude',
      suggestions: [{ id: 'ai-0', label: 'Add SLO', suffix: ' with p99 latency SLO.', isStarter: false, isAi: true, lang: 'en' }],
    });
    await ctx.flush();
    ctx.click('[data-action="refresh-ai-suggest"]');
    await ctx.flush();
    assert.equal(suggestInputs.length, 5);
    assert.equal(suggestInputs[4].force, true);

    // Clearing draft immediately cancels AI thinking indicator.
    ctx.click('[data-action="clear-draft"]');
    assert.equal(ctx.document.getElementById('ghost-hint-bar').textContent.includes('AI thinking'), false);
    ctx.input('#studio-draft', 'Optimize Go API latency');

    // AI Deep Polish enables Diff view against the user's draft.
    ctx.click('[data-action="ai-polish"]');
    await ctx.flush();
    const diffBtn = ctx.document.querySelector('[data-opt-view="diff"]');
    assert.equal(diffBtn.disabled, false);
    ctx.click('[data-opt-view="diff"]');
    assert.ok(ctx.document.querySelector('.diff-line.added'));
  } finally {
    ctx.cleanup();
  }
});

test('P1 #4/#5: intermediate empty targets preserve reselect guard and createTerminal rejects stale or mismatched responses', async () => {
  const pushCalls = [];
  let createResp = null;
  const ctx = await mountController({
    mode: 'panel',
    handler: async (name, input) => {
      if (name === 'atlas.bootstrap') {
        return makeBootstrap({
          workspace: { id: 'ws-1', name: 'demo' },
          targets: [{ terminalId: 'term-1', label: 'Shell 1', state: 'terminal', isAgent: false, supportsBracketedPaste: false }],
          seq: 1,
        });
      }
      if (name === 'atlas.push') {
        pushCalls.push(input);
        return { ok: true, terminalId: input.terminalId, targetLabel: 'Shell', mode: 'single-line' };
      }
      if (name === 'atlas.createTerminal') return createResp;
      return { ok: true };
    },
  });
  try {
    // Targets transition term-1 -> [] -> term-2: reselect guard MUST survive empty intermediate list.
    ctx.emitPlugin('atlas.targetsChanged', { workspace: { id: 'ws-1', name: 'demo' }, targets: [], seq: 2 });
    ctx.emitPlugin('atlas.targetsChanged', {
      workspace: { id: 'ws-1', name: 'demo' },
      targets: [{ terminalId: 'term-2', label: 'Shell 2', state: 'terminal', isAgent: false, supportsBracketedPaste: false }],
      seq: 3,
    });
    assert.equal(ctx.document.getElementById('target-select').value, '');
    ctx.input('#studio-draft', 'Run unit tests');
    ctx.click('[data-action="push-draft"]');
    await ctx.flush();
    assert.equal(pushCalls.length, 0);

    // Stale/mismatched createTerminal response (even with fresh seq: 99 or missing workspace.id) MUST NOT select.
    ctx.emitPlugin('atlas.targetsChanged', { workspace: { id: 'ws-1', name: 'demo' }, targets: [], seq: 4 });
    createResp = {
      ok: true,
      terminalId: 'term-wrong-ws',
      workspace: { id: 'ws-2', name: 'other' },
      targets: [{ terminalId: 'term-wrong-ws', label: 'Other', state: 'terminal', isAgent: false, supportsBracketedPaste: false }],
      seq: 99,
    };
    ctx.click('[data-action="create-terminal"]');
    await ctx.flush();
    assert.notEqual(ctx.document.getElementById('target-select')?.value, 'term-wrong-ws');
    assert.ok(ctx.document.querySelector('#toast-root .toast.error'));

    createResp = {
      ok: true,
      terminalId: 'term-missing-ws',
      workspace: null,
      targets: [{ terminalId: 'term-missing-ws', label: 'NoWS', state: 'terminal', isAgent: false, supportsBracketedPaste: false }],
      seq: 100,
    };
    ctx.click('[data-action="create-terminal"]');
    await ctx.flush();
    assert.notEqual(ctx.document.getElementById('target-select')?.value, 'term-missing-ws');
  } finally {
    ctx.cleanup();
  }
});

test('Gate 6 Cycle 2 UI: upgraded aiPolishCli stays opted out of suggest, overlapping writes serialize, empty workspace never auto-selects, and Library->Studio preserves AI pending', async () => {
  const realSetTimeout = globalThis.setTimeout;
  const boot = makeBootstrap({ targets: [] });
  boot.settings.aiPolishCli = 'codex';
  boot.settings.aiSuggestCli = 'off';
  boot.detectedAiCli = 'claude';
  const pushCalls = [];
  const suggestCalls = [];
  const modeResolvers = [];

  const ctx = await mountController({
    mode: 'tab',
    handler: async (name, input) => {
      if (name === 'atlas.bootstrap') return boot;
      if (name === 'atlas.push') {
        pushCalls.push(input);
        return { ok: true, terminalId: input.terminalId, targetLabel: 'Shell', mode: 'single-line' };
      }
      if (name === 'atlas.setAiMode') {
        return new Promise((resolve) => modeResolvers.push({ input, resolve }));
      }
      if (name === 'atlas.aiSuggest') {
        suggestCalls.push(input);
        return new Promise(() => {});
      }
      return { ok: true };
    },
  });
  try {
    // P1 #1: upgraded user with aiPolishCli='codex' and aiSuggestCli='off' must NOT fire live suggest.
    assert.equal(ctx.document.getElementById('ai-mode-select').value, 'off');
    ctx.input('#studio-draft', 'Write an API spec');
    await new Promise((r) => realSetTimeout(r, 620));
    await ctx.flush();
    assert.equal(suggestCalls.length, 0);

    // P1 #5: initially empty workspace must NOT auto-select newly appearing terminal on Push & Submit.
    ctx.emitPlugin('atlas.targetsChanged', {
      workspace: { id: 'ws-1', name: 'orc-prompt-atlas' },
      targets: [{ terminalId: 'term-new-shell', label: 'zsh', state: 'terminal', isAgent: false, supportsBracketedPaste: false }],
      seq: 2,
    });
    assert.equal(ctx.document.getElementById('target-select').value, '');
    ctx.click('[data-action="submit-draft"]');
    await ctx.flush();
    assert.equal(pushCalls.length, 0);

    // P1 #4: overlapping Codex (succeeds) -> Off (fails) reconciles selector strictly to confirmed 'codex'.
    const sel = ctx.document.getElementById('ai-mode-select');
    sel.value = 'codex';
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    sel.value = 'off';
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    assert.equal(modeResolvers.length, 1);
    assert.equal(modeResolvers[0].input.mode, 'codex');
    modeResolvers[0].resolve({
      ok: true,
      aiSuggestCli: 'codex',
      aiPolishCli: 'codex',
      settings: { ...boot.settings, aiSuggestCli: 'codex', aiPolishCli: 'codex' },
      detectedAiCli: 'claude',
    });
    await ctx.flush();
    assert.equal(modeResolvers.length, 2);
    assert.equal(modeResolvers[1].input.mode, 'off');
    modeResolvers[1].resolve({ ok: false, error: 'settings_write_failed' });
    await ctx.flush();
    assert.equal(ctx.document.getElementById('ai-mode-select').value, 'codex');

    // P2 #10: switching Studio -> Library -> Studio while AI thinking must NOT restore local ghost or allow Tab accept.
    ctx.input('#studio-draft', 'Debug auth race condition');
    assert.match(ctx.document.getElementById('ghost-hint-bar').textContent, /AI thinking/);
    ctx.click('[data-tab="library"]');
    ctx.click('[data-tab="studio"]');
    assert.match(ctx.document.getElementById('ghost-hint-bar').textContent, /AI thinking/);
    const beforeTab = ctx.document.getElementById('studio-draft').value;
    ctx.keydown('#studio-draft', 'Tab');
    assert.equal(ctx.document.getElementById('studio-draft').value, beforeTab);

    // P1 #3: atlas.settingsChanged syncs open panel to external setting change.
    ctx.emitPlugin('atlas.settingsChanged', {
      settings: { ...boot.settings, aiSuggestCli: 'off', aiPolishCli: 'off' },
      detectedAiCli: 'claude',
    });
    assert.equal(ctx.document.getElementById('ai-mode-select').value, 'off');
    assert.equal(ctx.document.getElementById('ghost-hint-bar').textContent.includes('AI thinking'), false);
  } finally {
    ctx.cleanup();
  }
});

test('Gate 6 Cycle 3 UI: pending Off blocks sends, delayed bootstrap cannot revert settingsGen or auto-select shell, Library opt-out clears AI ghost, and null ws disables + Terminal', async () => {
  const realSetTimeout = globalThis.setTimeout;
  const suggestCalls = [];
  const pushCalls = [];
  const createCalls = [];
  let releaseBoot;
  let releaseOff;
  const bootPromise = new Promise((r) => { releaseBoot = r; });

  const ctx = await mountController({
    mode: 'tab',
    handler: async (name, input) => {
      if (name === 'atlas.bootstrap') return bootPromise;
      if (name === 'atlas.setAiMode') return new Promise((r) => { releaseOff = () => r({ ok: true, aiSuggestCli: 'off', aiPolishCli: 'off', settings: { language: 'en', theme: 'auto', defaultStyle: 'claude-xml', pasteMode: 'auto', aiSuggestCli: 'off', aiPolishCli: 'off' }, settingsGen: 4 }); });
      if (name === 'atlas.aiSuggest') {
        suggestCalls.push(input);
        return { ok: true, cli: 'claude', suggestions: [{ id: 'ai-0', label: 'AI Tip', suffix: ' OLD_AI_TIP.', isAi: true, isStarter: false, lang: 'en' }] };
      }
      if (name === 'atlas.push') {
        pushCalls.push(input);
        return { ok: true };
      }
      if (name === 'atlas.createTerminal') {
        createCalls.push(input);
        return { ok: true };
      }
      return { ok: true };
    },
  });
  try {
    // P2 #5 + P1 #3: notifications arrive BEFORE delayed bootstrap completes.
    ctx.emitPlugin('atlas.settingsChanged', {
      settings: { language: 'en', theme: 'auto', defaultStyle: 'claude-xml', pasteMode: 'auto', aiSuggestCli: 'off', aiPolishCli: 'off' },
      settingsGen: 1,
      detectedAiCli: 'claude',
    });
    ctx.emitPlugin('atlas.targetsChanged', {
      workspace: { id: 'ws-1', name: 'demo' },
      targets: [],
      seq: 1,
    });

    const staleBoot = makeBootstrap({
      workspace: { id: 'ws-1', name: 'demo' },
      targets: [{ terminalId: 'term-late', label: 'zsh', state: 'terminal', isAgent: false, supportsBracketedPaste: false }],
      seq: 2,
    });
    staleBoot.settings.aiSuggestCli = 'claude';
    staleBoot.settingsGen = 0;
    releaseBoot(staleBoot);
    await ctx.flush();

    assert.equal(ctx.document.getElementById('ai-mode-select').value, 'off', 'late bootstrap must not revert newer Off settings');
    assert.equal(ctx.document.getElementById('target-select').value, '', 'late bootstrap must not auto-select shell after empty targetsChanged');
    ctx.input('#studio-draft', 'hello world');
    ctx.click('[data-action="submit-draft"]');
    await ctx.flush();
    assert.equal(pushCalls.length, 0);

    // P2 #6: AI suggestion generated in Studio is cleared when disabled externally while in Library.
    ctx.emitPlugin('atlas.settingsChanged', {
      settings: { language: 'en', theme: 'auto', defaultStyle: 'claude-xml', pasteMode: 'auto', aiSuggestCli: 'claude', aiPolishCli: 'off' },
      settingsGen: 1,
      detectedAiCli: 'claude',
    });
    ctx.input('#studio-draft', 'Optimize Go latency');
    await new Promise((r) => realSetTimeout(r, 620));
    await ctx.flush();
    assert.equal(suggestCalls.length, 1);
    assert.match(ctx.document.getElementById('ghost-backdrop').textContent, /OLD_AI_TIP/);

    ctx.click('[data-tab="library"]');
    ctx.emitPlugin('atlas.settingsChanged', {
      settings: { language: 'en', theme: 'auto', defaultStyle: 'claude-xml', pasteMode: 'auto', aiSuggestCli: 'off', aiPolishCli: 'off' },
      settingsGen: 2,
      detectedAiCli: 'claude',
    });
    ctx.click('[data-tab="studio"]');
    assert.equal(ctx.document.getElementById('ghost-backdrop').textContent.includes('OLD_AI_TIP'), false);

    // P1 #1: Selecting Off while write is pending MUST block live suggest calls for new drafts.
    ctx.emitPlugin('atlas.settingsChanged', {
      settings: { language: 'en', theme: 'auto', defaultStyle: 'claude-xml', pasteMode: 'auto', aiSuggestCli: 'claude', aiPolishCli: 'off' },
      settingsGen: 3,
      detectedAiCli: 'claude',
    });
    const sel = ctx.document.getElementById('ai-mode-select');
    sel.value = 'off';
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    ctx.input('#studio-draft', 'Draft typed while Off pending');
    await new Promise((r) => realSetTimeout(r, 620));
    await ctx.flush();
    assert.equal(suggestCalls.length, 1, 'pending Off must block new provider sends');
    releaseOff();
    await ctx.flush();
    await new Promise((r) => realSetTimeout(r, 620));
    await ctx.flush();
    assert.equal(ctx.document.getElementById('ai-mode-select').value, 'off');
    assert.equal(suggestCalls.length, 1, 'completed Off must not fire post-write suggest');

    // P2 #7: null workspace disables + Terminal, prevents IPC createTerminal calls, and Push toast omits + Terminal action.
    ctx.emitPlugin('atlas.targetsChanged', { workspace: null, targets: [], seq: 3 });
    const createBtn = ctx.document.querySelector('[data-action="create-terminal"]');
    assert.ok(createBtn);
    assert.equal(createBtn.disabled, true);
    createBtn.click();
    await ctx.flush();
    assert.equal(createCalls.length, 0);
    ctx.click('[data-action="push-draft"]');
    await ctx.flush();
    assert.equal(ctx.document.getElementById('toast-action-btn'), null);
  } finally {
    ctx.cleanup();
  }
});

test('Gate 6 Cycle 4 UI: failed/equal bootstrap cannot revert settingsGen or pack, mismatch clears old AI ghost in Library, and changing aiSuggestCli preserves completed Deep Polish', async () => {
  const realSetTimeout = globalThis.setTimeout;
  let releaseBoot;
  const bootPromise = new Promise((r) => { releaseBoot = r; });
  const ctx = await mountController({
    mode: 'tab',
    handler: async (name, input) => {
      if (name === 'atlas.bootstrap') return bootPromise;
      if (name === 'atlas.aiSuggest') {
        return { ok: true, cli: 'codex', suggestions: [{ id: 'ai-0', label: 'CodexTip', suffix: ' OLD_CODEX_SUFFIX', isAi: true, isStarter: false, lang: 'en' }] };
      }
      if (name === 'atlas.aiPolish') {
        if (input.draft === 'mismatch trigger') {
          return {
            ok: false,
            error: 'provider_mismatch',
            actualCli: 'claude',
            settings: { language: 'en', theme: 'auto', defaultStyle: 'claude-xml', pasteMode: 'auto', aiSuggestCli: 'off', aiPolishCli: 'claude' },
            settingsGen: 4,
          };
        }
        return { ok: true, cli: 'claude', optimizedText: '<goal>KEEP_POLISH_RESULT</goal>' };
      }
      if (name === 'atlas.setAiMode') {
        return {
          ok: true,
          aiSuggestCli: input.mode,
          aiPolishCli: 'claude',
          settings: { language: 'en', theme: 'auto', defaultStyle: 'claude-xml', pasteMode: 'auto', aiSuggestCli: input.mode, aiPolishCli: 'claude' },
          settingsGen: 2,
        };
      }
      return { ok: true };
    },
  });
  try {
    // P2 #2/#7 + P3 #12: settingsChanged codex@gen=1 wins over failed bootstrap off@gen=-1 and rejects stale pack in Library.
    ctx.emitPlugin('atlas.settingsChanged', {
      settings: { language: 'en', theme: 'auto', defaultStyle: 'claude-xml', pasteMode: 'auto', aiSuggestCli: 'codex', aiPolishCli: 'claude' },
      settingsGen: 1,
      detectedAiCli: 'claude',
    });
    const badBoot = makeBootstrap();
    badBoot.settings.aiSuggestCli = 'off';
    badBoot.settings.aiPolishCli = 'off';
    badBoot.settingsGen = -1;
    badBoot.packWarnings = ['STALE_PACK_WARNING'];
    badBoot.packPrompts = [{
      id: 'pack--stale',
      title: 'Stale Pack Prompt',
      summary: 'Should not load',
      whenToUse: 'Never',
      category: 'build-code',
      sourceId: 'custom',
      tags: [],
      prompt: 'stale',
      origin: 'pack',
    }];
    badBoot.packTotal = 1;
    releaseBoot(badBoot);
    await ctx.flush();
    assert.equal(ctx.document.getElementById('ai-mode-select').value, 'codex');
    ctx.click('[data-tab="library"]');
    assert.equal(ctx.document.body.textContent.includes('STALE_PACK_WARNING'), false);
    ctx.input('#library-search', 'Stale Pack Prompt');
    assert.equal(ctx.document.body.textContent.includes('Stale Pack Prompt'), false);
    ctx.input('#library-search', '');
    ctx.click('[data-tab="studio"]');

    // P3 #12: defer equal-gen bootstrap until AFTER settingsChanged(gen=1) fires; mismatched pack is rejected in Library.
    let releaseEqBoot;
    const eqBootPromise = new Promise((r) => { releaseEqBoot = r; });
    const eqCtx = await mountController({
      mode: 'tab',
      handler: async (name) => (name === 'atlas.bootstrap' ? eqBootPromise : { ok: true }),
    });
    try {
      eqCtx.emitPlugin('atlas.settingsChanged', {
        settings: { language: 'en', theme: 'auto', defaultStyle: 'claude-xml', pasteMode: 'auto', aiSuggestCli: 'codex', aiPolishCli: 'claude', customPackPath: '/live.json' },
        settingsGen: 1,
        detectedAiCli: 'claude',
      });
      const eq = makeBootstrap();
      eq.settings.aiSuggestCli = 'off';
      eq.settings.aiPolishCli = 'off';
      eq.settings.customPackPath = '/stale.json';
      eq.settingsGen = 1;
      eq.packWarnings = ['EQ_STALE_WARN'];
      eq.packPrompts = [{ id: 'pack--eq-stale', title: 'Eq Stale Prompt', summary: 'no', whenToUse: 'no', category: 'build-code', sourceId: 'custom', tags: [], prompt: 'x', origin: 'pack' }];
      eq.packTotal = 1;
      releaseEqBoot(eq);
      await eqCtx.flush();
      assert.equal(eqCtx.document.getElementById('ai-mode-select').value, 'codex');
      eqCtx.click('[data-tab="library"]');
      assert.equal(eqCtx.document.body.textContent.includes('EQ_STALE_WARN'), false);
      eqCtx.input('#library-search', 'Eq Stale Prompt');
      assert.equal(eqCtx.document.body.textContent.includes('Eq Stale Prompt'), false);
    } finally {
      eqCtx.cleanup();
    }

    // P2 #4: completed Deep Polish result survives changing ONLY aiSuggestCli.
    ctx.input('#studio-draft', 'Polish me');
    ctx.click('[data-action="ai-polish"]');
    await ctx.flush();
    assert.match(ctx.document.getElementById('optimizer-panel').textContent, /KEEP_POLISH_RESULT/);
    const sel = ctx.document.getElementById('ai-mode-select');
    sel.value = 'off';
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    await ctx.flush();
    assert.match(ctx.document.getElementById('optimizer-panel').textContent, /KEEP_POLISH_RESULT/);

    // P2 #4 (reverse): polish-only settingsChanged preserves completed AI suggestion on screen.
    ctx.emitPlugin('atlas.settingsChanged', {
      settings: { language: 'en', theme: 'auto', defaultStyle: 'claude-xml', pasteMode: 'auto', aiSuggestCli: 'codex', aiPolishCli: 'claude' },
      settingsGen: 2,
      detectedAiCli: 'claude',
    });
    ctx.input('#studio-draft', 'mismatch trigger');
    await new Promise((r) => realSetTimeout(r, 620));
    await ctx.flush();
    assert.match(ctx.document.getElementById('ghost-backdrop').textContent, /OLD_CODEX_SUFFIX/);
    ctx.emitPlugin('atlas.settingsChanged', {
      settings: { language: 'en', theme: 'auto', defaultStyle: 'claude-xml', pasteMode: 'auto', aiSuggestCli: 'codex', aiPolishCli: 'codex' },
      settingsGen: 3,
      detectedAiCli: 'claude',
    });
    assert.match(ctx.document.getElementById('ghost-backdrop').textContent, /OLD_CODEX_SUFFIX/);

    // P2 #3 + P3 #12: realistic Deep Polish provider_mismatch (UI thought codex, worker reports claude + aiSuggestCli='off') clears old AI suffix WITHOUT subsequent settingsChanged.
    ctx.click('[data-action="ai-polish"]');
    ctx.click('[data-tab="library"]');
    await ctx.flush();
    ctx.click('[data-tab="studio"]');
    assert.equal(ctx.document.getElementById('ai-mode-select').value, 'off');
    assert.equal(ctx.document.getElementById('ghost-backdrop').textContent.includes('OLD_CODEX_SUFFIX'), false);
    const beforeTab = ctx.document.getElementById('studio-draft').value;
    ctx.keydown('#studio-draft', 'Tab');
    assert.equal(ctx.document.getElementById('studio-draft').value.includes('OLD_CODEX_SUFFIX'), false);
    assert.notEqual(beforeTab, '');
  } finally {
    ctx.cleanup();
  }
});

test('Gate 6 Cycle 5 UI: Launch toast binds to originating workspace and aborts if workspace changes', async () => {
  const launches = [];
  const boot = makeBootstrap({
    workspace: { id: 'ws-a', name: 'repo-a' },
    targets: [],
  });
  boot.capabilities.canCreateTerminal = false;
  boot.capabilities.canLaunchAgent = true;
  const ctx = await mountController({
    mode: 'tab',
    handler: async (name, input) => {
      if (name === 'atlas.bootstrap') return boot;
      if (name === 'atlas.copyFallback') return { ok: true };
      if (name === 'atlas.launchAgent') {
        launches.push(input);
        return { ok: true };
      }
      return { ok: true };
    },
  });
  try {
    ctx.input('#studio-draft', 'Workspace A prompt');
    ctx.click('[data-action="push-draft"]');
    await ctx.flush();
    assert.ok(ctx.document.getElementById('toast-action-btn'));

    // Switching workspace dismisses stale Launch toast action immediately and never launches ws-a prompt into ws-b.
    ctx.emitPlugin('atlas.targetsChanged', {
      workspace: { id: 'ws-b', name: 'repo-b' },
      targets: [],
      seq: 2,
    });
    assert.equal(ctx.document.getElementById('toast-action-btn'), null);
    assert.equal(launches.length, 0);
  } finally {
    ctx.cleanup();
  }
});

test('Gate 6 Cycle 6 UI: pending clipboard workspace switch suppresses Launch action and cli_disabled repairs selector to stop repeated requests', async () => {
  const realSetTimeout = globalThis.setTimeout;
  const launches = [];
  const suggestRequests = [];
  let releaseCopy;
  const boot = makeBootstrap({
    workspace: { id: 'ws-a', name: 'repo-a' },
    targets: [],
  });
  boot.capabilities.canCreateTerminal = false;
  boot.capabilities.canLaunchAgent = true;
  boot.settings.aiSuggestCli = 'codex';
  boot.settingsGen = 1;
  const ctx = await mountController({
    mode: 'tab',
    handler: async (name, input) => {
      if (name === 'atlas.bootstrap') return boot;
      if (name === 'atlas.copyFallback') return { ok: true };
      if (name === 'atlas.launchAgent') {
        launches.push(input);
        return { ok: true };
      }
      if (name === 'atlas.aiSuggest') {
        suggestRequests.push(input);
        return {
          ok: false,
          error: 'cli_disabled',
          settings: { language: 'en', theme: 'auto', defaultStyle: 'claude-xml', pasteMode: 'auto', aiSuggestCli: 'off', aiPolishCli: 'off' },
          settingsGen: 2,
        };
      }
      return { ok: true };
    },
  });
  const origClipboard = globalThis.navigator.clipboard;
  try {
    // P2 #6: switch A -> B while clipboard write is still pending -> no Launch button and zero launchAgent calls to B.
    globalThis.navigator.clipboard = {
      writeText: () => new Promise((resolve) => { releaseCopy = resolve; }),
    };
    ctx.input('#studio-draft', 'Prompt from workspace A');
    ctx.click('[data-action="push-draft"]');
    ctx.emitPlugin('atlas.targetsChanged', {
      workspace: { id: 'ws-b', name: 'repo-b' },
      targets: [],
      seq: 2,
    });
    releaseCopy();
    await ctx.flush();
    assert.equal(ctx.document.getElementById('toast-action-btn'), null);
    assert.equal(launches.length, 0);

    // P2 #9: live cli_disabled carrying authoritative Off snapshot updates #ai-mode-select and stops further suggest IPC calls.
    assert.equal(ctx.document.getElementById('ai-mode-select').value, 'codex');
    ctx.input('#studio-draft', 'First edit after silent off');
    await new Promise((r) => realSetTimeout(r, 620));
    await ctx.flush();
    assert.equal(suggestRequests.length, 1);
    assert.equal(ctx.document.getElementById('ai-mode-select').value, 'off');

    ctx.input('#studio-draft', 'Second edit must stay local');
    await new Promise((r) => realSetTimeout(r, 620));
    await ctx.flush();
    assert.equal(suggestRequests.length, 1);
  } finally {
    globalThis.navigator.clipboard = origClipboard;
    ctx.cleanup();
  }
});

test('Gate 6 Cycle 7 UI: agent-to-shell forces reselect, null workspace blocks launch, Off write with -1 fails closed, pack reconciliation works, and external language change never strands AI thinking', async () => {
  const realSetTimeout = globalThis.setTimeout;

  // P1 #2 + P1 #3 + P2 #6 + P2 #9
  {
    const pushCalls = [];
    const launchCalls = [];
    const suggestCalls = [];
    const boot = makeBootstrap({
      workspace: { id: 'ws-a', name: 'repo-a' },
      targets: [{ terminalId: 'term-1', label: 'Claude Code', agent: 'claude', state: 'waiting', isAgent: true, supportsBracketedPaste: true }],
    });
    boot.settings.aiSuggestCli = 'codex';
    boot.settingsGen = 1;
    const ctx = await mountController({
      mode: 'tab',
      handler: async (name, input) => {
        if (name === 'atlas.bootstrap') return boot;
        if (name === 'atlas.push') {
          pushCalls.push(input);
          return { ok: true, targetLabel: 'Claude Code', mode: 'bracketed' };
        }
        if (name === 'atlas.launchAgent') {
          launchCalls.push(input);
          return { ok: true };
        }
        if (name === 'atlas.setAiMode') {
          return {
            ok: true,
            aiSuggestCli: 'off',
            aiPolishCli: 'off',
            settings: { language: 'en', theme: 'auto', defaultStyle: 'claude-xml', pasteMode: 'auto', aiSuggestCli: 'off', aiPolishCli: 'off' },
            settingsGen: -1,
          };
        }
        if (name === 'atlas.aiSuggest') {
          suggestCalls.push(input);
          return { ok: true, cli: 'codex', suggestions: [{ id: 'ai-0', label: 'Tip', suffix: ' tip.', isAi: true, isStarter: false, lang: 'en' }] };
        }
        return { ok: true };
      },
    });
    try {
      // P1 #2: push binds workspaceId and expectedIsAgent:true.
      ctx.input('#studio-draft', 'check binding');
      ctx.click('[data-action="push-draft"]');
      await ctx.flush();
      assert.equal(pushCalls.length, 1);
      assert.equal(pushCalls[0].workspaceId, 'ws-a');
      assert.equal(pushCalls[0].expectedIsAgent, true);

      // Agent exits -> same terminalId is now a shell -> selection cleared & submit blocked until reselected.
      ctx.emitPlugin('atlas.targetsChanged', {
        workspace: { id: 'ws-a', name: 'repo-a' },
        targets: [{ terminalId: 'term-1', label: 'zsh', agent: null, state: 'terminal', isAgent: false, supportsBracketedPaste: false }],
        seq: 2,
      });
      assert.equal(ctx.document.getElementById('target-select').value, '');
      ctx.click('[data-action="submit-draft"]');
      await ctx.flush();
      assert.equal(pushCalls.length, 1);

      // P1 #3: null workspace disables Launch buttons and blocks launchAgent calls.
      ctx.emitPlugin('atlas.targetsChanged', { workspace: null, targets: [], seq: 3 });
      const launchBtn = ctx.document.querySelector('[data-action="launch-claude"]');
      assert.equal(launchBtn.disabled, true);
      launchBtn.click();
      await ctx.flush();
      assert.equal(launchCalls.length, 0);

      // P2 #9: external language change while Suggest is debouncing clears pending thinking state & keeps Tab usable.
      ctx.input('#studio-draft', 'Fix keyboard focus');
      ctx.emitPlugin('atlas.settingsChanged', {
        settings: { language: 'zh-CN', theme: 'auto', defaultStyle: 'claude-xml', pasteMode: 'auto', aiSuggestCli: 'codex', aiPolishCli: 'off' },
        settingsGen: 2,
      });
      await new Promise((r) => realSetTimeout(r, 640));
      await ctx.flush();
      assert.equal(ctx.document.getElementById('ghost-hint-bar').textContent.includes(ZH_SAMPLES.aiThinkingZh), false);
      const beforeTab = ctx.document.getElementById('studio-draft').value;
      ctx.keydown('#studio-draft', 'Tab');
      assert.notEqual(ctx.document.getElementById('studio-draft').value, beforeTab);

      // P2 #6: successful Off write returning settingsGen:-1 still fails closed locally and stops future Suggest calls.
      const sel = ctx.document.getElementById('ai-mode-select');
      sel.value = 'off';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      await ctx.flush();
      assert.equal(sel.value, 'off');
      const countBefore = suggestCalls.length;
      ctx.input('#studio-draft', 'New edit after failed reconciliation');
      await new Promise((r) => realSetTimeout(r, 640));
      await ctx.flush();
      assert.equal(suggestCalls.length, countBefore);
    } finally {
      ctx.cleanup();
    }
  }

  // P2 #7: cold -1 rejects pack data; matching equal-gen accepts pack data; clearing customPackPath clears Library cards & warnings.
  {
    const coldCtx = await mountController({
      mode: 'tab',
      handler: async (name) => {
        if (name === 'atlas.bootstrap') {
          const b = makeBootstrap();
          b.settingsGen = -1;
          b.settings.customPackPath = '/cold.json';
          b.packWarnings = ['COLD_WARN'];
          b.packPrompts = [{ id: 'pack--cold', title: 'Cold Pack Item', summary: 'no', whenToUse: 'no', category: 'build-code', sourceId: 'custom', tags: [], prompt: 'x', origin: 'pack' }];
          b.packTotal = 1;
          return b;
        }
        return { ok: true };
      },
    });
    try {
      await coldCtx.flush();
      coldCtx.click('[data-tab="library"]');
      assert.equal(coldCtx.document.body.textContent.includes('COLD_WARN'), false);
      coldCtx.input('#library-search', 'Cold Pack Item');
      assert.equal(coldCtx.document.body.textContent.includes('Cold Pack Item'), false);
    } finally {
      coldCtx.cleanup();
    }

    let releaseMatchBoot;
    const matchCtx = await mountController({
      mode: 'tab',
      handler: async (name) => (name === 'atlas.bootstrap' ? new Promise((r) => { releaseMatchBoot = r; }) : { ok: true }),
    });
    try {
      const packItem = { id: 'pack--match', title: 'Unique Match Pack', summary: 'ok', whenToUse: 'ok', category: 'build-code', sourceId: 'custom', tags: [], prompt: 'x', origin: 'pack' };
      const sharedSettings = { language: 'en', theme: 'auto', defaultStyle: 'claude-xml', pasteMode: 'auto', aiSuggestCli: 'codex', aiPolishCli: 'off', customPackPath: '/match.json' };
      matchCtx.emitPlugin('atlas.settingsChanged', { settings: sharedSettings, settingsGen: 1 });
      const b = makeBootstrap();
      b.settings = sharedSettings;
      b.settingsGen = 1;
      b.packWarnings = ['MATCH_WARN'];
      b.packPrompts = [packItem];
      b.packTotal = 1;
      releaseMatchBoot(b);
      await matchCtx.flush();
      matchCtx.click('[data-tab="library"]');
      assert.equal(matchCtx.document.body.textContent.includes('MATCH_WARN'), true);
      matchCtx.input('#library-search', 'Unique Match Pack');
      assert.equal(matchCtx.document.body.textContent.includes('Unique Match Pack'), true);

      // Clearing customPackPath via settingsChanged clears pack warnings and cards immediately.
      matchCtx.emitPlugin('atlas.settingsChanged', {
        settings: { ...sharedSettings, customPackPath: '' },
        settingsGen: 2,
      });
      assert.equal(matchCtx.document.body.textContent.includes('MATCH_WARN'), false);
      assert.equal(matchCtx.document.body.textContent.includes('Unique Match Pack'), false);
    } finally {
      matchCtx.cleanup();
    }
  }
});

test('Gate 6 Cycle 8 UI: overlapping Off hold blocks second panel, drawer refresh prevents stale submission, delayed pagination & reload stay fenced, defaultStyle syncs, and lang change clears Deep Polish', async () => {
  const realSetTimeout = globalThis.setTimeout;
  const pause = () => new Promise((r) => setImmediate(r));

  // P1 #1: Panel A starts Codex write -> selects Off -> worker holdOptOut immediately blocks Panel B Suggest with 0 provider calls.
  {
    const store = { language: 'en', theme: 'auto', defaultStyle: 'claude-xml', pasteMode: 'auto', aiSuggestCli: 'claude', aiPolishCli: 'off', customPackPath: '' };
    const calls = [];
    const dispatched = [];
    let releaseSet;
    const workerHandlers = new Map();
    const orca = {
      api: { major: 1, minor: 10 },
      log: () => {},
      panels: { handle: (k, h) => workerHandlers.set(k, h), post: () => {} },
      events: { on: () => ({ dispose() {} }) },
      commands: { register: () => ({ dispose() {} }) },
      storage: { get: async () => null, set: async () => {}, delete: async () => {} },
      settings: { onDidChange: () => ({ dispose() {} }) },
      host: {
        has: () => true,
        call: async (m, p) => {
          if (m === 'settings.get') return { settings: { ...store } };
          if (m === 'settings.set') {
            return new Promise((r) => {
              releaseSet = () => { store[p.key] = p.value; r({ ok: true }); };
            });
          }
          if (m === 'workspace.readContext') return { workspaceId: 'ws-1', displayName: 'demo', branch: 'main', terminals: [] };
          if (m === 'workspace.list') return { workspaces: [{ id: 'ws-1', name: 'demo', branch: 'main', path: '' }] };
          if (m === 'agents.list') return { agents: [] };
          if (m === 'terminal.list') return { terminals: [] };
          return {};
        },
      },
    };
    const w = await startWorker(orca, {
      detectCliFn: () => 'claude',
      aiSuggestFn: async (_d, o) => { dispatched.push(o.cli); return { ok: true, cli: o.cli, suggestions: [{ id: 'ai-0', label: 'X', suffix: ' x.', isAi: true, isStarter: false, lang: 'en' }] }; },
    });
    const ctx = await mountController({
      mode: 'tab',
      handler: async (name, input) => {
        calls.push(name);
        if (name === 'atlas.bootstrap') {
          const b = await workerHandlers.get('atlas.bootstrap')(input);
          return b;
        }
        return workerHandlers.get(name)(input);
      },
    });
    try {
      await ctx.flush();
      const sel = ctx.document.getElementById('ai-mode-select');
      assert.equal(sel.value, 'claude');
      sel.value = 'codex';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      await pause();
      sel.value = 'off';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      await pause();
      assert.equal(calls.includes('atlas.holdOptOut'), true);
      const panelB = await workerHandlers.get('atlas.aiSuggest')({ draft: 'panel B draft', expectedCli: 'claude' });
      assert.equal(panelB.ok, false);
      assert.equal(panelB.error, 'cli_disabled');
      assert.equal(dispatched.length, 0);
      releaseSet();
      await ctx.flush();
      await pause();
      if (releaseSet) releaseSet();
      await ctx.flush();
      assert.equal(sel.value, 'off');
    } finally {
      ctx.cleanup();
      await w.stop();
    }
  }

  // P1 #2: Open drawer refreshes on pack swap (reused ID) & external EN->zh language change so preview matches submitted text.
  {
    const pushCalls = [];
    const packA = { id: 'pack--one', title: 'Pack one', summary: 'A', whenToUse: 'A', category: 'build-code', sourceId: 'custom', tags: [], prompt: 'BODY_A', origin: 'pack' };
    const packB = { id: 'pack--one', title: 'Pack one', summary: 'B', whenToUse: 'B', category: 'build-code', sourceId: 'custom', tags: [], prompt: 'BODY_B', origin: 'pack' };
    const boot = makeBootstrap({
      workspace: { id: 'ws-1', name: 'demo' },
      targets: [{ terminalId: 'term-1', label: 'zsh', agent: null, state: 'terminal', isAgent: false, supportsBracketedPaste: false }],
    });
    boot.settings.customPackPath = '/pack-a.json';
    boot.settingsGen = 1;
    boot.packPrompts = [packA];
    boot.packTotal = 1;
    const ctx = await mountController({
      mode: 'panel',
      handler: async (name, input) => {
        if (name === 'atlas.bootstrap') return boot;
        if (name === 'atlas.listPromptsPage' && input.source === 'pack') {
          return { ok: true, source: 'pack', offset: 0, total: 1, revision: 'r2', items: [packB], hasMore: false, warnings: [] };
        }
        if (name === 'atlas.push') {
          pushCalls.push(input);
          return { ok: true, targetLabel: 'zsh', mode: 'single-line' };
        }
        return { ok: true };
      },
    });
    try {
      await ctx.flush();
      ctx.click('[data-tab="library"]');
      ctx.input('#library-search', 'Pack one');
      ctx.click('[data-open-prompt="pack--one"]');
      assert.equal(ctx.document.getElementById('inspector-prompt-preview').textContent.includes('BODY_A'), true);
      ctx.emitPlugin('atlas.settingsChanged', {
        settings: { ...boot.settings, customPackPath: '/pack-b.json' },
        settingsGen: 2,
      });
      // Clearing pack A closes the open drawer immediately so stale BODY_A can never submit while pack B loads.
      assert.equal(ctx.document.getElementById('inspector-prompt-preview'), null);
      await ctx.flush();
      ctx.click('[data-open-prompt="pack--one"]');
      assert.equal(ctx.document.getElementById('inspector-prompt-preview').textContent.includes('BODY_B'), true);
      ctx.click('[data-drawer-action="submit"]');
      await ctx.flush();
      assert.equal(pushCalls.length, 1);
      assert.equal(pushCalls[0].text, 'BODY_B');

      // Also verify external EN->zh change refreshes open built-in drawer preview so pushed content matches preview.
      ctx.click('[data-action="close-drawer"]');
      ctx.input('#library-search', '');
      const builtinId = BUILTIN_PROMPTS[0].id;
      ctx.click(`[data-open-prompt="${builtinId}"]`);
      const enPreview = ctx.document.getElementById('inspector-prompt-preview').textContent;
      ctx.emitPlugin('atlas.settingsChanged', {
        settings: { ...boot.settings, customPackPath: '/pack-b.json', language: 'zh-CN' },
        settingsGen: 3,
      });
      const zhPreview = ctx.document.getElementById('inspector-prompt-preview').textContent;
      assert.notEqual(zhPreview, enPreview);
      ctx.click('[data-drawer-action="push"]');
      await ctx.flush();
      assert.equal(pushCalls[1].text.trim(), zhPreview.trim());
    } finally {
      ctx.cleanup();
    }
  }

  // P2 #6: delayed pack Load More cannot resurrect cleared pack.
  {
    let releasePage;
    const item1 = { id: 'pack--p1', title: 'Pack Page One', summary: '1', whenToUse: '1', category: 'build-code', sourceId: 'custom', tags: [], prompt: 'P1', origin: 'pack' };
    const item2 = { id: 'pack--p2', title: 'Pack Page Two', summary: '2', whenToUse: '2', category: 'build-code', sourceId: 'custom', tags: [], prompt: 'P2', origin: 'pack' };
    const boot = makeBootstrap();
    boot.settings.customPackPath = '/paged.json';
    boot.settingsGen = 1;
    boot.packPrompts = [item1];
    boot.packTotal = 2;
    const ctx = await mountController({
      mode: 'tab',
      handler: async (name) => {
        if (name === 'atlas.bootstrap') return boot;
        if (name === 'atlas.listPromptsPage') {
          return new Promise((r) => {
            releasePage = () => r({ ok: true, source: 'pack', offset: 1, total: 2, revision: 'r1', items: [item2], hasMore: false, warnings: [] });
          });
        }
        return { ok: true };
      },
    });
    try {
      ctx.click('[data-tab="library"]');
      ctx.click('[data-load-more="pack"]');
      ctx.emitPlugin('atlas.settingsChanged', {
        settings: { ...boot.settings, customPackPath: '' },
        settingsGen: 2,
      });
      releasePage();
      await ctx.flush();
      ctx.input('#library-search', 'Pack Page Two');
      assert.equal(ctx.document.body.textContent.includes('Pack Page Two'), false);
      assert.equal(ctx.document.querySelector('[data-load-more="pack"]'), null);
    } finally {
      ctx.cleanup();
    }
  }

  // P2 #7 + P3 #9: late reload cannot overwrite matching bootstrap warnings; defaultStyle syncs before equal-gen bootstrap.
  {
    let releaseBoot;
    let releaseReload;
    const sharedSettings = { language: 'en', theme: 'auto', defaultStyle: 'openai-structured', pasteMode: 'auto', aiSuggestCli: 'off', aiPolishCli: 'off', customPackPath: '/warn.json' };
    const item = { id: 'pack--w1', title: 'Warn Pack Item', summary: 'w', whenToUse: 'w', category: 'build-code', sourceId: 'custom', tags: [], prompt: 'W1', origin: 'pack' };
    const ctx = await mountController({
      mode: 'tab',
      handler: async (name) => {
        if (name === 'atlas.bootstrap') return new Promise((r) => { releaseBoot = r; });
        if (name === 'atlas.listPromptsPage') {
          return new Promise((r) => {
            releaseReload = () => r({ ok: true, source: 'pack', offset: 0, total: 1, revision: 'rw', items: [item], hasMore: false });
          });
        }
        return { ok: true };
      },
    });
    try {
      ctx.emitPlugin('atlas.settingsChanged', { settings: sharedSettings, settingsGen: 1 });
      const b = makeBootstrap();
      b.settings = sharedSettings;
      b.settingsGen = 1;
      b.packPrompts = [item];
      b.packTotal = 1;
      b.packWarnings = ['BOOT_KEEP_WARN'];
      releaseBoot(b);
      await ctx.flush();
      const activeOpenAi = ctx.document.querySelector('[data-opt-style="openai-structured"]');
      assert.equal(activeOpenAi.getAttribute('aria-pressed'), 'true');
      releaseReload();
      await ctx.flush();
      ctx.click('[data-tab="library"]');
      assert.equal(ctx.document.body.textContent.includes('BOOT_KEEP_WARN'), true);
    } finally {
      ctx.cleanup();
    }
  }

  // P3 #10: external language change invalidates completed Deep Polish so Push Optimized cannot send previous language.
  {
    const pushCalls = [];
    const boot = makeBootstrap({
      workspace: { id: 'ws-1', name: 'demo' },
      targets: [{ terminalId: 'term-1', label: 'zsh', agent: null, state: 'terminal', isAgent: false, supportsBracketedPaste: false }],
    });
    boot.settings.aiPolishCli = 'claude';
    boot.settingsGen = 1;
    const ctx = await mountController({
      mode: 'tab',
      handler: async (name, input) => {
        if (name === 'atlas.bootstrap') return boot;
        if (name === 'atlas.aiPolish') return { ok: true, cli: 'claude', optimizedText: 'OLD_ENGLISH_POLISH' };
        if (name === 'atlas.push') { pushCalls.push(input); return { ok: true, targetLabel: 'zsh', mode: 'single-line' }; }
        return { ok: true };
      },
    });
    try {
      ctx.input('#studio-draft', 'Polish english draft');
      ctx.click('[data-action="ai-polish"]');
      await ctx.flush();
      assert.match(ctx.document.getElementById('optimizer-panel').textContent, /OLD_ENGLISH_POLISH/);
      ctx.emitPlugin('atlas.settingsChanged', {
        settings: { ...boot.settings, language: 'zh-CN' },
        settingsGen: 2,
      });
      await new Promise((r) => realSetTimeout(r, 20));
      assert.equal(ctx.document.getElementById('optimizer-panel').textContent.includes('OLD_ENGLISH_POLISH'), false);
      ctx.click('[data-action="push-opt"]');
      await ctx.flush();
      assert.equal(pushCalls.length, 1);
      assert.equal(pushCalls[0].text.includes('OLD_ENGLISH_POLISH'), false);
    } finally {
      ctx.cleanup();
    }
  }
});

test('Gate 6 Cycle 9 UI: pagehide preserves pending Off, sidebar card swap stays fresh, ack reconciles pack, shell->agent forces reselect, forms survive lang change, defaultStyle invalidates AI, and revision drift replaces pack cleanly', async () => {
  const realSetTimeout = globalThis.setTimeout;
  const pause = () => new Promise((r) => setImmediate(r));

  // P1 #2 + P3 #11: real panels.post wired; Off stays displayed during intermediate codex broadcast and persists after pagehide.
  {
    const store = { language: 'en', theme: 'auto', defaultStyle: 'claude-xml', pasteMode: 'auto', aiSuggestCli: 'claude', aiPolishCli: 'off', customPackPath: '' };
    const handlers = new Map();
    const sent = [];
    let releaseFirstSet;
    let ctx;
    const orca = {
      api: { major: 1, minor: 10 },
      log: () => {},
      panels: {
        handle: (k, h) => handlers.set(k, h),
        post: (ev, payload) => { if (ctx) ctx.emitPlugin(ev, payload); },
      },
      events: { on: () => ({ dispose() {} }) },
      commands: { register: () => ({ dispose() {} }) },
      storage: { get: async () => null, set: async () => {}, delete: async () => {} },
      settings: { onDidChange: () => ({ dispose() {} }) },
      host: {
        has: () => true,
        call: async (m, p) => {
          if (m === 'settings.get') return { settings: { ...store } };
          if (m === 'settings.set') {
            if (!releaseFirstSet) {
              return new Promise((r) => {
                releaseFirstSet = () => { store[p.key] = p.value; r({ ok: true }); };
              });
            }
            store[p.key] = p.value;
            return { ok: true };
          }
          if (m === 'workspace.readContext') return { workspaceId: 'ws-1', displayName: 'demo', branch: 'main', terminals: [] };
          if (m === 'workspace.list') return { workspaces: [{ id: 'ws-1', name: 'demo', branch: 'main', path: '' }] };
          if (m === 'agents.list') return { agents: [] };
          if (m === 'terminal.list') return { terminals: [] };
          return {};
        },
      },
    };
    const w = await startWorker(orca, {
      detectCliFn: () => 'claude',
      aiSuggestFn: async (_d, o) => { sent.push(o.cli); return { ok: true, cli: o.cli, suggestions: [{ id: 'ai-0', label: 'X', suffix: ' x.', isAi: true, isStarter: false, lang: 'en' }] }; },
    });
    ctx = await mountController({
      mode: 'tab',
      handler: (name, input) => handlers.get(name)(input),
    });
    try {
      await ctx.flush();
      // Live panel: Off stays displayed across intermediate codex broadcast both while pending and while in-flight.
      const sel = ctx.document.getElementById('ai-mode-select');
      sel.value = 'codex';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      await pause();
      sel.value = 'off';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      await pause();
      assert.equal(sel.value, 'off');
      ctx.emitPlugin('atlas.settingsChanged', {
        settings: { ...store, aiSuggestCli: 'codex' },
        settingsGen: 5,
      });
      await pause();
      assert.equal(sel.value, 'off');

      // Fire pagehide while codex write is still stalled: Off handoff must keep blocking Panel B and persist Off!
      ctx.window.dispatchEvent(new Event('pagehide'));
      await pause();
      const duringRes = await handlers.get('atlas.aiSuggest')({ draft: 'panel b after pagehide', expectedCli: 'claude' });
      assert.equal(duringRes.ok, false);
      assert.equal(duringRes.error, 'cli_disabled');
      assert.equal(sent.length, 0);

      // Release initial codex write -> queued Off write handed to worker persists 'off'.
      releaseFirstSet();
      await pause();
      await new Promise((r) => realSetTimeout(r, 20));
      assert.equal(store.aiSuggestCli, 'off');
      assert.equal(sent.length, 0);
    } finally {
      ctx.cleanup();
      await w.stop();
    }
  }

  // P1 #3: sidebar pack card refreshes on pack swap (reused ID) and pushes matching BODY_B.
  {
    const pushCalls = [];
    const packA = { id: 'pack--x', title: 'Original Red', summary: 'first', whenToUse: 'a', category: 'build-code', sourceId: 'custom', tags: [], prompt: 'BODY_A', origin: 'pack' };
    const packB = { id: 'pack--x', title: 'Replacement Blue', summary: 'second', whenToUse: 'b', category: 'build-code', sourceId: 'custom', tags: [], prompt: 'BODY_B', origin: 'pack' };
    const boot = makeBootstrap({
      workspace: { id: 'ws-1', name: 'demo' },
      targets: [{ terminalId: 'term-1', label: 'zsh', agent: null, state: 'terminal', isAgent: false, supportsBracketedPaste: false }],
    });
    boot.settings.customPackPath = '/a.json';
    boot.settingsGen = 1;
    boot.packPrompts = [packA];
    boot.packTotal = 1;
    const ctx = await mountController({
      mode: 'panel',
      handler: async (name, input) => {
        if (name === 'atlas.bootstrap') return boot;
        if (name === 'atlas.listPromptsPage') return { ok: true, source: 'pack', offset: 0, total: 1, revision: 'rb', items: [packB], hasMore: false, warnings: [] };
        if (name === 'atlas.push') { pushCalls.push(input); return { ok: true, targetLabel: 'zsh', mode: 'single-line' }; }
        return { ok: true };
      },
    });
    try {
      await ctx.flush();
      ctx.click('[data-tab="library"]');
      ctx.click('[data-src="custom"]');
      assert.ok(ctx.document.querySelector('[data-push-prompt="pack--x"]'));
      assert.equal(ctx.document.body.textContent.includes('Original Red'), true);
      ctx.emitPlugin('atlas.settingsChanged', {
        settings: { ...boot.settings, customPackPath: '/b.json' },
        settingsGen: 2,
      });
      await ctx.flush();
      // Assert immediately without touching #library-search so a missing auto-refresh cannot be masked.
      assert.equal(ctx.document.body.textContent.includes('Original Red'), false);
      assert.equal(ctx.document.body.textContent.includes('Replacement Blue'), true);
      ctx.click('[data-push-prompt="pack--x"]');
      await ctx.flush();
      assert.equal(pushCalls.length, 1);
      assert.equal(pushCalls[0].text, 'BODY_B');
    } finally {
      ctx.cleanup();
    }
  }

  // P1 #4: setAiMode ack carrying pack path B reconciles pack & closes stale BODY_A drawer even before settingsChanged arrives.
  {
    const pushCalls = [];
    const packA = { id: 'pack--x', title: 'Original Red', summary: 'first', whenToUse: 'a', category: 'build-code', sourceId: 'custom', tags: [], prompt: 'BODY_A', origin: 'pack' };
    const packB = { id: 'pack--x', title: 'Replacement Blue', summary: 'second', whenToUse: 'b', category: 'build-code', sourceId: 'custom', tags: [], prompt: 'BODY_B', origin: 'pack' };
    const boot = makeBootstrap({
      workspace: { id: 'ws-1', name: 'demo' },
      targets: [{ terminalId: 'term-1', label: 'zsh', agent: null, state: 'terminal', isAgent: false, supportsBracketedPaste: false }],
    });
    boot.settings.customPackPath = '/a.json';
    boot.settings.aiSuggestCli = 'claude';
    boot.settingsGen = 1;
    boot.packPrompts = [packA];
    boot.packTotal = 1;
    const ctx = await mountController({
      mode: 'panel',
      handler: async (name, input) => {
        if (name === 'atlas.bootstrap') return boot;
        if (name === 'atlas.setAiMode') {
          return {
            ok: true,
            aiSuggestCli: 'codex',
            aiPolishCli: 'off',
            settings: { ...boot.settings, aiSuggestCli: 'codex', customPackPath: '/b.json' },
            settingsGen: 2,
          };
        }
        if (name === 'atlas.listPromptsPage') return { ok: true, source: 'pack', offset: 0, total: 1, revision: 'rb', items: [packB], hasMore: false, warnings: [] };
        if (name === 'atlas.push') { pushCalls.push(input); return { ok: true, targetLabel: 'zsh', mode: 'single-line' }; }
        return { ok: true };
      },
    });
    try {
      await ctx.flush();
      const sel = ctx.document.getElementById('ai-mode-select');
      ctx.click('[data-tab="library"]');
      ctx.input('#library-search', 'Original Red');
      ctx.click('[data-open-prompt="pack--x"]');
      assert.equal(ctx.document.getElementById('inspector-prompt-preview').textContent.includes('BODY_A'), true);
      ctx.click('[data-tab="studio"]');
      sel.value = 'codex';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      await ctx.flush();
      // Drawer closed immediately upon ack-delivered packPathChanged; matching event cannot skip reload.
      assert.equal(ctx.document.getElementById('inspector-prompt-preview'), null);
      ctx.emitPlugin('atlas.settingsChanged', {
        settings: { ...boot.settings, aiSuggestCli: 'codex', customPackPath: '/b.json' },
        settingsGen: 2,
      });
      await ctx.flush();
      ctx.click('[data-tab="library"]');
      ctx.input('#library-search', 'Replacement Blue');
      ctx.click('[data-open-prompt="pack--x"]');
      assert.equal(ctx.document.getElementById('inspector-prompt-preview').textContent.includes('BODY_B'), true);
      ctx.click('[data-drawer-action="submit"]');
      await ctx.flush();
      assert.equal(pushCalls.length, 1);
      assert.equal(pushCalls[0].text, 'BODY_B');
    } finally {
      ctx.cleanup();
    }
  }

  // P2 #6 + P2 #7 + P2 #8 + P2 #9
  {
    const pushCalls = [];
    const mkPack = (id) =>
      validatePrompt({ id: `pack--${id}`, title: `Title ${id}`, prompt: `Body ${id}`, category: 'build-code' }, { origin: 'pack' }).prompt;
    const updatedPack = [mkPack('new'), mkPack('b'), mkPack('c')];
    const boot = makeBootstrap({
      workspace: { id: 'ws-1', name: 'demo' },
      targets: [{ terminalId: 'term-1', label: 'zsh', agent: null, state: 'terminal', isAgent: false, supportsBracketedPaste: false }],
    });
    boot.settings.aiPolishCli = 'claude';
    boot.settings.defaultStyle = 'claude-xml';
    boot.settings.customPackPath = '/pack.json';
    boot.settingsGen = 1;
    boot.packPrompts = [mkPack('a'), mkPack('b')];
    boot.packTotal = 3;
    boot.packRevision = 'rev-old';
    const ctx = await mountController({
      mode: 'tab',
      handler: async (name, input) => {
        if (name === 'atlas.bootstrap') return boot;
        if (name === 'atlas.push') { pushCalls.push(input); return { ok: true, targetLabel: 'Claude', mode: 'bracketed' }; }
        if (name === 'atlas.aiPolish') return { ok: true, cli: 'claude', optimizedText: 'OLD_STYLE_POLISH' };
        if (name === 'atlas.listPromptsPage') {
          return {
            ok: true,
            source: 'pack',
            offset: input.offset,
            total: 3,
            revision: 'rev-new',
            warnings: ['REV_UPDATED_WARN'],
            items: updatedPack.slice(input.offset, input.offset + input.limit),
            hasMore: input.offset + input.limit < 3,
          };
        }
        return { ok: true };
      },
    });
    try {
      await ctx.flush();
      // P2 #6: shell -> agent transition clears selection & blocks submit until reselected.
      ctx.emitPlugin('atlas.targetsChanged', {
        workspace: { id: 'ws-1', name: 'demo' },
        targets: [{ terminalId: 'term-1', label: 'Claude', agent: 'claude', state: 'waiting', isAgent: true, supportsBracketedPaste: true }],
        seq: 2,
      });
      assert.equal(ctx.document.getElementById('target-select').value, '');
      ctx.input('#studio-draft', 'do not send');
      ctx.click('[data-action="submit-draft"]');
      await ctx.flush();
      assert.equal(pushCalls.length, 0);

      // P2 #8: external defaultStyle change invalidates completed Deep Polish output.
      ctx.click('[data-action="ai-polish"]');
      await ctx.flush();
      assert.match(ctx.document.getElementById('optimizer-panel').textContent, /OLD_STYLE_POLISH/);
      ctx.emitPlugin('atlas.settingsChanged', {
        settings: { ...boot.settings, defaultStyle: 'matt-grill' },
        settingsGen: 2,
      });
      assert.equal(ctx.document.getElementById('optimizer-panel').textContent.includes('OLD_STYLE_POLISH'), false);

      // P2 #7: external language change preserves unsaved editor and pack import values.
      ctx.click('[data-tab="library"]');
      ctx.click('[data-action="new-prompt"]');
      ctx.input('#ed-prompt', 'UNSAVED_EDITOR_TEXT');
      ctx.emitPlugin('atlas.settingsChanged', {
        settings: { ...boot.settings, defaultStyle: 'matt-grill', language: 'zh-CN' },
        settingsGen: 3,
      });
      assert.equal(ctx.document.getElementById('ed-prompt').value, 'UNSAVED_EDITOR_TEXT');
      ctx.click('[data-action="close-editor"]');

      ctx.click('[data-action="open-packs"]');
      ctx.input('#pack-import-json', 'UNSAVED_PACK_JSON');
      ctx.emitPlugin('atlas.settingsChanged', {
        settings: { ...boot.settings, defaultStyle: 'matt-grill', language: 'en' },
        settingsGen: 4,
      });
      assert.equal(ctx.document.getElementById('pack-import-json').value, 'UNSAVED_PACK_JSON');
      ctx.click('[data-action="close-packs"]');

      // P2 #9: same-path pack revision drift on Load More replaces stale A with NEW and applies updated warnings.
      ctx.click('[data-tab="library"]');
      ctx.click('[data-load-more="pack"]');
      await ctx.flush();
      assert.equal(ctx.document.querySelector('#library-results [data-card-id="pack--a"]'), null);
      assert.ok(ctx.document.querySelector('#library-results [data-card-id="pack--new"]'));
      assert.ok(ctx.document.querySelector('#library-results [data-card-id="pack--b"]'));
      assert.ok(ctx.document.querySelector('#library-results [data-card-id="pack--c"]'));
      assert.equal(ctx.document.querySelector('[data-load-more="pack"]'), null);
      assert.equal(ctx.document.body.textContent.includes('REV_UPDATED_WARN'), true);
    } finally {
      ctx.cleanup();
    }
  }
});

test('Gate 6 Cycle 10 UI: cross-panel Off beats queued opt-in, repeated pack drift preserves old snapshot, and editor rebuild keeps Save disabled', async () => {
  const realSetTimeout = globalThis.setTimeout;
  const pause = () => new Promise((r) => setImmediate(r));

  // P1-1: Panel A queues Claude behind stalled Codex write; Panel B selects Off -> final stored & UI mode is Off with 0 provider calls.
  {
    const ctxA = { panel: { id: 'panel-A', surface: 'editor', contributionId: 'prompt-atlas' } };
    const ctxB = { panel: { id: 'panel-B', surface: 'editor', contributionId: 'prompt-atlas' } };
    const store = { language: 'en', theme: 'auto', defaultStyle: 'claude-xml', pasteMode: 'auto', aiSuggestCli: 'off', aiPolishCli: 'off', customPackPath: '' };
    const writes = [];
    const dispatched = [];
    let releaseFirstSet = null;
    let ctx;
    const handlers = new Map();
    const orca = {
      api: { major: 1, minor: 10 },
      log: () => {},
      panels: {
        handle: (k, h) => handlers.set(k, h),
        post: (ev, payload) => { if (ctx) ctx.emitPlugin(ev, payload); },
      },
      events: { on: () => ({ dispose() {} }) },
      commands: { register: () => ({ dispose() {} }) },
      storage: { get: async () => null, set: async () => {}, delete: async () => {} },
      settings: { onDidChange: () => ({ dispose() {} }) },
      host: {
        has: () => true,
        call: async (m, p) => {
          if (m === 'settings.get') return { settings: { ...store } };
          if (m === 'settings.set') {
            writes.push(p.value);
            if (!releaseFirstSet) {
              return new Promise((r) => {
                releaseFirstSet = () => { store[p.key] = p.value; r({ ok: true }); };
              });
            }
            store[p.key] = p.value;
            return { ok: true };
          }
          if (m === 'workspace.readContext') return { workspaceId: 'ws-1', displayName: 'demo', branch: 'main', terminals: [] };
          if (m === 'workspace.list') return { workspaces: [{ id: 'ws-1', name: 'demo', branch: 'main', path: '' }] };
          if (m === 'agents.list') return { agents: [] };
          if (m === 'terminal.list') return { terminals: [] };
          return {};
        },
      },
    };
    const w = await startWorker(orca, {
      detectCliFn: () => 'claude',
      aiSuggestFn: async (_d, o) => {
        dispatched.push(o.cli);
        return { ok: true, cli: o.cli, suggestions: [{ id: 'ai-0', label: 'X', suffix: ' x.', isAi: true, isStarter: false, lang: 'en' }] };
      },
    });
    ctx = await mountController({
      mode: 'tab',
      handler: (name, input) => handlers.get(name)(input, ctxA),
    });
    try {
      await ctx.flush();
      ctx.input('#studio-draft', 'sample draft for cross panel off');
      const sel = ctx.document.getElementById('ai-mode-select');
      sel.value = 'codex';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      await pause();
      sel.value = 'claude';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      await pause();
      const offP = handlers.get('atlas.setAiMode')({ mode: 'off', target: 'suggest' }, ctxB);
      releaseFirstSet();
      const offRes = await offP;
      assert.equal(offRes.ok, true);
      assert.equal(offRes.aiSuggestCli, 'off');
      await ctx.flush();
      await new Promise((r) => realSetTimeout(r, 20));
      // First write is codex; compensating rollback and Panel B opt-out may both write 'off', and 'claude' is never written.
      assert.equal(writes[0], 'codex');
      assert.ok(writes.length >= 2);
      assert.equal(writes.slice(1).every((m) => m === 'off'), true);
      assert.equal(writes.includes('claude'), false);
      assert.equal(store.aiSuggestCli, 'off');
      assert.equal(sel.value, 'off');
      assert.equal(dispatched.length, 0);
    } finally {
      ctx.cleanup();
      await w.stop();
    }
  }

  // P2-1: repeated mid-scan revision drift preserves initial snapshot A and reports error toast.
  {
    const mk = (id, title) => ({ id, title, summary: 's', whenToUse: 'w', category: 'build-code', sourceId: 'custom', tags: [], prompt: `BODY_${id}`, origin: 'pack' });
    const boot = makeBootstrap({
      workspace: { id: 'ws-1', name: 'demo' },
      targets: [{ terminalId: 'term-1', label: 'zsh', agent: null, state: 'terminal', isAgent: false, supportsBracketedPaste: false }],
    });
    boot.settings.customPackPath = '/drift.json';
    boot.settingsGen = 1;
    boot.packPrompts = [mk('pack--a0', 'Old Snapshot A')];
    boot.packTotal = 3;
    boot.packRevision = 'revA';
    const pages = [
      { ok: true, source: 'pack', offset: 1, total: 3, revision: 'revB', items: [mk('pack--b1', 'B1')], hasMore: true, warnings: [] },
      { ok: true, source: 'pack', offset: 0, total: 3, revision: 'revB', items: [mk('pack--b0', 'B0')], hasMore: true, warnings: [] },
      { ok: true, source: 'pack', offset: 1, total: 3, revision: 'revC', items: [mk('pack--c1', 'C1')], hasMore: true, warnings: [] },
      { ok: true, source: 'pack', offset: 0, total: 3, revision: 'revC', items: [mk('pack--c0', 'Partial C0')], hasMore: true, warnings: [] },
      { ok: true, source: 'pack', offset: 1, total: 3, revision: 'revD', items: [mk('pack--d1', 'D1')], hasMore: false, warnings: [] },
    ];
    let pageIdx = 0;
    const ctx = await mountController({
      mode: 'tab',
      handler: async (name) => {
        if (name === 'atlas.bootstrap') return boot;
        if (name === 'atlas.listPromptsPage') return pages[pageIdx++] || pages[pages.length - 1];
        return { ok: true };
      },
    });
    try {
      await ctx.flush();
      ctx.click('[data-tab="library"]');
      assert.ok(ctx.document.querySelector('#library-results [data-card-id="pack--a0"]'));
      ctx.click('[data-load-more="pack"]');
      await ctx.flush();
      assert.ok(ctx.document.querySelector('#library-results [data-card-id="pack--a0"]'));
      assert.equal(ctx.document.querySelector('#library-results [data-card-id="pack--c0"]'), null);
      assert.match(ctx.document.getElementById('toast-root').textContent, /kept changing/i);
    } finally {
      ctx.cleanup();
    }
  }

  // P2-2: overlay rebuild during pending create keeps Save disabled and prevents duplicate create requests.
  {
    const boot = makeBootstrap({
      workspace: { id: 'ws-1', name: 'demo' },
      targets: [{ terminalId: 'term-1', label: 'zsh', agent: null, state: 'terminal', isAgent: false, supportsBracketedPaste: false }],
    });
    boot.settingsGen = 1;
    const saves = [];
    let releaseSave = null;
    const ctx = await mountController({
      mode: 'tab',
      handler: async (name, input) => {
        if (name === 'atlas.bootstrap') return boot;
        if (name === 'atlas.saveCustomPrompt') {
          saves.push(input);
          return new Promise((r) => {
            releaseSave = () => r({
              ok: true,
              prompt: { id: 'custom-once', title: input.title, summary: '', whenToUse: '', avoidWhen: '', category: input.category, sourceId: 'custom', tags: [], prompt: input.prompt, origin: 'custom' },
              customPrompts: [{ id: 'custom-once', title: input.title, summary: '', whenToUse: '', avoidWhen: '', category: input.category, sourceId: 'custom', tags: [], prompt: input.prompt, origin: 'custom' }],
              customTotal: 1,
            });
          });
        }
        return { ok: true };
      },
    });
    try {
      await ctx.flush();
      ctx.click('[data-tab="library"]');
      ctx.click('[data-action="new-prompt"]');
      ctx.input('#ed-title', 'Single Save');
      ctx.input('#ed-prompt', 'draft abc');
      const form1 = ctx.document.getElementById('custom-prompt-form');
      form1.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await pause();
      assert.equal(form1.querySelector('button[type="submit"]').disabled, true);
      assert.equal(saves.length, 1);

      ctx.emitPlugin('atlas.settingsChanged', {
        settings: { ...boot.settings, language: 'zh-CN' },
        settingsGen: 2,
      });
      await pause();
      const form2 = ctx.document.getElementById('custom-prompt-form');
      assert.equal(form2.querySelector('button[type="submit"]').disabled, true);
      form2.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await pause();
      assert.equal(saves.length, 1);

      releaseSave();
      await ctx.flush();
      assert.equal(ctx.document.getElementById('custom-prompt-form'), null);
      assert.equal(saves.length, 1);
    } finally {
      ctx.cleanup();
    }
  }

  // P1-2: unrelated defaultStyle broadcast or stale lower-gen Off snapshot never cancels a queued Claude selection.
  {
    const boot = makeBootstrap({
      workspace: { id: 'ws-1', name: 'demo' },
      targets: [{ terminalId: 'term-1', label: 'zsh', agent: null, state: 'terminal', isAgent: false, supportsBracketedPaste: false }],
    });
    boot.settings.aiSuggestCli = 'off';
    boot.settingsGen = 10;
    boot.offEpoch = { aiSuggestCli: 1, aiPolishCli: 0 };
    const writes = [];
    let releaseFirst;
    const ctx = await mountController({
      mode: 'tab',
      handler: async (name, input) => {
        if (name === 'atlas.bootstrap') return boot;
        if (name === 'atlas.setAiMode') {
          writes.push(input.mode);
          if (writes.length === 1) {
            return new Promise((r) => {
              releaseFirst = () => r({
                ok: true,
                aiSuggestCli: 'codex',
                aiPolishCli: 'off',
                settings: { ...boot.settings, aiSuggestCli: 'codex' },
                settingsGen: 11,
                offEpoch: { aiSuggestCli: 1, aiPolishCli: 0 },
              });
            });
          }
          return {
            ok: true,
            aiSuggestCli: input.mode,
            aiPolishCli: 'off',
            settings: { ...boot.settings, aiSuggestCli: input.mode },
            settingsGen: 13,
            offEpoch: { aiSuggestCli: 1, aiPolishCli: 0 },
          };
        }
        return { ok: true };
      },
    });
    try {
      await ctx.flush();
      const sel = ctx.document.getElementById('ai-mode-select');
      sel.value = 'codex';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      await pause();
      sel.value = 'claude';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      await pause();

      // Unrelated defaultStyle broadcast with unchanged aiSuggestCli: 'off' and stale lower-gen Off broadcast.
      ctx.emitPlugin('atlas.settingsChanged', {
        settings: { ...boot.settings, defaultStyle: 'matt-grill', aiSuggestCli: 'off' },
        settingsGen: 12,
        offEpoch: { aiSuggestCli: 1, aiPolishCli: 0 },
      });
      ctx.emitPlugin('atlas.settingsChanged', {
        settings: { ...boot.settings, aiSuggestCli: 'off' },
        settingsGen: 5,
      });
      await pause();
      assert.equal(sel.value, 'claude');

      releaseFirst();
      await ctx.flush();
      await new Promise((r) => realSetTimeout(r, 20));
      assert.deepEqual(writes, ['codex', 'claude']);
      assert.equal(sel.value, 'claude');
    } finally {
      ctx.cleanup();
    }
  }

  // P2-01 + P2-02 + C13-P2-01 + C13-P2-02: failed Off broadcasts epoch to Panel B so Panel B can opt in;
  // panel's own stalled Off WITH settings.onDidChange echo still bumps epoch by +1 and preserves newer Codex selection.
  {
    const store = { language: 'en', theme: 'auto', defaultStyle: 'claude-xml', pasteMode: 'auto', aiSuggestCli: 'claude', aiPolishCli: 'off', customPackPath: '' };
    const writes = [];
    let failFirstOff = true;
    let releaseSecondOff = null;
    let onSettingsChange = null;
    let ctxA;
    const posts = [];
    const handlers = new Map();
    const ctxBReq = { panel: { id: 'panel-B', surface: 'editor', contributionId: 'prompt-atlas' } };
    const orca = {
      api: { major: 1, minor: 10 },
      log: () => {},
      panels: {
        handle: (k, h) => handlers.set(k, h),
        post: (ev, payload) => {
          posts.push({ ev, payload });
          if (ctxA) ctxA.emitPlugin(ev, payload);
        },
      },
      events: { on: () => ({ dispose() {} }) },
      commands: { register: () => ({ dispose() {} }) },
      storage: { get: async () => null, set: async () => {}, delete: async () => {} },
      settings: { onDidChange: (fn) => { onSettingsChange = fn; return { dispose() {} }; } },
      host: {
        has: () => true,
        call: async (m, p) => {
          if (m === 'settings.get') return { settings: { ...store } };
          if (m === 'settings.set') {
            writes.push(p.value);
            if (p.value === 'off' && failFirstOff) {
              failFirstOff = false;
              return { ok: false };
            }
            if (p.value === 'off' && !releaseSecondOff) {
              return new Promise((r) => {
                releaseSecondOff = () => {
                  store[p.key] = p.value;
                  onSettingsChange?.({ key: p.key });
                  r({ ok: true });
                };
              });
            }
            store[p.key] = p.value;
            onSettingsChange?.({ key: p.key });
            return { ok: true };
          }
          if (m === 'workspace.readContext') return { workspaceId: 'ws-1', displayName: 'demo', branch: 'main', terminals: [] };
          if (m === 'workspace.list') return { workspaces: [{ id: 'ws-1', name: 'demo', branch: 'main', path: '' }] };
          if (m === 'agents.list') return { agents: [] };
          if (m === 'terminal.list') return { terminals: [] };
          return {};
        },
      },
    };
    const w = await startWorker(orca, { detectCliFn: () => null });
    ctxA = await mountController({
      mode: 'tab',
      handler: (name, input) => handlers.get(name)(input, { panel: { id: 'panel-A', surface: 'editor', contributionId: 'prompt-atlas' } }),
    });
    try {
      await ctxA.flush();
      const selA = ctxA.document.getElementById('ai-mode-select');
      // C13-P2-02: Panel A's failed Off broadcasts updated epoch so Panel B's explicit Codex opt-in succeeds.
      selA.value = 'off';
      selA.dispatchEvent(new Event('change', { bubbles: true }));
      await ctxA.flush();
      assert.equal(selA.value, 'claude');
      assert.equal(store.aiSuggestCli, 'claude');
      const epochPost = posts.filter((p) => p.ev === 'atlas.settingsChanged').at(-1);
      assert.ok(epochPost?.payload?.offEpoch?.aiSuggestCli >= 1);
      const panelBRes = await handlers.get('atlas.setAiMode')(
        { mode: 'codex', target: 'suggest', expectedOffEpoch: epochPost.payload.offEpoch.aiSuggestCli },
        ctxBReq
      );
      assert.equal(panelBRes.ok, true);
      await ctxA.flush();
      assert.equal(store.aiSuggestCli, 'codex');
      assert.equal(selA.value, 'codex');

      // C13-P2-01 + P2-02: stalled own Off with settings.onDidChange echo followed by Codex on Panel A promotes +1 and writes Codex.
      selA.value = 'off';
      selA.dispatchEvent(new Event('change', { bubbles: true }));
      await pause();
      selA.value = 'codex';
      selA.dispatchEvent(new Event('change', { bubbles: true }));
      await pause();
      releaseSecondOff();
      await ctxA.flush();
      await new Promise((r) => realSetTimeout(r, 20));
      assert.equal(store.aiSuggestCli, 'codex');
      assert.equal(selA.value, 'codex');
    } finally {
      ctxA.cleanup();
      await w.stop();
    }
  }

  // C14-P2-02: real Panel B controller mounted with unrelated durable Polish lock receives failed Suggest Off epoch and opts in to Codex cleanly.
  {
    const store = { language: 'en', theme: 'auto', defaultStyle: 'claude-xml', pasteMode: 'auto', aiSuggestCli: 'claude', aiPolishCli: 'claude', customPackPath: '' };
    const storageMap = new Map([['atlas.rollbackLocks', { aiSuggestCli: false, aiPolishCli: true }]]);
    let ctxB = null;
    const posts = [];
    const handlers = new Map();
    const ctxAReq = { panel: { id: 'panel-A', surface: 'editor', contributionId: 'prompt-atlas' } };
    const orca = {
      api: { major: 1, minor: 10 },
      log: () => {},
      panels: {
        handle: (k, h) => handlers.set(k, h),
        post: (ev, payload) => {
          posts.push({ ev, payload });
          if (ctxB) ctxB.emitPlugin(ev, payload);
        },
      },
      events: { on: () => ({ dispose() {} }) },
      commands: { register: () => ({ dispose() {} }) },
      storage: {
        get: async (k) => (storageMap.has(k) ? storageMap.get(k) : null),
        set: async (k, v) => { storageMap.set(k, v); },
        delete: async (k) => { storageMap.delete(k); },
      },
      settings: { onDidChange: () => ({ dispose() {} }) },
      host: {
        has: () => true,
        call: async (m, p) => {
          if (m === 'settings.get') return { settings: { ...store } };
          if (m === 'settings.set') {
            if (p.key === 'aiSuggestCli' && p.value === 'off') return { ok: false };
            store[p.key] = p.value;
            return { ok: true };
          }
          if (m === 'workspace.readContext') return { workspaceId: 'ws-1', displayName: 'demo', branch: 'main', terminals: [] };
          if (m === 'workspace.list') return { workspaces: [{ id: 'ws-1', name: 'demo', branch: 'main', path: '' }] };
          if (m === 'agents.list') return { agents: [] };
          if (m === 'terminal.list') return { terminals: [] };
          return {};
        },
      },
    };
    const w = await startWorker(orca, { detectCliFn: () => 'codex' });
    ctxB = await mountController({
      mode: 'tab',
      handler: (name, input) => handlers.get(name)(input, { panel: { id: 'panel-B', surface: 'editor', contributionId: 'prompt-atlas' } }),
    });
    try {
      await ctxB.flush();
      const selB = ctxB.document.getElementById('ai-mode-select');
      assert.equal(selB.value, 'claude');

      // Drive Panel A's failed Suggest Off while Polish has an unrelated durable rollback lock.
      const failedOff = await handlers.get('atlas.setAiMode')({ mode: 'off', target: 'suggest' }, ctxAReq);
      assert.equal(failedOff.ok, false);
      assert.equal(failedOff.error, 'settings_write_failed');
      assert.equal(failedOff.offEpoch.aiSuggestCli, 1);
      await ctxB.flush();

      const epochPost = posts.filter((p) => p.ev === 'atlas.settingsChanged').at(-1);
      assert.equal(epochPost?.payload?.offEpoch?.aiSuggestCli, 1);
      assert.equal(epochPost?.payload?.settings?.aiPolishCli, 'off');

      // Drive Panel B's real dropdown to Codex without manually copying offEpoch.
      selB.value = 'codex';
      selB.dispatchEvent(new Event('change', { bubbles: true }));
      await ctxB.flush();
      await new Promise((r) => realSetTimeout(r, 20));
      assert.equal(store.aiSuggestCli, 'codex');
      assert.equal(selB.value, 'codex');

      // Unrelated Polish durable lock remains enforced.
      const polRes = await handlers.get('atlas.aiPolish')({ draft: 'polish still locked', expectedCli: 'claude' });
      assert.equal(polRes.ok, false);
      assert.equal(polRes.error, 'cli_disabled');
    } finally {
      ctxB.cleanup();
      await w.stop();
    }
  }

  // C15-P2-01: cold-start language onDidChange while rollback locks are still loading never broadcasts codex or desyncs UI.
  {
    const store = { language: 'en', theme: 'auto', defaultStyle: 'claude-xml', pasteMode: 'auto', aiSuggestCli: 'codex', aiPolishCli: 'codex', customPackPath: '' };
    let onChange = null;
    let releaseLockGet = null;
    let ctx = null;
    const posts = [];
    const handlers = new Map();
    const orca = {
      api: { major: 1, minor: 10 },
      log: () => {},
      panels: {
        handle: (k, h) => handlers.set(k, h),
        post: (ev, payload) => {
          posts.push({ ev, payload });
          if (ctx) ctx.emitPlugin(ev, payload);
        },
      },
      events: { on: () => ({ dispose() {} }) },
      commands: { register: () => ({ dispose() {} }) },
      storage: {
        get: async (k) => {
          if (k === 'atlas.rollbackLocks') {
            return new Promise((r) => {
              releaseLockGet = () => r({ aiSuggestCli: true, aiPolishCli: true });
            });
          }
          return null;
        },
        set: async () => {},
        delete: async () => {},
      },
      settings: { onDidChange: (fn) => { onChange = fn; return { dispose() {} }; } },
      host: {
        has: () => true,
        call: async (m) => {
          if (m === 'settings.get') return { settings: { ...store } };
          if (m === 'workspace.readContext') return { workspaceId: 'ws-1', displayName: 'demo', branch: 'main', terminals: [] };
          if (m === 'workspace.list') return { workspaces: [{ id: 'ws-1', name: 'demo', branch: 'main', path: '' }] };
          if (m === 'agents.list') return { agents: [] };
          if (m === 'terminal.list') return { terminals: [] };
          return {};
        },
      },
    };
    const w = await startWorker(orca, { detectCliFn: () => 'codex' });
    ctx = await mountController({
      mode: 'tab',
      handler: (name, input) => handlers.get(name)(input, { panel: { id: 'panel-cold', surface: 'editor', contributionId: 'prompt-atlas' } }),
    });
    try {
      await pause();
      store.language = 'zh-CN';
      onChange?.({ key: 'language' });
      await pause();
      assert.equal(
        posts.some((p) => p.ev === 'atlas.settingsChanged' && (p.payload?.settings?.aiSuggestCli === 'codex' || p.payload?.settings?.aiPolishCli === 'codex')),
        false,
        'cold-start onDidChange must never broadcast locked codex before rollback locks finish loading'
      );
      releaseLockGet?.();
      await ctx.flush();
      await new Promise((r) => realSetTimeout(r, 20));
      assert.equal(
        posts.some((p) => p.ev === 'atlas.settingsChanged' && (p.payload?.settings?.aiSuggestCli === 'codex' || p.payload?.settings?.aiPolishCli === 'codex')),
        false,
        'zero codex broadcasts allowed even after locks resolve'
      );
      assert.equal(ctx.document.getElementById('ai-mode-select').value, 'off');
      ctx.input('#studio-draft', 'cold start draft');
      const polishBtn = ctx.document.querySelector('[data-action="ai-polish"]');
      assert.ok(polishBtn, 'polish button must render with non-empty draft');
      assert.equal(polishBtn.disabled, true);
      const sug = await handlers.get('atlas.aiSuggest')({ draft: 'cold start blocked', expectedCli: 'codex' });
      const pol = await handlers.get('atlas.aiPolish')({ draft: 'cold start blocked', expectedCli: 'codex' });
      assert.equal(sug.ok, false);
      assert.equal(sug.error, 'cli_disabled');
      assert.equal(pol.ok, false);
      assert.equal(pol.error, 'cli_disabled');
    } finally {
      ctx.cleanup();
      await w.stop();
    }
  }

  // C16-P2-01: WAL clear failure during paused clear never leaks codex and leaves mounted UI on 'off' / disabled Polish.
  for (const startMode of ['off', 'claude']) {
    const store = { language: 'en', theme: 'auto', defaultStyle: 'claude-xml', pasteMode: 'auto', aiSuggestCli: startMode, aiPolishCli: startMode, customPackPath: '' };
    let onChange = null;
    let rejectClearSug = null;
    let rejectClearPol = null;
    let ctx = null;
    const posts = [];
    const handlers = new Map();
    const orca = {
      api: { major: 1, minor: 10 },
      log: () => {},
      panels: {
        handle: (k, h) => handlers.set(k, h),
        post: (ev, payload) => {
          posts.push({ ev, payload });
          if (ctx) ctx.emitPlugin(ev, payload);
        },
      },
      events: { on: () => ({ dispose() {} }) },
      commands: { register: () => ({ dispose() {} }) },
      storage: {
        get: async () => null,
        set: async (k, v) => {
          if (k === 'atlas.rollbackLock.aiSuggestCli' && v?.locked === false && !rejectClearSug) {
            return new Promise((_r, rej) => { rejectClearSug = () => rej(new Error('disk_full')); });
          }
          if (k === 'atlas.rollbackLock.aiPolishCli' && v?.locked === false && !rejectClearPol) {
            return new Promise((_r, rej) => { rejectClearPol = () => rej(new Error('disk_full')); });
          }
        },
        delete: async () => {},
      },
      settings: { onDidChange: (fn) => { onChange = fn; return { dispose() {} }; } },
      host: {
        has: () => true,
        call: async (m, p) => {
          if (m === 'settings.get') return { settings: { ...store } };
          if (m === 'settings.set') { store[p.key] = p.value; return { ok: true }; }
          if (m === 'workspace.readContext') return { workspaceId: 'ws-1', displayName: 'demo', branch: 'main', terminals: [] };
          if (m === 'workspace.list') return { workspaces: [{ id: 'ws-1', name: 'demo', branch: 'main', path: '' }] };
          if (m === 'agents.list') return { agents: [] };
          if (m === 'terminal.list') return { terminals: [] };
          return {};
        },
      },
    };
    const w = await startWorker(orca, { detectCliFn: () => 'codex' });
    ctx = await mountController({
      mode: 'tab',
      handler: (name, input) => handlers.get(name)(input, { panel: { id: `panel-wal-${startMode}`, surface: 'editor', contributionId: 'prompt-atlas' } }),
    });
    try {
      await ctx.flush();
      ctx.input('#studio-draft', 'wal clear failure draft');
      const postsBefore = posts.length;
      const sugP = handlers.get('atlas.setAiMode')({ target: 'suggest', mode: 'codex' });
      await pause();
      store.language = 'zh-CN';
      onChange?.({ key: 'language' });
      await pause();
      assert.equal(
        posts.slice(postsBefore).some((p) => p.ev === 'atlas.settingsChanged' && p.payload?.settings?.aiSuggestCli === 'codex'),
        false,
        `${startMode} paused suggest WAL clear must never broadcast codex`
      );
      rejectClearSug?.();
      assert.equal((await sugP).error, 'storage_write_failed');
      await ctx.flush();
      await new Promise((r) => realSetTimeout(r, 20));
      assert.equal(ctx.document.getElementById('ai-mode-select').value, 'off', `${startMode} suggest dropdown must show off`);

      const polP = handlers.get('atlas.setAiMode')({ target: 'polish', mode: 'codex' });
      await pause();
      rejectClearPol?.();
      assert.equal((await polP).error, 'storage_write_failed');
      await ctx.flush();
      await new Promise((r) => realSetTimeout(r, 20));
      assert.equal(ctx.document.querySelector('[data-action="ai-polish"]').disabled, true, `${startMode} polish button must be disabled`);
      assert.equal((await handlers.get('atlas.aiSuggest')({ draft: 'blocked', expectedCli: 'codex' })).error, 'cli_disabled');
      assert.equal((await handlers.get('atlas.aiPolish')({ draft: 'blocked', expectedCli: 'codex' })).error, 'cli_disabled');
    } finally {
      ctx.cleanup();
      await w.stop();
    }
  }
});

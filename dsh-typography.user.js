// ==UserScript==
// @name         DSH Typography
// @namespace    local.dsh.typography
// @version      1.0.7
// @license      AGPL-3.0-or-later
// @homepageURL  https://gitee.com/ljyzp/dsh-typography
// @supportURL   https://gitee.com/ljyzp/dsh-typography/issues
// @updateURL    https://gitee.com/ljyzp/dsh-typography/raw/master/dsh-typography.user.js
// @downloadURL  https://gitee.com/ljyzp/dsh-typography/raw/master/dsh-typography.user.js
// @source       https://gitee.com/ljyzp/dsh-typography
// @description  DSH Web 轻量排版脚本：只改字号、行高和段落 / 标题间距，默认复现 CSS Inspector 当前「极密」配置
// @author       刘俊彦（字镇朴）
// @copyright    2026 刘俊彦（字镇朴）
// @match        http://127.0.0.1:3080/*
// @match        http://localhost:3080/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

/*
 * DSH Typography / dsh-typography.user.js
 * Copyright (C) 2026 刘俊彦（字镇朴）
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * 本文件是 DSH Typography 的一部分。
 * DSH Typography 是自由软件：你可以再分发之和/或依照自由软件基金会发布的
 * GNU Affero 通用公共许可证修改之，无论是版本 3 许可证，还是（按你的决定）
 * 任何以后版本。
 *
 * 发布 DSH Typography 是希望它能有用，但是并无保障；甚至连可销售和符合某个
 * 特定目的都不保证。请参看 GNU Affero 通用公共许可证，了解详情。
 *
 * 你应该随程序获得一份 GNU Affero 通用公共许可证的复本。如果没有，请看
 * LICENSE 或 <https://www.gnu.org/licenses/>。
 *
 * 正式许可证文本以 LICENSE 中的英文 GNU AGPL 为准。
 */

(function () {
  'use strict';

  if (window.__DSH_TYPOGRAPHY__ || window.__DSH_TYPOGRAPHY_PLUGIN__) return;

  const VERSION = '1.0.7';
  const HOST_ID = 'dsh-typography-host';
  const STYLE_ID = 'dsh-typography-style';
  const STORAGE_KEY = 'dsh-typography:settings:v1';

  // DSH 当前 CSS Module 类名形如 G5Nw3G_markdown；兼容旧版 *_markdown_*。
  const MD = 'html [class*="_markdown"]';
  const HEADINGS = MD + ' h1, ' + MD + ' h2, ' + MD + ' h3, ' + MD + ' h4';
  const BODY_LINES = MD + ' p, ' + MD + ' li';
  // 代码块不要求位于 markdown 根内：.md-code-block 是 CodeBlock 的稳定全局类名，
  // 其余位置（工具卡片、预览等）里的代码块也跟随正文字号；旧类名只在 markdown 内匹配。
  const CODE_BLOCK = 'html :is(.md-code-block, [class*="_markdown"] [class*="_block_"])';
  const BANNER = 'html :is([data-code-block-banner], [class*="_markdown"] [class*="_banner_"])';

  // 与 dsh-css-inspector 的 DENSITY_PRESETS 保持一致。
  const DENSITY_PRESETS = {
    tight: [
      { selector: MD + ' h1, ' + MD + ' h2, ' + MD + ' h3', property: 'margin', value: '12px 0 6px', important: false },
      { selector: MD + ' h4', property: 'margin', value: '8px 0', important: false },
      { selector: HEADINGS, property: 'line-height', value: '1.15', important: true },
      { selector: MD + ' p', property: 'margin', value: '5px 0', important: false },
      { selector: BODY_LINES, property: 'line-height', value: '1.35', important: false },
      { selector: MD + ' :where(ul, ol)', property: 'margin', value: '5px 0', important: false },
      { selector: MD + ' pre', property: 'margin', value: '5px 0', important: false },
      { selector: BANNER, property: 'padding', value: '3px 10px', important: true },
      { selector: BANNER, property: 'font', value: '10px/12px var(--dsw-font-family)', important: false },
      { selector: CODE_BLOCK + ' :where(pre)', property: 'padding', value: '6px 10px', important: false },
      { selector: CODE_BLOCK, property: '--dsl-code-block-content-font', value: 'var(--dsh-content-font-size, 14px)/calc(24px + var(--dsh-content-font-delta)) var(--ds-font-family-code)', important: true },
      { selector: CODE_BLOCK + ' :where(pre)', property: 'font-size', value: 'var(--dsh-content-font-size, 14px)', important: true },
    ],
    compact: [
      { selector: MD + ' h1, ' + MD + ' h2, ' + MD + ' h3', property: 'margin', value: '18px 0 8px', important: false },
      { selector: MD + ' h4', property: 'margin', value: '10px 0', important: false },
      { selector: HEADINGS, property: 'line-height', value: '1.25', important: true },
      { selector: MD + ' p', property: 'margin', value: '8px 0', important: false },
      { selector: BODY_LINES, property: 'line-height', value: '1.45', important: false },
      { selector: MD + ' :where(ul, ol)', property: 'margin', value: '8px 0', important: false },
      { selector: MD + ' pre', property: 'margin', value: '8px 0', important: false },
      { selector: BANNER, property: 'padding', value: '5px 12px', important: true },
      { selector: BANNER, property: 'font', value: '10px/14px var(--dsw-font-family)', important: false },
      { selector: CODE_BLOCK + ' :where(pre)', property: 'padding', value: '8px 12px', important: false },
      { selector: CODE_BLOCK, property: '--dsl-code-block-content-font', value: 'var(--dsh-content-font-size, 14px)/calc(24px + var(--dsh-content-font-delta)) var(--ds-font-family-code)', important: true },
      { selector: CODE_BLOCK + ' :where(pre)', property: 'font-size', value: 'var(--dsh-content-font-size, 14px)', important: true },
    ],
    none: [],
  };

  const PRESET_LINE_HEIGHTS = {
    tight: { bodyLineHeight: 1.35, headingLineHeight: 1.15 },
    compact: { bodyLineHeight: 1.45, headingLineHeight: 1.25 },
    none: { bodyLineHeight: 0, headingLineHeight: 0 },
  };

  const PRESET_LABELS = { tight: '极密', compact: '紧凑', none: '默认' };

  const DEFAULT_SETTINGS = Object.freeze({
    preset: 'tight',
    fontSize: 0,
    bodyLineHeight: 1.35,
    headingLineHeight: 1.15,
  });

  const FONT_SIZE_MIN = 10;
  const FONT_SIZE_MAX = 30;
  const LINE_HEIGHT_MIN = 0.8;
  const LINE_HEIGHT_MAX = 3;

  const state = {
    settings: loadSettings(),
    panelOpen: false,
    ui: null,
    inlineHeadingElements: new Set(),
    headingObserver: null,
    headingObserverRaf: 0,
    disposed: false,
  };

  function init() {
    applySettings();
    state.ui = createUI();
    setupHeadingObserver();
    renderUI();
    exposeAPI();
    window.addEventListener('storage', onStorage);
    window.addEventListener('dsh-typography:takeover', dispose);
  }

  function onStorage(event) {
    if (event.key !== STORAGE_KEY) return;
    state.settings = loadSettings();
    applySettings();
    renderUI();
  }

  // DSH Web 插件接管时退出，避免页面上出现两个 Aa 面板。
  function dispose() {
    if (state.disposed) return;
    state.disposed = true;
    window.removeEventListener('storage', onStorage);
    window.removeEventListener('dsh-typography:takeover', dispose);
    if (state.headingObserver) {
      state.headingObserver.disconnect();
      state.headingObserver = null;
    }
    if (state.headingObserverRaf) {
      if (typeof window.cancelAnimationFrame === 'function') window.cancelAnimationFrame(state.headingObserverRaf);
      window.clearTimeout(state.headingObserverRaf);
      state.headingObserverRaf = 0;
    }
    clearInlineHeadings();
    if (state.ui && state.ui.host && state.ui.host.parentNode) state.ui.host.parentNode.removeChild(state.ui.host);
    state.ui = null;
    const style = document.getElementById(STYLE_ID);
    if (style) style.remove();
    if (window.__DSH_TYPOGRAPHY__ && window.__DSH_TYPOGRAPHY__.version === VERSION) delete window.__DSH_TYPOGRAPHY__;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function round2(value) {
    return Math.round(value * 100) / 100;
  }

  function toFiniteNumber(value) {
    if (value === '' || value === null || value === undefined) return 0;
    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
  }

  function normalizeSettings(raw) {
    const source = raw && typeof raw === 'object' ? raw : {};
    const preset = source.preset === 'tight' || source.preset === 'compact' || source.preset === 'none'
      ? source.preset
      : DEFAULT_SETTINGS.preset;
    const rawFontSize = toFiniteNumber(source.fontSize);
    const fontSize = rawFontSize > 0 ? clamp(Math.round(rawFontSize), FONT_SIZE_MIN, FONT_SIZE_MAX) : 0;
    const rawBodyLineHeight = toFiniteNumber(source.bodyLineHeight);
    const bodyLineHeight = rawBodyLineHeight > 0
      ? clamp(round2(rawBodyLineHeight), LINE_HEIGHT_MIN, LINE_HEIGHT_MAX)
      : 0;
    const rawHeadingLineHeight = toFiniteNumber(source.headingLineHeight);
    const headingLineHeight = rawHeadingLineHeight > 0
      ? clamp(round2(rawHeadingLineHeight), LINE_HEIGHT_MIN, LINE_HEIGHT_MAX)
      : 0;
    return { preset: preset, fontSize: fontSize, bodyLineHeight: bodyLineHeight, headingLineHeight: headingLineHeight };
  }

  function loadSettings() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return normalizeSettings(DEFAULT_SETTINGS);
      return normalizeSettings(JSON.parse(raw));
    } catch (error) {
      return normalizeSettings(DEFAULT_SETTINGS);
    }
  }

  function saveSettings() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.settings));
    } catch (error) {
      // 本地存储不可用时仍然在本次页面内生效。
    }
  }

  function buildCss(settings) {
    const groups = new Map();
    function add(selector, property, value, important) {
      let lines = groups.get(selector);
      if (!lines) {
        lines = [];
        groups.set(selector, lines);
      }
      lines.push('  ' + property + ': ' + value + (important ? ' !important' : '') + ';');
    }

    const preset = DENSITY_PRESETS[settings.preset] || [];
    let headingLineHandled = false;
    let bodyLineHandled = false;

    for (const entry of preset) {
      if (entry.property === 'line-height') {
        if (entry.selector === HEADINGS) {
          headingLineHandled = true;
          if (settings.headingLineHeight > 0) add(HEADINGS, 'line-height', String(settings.headingLineHeight), true);
        } else {
          bodyLineHandled = true;
          if (settings.bodyLineHeight > 0) add(BODY_LINES, 'line-height', String(settings.bodyLineHeight), false);
        }
        continue;
      }
      add(entry.selector, entry.property, entry.value, entry.important);
    }

    if (!headingLineHandled && settings.headingLineHeight > 0) {
      add(HEADINGS, 'line-height', String(settings.headingLineHeight), true);
    }
    if (!bodyLineHandled && settings.bodyLineHeight > 0) {
      add(BODY_LINES, 'line-height', String(settings.bodyLineHeight), false);
    }

    // dsh-smooth-stream 在支持 text-box-trim 的浏览器里会裁掉行首 / 行尾留白，
    // 单行标题和段落的 line-height 会被压成字高。只要用户调了行高，就把裁剪关掉。
    if (settings.headingLineHeight > 0) {
      add(HEADINGS, 'text-box-trim', 'none', true);
      add(HEADINGS, 'text-box-edge', 'auto', true);
    }
    if (settings.bodyLineHeight > 0) {
      add(BODY_LINES, 'text-box-trim', 'none', true);
      add(BODY_LINES, 'text-box-edge', 'auto', true);
    }

    const blocks = [];
    if (settings.fontSize > 0) {
      blocks.push('html body {\n  --dsh-content-font-size: ' + settings.fontSize + 'px !important;\n}');
    }
    for (const item of groups) {
      blocks.push(item[0] + ' {\n' + item[1].join('\n') + '\n}');
    }
    return blocks.join('\n\n');
  }

  function applySettings() {
    const css = buildCss(state.settings);
    let style = document.getElementById(STYLE_ID);
    if (!css) {
      if (style) style.remove();
      applyHeadingInline(true);
      return;
    }
    if (!style) {
      style = document.createElement('style');
      style.id = STYLE_ID;
      style.dataset.dshTypography = '1';
      (document.head || document.documentElement).appendChild(style);
    }
    style.textContent = css;
    applyHeadingInline(true);
  }

  function clearInlineHeadings() {
    for (const element of state.inlineHeadingElements) {
      if (!element.isConnected) continue;
      element.style.removeProperty('line-height');
      element.style.removeProperty('text-box-trim');
      element.style.removeProperty('text-box-edge');
    }
    state.inlineHeadingElements.clear();
  }

  // 样式表里已有 line-height !important；这里再把同一个值以内联 !important 写到命中标题上，
  // 防止其他插件或后续样式以更高优先级覆盖，同时让新渲染的标题也能立即生效。
  function applyHeadingInline(clear) {
    if (clear) clearInlineHeadings();
    const value = state.settings.headingLineHeight;
    if (!(value > 0)) {
      if (!clear) clearInlineHeadings();
      return;
    }
    for (const element of Array.from(state.inlineHeadingElements)) {
      if (!element.isConnected) state.inlineHeadingElements.delete(element);
    }
    const text = String(value);
    for (const element of document.querySelectorAll(HEADINGS)) {
      if (element.style.getPropertyValue('line-height') === text
        && element.style.getPropertyPriority('line-height') === 'important'
        && element.style.getPropertyValue('text-box-trim') === 'none'
        && element.style.getPropertyPriority('text-box-trim') === 'important') {
        state.inlineHeadingElements.add(element);
        continue;
      }
      element.style.setProperty('line-height', text, 'important');
      element.style.setProperty('text-box-trim', 'none', 'important');
      element.style.setProperty('text-box-edge', 'auto', 'important');
      state.inlineHeadingElements.add(element);
    }
  }

  function scheduleHeadingInline() {
    if (state.headingObserverRaf) return;
    const run = function () {
      state.headingObserverRaf = 0;
      applyHeadingInline(false);
    };
    state.headingObserverRaf = typeof window.requestAnimationFrame === 'function'
      ? window.requestAnimationFrame(run)
      : window.setTimeout(run, 50);
  }

  function setupHeadingObserver() {
    if (state.headingObserver) return;
    state.headingObserver = new MutationObserver(function () {
      if (state.settings.headingLineHeight > 0) scheduleHeadingInline();
    });
    state.headingObserver.observe(document.body || document.documentElement, { childList: true, subtree: true });
  }

  const UI_TEMPLATE = [
    '<style>',
    '  :host { all: initial; }',
    '  .ty-toggle { position: fixed; right: 20px; bottom: 72px; z-index: 2147482000; width: 38px; height: 38px; border-radius: 19px; border: 1px solid rgba(255,255,255,.16); background: rgba(22,25,31,.92); color: #e5e7eb; font: 600 14px/1 system-ui, sans-serif; cursor: pointer; box-shadow: 0 8px 28px rgba(0,0,0,.35); }',
    '  .ty-toggle:hover { background: rgba(35,40,50,.96); }',
    '  .ty-panel { position: fixed; right: 20px; bottom: 118px; z-index: 2147482000; width: 300px; max-width: calc(100vw - 40px); box-sizing: border-box; padding: 12px; border-radius: 14px; border: 1px solid rgba(255,255,255,.14); background: rgba(18,21,27,.96); color: #e5e7eb; box-shadow: 0 18px 50px rgba(0,0,0,.45); font: 12px/1.4 system-ui, sans-serif; backdrop-filter: blur(12px); }',
    '  .ty-panel[hidden] { display: none; }',
    '  .ty-head { display: flex; align-items: center; gap: 6px; margin-bottom: 8px; }',
    '  .ty-title { font-size: 13px; font-weight: 600; }',
    '  .ty-ver { color: #7d8794; font-size: 10px; }',
    '  .ty-close { margin-left: auto; width: 24px; height: 24px; border: 0; border-radius: 6px; background: transparent; color: #9aa4b2; font-size: 16px; line-height: 1; cursor: pointer; }',
    '  .ty-close:hover { background: rgba(255,255,255,.08); color: #e5e7eb; }',
    '  .ty-row { display: grid; grid-template-columns: 78px minmax(0, 1fr) 16px; align-items: center; gap: 8px; padding: 4px 0; }',
    '  .ty-row select { grid-column: 2 / 4; }',
    '  .ty-row input, .ty-row select { box-sizing: border-box; width: 100%; min-width: 0; height: 26px; padding: 0 6px; border: 1px solid rgba(255,255,255,.16); border-radius: 6px; background: #0f1218; color: #e5e7eb; font: inherit; }',
    '  .ty-row input:focus, .ty-row select:focus { outline: 1px solid #7aaaff; outline-offset: 1px; }',
    '  .ty-unit { color: #7d8794; font-size: 11px; }',
    '  .ty-actions { display: flex; align-items: center; gap: 8px; margin-top: 8px; }',
    '  .ty-reset { height: 26px; padding: 0 10px; border: 1px solid rgba(255,255,255,.16); border-radius: 6px; background: transparent; color: #c9d1dc; font: inherit; cursor: pointer; }',
    '  .ty-reset:hover { background: rgba(255,255,255,.08); }',
    '  .ty-status { margin-left: auto; color: #7d8794; font-size: 11px; }',
    '  .ty-match { margin-top: 6px; color: #8b96a5; font-size: 10px; line-height: 1.5; white-space: pre-line; }',
    '  .ty-hint { margin-top: 8px; color: #6f7a88; font-size: 10px; line-height: 1.5; }',
    '</style>',
    '<div class="ty-panel" data-role="panel" hidden>',
    '  <div class="ty-head">',
    '    <span class="ty-title">DSH 排版</span>',
    '    <span class="ty-ver"></span>',
    '    <button type="button" class="ty-close" data-action="close" aria-label="关闭">×</button>',
    '  </div>',
    '  <label class="ty-row">',
    '    <span>正文字号</span>',
    '    <input data-field="fontSize" type="number" min="10" max="30" step="1" inputmode="numeric" placeholder="跟随 DSH">',
    '    <span class="ty-unit">px</span>',
    '  </label>',
    '  <label class="ty-row">',
    '    <span>正文行高</span>',
    '    <input data-field="bodyLineHeight" type="number" min="0.8" max="3" step="0.05" inputmode="decimal" placeholder="跟随官方">',
    '    <span class="ty-unit">×</span>',
    '  </label>',
    '  <label class="ty-row">',
    '    <span>标题行高</span>',
    '    <input data-field="headingLineHeight" type="number" min="0.8" max="3" step="0.05" inputmode="decimal" placeholder="跟随官方">',
    '    <span class="ty-unit">×</span>',
    '  </label>',
    '  <label class="ty-row">',
    '    <span>密度</span>',
    '    <select data-field="preset">',
    '      <option value="tight">极密（当前配置）</option>',
    '      <option value="compact">紧凑</option>',
    '      <option value="none">默认（不压间距）</option>',
    '    </select>',
    '  </label>',
    '  <div class="ty-actions">',
    '    <button type="button" class="ty-reset" data-action="reset">重置为当前配置</button>',
    '    <span class="ty-status" data-role="status"></span>',
    '  </div>',
    '  <div class="ty-match" data-role="match"></div>',
    '  <div class="ty-hint">只改字号、行高和段落 / 标题 / 代码块间距，不改颜色或其他样式。正文字号留空 = 跟随 DSH 设置。</div>',
    '</div>',
    '<button type="button" class="ty-toggle" data-action="toggle-panel" title="DSH 排版" aria-label="DSH 排版">Aa</button>',
  ].join('\n');

  function createUI() {
    const host = document.createElement('div');
    host.id = HOST_ID;
    // dsh-jump 会用 elementsFromPoint 穿透浮层；Shadow DOM 中的事件在 window 上会被重定向到
    // host，因此给 host 加一个 data-side 让它命中 dsh-jump 的忽略列表，避免浮层点击被当成
    // 会话“按住左键 + 滚轮”手势。取值特意避开 left/right。
    host.setAttribute('data-side', 'dsh-typography');
    host.style.cssText = 'position: fixed; right: 20px; bottom: 72px; width: 0; height: 0; z-index: 2147482000;';
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = UI_TEMPLATE;
    const toggle = root.querySelector('[data-action="toggle-panel"]');
    const close = root.querySelector('[data-action="close"]');
    const reset = root.querySelector('[data-action="reset"]');
    const panel = root.querySelector('[data-role="panel"]');
    const status = root.querySelector('[data-role="status"]');
    const match = root.querySelector('[data-role="match"]');
    const fields = {};
    for (const field of ['fontSize', 'bodyLineHeight', 'headingLineHeight', 'preset']) {
      fields[field] = root.querySelector('[data-field="' + field + '"]');
    }
    toggle.addEventListener('click', function () {
      state.panelOpen = !state.panelOpen;
      renderUI();
    });
    close.addEventListener('click', function () {
      state.panelOpen = false;
      renderUI();
    });
    reset.addEventListener('click', function () {
      updateSettings(DEFAULT_SETTINGS);
    });
    fields.preset.addEventListener('change', function () {
      const value = fields.preset.value;
      fields.preset.blur();
      updateSettings({ preset: value });
    });
    for (const field of ['fontSize', 'bodyLineHeight', 'headingLineHeight']) {
      fields[field].addEventListener('input', function () {
        applyFieldValue(field, fields[field].value, true);
      });
      fields[field].addEventListener('change', function () {
        applyFieldValue(field, fields[field].value, false);
      });
    }
    root.querySelector('.ty-ver').textContent = 'v' + VERSION;
    (document.body || document.documentElement).appendChild(host);
    return { host: host, root: root, panel: panel, fields: fields, status: status, match: match };
  }

  function applyFieldValue(field, rawValue, live) {
    const patch = {};
    patch[field] = toFiniteNumber(rawValue);
    updateSettings(patch, live ? { live: true } : undefined);
  }

  function renderStatus() {
    if (!state.ui) return;
    state.ui.status.textContent = '已应用 · ' + PRESET_LABELS[state.settings.preset];
    const headingCount = document.querySelectorAll(HEADINGS).length;
    const blockCount = document.querySelectorAll(CODE_BLOCK).length;
    let detail = '当前页面命中：标题 ' + headingCount + ' 个 · 代码块 ' + blockCount + ' 个';
    const firstHeading = headingCount > 0 ? document.querySelector(HEADINGS) : null;
    if (firstHeading) {
      const computed = window.getComputedStyle(firstHeading);
      detail += '\n标题实测行高：' + computed.lineHeight + '（字号 ' + computed.fontSize + '，行盒 ' + Math.round(firstHeading.getBoundingClientRect().height) + 'px）';
    }
    state.ui.match.textContent = detail;
  }

  function updateSettings(patch, options) {
    const next = Object.assign({}, state.settings, patch);
    if (patch && typeof patch.preset === 'string' && patch.preset !== state.settings.preset) {
      const presetLineHeights = PRESET_LINE_HEIGHTS[patch.preset];
      if (presetLineHeights) {
        if (!Object.prototype.hasOwnProperty.call(patch, 'bodyLineHeight')) next.bodyLineHeight = presetLineHeights.bodyLineHeight;
        if (!Object.prototype.hasOwnProperty.call(patch, 'headingLineHeight')) next.headingLineHeight = presetLineHeights.headingLineHeight;
      }
    }
    state.settings = normalizeSettings(next);
    saveSettings();
    applySettings();
    if (options && options.live) {
      renderStatus();
    } else {
      renderUI();
    }
  }

  function renderUI() {
    if (!state.ui) return;
    const settings = state.settings;
    state.ui.panel.hidden = !state.panelOpen;
    state.ui.fields.fontSize.value = settings.fontSize > 0 ? String(settings.fontSize) : '';
    state.ui.fields.bodyLineHeight.value = settings.bodyLineHeight > 0 ? String(settings.bodyLineHeight) : '';
    state.ui.fields.headingLineHeight.value = settings.headingLineHeight > 0 ? String(settings.headingLineHeight) : '';
    state.ui.fields.preset.value = settings.preset;
    renderStatus();
  }

  function exposeAPI() {
    window.__DSH_TYPOGRAPHY__ = {
      version: VERSION,
      get settings() {
        return Object.assign({}, state.settings);
      },
      getCss: function () {
        return buildCss(state.settings);
      },
      update: updateSettings,
      reset: function () {
        updateSettings(DEFAULT_SETTINGS);
      },
      setPanelOpen: function (open) {
        state.panelOpen = Boolean(open);
        renderUI();
      },
    };
  }

  init();
})();

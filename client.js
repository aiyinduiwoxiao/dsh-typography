/*
 * DSH Typography · 排版面板（DSH Web 插件）
 * Copyright (C) 2026 刘俊彦（字镇朴）
 *
 * 本文件是 DSH Typography 的一部分。
 *
 * 本程序是自由软件：你可以按照自由软件基金会发布的 GNU Affero 通用公共许可证
 * （第 3 版或你选择的任何更高版本）的条款重新分发和/或修改它。
 *
 * 本程序的分发是希望它有用，但不提供任何担保；甚至不包括对适销性或特定用途
 * 适用性的默示担保。详情请参阅 GNU Affero 通用公共许可证。
 *
 * 你应该已经随本程序收到一份 GNU Affero 通用公共许可证的副本。如果没有，
 * 请参阅 <https://www.gnu.org/licenses/>。
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

// DSH Web 客户端插件：右下角 Aa 排版面板与插件详情页的显隐开关。
// 排版设置沿用 dsh-typography:settings:v1；showButton 控制 Aa 按钮是否显示。
(function () {
  'use strict';

  window.__ModuleLoader__.load({
    id: 'dsh-typography',
    factory: function (require) {
      const React = require('react');
      const h = React.createElement;

      const VERSION = '1.1.0';
      const NS = 'dshTypography';
      const PACKAGE_NAME = 'dsh-typography';
      const LEGACY_HOST_ID = 'dsh-typography-host';
      const LEGACY_STYLE_ID = 'dsh-typography-style';
      const STYLE_ID = 'dsh-typography-plugin-style';
      const STORAGE_KEY = 'dsh-typography:settings:v1';

      // DSH 当前 CSS Module 类名形如 G5Nw3G_markdown；兼容旧版 *_markdown_*。
      const MD = 'html [class*="_markdown"]';
      const HEADINGS = MD + ' h1, ' + MD + ' h2, ' + MD + ' h3, ' + MD + ' h4';
      const BODY_LINES = MD + ' p, ' + MD + ' li';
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

      const DEFAULT_SETTINGS = Object.freeze({
        preset: 'tight',
        fontSize: 0,
        bodyLineHeight: 1.35,
        headingLineHeight: 1.15,
        showButton: true,
      });

      const FONT_SIZE_MIN = 10;
      const FONT_SIZE_MAX = 30;
      const LINE_HEIGHT_MIN = 0.8;
      const LINE_HEIGHT_MAX = 3;

      const zh = {
        title: 'DSH 排版',
        close: '关闭',
        fontSize: '正文字号',
        followDsh: '跟随 DSH',
        bodyLineHeight: '正文行高',
        headingLineHeight: '标题行高',
        followOfficial: '跟随官方',
        density: '密度',
        'preset.tight': '极密（当前配置）',
        'preset.compact': '紧凑',
        'preset.none': '默认（不压间距）',
        reset: '重置为当前配置',
        status: '已应用 · {preset}',
        match: '当前页面命中：标题 {headings} 个 · 代码块 {blocks} 个',
        measured: '标题实测行高：{lineHeight}（字号 {fontSize}，行盒 {height}px）',
        hint: '只改字号、行高和段落 / 标题 / 代码块间距，不改颜色或其他样式。正文字号留空 = 跟随 DSH 设置。',
        hideHint: '隐藏后可在「插件 → DSH 排版」中重新显示。',
        hideButton: '隐藏此按钮',
        showButtonTitle: '显示 Aa 按钮',
        showButtonDescription: '在页面右下角显示可打开排版面板的圆形 Aa 按钮。关闭后排版设置仍然生效，随时可以在这里重新打开。',
      };

      const en = {
        title: 'DSH Typography',
        close: 'Close',
        fontSize: 'Body font size',
        followDsh: 'Follow DSH',
        bodyLineHeight: 'Body line height',
        headingLineHeight: 'Heading line height',
        followOfficial: 'Follow default',
        density: 'Density',
        'preset.tight': 'Tight (current configuration)',
        'preset.compact': 'Compact',
        'preset.none': 'Default (no spacing overrides)',
        reset: 'Reset to current configuration',
        status: 'Applied · {preset}',
        match: 'Matches on this page: {headings} headings · {blocks} code blocks',
        measured: 'Measured heading line height: {lineHeight} (font size {fontSize}, line box {height}px)',
        hint: 'Only font size, line height, and paragraph / heading / code-block spacing change; colors and other styles stay untouched. Leave body font size empty to follow the DSH setting.',
        hideHint: 'Show it again later under Plugins → DSH Typography.',
        hideButton: 'Hide this button',
        showButtonTitle: 'Show the Aa button',
        showButtonDescription: 'Shows the round Aa button at the bottom right of the page to open the typography panel. Typography settings keep applying when it is hidden; turn this back on to show the button again.',
      };

      const WIDGET_CSS = [
        '.dsh-ty-root { position: fixed; right: 20px; bottom: 72px; z-index: 2147482000; width: 0; height: 0; font-family: var(--dsw-font-family, system-ui, sans-serif); }',
        '.dsh-ty-root button, .dsh-ty-root input, .dsh-ty-root select { box-sizing: border-box; font-family: inherit; }',
        '.dsh-ty-toggle { position: fixed; right: 20px; bottom: 72px; width: 38px; height: 38px; display: flex; align-items: center; justify-content: center; margin: 0; padding: 0; border-radius: 50%; border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-button-floating-fill); color: var(--dsw-alias-label-primary); font: 600 14px/1 var(--dsw-font-family, system-ui, sans-serif); cursor: pointer; box-shadow: 0 8px 28px var(--dsw-alias-bg-mask-3); }',
        '.dsh-ty-toggle:hover { background: var(--dsw-alias-button-floating-hover); }',
        '.dsh-ty-toggle:focus-visible { outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 2px; }',
        '.dsh-ty-panel { position: fixed; right: 20px; bottom: 118px; width: 300px; max-width: calc(100vw - 40px); padding: 12px; border-radius: var(--dsw-radius-lg); border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); box-shadow: 0 18px 50px var(--dsw-alias-bg-mask-3); backdrop-filter: blur(12px); font: 12px/1.4 var(--dsw-font-family, system-ui, sans-serif); }',
        '.dsh-ty-head { display: flex; align-items: center; gap: 6px; margin-bottom: 8px; }',
        '.dsh-ty-title { font-size: 13px; font-weight: 600; }',
        '.dsh-ty-ver { color: var(--dsw-alias-label-caption); font-size: 10px; }',
        '.dsh-ty-close { margin-left: auto; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; padding: 0; border: 0; border-radius: var(--dsw-radius-xs); background: transparent; color: var(--dsw-alias-label-tertiary); font-size: 16px; line-height: 1; cursor: pointer; }',
        '.dsh-ty-close:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }',
        '.dsh-ty-row { display: grid; grid-template-columns: 84px minmax(0, 1fr) 16px; align-items: center; gap: 8px; padding: 4px 0; }',
        '.dsh-ty-row select { grid-column: 2 / 4; }',
        '.dsh-ty-row input, .dsh-ty-row select { width: 100%; min-width: 0; height: 26px; padding: 0 6px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-xs); background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: inherit; }',
        '.dsh-ty-row input::placeholder { color: var(--dsw-alias-label-caption); }',
        '.dsh-ty-row input:focus, .dsh-ty-row select:focus { outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 1px; }',
        '.dsh-ty-unit { color: var(--dsw-alias-label-caption); font-size: 11px; }',
        '.dsh-ty-actions { display: flex; align-items: center; gap: 8px; margin-top: 8px; }',
        '.dsh-ty-reset { height: 26px; padding: 0 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-xs); background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; cursor: pointer; }',
        '.dsh-ty-reset:hover { background: var(--dsw-alias-interactive-bg-hover); }',
        '.dsh-ty-status { margin-left: auto; color: var(--dsw-alias-label-caption); font-size: 11px; }',
        '.dsh-ty-match { margin-top: 6px; color: var(--dsw-alias-label-tertiary); font-size: 10px; line-height: 1.5; white-space: pre-line; }',
        '.dsh-ty-hint { margin-top: 8px; color: var(--dsw-alias-label-tertiary); font-size: 10px; line-height: 1.5; }',
        '.dsh-ty-foot { display: flex; align-items: center; gap: 8px; margin-top: 8px; }',
        '.dsh-ty-hide-hint { flex: 1; min-width: 0; color: var(--dsw-alias-label-caption); font-size: 10px; line-height: 1.4; }',
        '.dsh-ty-hide { flex: none; height: 26px; padding: 0 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-xs); background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; cursor: pointer; }',
        '.dsh-ty-hide:hover { background: var(--dsw-alias-interactive-bg-hover); }',
        '.dsh-ty-settings { padding: 0 16px; border: 0.5px solid var(--dsw-alias-settings-card-stroke); border-radius: var(--dsw-radius-xl); background: var(--dsw-alias-settings-card-fill); color: var(--dsw-alias-label-primary); }',
        '.dsh-ty-settings-row { display: flex; align-items: center; gap: 16px; min-height: 56px; padding: 10px 0; }',
        '.dsh-ty-settings-text { flex: 1; min-width: 0; }',
        '.dsh-ty-settings-title { font-size: 13px; line-height: 20px; font-weight: 400; }',
        '.dsh-ty-settings-description { margin-top: 2px; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.5; }',
        '.dsh-ty-switch { position: relative; flex: 0 0 auto; width: 36px; height: 20px; padding: 2px; border: 0; border-radius: 999px; corner-shape: round; background: var(--dsw-alias-border-l3); cursor: pointer; }',
        '.dsh-ty-switch[aria-checked="true"] { background: var(--dsw-alias-brand-primary, var(--dsw-alias-label-primary)); }',
        '.dsh-ty-switch:focus-visible { outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 2px; }',
        '.dsh-ty-switch-thumb { display: block; width: 16px; height: 16px; border-radius: 50%; corner-shape: round; background: var(--dsw-alias-label-primary-foreground); transition: transform 120ms ease; }',
        '.dsh-ty-switch[aria-checked="false"] .dsh-ty-switch-thumb { background: var(--dsw-alias-switch-thumb, var(--dsw-alias-label-tertiary)); }',
        '.dsh-ty-switch[aria-checked="true"] .dsh-ty-switch-thumb { transform: translateX(16px); }',
      ].join('\n');

      const state = {
        settings: loadSettings(),
        inlineHeadingElements: new Set(),
        headingObserver: null,
        headingObserverRaf: 0,
      };

      const listeners = new Set();
      let lastChangeSource = null;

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
        return {
          preset: preset,
          fontSize: fontSize,
          bodyLineHeight: bodyLineHeight,
          headingLineHeight: headingLineHeight,
          showButton: source.showButton !== false,
        };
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

      function subscribeSettings(listener) {
        listeners.add(listener);
        return function () { listeners.delete(listener); };
      }

      function getSettingsSnapshot() {
        return state.settings;
      }

      function emitSettings() {
        for (const listener of Array.from(listeners)) {
          try { listener(); } catch (error) { /* 单个订阅者失败不影响其他订阅者 */ }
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
          style.dataset.dshTypographyPlugin = '1';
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
        lastChangeSource = options && options.source ? options.source : 'action';
        saveSettings();
        applySettings();
        emitSettings();
        return state.settings;
      }

      function readMatches() {
        const headings = document.querySelectorAll(HEADINGS).length;
        const blocks = document.querySelectorAll(CODE_BLOCK).length;
        const firstHeading = headings > 0 ? document.querySelector(HEADINGS) : null;
        let measured = null;
        if (firstHeading) {
          const computed = window.getComputedStyle(firstHeading);
          measured = {
            lineHeight: computed.lineHeight,
            fontSize: computed.fontSize,
            height: Math.round(firstHeading.getBoundingClientRect().height),
          };
        }
        return { headings: headings, blocks: blocks, measured: measured };
      }

      function useSettings() {
        return React.useSyncExternalStore(subscribeSettings, getSettingsSnapshot, getSettingsSnapshot);
      }

      function translate(translateFn, key, params) {
        if (typeof translateFn !== 'function') return key;
        return params === undefined ? translateFn(key) : translateFn(key, params);
      }

      function TypographyWidget(props) {
        const t = props.t;
        const settings = useSettings();
        const [open, setOpen] = React.useState(false);
        const [syncTick, setSyncTick] = React.useState(0);
        const [match, setMatch] = React.useState(null);
        const firstSettingsEffect = React.useRef(true);

        React.useEffect(function () {
          if (firstSettingsEffect.current) {
            firstSettingsEffect.current = false;
            return;
          }
          if (lastChangeSource !== 'input') setSyncTick(function (value) { return value + 1; });
        }, [settings]);

        React.useEffect(function () {
          if (!settings.showButton) setOpen(false);
        }, [settings.showButton]);

        React.useEffect(function () {
          if (!open) return undefined;
          const onKeyDown = function (event) {
            if (event.key === 'Escape') setOpen(false);
          };
          window.addEventListener('keydown', onKeyDown);
          return function () { window.removeEventListener('keydown', onKeyDown); };
        }, [open]);

        React.useEffect(function () {
          if (!open) return;
          setMatch(readMatches());
        }, [open, settings, syncTick]);

        if (!settings.showButton) return null;

        const text = function (key, params) { return translate(t, key, params); };
        let matchText = '';
        if (open && match) {
          matchText = text('match', { headings: match.headings, blocks: match.blocks });
          if (match.measured) matchText += '\n' + text('measured', match.measured);
        }
        const statusText = text('status', { preset: text('preset.' + settings.preset) });

        const input = function (field, type, step, min, max, placeholder, unit) {
          return h('label', { className: 'dsh-ty-row', key: field },
            h('span', null, text(field)),
            h('input', {
              key: field + '-' + syncTick,
              type: type,
              min: min,
              max: max,
              step: step,
              inputMode: type === 'number' ? (field === 'fontSize' ? 'numeric' : 'decimal') : undefined,
              placeholder: placeholder,
              defaultValue: settings[field] > 0 ? String(settings[field]) : '',
              onChange: function (event) {
                const value = toFiniteNumber(event.currentTarget.value);
                const patch = {};
                patch[field] = value;
                updateSettings(patch, { source: 'input' });
              },
              onBlur: function (event) {
                const value = toFiniteNumber(event.currentTarget.value);
                const patch = {};
                patch[field] = value;
                updateSettings(patch, { source: 'action' });
              },
              onKeyDown: function (event) {
                if (event.key === 'Enter') event.currentTarget.blur();
              },
            }),
            h('span', { className: 'dsh-ty-unit' }, unit)
          );
        };

        return h('div', { className: 'dsh-ty-root', 'data-side': 'dsh-typography' },
          h('button', {
            type: 'button',
            className: 'dsh-ty-toggle',
            'data-side': 'dsh-typography',
            title: text('title'),
            'aria-label': text('title'),
            'aria-expanded': open,
            'aria-controls': 'dsh-typography-panel',
            onClick: function () { setOpen(function (value) { return !value; }); },
          }, 'Aa'),
          open
            ? h('div', {
              className: 'dsh-ty-panel',
              id: 'dsh-typography-panel',
              role: 'dialog',
              'aria-label': text('title'),
              'data-side': 'dsh-typography',
            },
            h('div', { className: 'dsh-ty-head' },
              h('span', { className: 'dsh-ty-title' }, text('title')),
              h('span', { className: 'dsh-ty-ver' }, 'v' + VERSION),
              h('button', {
                type: 'button',
                className: 'dsh-ty-close',
                'aria-label': text('close'),
                title: text('close'),
                onClick: function () { setOpen(false); },
              }, '×')
            ),
            input('fontSize', 'number', 1, FONT_SIZE_MIN, FONT_SIZE_MAX, text('followDsh'), 'px'),
            input('bodyLineHeight', 'number', 0.05, LINE_HEIGHT_MIN, LINE_HEIGHT_MAX, text('followOfficial'), '×'),
            input('headingLineHeight', 'number', 0.05, LINE_HEIGHT_MIN, LINE_HEIGHT_MAX, text('followOfficial'), '×'),
            h('label', { className: 'dsh-ty-row', key: 'preset' },
              h('span', null, text('density')),
              h('select', {
                value: settings.preset,
                onChange: function (event) {
                  const value = event.currentTarget.value;
                  event.currentTarget.blur();
                  updateSettings({ preset: value }, { source: 'action' });
                },
              },
              h('option', { value: 'tight' }, text('preset.tight')),
              h('option', { value: 'compact' }, text('preset.compact')),
              h('option', { value: 'none' }, text('preset.none'))
              )
            ),
            h('div', { className: 'dsh-ty-actions' },
              h('button', {
                type: 'button',
                className: 'dsh-ty-reset',
                onClick: function () { updateSettings(DEFAULT_SETTINGS, { source: 'action' }); },
              }, text('reset')),
              h('span', { className: 'dsh-ty-status' }, statusText)
            ),
            h('div', { className: 'dsh-ty-match' }, matchText),
            h('div', { className: 'dsh-ty-hint' }, text('hint')),
            h('div', { className: 'dsh-ty-foot' },
              h('span', { className: 'dsh-ty-hide-hint' }, text('hideHint')),
              h('button', {
                type: 'button',
                className: 'dsh-ty-hide',
                onClick: function () {
                  setOpen(false);
                  updateSettings({ showButton: false }, { source: 'action' });
                },
              }, text('hideButton'))
            )
            )
            : null
        );
      }

      function TypographySettings(props) {
        const t = props.t;
        const settings = useSettings();
        if (props.view !== 'page') return null;
        const text = function (key, params) { return translate(t, key, params); };
        const title = text('showButtonTitle');
        return h('div', { className: 'dsh-ty-settings' },
          h('div', { className: 'dsh-ty-settings-row' },
            h('div', { className: 'dsh-ty-settings-text' },
              h('div', { className: 'dsh-ty-settings-title' }, title),
              h('div', { className: 'dsh-ty-settings-description' }, text('showButtonDescription'))
            ),
            h('button', {
              type: 'button',
              role: 'switch',
              className: 'dsh-ty-switch',
              'aria-checked': settings.showButton,
              'aria-label': title,
              onClick: function () {
                updateSettings({ showButton: !settings.showButton }, { source: 'action' });
              },
            }, h('span', { className: 'dsh-ty-switch-thumb' }))
          )
        );
      }

      function takeOverLegacyUserscript() {
        const host = document.getElementById(LEGACY_HOST_ID);
        if (host && host.parentNode) host.parentNode.removeChild(host);
        const legacyStyle = document.getElementById(LEGACY_STYLE_ID);
        if (legacyStyle) legacyStyle.remove();
        try {
          window.dispatchEvent(new Event('dsh-typography:takeover'));
        } catch (error) { /* 旧版脚本没有接管监听时无需报错 */ }
      }

      function exposeApi() {
        const api = {
          version: VERSION,
          get settings() { return Object.assign({}, state.settings); },
          getCss: function () { return buildCss(state.settings); },
          update: function (patch) { return updateSettings(patch, { source: 'api' }); },
          reset: function () { return updateSettings(DEFAULT_SETTINGS, { source: 'api' }); },
        };
        window.__DSH_TYPOGRAPHY__ = api;
        return api;
      }

      function handleStorage(event) {
        if (event.key !== STORAGE_KEY && event.key !== null) return;
        state.settings = loadSettings();
        lastChangeSource = 'storage';
        applySettings();
        emitSettings();
      }

      return {
        inject: ['slots', 'locale'],
        apply: function (ctx) {
          ctx.effect(function () {
            return ctx.locale.register(NS, { zh: zh, en: en });
          }, 'dsh-typography: dictionaries');

          ctx.effect(function () {
            const style = document.createElement('style');
            style.setAttribute('data-dsh-typography-widget-style', '');
            style.textContent = WIDGET_CSS;
            (document.head || document.documentElement).appendChild(style);
            return function () { style.remove(); };
          }, 'dsh-typography: widget styles');

          ctx.effect(function () {
            window.__DSH_TYPOGRAPHY_PLUGIN__ = true;
            takeOverLegacyUserscript();
            const api = exposeApi();
            applySettings();
            setupHeadingObserver();
            window.addEventListener('storage', handleStorage);
            return function () {
              window.removeEventListener('storage', handleStorage);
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
              const style = document.getElementById(STYLE_ID);
              if (style) style.remove();
              if (window.__DSH_TYPOGRAPHY__ === api) delete window.__DSH_TYPOGRAPHY__;
              if (window.__DSH_TYPOGRAPHY_PLUGIN__) delete window.__DSH_TYPOGRAPHY_PLUGIN__;
            };
          }, 'dsh-typography: page typography');

          ctx.slots.inject('shell.overlay', function () {
            return ctx.slots.register({
              name: 'shell.overlay',
              id: PACKAGE_NAME,
              order: 100,
              locale: NS,
            }, TypographyWidget);
          });

          ctx.slots.inject('plugins.bundle.config', function () {
            return ctx.slots.register({
              name: 'plugins.bundle.config',
              key: PACKAGE_NAME,
              locale: NS,
            }, TypographySettings);
          });
        },
      };
    },
  });
})();

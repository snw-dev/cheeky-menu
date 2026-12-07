/*!
 * cheeky-menu: swap the browser's right-click menu for a small, cheeky one.
 * MIT licence. No dependencies. https://snw.com.au/demos/cheeky-menu
 *
 * How it works: listens for the "contextmenu" event, cancels the browser menu and opens a small
 * menu at the pointer instead. Its top line gets cheekier with every right-click this visit
 * (counted in sessionStorage), and each button answers with a random line from its own pool,
 * never the same one twice in a row. Plain DOM, keyboard friendly, styled with CSS variables.
 */
// Generated from cheeky-menu.js by build.mjs. Do not edit. Exposes window.CheekyMenu.
(function () {

  const DEFAULT_MOODS = [
    'Right-click is on holiday.',
    'Still on holiday. Back never.',
    'Third time? Bold.',
    'We admire the persistence.',
    "OK, you've earned it.",
    'Persistent! We like that.',
  ];

  const DEFAULT_ITEMS = [
    {
      label: 'Copy',
      replies: [
        'Nice try. 😏',
        'Copied! (Not really.)',
        'Clipboard says no.',
        'Ctrl+C has left the building.',
        'Copying is the sincerest form of flattery. Still no.',
        'Error 418: this page is a teapot.',
        'Copy failed successfully.',
        'Our lawyers are typing…',
        'You again? Hi again.',
        'That button is mostly decorative.',
        'Copy request received and filed under “maybe never”.',
        'Hold on, consulting the intern… The intern says no.',
        'Pixels are not for sharing.',
        'Copied to an imaginary clipboard. Enjoy!',
        'Still no. But we love the commitment.',
        'Have you tried turning it off and on again?',
        'Keep going, there are more of these.',
      ],
    },
    {
      label: 'View source',
      replies: [
        'The real source is a strong coffee.',
        'It is mostly semicolons and good intentions.',
        'Source: trust us.',
        'Behind the curtain? Just more curtain.',
        'Our source code is shy.',
        'Rumour has it, it is turtles all the way down.',
        'Viewing source… still loading…',
        'It is all tabs. No, spaces. No, tabs.',
        'Every line lovingly argued over.',
        'The source is out there.',
      ],
    },
    {
      label: 'Inspect',
      replies: [
        'Nothing to see here. 🔍',
        'Inspection complete: looks great.',
        'Our inspector gave it five stars.',
        'Clean. Suspiciously clean.',
        'Elementary, my dear visitor.',
        'You found a div. Congratulations!',
        'Magnifying glass sold separately.',
        'Passed inspection. Again.',
        'Approved by our QA cat. 🐈',
        'This element is classified.',
        'Hmm, yes, very web.',
        'Detective mode on: you like right-clicking.',
      ],
    },
  ];

  // Every rule is wrapped in :where() so it has zero specificity: any rule of yours wins.
  const CSS = `
  :where(.cheeky-menu){--cheeky-bg:#fff;--cheeky-fg:#18181b;--cheeky-muted:#71717a;--cheeky-border:#d4d4d8;--cheeky-hover:#f4f4f5;--cheeky-accent:#c2361b;--cheeky-radius:10px;--cheeky-shadow:0 10px 30px rgb(0 0 0/.15);--cheeky-mono:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
  @media (prefers-color-scheme:dark){:where(.cheeky-menu){--cheeky-bg:#18181b;--cheeky-fg:#fafafa;--cheeky-muted:#a1a1aa;--cheeky-border:#3f3f46;--cheeky-hover:#27272a;--cheeky-accent:#ff6a47;--cheeky-shadow:0 10px 30px rgb(0 0 0/.5)}}
  :where(.cheeky-menu){position:fixed;z-index:2147483000;box-sizing:border-box;display:grid;gap:2px;width:max-content;max-width:min(280px,calc(100vw - 16px));margin:0;padding:6px;background:var(--cheeky-bg);color:var(--cheeky-fg);border:1px solid var(--cheeky-border);border-radius:var(--cheeky-radius);box-shadow:var(--cheeky-shadow);font-family:system-ui,sans-serif;font-size:14px;line-height:1.4;user-select:none;animation:cheeky-pop .16s ease-out}
  :where(.cheeky-menu__mood){margin:0;padding:8px 10px;font-family:var(--cheeky-mono);font-size:12px;color:var(--cheeky-muted)}
  :where(.cheeky-menu__link){color:var(--cheeky-accent);white-space:nowrap}
  :where(.cheeky-menu__item){appearance:none;display:block;box-sizing:border-box;width:100%;margin:0;padding:8px 10px;border:0;border-radius:calc(var(--cheeky-radius) - 4px);background:none;font:inherit;text-align:start;color:inherit;text-decoration:none;cursor:pointer}
  :where(.cheeky-menu__item:hover,.cheeky-menu__item:focus-visible){background:var(--cheeky-hover);outline:none}
  :where(.cheeky-menu__item--cta){font-weight:600;color:var(--cheeky-accent)}
  :where(.cheeky-menu__rule){margin:4px 0;border:0;border-top:1px solid var(--cheeky-border)}
  @keyframes cheeky-pop{from{opacity:0;transform:scale(.96)}}
  `;

  function injectStyles() {
    if (document.querySelector('style[data-cheeky-menu]')) return;
    const s = document.createElement('style');
    s.setAttribute('data-cheeky-menu', '');
    s.textContent = CSS;
    // First in <head>, so your own stylesheets come later and win ties too.
    document.head.prepend(s);
  }

  function el(tag, cls, text = '') {
    const e = document.createElement(tag);
    e.className = cls;
    e.textContent = text;
    return e;
  }

  /**
   * Create a cheeky right-click menu. By default it replaces the browser menu everywhere except
   * form fields. Returns { open(x, y), close(), destroy() }.
   * @param {import('./cheeky-menu').CheekyMenuOptions} [options]
   */
  function cheekyMenu(options = {}) {
    const o = {
      moods: DEFAULT_MOODS,
      moodOrder: 'escalate',
      items: DEFAULT_ITEMS,
      cta: null,
      label: 'Not the usual menu',
      linkText: 'Take me there →',
      storageKey: 'cheeky-menu-count',
      ignore: 'input, textarea, select, [contenteditable]:not([contenteditable="false"])',
      attach: true,
      styles: true,
      onOpen: null,
      ...options,
    };
    if (typeof document === 'undefined') return { open() {}, close() {}, set() {}, destroy() {} };
    if (o.styles) injectStyles();

    let menu = null;
    let restore = null;
    let last = '';
    let lastMood = '';
    let visits = 0;

    // Right-clicks this visit: sessionStorage when allowed, otherwise just this page view.
    const count = () => {
      if (!o.storageKey) return ++visits;
      try {
        const n = Number(sessionStorage.getItem(o.storageKey) ?? 0) + 1;
        sessionStorage.setItem(o.storageKey, String(n));
        return n;
      } catch {
        return ++visits;
      }
    };

    // Random line from a pool, never the one shown last.
    const pick = (pool) => {
      let r = last;
      while (r === last && pool.length > 1) r = pool[Math.floor(Math.random() * pool.length)];
      last = pool.length > 1 ? r : pool[0];
      return last;
    };

    function close(refocus = false) {
      if (!menu) return;
      menu.remove();
      menu = null;
      if (refocus && restore) restore.focus();
    }

    function open(x, y) {
      close();
      // Re-check the styles on every open: page-swapping routers (Astro, Turbo, htmx, …) can
      // replace <head> and drop them.
      if (o.styles) injectStyles();
      if (o.onOpen) o.onOpen(x, y);
      restore = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      // Top line: 'escalate' walks through the moods and stays on the last one, 'cycle' loops
      // back to the first, 'random' picks any but the one shown last time.
      const n = count();
      const len = o.moods.length;
      let mood = '';
      if (len && o.moodOrder === 'random') {
        mood = lastMood;
        while (mood === lastMood && len > 1) mood = o.moods[Math.floor(Math.random() * len)];
        if (len === 1) mood = o.moods[0];
      } else if (len && o.moodOrder === 'cycle') {
        mood = o.moods[(n - 1) % len];
      } else if (len) {
        mood = o.moods[Math.min(n, len) - 1];
      }
      lastMood = mood;

      menu = el('div', 'cheeky-menu');
      menu.setAttribute('role', 'menu');
      menu.setAttribute('aria-label', o.label);
      const line = el('p', 'cheeky-menu__mood', mood);
      line.setAttribute('aria-live', 'polite');
      menu.append(line);

      const reply = (text, href) => {
        line.textContent = text;
        if (href) {
          const a = el('a', 'cheeky-menu__link', o.linkText);
          a.href = href;
          line.append(' ', a);
        }
      };

      for (const item of o.items) {
        let entry;
        if (item.replies && item.replies.length) {
          entry = el('button', 'cheeky-menu__item', item.label);
          entry.type = 'button';
          entry.addEventListener('click', () => reply(pick(item.replies), item.href));
        } else {
          entry = el('a', 'cheeky-menu__item', item.label);
          entry.href = item.href ?? '#';
        }
        entry.setAttribute('role', 'menuitem');
        menu.append(entry);
      }
      if (o.cta) {
        menu.append(el('hr', 'cheeky-menu__rule'));
        const cta = el('a', 'cheeky-menu__item cheeky-menu__item--cta', o.cta.label);
        cta.href = o.cta.href;
        cta.setAttribute('role', 'menuitem');
        menu.append(cta);
      }

      document.body.append(menu);
      // Keep it on screen.
      const r = menu.getBoundingClientRect();
      menu.style.left = `${Math.max(8, Math.min(x, innerWidth - r.width - 8))}px`;
      menu.style.top = `${Math.max(8, Math.min(y, innerHeight - r.height - 8))}px`;

      const entries = () => [...menu.querySelectorAll('[role="menuitem"]')];
      entries()[0]?.focus({ preventScroll: true });
      menu.addEventListener('keydown', (e) => {
        const list = entries();
        const i = list.indexOf(document.activeElement);
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          const step = e.key === 'ArrowDown' ? 1 : -1;
          list[(i + step + list.length) % list.length]?.focus();
        } else if (e.key === 'Escape' || e.key === 'Tab') {
          e.preventDefault();
          close(true);
        }
      });
    }

    const onContext = (e) => {
      const t = e.target instanceof Element ? e.target : null;
      if (t && o.ignore && t.closest(o.ignore)) return; // normal menu in form fields
      e.preventDefault();
      if (t && t.closest('.cheeky-menu')) return; // right-click on the menu itself: ignore
      open(e.clientX, e.clientY);
    };
    const onDown = (e) => {
      if (menu && !menu.contains(e.target)) close();
    };
    const onAway = () => close();

    document.addEventListener('pointerdown', onDown);
    window.addEventListener('scroll', onAway, { passive: true });
    window.addEventListener('resize', onAway, { passive: true });
    if (o.attach) document.addEventListener('contextmenu', onContext);

    return {
      open,
      close: () => close(),
      /** Change options on the fly, e.g. set({ moodOrder: 'random' }). */
      set(opts) {
        Object.assign(o, opts);
      },
      destroy() {
        close();
        document.removeEventListener('pointerdown', onDown);
        window.removeEventListener('scroll', onAway);
        window.removeEventListener('resize', onAway);
        document.removeEventListener('contextmenu', onContext);
      },
    };
  }


  window.CheekyMenu = { cheekyMenu };
})();

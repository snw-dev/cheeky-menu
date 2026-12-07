# cheeky-menu

Swap the browser's right-click menu for a small, cheeky one. Its top line gets cheekier with
every right-click, and each button answers with a random joke, so visitors can keep clicking.
One small file, no dependencies, MIT licence.

**Live demo:** https://snw.com.au/demos/cheeky-menu (or just open `demo/index.html` in your
browser).

## Use it

Copy `cheeky-menu.js` into your project (types in `cheeky-menu.d.ts`), then:

```js
import { cheekyMenu } from './cheeky-menu.js';

// Default jokes, on the whole page (form fields keep the normal menu)
cheekyMenu();
```

Plain `<script>`, no modules or server needed (works from `file://` too):

```html
<script src="cheeky-menu.global.js"></script>
<script>
  CheekyMenu.cheekyMenu();
</script>
```

`cheeky-menu.global.js` is generated from `cheeky-menu.js` with `node build.mjs`; edit the module
and rebuild, never the global file.

### Your own jokes

```js
cheekyMenu({
  moods: ['Right-click is on holiday.', 'Still on holiday.', 'Bold. We like it.'],
  items: [
    { label: 'Copy', replies: ['Nice try. 😏', 'Clipboard says no.', 'Copy failed successfully.'] },
    { label: 'View source', replies: ['The good stuff is on our Work page.'], href: '/work' },
    { label: 'Inspect', replies: ['Nothing to see here. 🔍', 'You found a div!'] },
  ],
  cta: { label: 'Start a project →', href: '/contact' },
});
```

## Options

| Option       | Default                     | What it does                                                          |
| ------------ | --------------------------- | --------------------------------------------------------------------- |
| `moods`      | 6 built-in lines            | Top line, one per right-click this visit.                             |
| `moodOrder`  | `'escalate'`                | `'escalate'` stays on the last line, `'cycle'` loops, `'random'` shuffles. |
| `items`      | Copy, View source, Inspect  | Buttons. Each has `label` and `replies`, plus an optional `href`.     |
| `cta`        | `null`                      | Optional link under a divider, e.g. `{ label, href }`.                |
| `label`      | `'Not the usual menu'`      | Accessible name of the menu.                                          |
| `linkText`   | `'Take me there →'`         | Link shown after a reply when the item has an `href`.                 |
| `storageKey` | `'cheeky-menu-count'`       | sessionStorage key for the count. `null` counts per page view.        |
| `ignore`     | form fields                 | CSS selector for elements that keep the normal browser menu.          |
| `attach`     | `true`                      | Listen for right-clicks. `false` means you call `open(x, y)` yourself. |
| `styles`     | `true`                      | Inject the default styles.                                            |
| `onOpen`     | `null`                      | Called with `(x, y)` each time the menu opens.                        |

An item with `replies` is a button that shows a random reply, never the same twice in a row.
An item with only an `href` is a plain link.

`cheekyMenu()` returns `{ open(x, y), close(), set(options), destroy() }`.

## Styling

The default styles have zero specificity (`:where()`), so any rule of yours wins. They follow
the system light/dark setting. Theme it with CSS variables:

```css
.cheeky-menu {
  --cheeky-bg: #fff;
  --cheeky-fg: #18181b;
  --cheeky-muted: #71717a;
  --cheeky-border: #d4d4d8;
  --cheeky-hover: #f4f4f5;
  --cheeky-accent: #c2361b;
  --cheeky-radius: 10px;
  --cheeky-shadow: 0 10px 30px rgb(0 0 0 / 0.15);
  --cheeky-mono: ui-monospace, monospace;
}
```

Classes: `.cheeky-menu`, `.cheeky-menu__mood`, `.cheeky-menu__item`, `.cheeky-menu__item--cta`,
`.cheeky-menu__link`, `.cheeky-menu__rule`.

## Pair it with page-ripple

Make the whole page ripple from the click as the menu opens, with
[page-ripple](https://github.com/snw-dev/page-ripple):

```js
import { cheekyMenu } from './cheeky-menu.js';
import { ripple } from './page-ripple.js';

cheekyMenu({ onOpen: (x, y) => ripple(x, y) });
```

## How it works

It's plain JavaScript and the DOM, with no framework.

1. **Right-click.** It listens for the browser's `contextmenu` event, cancels the normal menu
   and builds a small menu at the pointer instead. Form fields and editable text are skipped,
   so people can still paste.
2. **Cheekier each time.** The number of right-clicks this visit is kept in `sessionStorage`
   (nothing leaves the browser, and it's gone when the tab closes). It picks the matching line
   from `moods`.
3. **Random replies.** Each button has its own pool of replies. A click shows a random one,
   never the one just shown, in the menu's top line.
4. **Accessible.** The menu uses `role="menu"`, focuses the first item, moves with the arrow
   keys and closes with Escape or Tab, returning focus to where it was. Replies are announced
   to screen readers. It also closes on an outside click, scroll or resize.

## Notes

- It stops the normal right-click menu, which some visitors use (for example to open links in
  a new tab). Use it where a bit of fun is worth that.
- It doesn't stop copying or viewing source. Anyone can still use the keyboard or the browser's
  own tools.
- With a Content Security Policy, injected styles need `style-src 'unsafe-inline'`, or set
  `styles: false` and add the CSS yourself.

## Licence

MIT. See `LICENSE`. Made by [SNW Labs](https://snw.com.au). Co-author: [bellidux-dev](https://github.com/bellidux-dev).

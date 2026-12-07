export interface CheekyMenuItem {
  /** Button text. */
  label: string;
  /** Random replies shown in the top line when clicked (never the same twice in a row). */
  replies?: string[];
  /** With replies: adds a "Take me there →" link after each reply. Without: the item is a link. */
  href?: string;
}

export interface CheekyMenuOptions {
  /** Top line, one per right-click this visit; the last one repeats. */
  moods?: string[];
  /** Menu buttons. Defaults to Copy, View source and Inspect with cheeky replies. */
  items?: CheekyMenuItem[];
  /** Optional call-to-action link under a divider, e.g. { label: 'Contact us →', href: '/contact' }. */
  cta?: { label: string; href: string } | null;
  /** Accessible name of the menu. Default 'Not the usual menu'. */
  label?: string;
  /** Text of the link added after replies with an href. Default 'Take me there →'. */
  linkText?: string;
  /** sessionStorage key for the right-click count, or null to count per page view. */
  storageKey?: string | null;
  /** Elements that keep the normal browser menu. Default: form fields and editable content. */
  ignore?: string;
  /** Listen for right-clicks automatically. Set false to call open() yourself. Default true. */
  attach?: boolean;
  /** Inject the default styles (zero-specificity, easy to override). Default true. */
  styles?: boolean;
  /** Called with the pointer position each time the menu opens. */
  onOpen?: ((x: number, y: number) => void) | null;
}

export interface CheekyMenu {
  /** Open the menu at a viewport point. */
  open(x: number, y: number): void;
  /** Close the menu if it is open. */
  close(): void;
  /** Close it and remove every listener. */
  destroy(): void;
}

export function cheekyMenu(options?: CheekyMenuOptions): CheekyMenu;
export default cheekyMenu;

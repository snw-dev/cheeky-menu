export interface CheekyMenuItem {
  /** Button text. */
  label: string;
  /** Random replies shown in the top line when clicked (never the same twice in a row). */
  replies?: string[];
  /** With replies: adds a "Take me there →" link after each reply. Without: the item is a link. */
  href?: string;
}

export interface CheekyMenuOptions {
  /** Top line, one per right-click this visit (see moodOrder). */
  moods?: string[];
  /**
   * How the top line moves: 'escalate' (default) goes through moods in order and stays on the
   * last one, 'cycle' loops back to the first, 'random' picks a different one each time.
   */
  moodOrder?: 'escalate' | 'cycle' | 'random';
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
  /** Change options on the fly, e.g. set({ moodOrder: 'random' }). */
  set(options: CheekyMenuOptions): void;
  /** Close it and remove every listener. */
  destroy(): void;
}

export function cheekyMenu(options?: CheekyMenuOptions): CheekyMenu;
export default cheekyMenu;

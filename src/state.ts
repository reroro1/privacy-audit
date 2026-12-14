export type SelectionKind = 'step' | 'item' | 'criterion';

export type Selection =
  | { readonly kind: 'none' }
  | { readonly kind: SelectionKind; readonly id: string };

export const NONE: Selection = { kind: 'none' };

export type Route =
  | { readonly view: 'flow'; readonly selection: Selection }
  | { readonly view: 'criteria'; readonly id: string | null };

export const HOME: Route = { view: 'flow', selection: NONE };

const KINDS: readonly SelectionKind[] = ['step', 'item', 'criterion'];

function isKind(value: string): value is SelectionKind {
  return (KINDS as readonly string[]).includes(value);
}

export function parseRoute(hash: string): Route {
  const [head, ...rest] = decodeURIComponent(hash.replace(/^#/, '')).split('/');
  const id = rest.join('/');
  if (head === 'criteria') return { view: 'criteria', id: id || null };
  if (head && id && isKind(head)) return { view: 'flow', selection: { kind: head, id } };
  return HOME;
}

export function toHash(route: Route): string {
  if (route.view === 'criteria') return route.id ? `#criteria/${route.id}` : '#criteria';
  const { selection } = route;
  return selection.kind === 'none' ? '' : `#${selection.kind}/${selection.id}`;
}

export function sameSelection(a: Selection, b: Selection): boolean {
  if (a.kind === 'none' || b.kind === 'none') return a.kind === b.kind;
  return a.kind === b.kind && a.id === b.id;
}

export function sameRoute(a: Route, b: Route): boolean {
  if (a.view === 'flow' && b.view === 'flow') return sameSelection(a.selection, b.selection);
  if (a.view === 'criteria' && b.view === 'criteria') return a.id === b.id;
  return false;
}

type Listener = (route: Route, previous: Route) => void;

export class Router {
  #current: Route = HOME;
  readonly #listeners = new Set<Listener>();

  constructor(private readonly normalize: (route: Route) => Route) {
    window.addEventListener('hashchange', () => this.#apply(parseRoute(location.hash), false));
    this.#current = this.normalize(parseRoute(location.hash));
  }

  get current(): Route {
    return this.#current;
  }

  go(next: Route): void {
    this.#apply(next, true);
  }

  subscribe(listener: Listener): void {
    this.#listeners.add(listener);
    listener(this.#current, this.#current);
  }

  #apply(next: Route, writeHash: boolean): void {
    const valid = this.normalize(next);
    if (sameRoute(this.#current, valid)) return;
    const previous = this.#current;
    this.#current = valid;
    for (const listener of this.#listeners) listener(valid, previous);
    if (writeHash) this.#writeHash(valid);
  }

  #writeHash(route: Route): void {
    const hash = toHash(route);
    try {
      history.replaceState(null, '', hash || `${location.pathname}${location.search}`);
    } catch {
      // 샌드박스로 열린 문서에서는 주소 변경이 막혀 있어 건너뜀
    }
  }
}

type AttrValue = string | number | boolean | null | undefined;
type EventMap = { [E in keyof HTMLElementEventMap]?: (event: HTMLElementEventMap[E]) => void };
export type Child = Node | string | number | null | undefined | false;
export type Children = Child | readonly Children[];

export interface Props {
  readonly [attr: string]: AttrValue | EventMap;
}

function applyProps(el: Element, props: Props): void {
  for (const [key, value] of Object.entries(props)) {
    if (key === 'on') {
      for (const [type, handler] of Object.entries(value as EventMap)) {
        if (handler) el.addEventListener(type, handler as EventListener);
      }
      continue;
    }
    if (value === false || value === null || value === undefined) continue;
    el.setAttribute(key, value === true ? '' : String(value));
  }
}

function appendChildren(el: Element, children: readonly Children[]): void {
  for (const child of children) {
    if (Array.isArray(child)) {
      appendChildren(el, child);
    } else if (child instanceof Node) {
      el.append(child);
    } else if (child !== null && child !== undefined && child !== false) {
      el.append(String(child));
    }
  }
}

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Props = {},
  ...children: Children[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  applyProps(el, props);
  appendChildren(el, children);
  return el;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

export function s<K extends keyof SVGElementTagNameMap>(
  tag: K,
  props: Props = {},
  ...children: Children[]
): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  applyProps(el, props);
  appendChildren(el, children);
  return el;
}

// 이스케이프를 마친 HTML만 넣을 것 (마크다운 변환 결과 등)
export function rich(html: string, props: Props = {}): HTMLDivElement {
  const el = h('div', props);
  el.innerHTML = html;
  return el;
}

export function onActivate(handler: () => void): EventMap {
  return {
    click: handler,
    keydown: (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        handler();
      }
    },
  };
}

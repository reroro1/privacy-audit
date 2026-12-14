import { h, type Children } from '../lib/dom';

export interface Stat {
  readonly label: string;
  readonly value: number;
  readonly total?: number;
  readonly partial?: number;
}

export interface HeroOptions {
  readonly path: readonly string[];
  readonly title: string;
  readonly body: Children;
  readonly stats: readonly Stat[];
}

function statCard(stat: Stat): HTMLElement {
  const pct = (n: number) => `${stat.total ? (n / stat.total) * 100 : 0}%`;
  return h(
    'li',
    { class: 'stat' },
    h('span', { class: 'stat-label' }, stat.label),
    h(
      'strong',
      { class: 'stat-value mono' },
      String(stat.value),
      stat.total !== undefined ? h('span', { class: 'stat-total' }, ` / ${stat.total}`) : null,
    ),
    stat.total !== undefined
      ? h(
          'span',
          { class: 'stat-bar', 'aria-hidden': 'true' },
          h('span', { class: 'stat-bar-done', style: `width:${pct(stat.value)}` }),
          h('span', { class: 'stat-bar-partial', style: `width:${pct(stat.partial ?? 0)}` }),
        )
      : null,
  );
}

export function renderHero(options: HeroOptions): HTMLElement {
  const last = options.path.length - 1;
  return h(
    'section',
    { class: 'intro hero' },
    h(
      'p',
      { class: 'crumb mono', 'aria-hidden': 'true' },
      options.path.map((part, i) => (i === last ? h('b', {}, part) : `${part} / `)),
    ),
    h('h1', {}, options.title),
    h('div', { class: 'hero-body' }, options.body),
    h('ul', { class: 'stats', 'aria-label': '요약' }, options.stats.map(statCard)),
  );
}

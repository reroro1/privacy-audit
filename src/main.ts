import '@fontsource/ibm-plex-sans-kr/400.css';
import '@fontsource/ibm-plex-sans-kr/500.css';
import '@fontsource/ibm-plex-sans-kr/600.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import './style.css';

import { GUIDE_SOURCE, TOTAL_CRITERIA, isCriterionId } from './data/criteria';
import { companies } from './data/companies';
import { h } from './lib/dom';
import { CompanyModel } from './model';
import { HOME, NONE, Router, sameSelection, type Route, type SelectionKind } from './state';
import { createThemeToggle } from './theme';
import type { Company } from './types';
import { createCriteriaView } from './views/criteria';
import { createFlowView } from './views/flow';

const root = document.querySelector<HTMLDivElement>('#app');
const company = companies.find((c): c is Company => c.status === 'ready');
if (!root || !company) throw new Error('표시할 회사 데이터가 없어요.');

const model = new CompanyModel(company);

function normalize(route: Route): Route {
  if (route.view === 'criteria') return { view: 'criteria', id: route.id && isCriterionId(route.id) ? route.id : null };
  return model.isValid(route.selection) ? route : HOME;
}

const router = new Router(normalize);

function toggleFlow(kind: SelectionKind, id: string): void {
  const current = router.current;
  const next = { kind, id } as const;
  const same = current.view === 'flow' && sameSelection(current.selection, next);
  router.go({ view: 'flow', selection: same ? NONE : next });
}

const flowView = createFlowView(model, {
  toggle: toggleFlow,
  clear: () => router.go({ view: 'flow', selection: NONE }),
  openCriterion: (id) => router.go({ view: 'criteria', id }),
});

const criteriaView = createCriteriaView(model, {
  open: (id) => router.go({ view: 'criteria', id }),
  openStep: (flowId) => router.go({ view: 'flow', selection: { kind: 'step', id: flowId } }),
  showOnFlow: (id) => router.go({ view: 'flow', selection: { kind: 'criterion', id } }),
});


function navLink(label: string, route: Route, view: Route['view'], extra?: HTMLElement): HTMLAnchorElement {
  const href = route.view === 'criteria' ? '#criteria' : './';
  const link = h('a', { href, 'data-view': view }, label, extra);
  link.addEventListener('click', (event) => {
    event.preventDefault();
    router.go(route);
  });
  return link;
}

const navLinks: HTMLAnchorElement[] = [];
const nav = h(
  'nav',
  { 'aria-label': '사이트 메뉴' },
  h(
    'ul',
    { class: 'company-nav' },
    companies.map((c) => {
      if (c.status !== 'ready') {
        return h('li', {}, h('span', { class: 'nav-planned', title: c.teaser }, c.name, h('small', {}, '준비 중')));
      }
      const link = navLink(c.name, HOME, 'flow');
      navLinks.push(link);
      return h('li', {}, link);
    }),
    h('li', { class: 'nav-divider', 'aria-hidden': 'true' }),
    h(
      'li',
      {},
      (() => {
        const link = navLink('인증기준', { view: 'criteria', id: null }, 'criteria', h('small', {}, String(TOTAL_CRITERIA)));
        navLinks.push(link);
        return link;
      })(),
    ),
  ),
);

root.append(
  h(
    'header',
    { class: 'site-header' },
    h(
      'div',
      { class: 'topbar' },
      h(
        'a',
        {
          class: 'brand',
          href: './',
          on: {
            click: (event: MouseEvent) => {
              event.preventDefault();
              router.go(HOME);
            },
          },
        },
        h('span', { class: 'brand-mark', 'aria-hidden': 'true' }, h('span')),
        '가상 회사 정보보호 진단',
        h('small', { class: 'brand-sub mono' }, 'privacy-audit'),
      ),
      h('div', { class: 'top-actions' }, nav, createThemeToggle()),
    ),
  ),
  h('main', {}, flowView.element, criteriaView.element),
  h(
    'footer',
    { class: 'footer' },
    h(
      'p',
      {},
      '인증기준 번호와 명칭, 쪽수, 결함사례는 아래 안내서를 바탕으로 정리했어요. 점검 포인트는 안내서의 주요 확인사항을 A사 상황에 맞게 다시 쓴 것이에요.',
    ),
    h('p', {}, `출처: ${GUIDE_SOURCE}`),
    h('p', {}, '회사, 시스템, 데이터는 모두 실습을 위해 만든 가상의 내용이에요.'),
  ),
);

const TITLES = {
  flow: `${company.name} 개인정보 흐름 | 가상 회사 정보보호 진단`,
  criteria: `ISMS-P 인증기준 ${TOTAL_CRITERIA} | 가상 회사 정보보호 진단`,
} as const;

router.subscribe((route, previous) => {
  const switched = route.view !== previous.view;
  flowView.element.hidden = route.view !== 'flow';
  criteriaView.element.hidden = route.view !== 'criteria';
  for (const link of navLinks) {
    if (link.dataset['view'] === route.view) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  document.title = TITLES[route.view];

  if (route.view === 'flow') flowView.update(route.selection);
  else criteriaView.update(route.id && isCriterionId(route.id) ? route.id : null);

  if (switched) window.scrollTo({ top: 0 });
});

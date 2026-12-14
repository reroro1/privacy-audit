import {
  CRITERION_IDS,
  DOMAINS,
  GUIDE_SOURCE,
  PARTS,
  TOTAL_CRITERIA,
  criterion,
  type CriterionId,
  type DomainId,
} from '../data/criteria';
import { PROGRESS_LABEL, SECTIONS, getContent, progressCounts, type Progress } from '../content';
import { h, rich, type Children } from '../lib/dom';
import { renderHero } from '../render/hero';
import type { CompanyModel, CriterionUsage } from '../model';

export interface CriteriaActions {
  readonly open: (id: CriterionId | null) => void;
  readonly openStep: (flowId: string) => void;
  readonly showOnFlow: (id: CriterionId) => void;
}

export interface CriteriaView {
  readonly element: HTMLElement;
  update(id: CriterionId | null): void;
}

type ProgressFilter = 'all' | Progress;

interface Fit {
  readonly label: string;
  readonly tone: 'required' | 'selected' | 'excluded' | 'undecided';
  readonly note: string;
  readonly problems: readonly string[];
}

function fitFor(model: CompanyModel, id: CriterionId): Fit {
  const meta = criterion(id);
  const content = getContent(id);
  const usage = model.criterionUsage(id);
  const problems = [...content.problems];
  if (usage && content.applicability === '미선정') {
    problems.push('흐름도에는 걸려 있는데 미선정으로 적혀 있어요. 운영명세서와 실제가 다르면 결함이 돼요.');
  }
  if (meta.part === 1) return { label: '필수', tone: 'required', note: '1장은 모두 필수라 미선정할 수 없어요.', problems };
  if (usage) return { label: '선정', tone: 'selected', note: 'A사 흐름도에 걸려 있어요.', problems };
  if (content.applicability === '선정') return { label: '선정', tone: 'selected', note: '', problems };
  if (content.applicability === '미선정') {
    return { label: '미선정', tone: 'excluded', note: content.reason || '사유를 아직 적지 않았어요.', problems };
  }
  return { label: '판단 전', tone: 'undecided', note: '선정할지 아직 정하지 않았어요.', problems };
}

function whereOnFlow(usage: CriterionUsage | undefined): string | null {
  if (!usage) return null;
  if (usage.page) return '흐름도 전체';
  return `흐름도 ${usage.steps.map((s) => s.step).join(', ')}단계`;
}

function progressTag(progress: Progress): HTMLElement {
  return h('span', { class: `ptag ptag-${progress}` }, PROGRESS_LABEL[progress]);
}

export function createCriteriaView(model: CompanyModel, actions: CriteriaActions): CriteriaView {
  const narrow = window.matchMedia('(max-width: 960px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const state = {
    filter: 'all' as ProgressFilter,
    linkedOnly: false,
    fit: null as Fit['tone'] | null,
    query: '',
    selected: null as CriterionId | null,
  };
  const counts = progressCounts();
  const linkedCount = CRITERION_IDS.filter((id) => model.criterionUsage(id)).length;
  const fits = new Map(CRITERION_IDS.map((id) => [id, fitFor(model, id)] as const));
  const fitCount = (tone: Fit['tone']) => [...fits.values()].filter((f) => f.tone === tone).length;

  function stackBar(ids: readonly CriterionId[]): HTMLElement {
    const c = progressCounts(ids);
    const pct = (n: number) => `${(n / ids.length) * 100}%`;
    return h(
      'span',
      { class: 'stack', 'aria-hidden': 'true' },
      h('span', { class: 'stack-done', style: `width:${pct(c.done)}` }),
      h('span', { class: 'stack-doing', style: `width:${pct(c.doing)}` }),
    );
  }

  const progressBlock = h(
    'section',
    { class: 'progress', 'aria-label': '정리 현황' },
    h(
      'p',
      { class: 'progress-summary' },
      h('strong', {}, `${TOTAL_CRITERIA}개 중 정리 완료 ${counts.done}개`),
      `, 정리 중 ${counts.doing}개, 정리 전 ${counts.todo}개`,
    ),
    stackBar(CRITERION_IDS),
    h(
      'ul',
      { class: 'progress-parts' },
      PARTS.map((part) => {
        const ids = CRITERION_IDS.filter((id) => criterion(id).part === part.part);
        const c = progressCounts(ids);
        return h(
          'li',
          {},
          h('span', { class: 'part-name' }, `${part.part}. ${part.title}`),
          h('span', { class: 'muted small' }, `${part.total}개${part.optional ? '' : ', 모두 필수'}`),
          stackBar(ids),
          h('span', { class: 'muted small' }, `완료 ${c.done}, 정리 중 ${c.doing}`),
        );
      }),
    ),
    h(
      'p',
      { class: 'legend muted small' },
      h('span', { class: 'swatch swatch-done' }),
      '정리 완료',
      h('span', { class: 'swatch swatch-doing' }),
      '정리 중 (핵심 칸 일부만 채움)',
    ),
  );

  const fitButtons = (['excluded', 'undecided'] as const).map((tone) => {
    const label = tone === 'excluded' ? `미선정 ${fitCount(tone)}개` : `판단 전 ${fitCount(tone)}개`;
    const button = h('button', { type: 'button', class: 'seg-btn', 'data-fit': tone }, label);
    button.addEventListener('click', () => {
      state.fit = state.fit === tone ? null : tone;
      syncToolbar();
      renderList();
    });
    return button;
  });

  progressBlock.append(
    h(
      'div',
      { class: 'fit-summary' },
      h('p', {}, h('strong', {}, 'A사 운영명세서'), ` 필수 ${fitCount('required')}개, 선정 ${fitCount('selected')}개`),
      h('div', { class: 'seg', role: 'group', 'aria-label': '적용 여부로 거르기' }, fitButtons),
    ),
  );

  const search = h('input', {
    type: 'search',
    class: 'search',
    placeholder: '번호나 이름으로 찾기 (예: 2.6, 암호)',
    'aria-label': '인증기준 찾기',
    autocomplete: 'off',
  });
  search.addEventListener('input', () => {
    state.query = search.value;
    renderList();
  });

  const filterButtons = (['all', 'done', 'doing', 'todo'] as const).map((key) => {
    const label = key === 'all' ? `전체 ${TOTAL_CRITERIA}` : `${PROGRESS_LABEL[key]} ${counts[key]}`;
    const button = h('button', { type: 'button', class: 'seg-btn', 'data-filter': key }, label);
    button.addEventListener('click', () => {
      state.filter = key;
      syncToolbar();
      renderList();
    });
    return button;
  });

  const linkedBox = h('input', { type: 'checkbox', id: 'linked-only' });
  linkedBox.addEventListener('change', () => {
    state.linkedOnly = linkedBox.checked;
    renderList();
  });

  function syncToolbar(): void {
    for (const b of filterButtons) b.setAttribute('aria-pressed', String(b.dataset['filter'] === state.filter));
    for (const b of fitButtons) b.setAttribute('aria-pressed', String(b.dataset['fit'] === state.fit));
  }
  syncToolbar();

  const toolbar = h(
    'div',
    { class: 'toolbar' },
    search,
    h('div', { class: 'seg', role: 'group', 'aria-label': '정리 상태로 거르기' }, filterButtons),
    h('label', { class: 'check', for: 'linked-only' }, linkedBox, `A사 흐름도에 걸린 것만 (${linkedCount})`),
  );

  const listSlot = h('div', { class: 'crit-list-slot' });

  function matches(id: CriterionId): boolean {
    const content = getContent(id);
    if (state.filter !== 'all' && content.progress !== state.filter) return false;
    if (state.linkedOnly && !model.criterionUsage(id)) return false;
    if (state.fit && fits.get(id)?.tone !== state.fit) return false;
    const q = state.query.trim().replace(/\s+/g, '').toLowerCase();
    if (!q) return true;
    const title = criterion(id).title.replace(/\s+/g, '').toLowerCase();
    return id.startsWith(q) || title.includes(q);
  }

  function resetFilters(): void {
    state.filter = 'all';
    state.linkedOnly = false;
    state.fit = null;
    state.query = '';
    search.value = '';
    linkedBox.checked = false;
    syncToolbar();
    renderList();
  }

  function renderList(): void {
    const activeKey = document.activeElement?.getAttribute('data-key') ?? null;
    const visible = CRITERION_IDS.filter(matches);

    const parts = PARTS.map((part) => {
      const inPart = visible.filter((id) => criterion(id).part === part.part);
      if (!inPart.length) return null;
      const domains = [...new Set(inPart.map((id) => criterion(id).domainId))] as DomainId[];
      return h(
        'section',
        { class: 'list-part', 'aria-labelledby': `list-part-${part.part}` },
        h(
          'h2',
          { id: `list-part-${part.part}` },
          `${part.part}. ${part.title}`,
          part.optional ? null : h('span', { class: 'part-badge' }, '모두 필수'),
        ),
        domains.map((domainId) =>
          h(
            'div',
            { class: 'list-domain' },
            h('h3', {}, `${domainId} ${DOMAINS[domainId]}`),
            h(
              'ul',
              { class: 'crit-rows' },
              inPart
                .filter((id) => criterion(id).domainId === domainId)
                .map((id) => {
                  const content = getContent(id);
                  const where = whereOnFlow(model.criterionUsage(id));
                  const fit = fitFor(model, id);
                  return h(
                    'li',
                    {},
                    h(
                      'button',
                      {
                        type: 'button',
                        class: 'crit-row',
                        'data-key': `crit:${id}`,
                        'aria-current': state.selected === id ? 'true' : false,
                        on: { click: () => choose(id) },
                      },
                      h('span', { class: 'crit-id' }, id),
                      h('span', { class: 'row-title' }, criterion(id).title),
                      h(
                        'span',
                        { class: 'row-meta' },
                        where ? h('span', { class: 'flow-tag' }, where) : null,
                        fit.tone === 'excluded' ? h('span', { class: 'flow-tag excluded' }, '미선정') : null,
                        fit.problems.length ? h('span', { class: 'warn-dot', title: '확인할 점이 있어요' }, '!') : null,
                        progressTag(content.progress),
                      ),
                    ),
                  );
                }),
            ),
          ),
        ),
      );
    });

    listSlot.replaceChildren(
      h(
        'div',
        {},
        h('p', { class: 'muted small result-count' }, `${visible.length}개 표시`),
        visible.length
          ? parts
          : h(
              'div',
              { class: 'empty' },
              h('p', {}, '조건에 맞는 인증기준이 없어요. 검색어나 필터를 바꿔 보세요.'),
              h('button', { type: 'button', class: 'go-link', on: { click: resetFilters } }, '필터 초기화'),
            ),
      ),
    );

    if (activeKey) listSlot.querySelector<HTMLElement>(`[data-key="${CSS.escape(activeKey)}"]`)?.focus({ preventScroll: true });
  }

  const panel = h('aside', { class: 'panel crit-panel', 'aria-live': 'polite', 'aria-label': '인증기준 정리' });

  function choose(id: CriterionId): void {
    actions.open(state.selected === id ? null : id);
    if (narrow.matches && state.selected) {
      const far = Math.abs(panel.getBoundingClientRect().top) > 1200;
      panel.scrollIntoView({ behavior: reducedMotion.matches || far ? 'auto' : 'smooth', block: 'start' });
    }
  }

  function renderGuide(): Children {
    return [
      h('h2', {}, '정리하는 방법'),
      h('p', {}, '목록에서 인증기준을 고르면 정리한 내용이 여기에 나와요.'),
      h(
        'p',
        {},
        '항목마다 마크다운 파일이 하나씩 있어요. ',
        h('code', {}, 'content/criteria'),
        ' 폴더에서 번호로 된 파일(예: ',
        h('code', {}, '2.6.4.md'),
        ')을 열어 칸 아래에 내용을 적으면 돼요.',
      ),
      h('h3', {}, '정리 상태는 자동으로 정해져요'),
      h(
        'ul',
        { class: 'plain-list' },
        h('li', {}, '핵심 칸 5개(인증기준, 주요 확인사항, 증거자료, 결함사례, 설명)를 모두 채우면 정리 완료'),
        h('li', {}, '하나라도 채우면 정리 중'),
        h('li', {}, '관련 법규와 내 정리는 선택 칸이에요'),
      ),
      h('h3', {}, 'A사 적용 여부'),
      h(
        'p',
        {},
        '파일 맨 위 ',
        h('code', {}, 'a-status'),
        '에 선정 또는 미선정을 적고, 미선정이면 ',
        h('code', {}, 'a-reason'),
        '에 사유를 적어요. 운영명세서를 쓰는 연습이에요. 1장은 모두 필수라서 미선정할 수 없고, 흐름도에 걸린 기준은 자동으로 선정돼요.',
      ),
      h('h3', {}, `${model.company.name} 설정`),
      h('p', { class: 'muted small' }, '운영명세서의 선정, 미선정은 아래 설정을 바탕으로 정했어요.'),
      h(
        'dl',
        { class: 'facts settings' },
        model.company.settings.map((s) => [h('dt', {}, s.label), h('dd', {}, s.value)]),
      ),
      h('h3', {}, '추천 순서'),
      h(
        'ol',
        { class: 'plain-list' },
        h('li', {}, `A사 흐름도에 걸린 ${linkedCount}개 (안내서 기반 칸은 초안이 있어서 설명만 쓰면 정리 완료)`),
        h('li', {}, '1.2 위험 관리 (블로그 시리즈 진행과 겹치는 부분)'),
        h('li', {}, '나머지'),
      ),
    ];
  }

  function renderDetail(id: CriterionId): Children {
    const meta = criterion(id);
    const content = getContent(id);
    const usage = model.criterionUsage(id);
    const fit = fitFor(model, id);
    const index = CRITERION_IDS.indexOf(id);
    const prev = CRITERION_IDS[index - 1];
    const next = CRITERION_IDS[index + 1];

    return [
      h('button', { class: 'panel-close', type: 'button', on: { click: () => actions.open(null) } }, '닫기'),
      h('div', { class: 'panel-head' }, h('span', { class: 'crit-id crit-id-lg' }, id), h('span', { class: 'muted' }, meta.domain)),
      h('h2', {}, meta.title),
      h(
        'p',
        { class: 'detail-meta' },
        progressTag(content.progress),
        h('span', { class: 'muted small' }, `핵심 칸 ${content.coreTotal}개 중 ${content.coreFilled}개`),
        h('span', { class: 'muted small' }, `안내서 ${meta.page}쪽`),
      ),

      h(
        'section',
        { class: 'fit', 'aria-labelledby': 'fit-title' },
        h('h3', { id: 'fit-title' }, 'A사에서는'),
        h('p', {}, h('span', { class: `fit-tag fit-${fit.tone}` }, fit.label), fit.note ? ` ${fit.note}` : null),
        usage?.page ? h('p', { class: 'small' }, usage.page.reason) : null,
        usage?.steps.length
          ? h(
              'ul',
              { class: 'step-links' },
              usage.steps.map(({ step, flow }) =>
                h(
                  'li',
                  {},
                  h(
                    'button',
                    { type: 'button', class: 'step-link', on: { click: () => actions.openStep(flow.id) } },
                    h('span', { class: 'step-no' }, step),
                    h('span', {}, flow.title),
                    h('span', { class: 'muted' }, model.route(flow)),
                  ),
                ),
              ),
            )
          : null,
        usage
          ? h('button', { type: 'button', class: 'go-link', on: { click: () => actions.showOnFlow(id) } }, '흐름도에서 걸린 구간 보기')
          : null,
      ),

      fit.problems.length
        ? h(
            'div',
            { class: 'problems', role: 'status' },
            h('h3', {}, '확인할 점'),
            h('ul', {}, fit.problems.map((p) => h('li', {}, p))),
          )
        : null,

      SECTIONS.map((section) => {
        const html = content.html[section.key];
        return [
          h('h3', {}, section.heading, section.core ? null : h('span', { class: 'optional' }, '선택')),
          html ? rich(html, { class: 'md' }) : h('p', { class: 'empty-sec' }, '아직 정리하지 않았어요.'),
        ];
      }),

      h('p', { class: 'file-path muted small' }, '정리 파일: ', h('code', {}, content.file)),
      h('p', { class: 'source muted' }, `출처: ${GUIDE_SOURCE} ${meta.page}쪽`),

      h(
        'nav',
        { class: 'pager', 'aria-label': '인증기준 이동' },
        prev
          ? h('button', { type: 'button', on: { click: () => actions.open(prev) } }, `이전: ${prev} ${criterion(prev).title}`)
          : h('span', {}),
        next ? h('button', { type: 'button', on: { click: () => actions.open(next) } }, `다음: ${next} ${criterion(next).title}`) : null,
      ),
    ];
  }

  function renderPanel(): void {
    const focusWasInPanel = document.activeElement instanceof Node && panel.contains(document.activeElement);
    const inner = h('div', { class: 'panel-inner' }, state.selected ? renderDetail(state.selected) : renderGuide());
    inner.querySelector('h2')?.setAttribute('tabindex', '-1');
    panel.replaceChildren(inner);
    panel.scrollTop = 0;
    if (focusWasInPanel) inner.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
  }

  const element = h(
    'div',
    { class: 'view view-criteria' },
    renderHero({
      path: ['isms-p', 'criteria'],
      title: `ISMS-P 인증기준 ${TOTAL_CRITERIA}`,
      body: h(
        'p',
        {},
        '인증기준 안내서(2023.11)의 101개 기준을 하나씩 정리하는 곳이에요. 항목마다 안내서 쪽수, A사 흐름도와의 연결, A사 적용 여부가 함께 나와요.',
      ),
      stats: [
        { label: '정리 완료', value: counts.done, total: TOTAL_CRITERIA, partial: counts.doing },
        { label: '정리 중', value: counts.doing },
        { label: 'A사 흐름도와 연결', value: linkedCount },
        { label: 'A사 미선정', value: fitCount('excluded') },
      ],
    }),
    progressBlock,
    h('div', { class: 'criteria-layout' }, h('div', { class: 'criteria-col' }, toolbar, listSlot), panel),
  );

  return {
    element,
    update(id) {
      state.selected = id;
      renderList();
      renderPanel();
    },
  };
}

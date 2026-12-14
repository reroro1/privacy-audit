import type { CriterionId } from '../data/criteria';
import { h } from '../lib/dom';
import type { CompanyModel } from '../model';
import { progressCounts } from '../content';
import { TOTAL_CRITERIA } from '../data/criteria';
import { createDiagram } from '../render/diagram';
import { renderHero } from '../render/hero';
import { renderPanel } from '../render/panel';
import { renderCriteriaCoverage, renderFlowTable, renderItemPicker } from '../render/sections';
import type { Selection, SelectionKind } from '../state';

export interface FlowActions {
  readonly toggle: (kind: SelectionKind, id: string) => void;
  readonly clear: () => void;
  readonly openCriterion: (id: CriterionId) => void;
}

export interface FlowView {
  readonly element: HTMLElement;
  update(selection: Selection): void;
}

type Origin = 'diagram' | 'picker' | 'panel' | 'below';

export function createFlowView(model: CompanyModel, actions: FlowActions): FlowView {
  const narrow = window.matchMedia('(max-width: 960px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const behavior = (): ScrollBehavior => (reducedMotion.matches ? 'auto' : 'smooth');

  const pickerSlot = h('div', { class: 'picker-slot' });
  const panel = h('aside', { class: 'panel', 'aria-live': 'polite', 'aria-label': '선택한 항목 상세' });
  const tableSlot = h('div');
  const coverageSlot = h('div');

  function choose(origin: Origin) {
    return (kind: SelectionKind, id: string) => {
      actions.toggle(kind, id);
      if (origin === 'below') workspace.scrollIntoView({ behavior: behavior(), block: 'start' });
      if (origin === 'diagram' && narrow.matches) panel.scrollIntoView({ behavior: behavior(), block: 'start' });
    };
  }

  const diagram = createDiagram(model, (flowId) => choose('diagram')('step', flowId));

  const workspace = h(
    'section',
    { class: 'workspace', 'aria-label': '개인정보 흐름도' },
    h(
      'div',
      { class: 'diagram-col' },
      pickerSlot,
      h('div', { class: 'diagram-scroll' }, diagram.element),
      h('p', { class: 'scroll-hint muted small' }, '흐름도는 옆으로 밀어서 볼 수 있어요.'),
      h(
        'p',
        { class: 'legend muted small' },
        h('span', { class: 'legend-no' }, '1'),
        '처리 순서',
        h('span', { class: 'legend-flow', 'aria-hidden': 'true' }),
        '선택한 항목이나 인증기준이 걸린 구간 (화살표 방향으로 이동)',
      ),
    ),
    panel,
  );

  function revealHighlightedFlow(): void {
    const scroller = workspace.querySelector<HTMLElement>('.diagram-scroll');
    const badge = diagram.element.querySelector('.flow.is-on .flow-badge');
    if (!scroller || !badge || scroller.scrollWidth <= scroller.clientWidth) return;
    const box = scroller.getBoundingClientRect();
    const target = badge.getBoundingClientRect();
    scroller.scrollBy({ left: target.left + target.width / 2 - (box.left + box.width / 2), behavior: behavior() });
  }

  const { company } = model;
  const criteriaProgress = progressCounts();
  const element = h(
    'div',
    { class: 'view view-flow' },
    renderHero({
      path: [`company-${company.id}`, 'personal-data-flow'],
      title: `${company.name} 개인정보 흐름`,
      body: [
        h('p', {}, company.summary),
        h(
          'p',
          { class: 'muted' },
          `개인정보 ${model.items.length}개 항목이 ${model.flows.length}개 구간을 지나고, 이 과정에서 인증기준 ${model.usedCriteria.length}개를 확인해요.`,
        ),
      ],
      stats: [
        { label: '개인정보 항목', value: model.items.length },
        { label: '흐름 구간', value: model.flows.length },
        { label: '연결된 인증기준', value: model.usedCriteria.length },
        { label: '인증기준 정리 완료', value: criteriaProgress.done, total: TOTAL_CRITERIA, partial: criteriaProgress.doing },
      ],
    }),
    workspace,
    h(
      'section',
      { class: 'block', 'aria-labelledby': 'table-title' },
      h('h2', { id: 'table-title' }, '개인정보 흐름표'),
      h('p', { class: 'muted' }, '흐름도를 단계별로 펼친 표예요. 행을 누르면 위의 흐름도에서 해당 구간을 보여 줘요.'),
      tableSlot,
    ),
    h(
      'section',
      { class: 'block', 'aria-labelledby': 'coverage-title' },
      h('h2', { id: 'coverage-title' }, '확인하는 인증기준'),
      coverageSlot,
    ),
  );

  return {
    element,
    update(selection) {
      const active = document.activeElement;
      const activeKey = active?.getAttribute('data-key') ?? null;
      const focusWasInPanel = active instanceof Node && panel.contains(active);

      diagram.update(selection);
      revealHighlightedFlow();
      pickerSlot.replaceChildren(renderItemPicker(model, selection, choose('picker')));
      panel.replaceChildren(
        renderPanel(model, selection, { select: choose('panel'), clear: actions.clear, openCriterion: actions.openCriterion }),
      );
      tableSlot.replaceChildren(renderFlowTable(model, selection, choose('below')));
      coverageSlot.replaceChildren(renderCriteriaCoverage(model, selection, choose('below')));

      const same = activeKey ? element.querySelector<HTMLElement>(`[data-key="${CSS.escape(activeKey)}"]`) : null;
      if (same) same.focus({ preventScroll: true });
      else if (focusWasInPanel) panel.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
    },
  };
}

import { criterion, GUIDE_SOURCE, type CriterionId } from '../data/criteria';
import { getContent, PROGRESS_LABEL } from '../content';
import { h, rich, type Children } from '../lib/dom';
import {
  REQUIREMENT_LABEL,
  STAGE_LABEL,
  ZONE_LABEL,
  evidenceLabel,
  type CompanyModel,
} from '../model';
import type { Selection, SelectionKind } from '../state';
import type { FlowStep } from '../types';

type Select = (kind: SelectionKind, id: string) => void;

export interface PanelActions {
  readonly select: Select;
  readonly clear: () => void;
  readonly openCriterion: (id: CriterionId) => void;
}

function itemButtons(model: CompanyModel, ids: readonly string[], select: Select): HTMLElement {
  return h(
    'ul',
    { class: 'chip-list' },
    ids.map((id) => {
      const item = model.item(id);
      if (!item) return null;
      return h('li', {}, h('button', { class: 'chip', type: 'button', on: { click: () => select('item', id) } }, item.label));
    }),
  );
}

function criterionLink(id: CriterionId, select: Select, extra?: Children): HTMLElement {
  return h(
    'button',
    { class: 'crit', type: 'button', on: { click: () => select('criterion', id) } },
    h('span', { class: 'crit-id' }, id),
    h('span', { class: 'crit-title' }, criterion(id).title),
    extra,
  );
}

function stepLink(model: CompanyModel, flow: FlowStep<string, string>, select: Select): HTMLElement {
  return h(
    'button',
    { class: 'step-link', type: 'button', on: { click: () => select('step', flow.id) } },
    h('span', { class: 'step-no' }, model.stepNumber(flow)),
    h('span', {}, flow.title),
    h('span', { class: 'muted' }, model.route(flow)),
  );
}

function renderIntro(model: CompanyModel, { select }: PanelActions): Children {
  return [
    h('h2', {}, '흐름도 보는 법'),
    h(
      'p',
      {},
      '번호를 누르면 그 구간에서 어떤 개인정보가 오가고, 어떤 인증기준을 확인해야 하는지 볼 수 있어요. 위에서 개인정보 항목을 고르면 그 항목이 지나가는 구간이 청록색 점선으로 표시되고, 점선이 흐르는 방향이 데이터가 움직이는 방향이에요.',
    ),
    h('h3', {}, '흐름도 전체에 걸린 인증기준'),
    h(
      'ul',
      { class: 'crit-list' },
      model.company.pageCriteria.map((link) => h('li', {}, criterionLink(link.id, select), h('p', {}, link.reason))),
    ),
    h(
      'p',
      { class: 'muted small intro-note' },
      '구역 사이는 pfSense 방화벽으로 나누고, 증적 중 실습 예정인 것은 가상 환경을 만든 뒤에 채울 항목이에요.',
    ),
  ];
}

function renderStep(model: CompanyModel, flow: FlowStep<string, string>, { select }: PanelActions): Children {
  const step = model.stepNumber(flow);
  const from = model.node(flow.from);
  const to = model.node(flow.to);
  const prev = model.flows[step - 2];
  const next = model.flows[step];

  return [
    h(
      'div',
      { class: 'panel-head' },
      h('span', { class: 'step-no step-no-lg' }, step),
      h('span', { class: 'stage-tag' }, STAGE_LABEL[flow.stage]),
    ),
    h('h2', {}, flow.title),
    h(
      'dl',
      { class: 'facts' },
      h('dt', {}, '구간'),
      h('dd', {}, `${from.label}(${ZONE_LABEL[from.zone]}) → ${to.label}(${ZONE_LABEL[to.zone]})`),
      h('dt', {}, '통신'),
      h('dd', {}, flow.channel),
    ),
    h('p', {}, flow.summary),

    h('h3', {}, '오가는 개인정보'),
    itemButtons(model, flow.data, select),
    flow.removes?.length ? [h('h3', {}, '이 단계에서 파기하는 개인정보'), itemButtons(model, flow.removes, select)] : null,

    h('h3', {}, '확인할 인증기준'),
    h(
      'ul',
      { class: 'crit-list' },
      flow.criteria.map((link) =>
        h(
          'li',
          {},
          criterionLink(link.id, select, h('span', { class: 'crit-where' }, `안내서 ${criterion(link.id).page}쪽`)),
          h('p', {}, link.reason),
        ),
      ),
    ),

    h('h3', {}, '점검 포인트'),
    h('ul', { class: 'checklist' }, flow.checkpoints.map((c) => h('li', {}, c))),

    h('h3', {}, '증적'),
    h(
      'ul',
      { class: 'evidence-list' },
      flow.evidence.map((e) =>
        h(
          'li',
          {},
          h('span', {}, e.label),
          h('span', { class: `tag tag-${e.status === 'collected' ? 'done' : e.kind}` }, evidenceLabel(e)),
        ),
      ),
    ),

    h(
      'nav',
      { class: 'pager', 'aria-label': '단계 이동' },
      prev
        ? h('button', { type: 'button', on: { click: () => select('step', prev.id) } }, `이전: ${step - 1}. ${prev.title}`)
        : h('span', {}),
      next
        ? h('button', { type: 'button', on: { click: () => select('step', next.id) } }, `다음: ${step + 1}. ${next.title}`)
        : null,
    ),
  ];
}

function renderItem(model: CompanyModel, itemId: string, { select }: PanelActions): Children {
  const item = model.item(itemId);
  if (!item) return null;
  const carrying = model.flowsCarrying(itemId);
  const removing = model.flowsRemoving(itemId);

  return [
    h('div', { class: 'panel-head' }, h('span', { class: `req-tag req-${item.requirement}` }, REQUIREMENT_LABEL[item.requirement])),
    h('h2', {}, item.label),
    h(
      'dl',
      { class: 'facts' },
      h('dt', {}, '수집 목적'),
      h('dd', {}, item.purpose),
      h('dt', {}, '보유 기간'),
      h('dd', {}, item.retention),
      h('dt', {}, '보호 조치'),
      h('dd', {}, item.protection),
    ),
    h('h3', {}, `지나가는 구간 ${carrying.length}개`),
    h('ol', { class: 'step-links' }, carrying.map((f) => h('li', {}, stepLink(model, f, select)))),
    removing.length
      ? [h('h3', {}, '파기되는 단계'), h('ol', { class: 'step-links' }, removing.map((f) => h('li', {}, stepLink(model, f, select))))]
      : null,
    h('h3', {}, '관련 인증기준'),
    h('ul', { class: 'crit-list compact' }, model.criteriaForItem(itemId).map((id) => h('li', {}, criterionLink(id, select)))),
  ];
}

function renderCriterion(model: CompanyModel, id: CriterionId, { select, openCriterion }: PanelActions): Children {
  const usage = model.criterionUsage(id);
  if (!usage) return null;
  const meta = criterion(id);
  const content = getContent(id);

  return [
    h('div', { class: 'panel-head' }, h('span', { class: 'crit-id crit-id-lg' }, id), h('span', { class: 'muted' }, meta.domain)),
    h('h2', {}, meta.title),
    h('p', { class: 'muted small' }, `인증기준 안내서 ${meta.page}쪽`),
    usage.page ? h('div', { class: 'callout' }, h('p', {}, h('strong', {}, '흐름도 전체 '), usage.page.reason)) : null,
    usage.steps.length
      ? [
          h('h3', {}, `걸려 있는 단계 ${usage.steps.length}개`),
          h(
            'ul',
            { class: 'usage-list' },
            usage.steps.map(({ flow, link }) => h('li', {}, stepLink(model, flow, select), h('p', {}, link.reason))),
          ),
        ]
      : null,
    content.html.pitfalls
      ? [
          h('h3', {}, '안내서 결함사례에서 볼 것'),
          rich(content.html.pitfalls, { class: 'md md-pitfalls' }),
          h('p', { class: 'source muted' }, `출처: ${GUIDE_SOURCE} ${meta.page}쪽`),
        ]
      : null,
    h(
      'button',
      { class: 'go-link', type: 'button', on: { click: () => openCriterion(id) } },
      `인증기준 탭에서 정리 전체 보기 (${PROGRESS_LABEL[content.progress]})`,
    ),
  ];
}

export function renderPanel(model: CompanyModel, selection: Selection, actions: PanelActions): HTMLElement {
  let body: Children;
  switch (selection.kind) {
    case 'none':
      body = renderIntro(model, actions);
      break;
    case 'step': {
      const flow = model.flow(selection.id);
      body = flow ? renderStep(model, flow, actions) : null;
      break;
    }
    case 'item':
      body = renderItem(model, selection.id, actions);
      break;
    case 'criterion':
      body = renderCriterion(model, selection.id as CriterionId, actions);
      break;
  }

  const inner = h(
    'div',
    { class: 'panel-inner' },
    selection.kind !== 'none'
      ? h('button', { class: 'panel-close', type: 'button', on: { click: actions.clear } }, '선택 해제')
      : null,
    body,
  );
  inner.querySelector('h2')?.setAttribute('tabindex', '-1');
  return inner;
}

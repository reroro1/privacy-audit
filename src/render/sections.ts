import { PARTS, TOTAL_CRITERIA, criterion } from '../data/criteria';
import { h } from '../lib/dom';
import { REQUIREMENT_LABEL, STAGE_LABEL, type CompanyModel } from '../model';
import type { Selection, SelectionKind } from '../state';

type Select = (kind: SelectionKind, id: string) => void;

export function renderItemPicker(model: CompanyModel, selection: Selection, select: Select): HTMLElement {
  return h(
    'div',
    { class: 'picker', role: 'group', 'aria-labelledby': 'picker-label' },
    h('span', { id: 'picker-label', class: 'picker-label' }, '개인정보 항목'),
    h(
      'ul',
      { class: 'chip-list' },
      model.items.map((item) => {
        const pressed = selection.kind === 'item' && selection.id === item.id;
        return h(
          'li',
          {},
          h(
            'button',
            {
              class: 'chip',
              type: 'button',
              'data-key': `item:${item.id}`,
              'aria-pressed': String(pressed),
              on: { click: () => select('item', item.id) },
            },
            item.label,
            item.requirement !== 'required' ? h('span', { class: 'chip-note' }, REQUIREMENT_LABEL[item.requirement]) : null,
          ),
        );
      }),
    ),
  );
}

export function renderFlowTable(model: CompanyModel, selection: Selection, select: Select): HTMLElement {
  return h(
    'div',
    { class: 'table-scroll' },
    h(
      'table',
      { class: 'flow-table' },
      h(
        'thead',
        {},
        h(
          'tr',
          {},
          h('th', { scope: 'col' }, '단계'),
          h('th', { scope: 'col' }, '구간'),
          h('th', { scope: 'col' }, '처리'),
          h('th', { scope: 'col' }, '개인정보 항목'),
          h('th', { scope: 'col' }, '인증기준'),
        ),
      ),
      h(
        'tbody',
        {},
        model.flows.map((flow) => {
          const step = model.stepNumber(flow);
          const current = selection.kind === 'step' && selection.id === flow.id;
          const labels = flow.data.map((id) => model.item(id)?.label ?? id);
          const removed = (flow.removes ?? []).map((id) => model.item(id)?.label ?? id);
          return h(
            'tr',
            { class: current ? 'is-current' : '', on: { click: () => select('step', flow.id) } },
            h(
              'th',
              { scope: 'row' },
              h(
                'button',
                { type: 'button', class: 'row-button', 'data-key': `step:${flow.id}`, 'aria-pressed': String(current) },
                h('span', { class: 'step-no' }, step),
                h('span', { class: 'row-title' }, flow.title),
              ),
            ),
            h('td', {}, model.route(flow)),
            h('td', {}, STAGE_LABEL[flow.stage]),
            h(
              'td',
              {},
              labels.join(', '),
              removed.length ? h('span', { class: 'muted' }, ` (파기: ${removed.join(', ')})`) : null,
            ),
            h('td', { class: 'crit-ids' }, flow.criteria.map((c) => h('span', { class: 'crit-id' }, c.id))),
          );
        }),
      ),
    ),
  );
}

export function renderCriteriaCoverage(model: CompanyModel, selection: Selection, select: Select): HTMLElement {
  const used = model.usedCriteria;
  return h(
    'div',
    { class: 'coverage' },
    h(
      'p',
      { class: 'lead' },
      `ISMS-P 인증기준 ${TOTAL_CRITERIA}개 중 ${used.length}개가 이 흐름에 직접 걸려 있어요. 번호를 누르면 해당 단계가 흐름도에 표시돼요. 1장은 회사 전체에 걸리는 필수 기준이라 흐름도와 직접 연결된 것만 보여요.`,
    ),
    h(
      'div',
      { class: 'coverage-parts' },
      PARTS.map((part) => {
        const inPart = used.filter((u) => criterion(u.id).part === part.part);
        const label = part.optional
          ? `${part.total}개 중 ${inPart.length}개`
          : `${part.total}개 모두 필수, 흐름도와 직접 연결된 것 ${inPart.length}개`;
        return h(
          'section',
          { class: 'coverage-part', 'aria-labelledby': `part-${part.part}` },
          h('h3', { id: `part-${part.part}` }, `${part.part}. ${part.title}`),
          part.optional
            ? h(
                'p',
                { class: 'meter', 'aria-label': label },
                h('span', { class: 'meter-bar' }, h('span', { style: `width:${(inPart.length / part.total) * 100}%` })),
                h('span', { class: 'muted small' }, label),
              )
            : h('p', { class: 'meter muted small' }, label),
          h(
            'ul',
            { class: 'coverage-list' },
            inPart.map((u) => {
              const pressed = selection.kind === 'criterion' && selection.id === u.id;
              const where = u.page ? '흐름도 전체' : `${u.steps.map((s) => s.step).join(', ')}단계`;
              return h(
                'li',
                {},
                h(
                  'button',
                  {
                    class: 'crit',
                    type: 'button',
                    'data-key': `criterion:${u.id}`,
                    'aria-pressed': String(pressed),
                    on: { click: () => select('criterion', u.id) },
                  },
                  h('span', { class: 'crit-id' }, u.id),
                  h('span', { class: 'crit-title' }, criterion(u.id).title),
                  h('span', { class: 'crit-where' }, where),
                ),
              );
            }),
          ),
        );
      }),
    ),
  );
}

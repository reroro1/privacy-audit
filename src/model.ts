import { compareCriterionId, isCriterionId, type CriterionId } from './data/criteria';
import type {
  Company,
  CriterionLink,
  DataItem,
  Evidence,
  FlowStep,
  Requirement,
  Stage,
  SystemNode,
  ZoneId,
} from './types';
import type { Selection } from './state';

export const STAGE_LABEL: Record<Stage, string> = {
  collect: '수집',
  store: '저장',
  use: '이용',
  entrust: '위탁',
  provide: '제공',
  destroy: '파기',
};

export const REQUIREMENT_LABEL: Record<Requirement, string> = {
  required: '필수',
  optional: '선택',
  generated: '이용 중 생성',
};

export const ZONE_LABEL: Record<ZoneId, string> = {
  external: '외부망',
  dmz: 'DMZ',
  internal: '내부망',
  partner: '외부 업체',
};

export function evidenceLabel(evidence: Evidence): string {
  if (evidence.status === 'collected') return '확보';
  return evidence.kind === 'lab' ? '실습 예정' : '문서 작성 예정';
}

export interface CriterionUsage {
  readonly id: CriterionId;
  readonly page: CriterionLink | undefined;
  readonly steps: readonly { readonly step: number; readonly flow: FlowStep<string, string>; readonly link: CriterionLink }[];
}

export class CompanyModel {
  readonly #nodes: ReadonlyMap<string, SystemNode<string>>;
  readonly #items: ReadonlyMap<string, DataItem<string>>;
  readonly #criteria: ReadonlyMap<CriterionId, CriterionUsage>;

  constructor(readonly company: Company) {
    this.#nodes = new Map(company.nodes.map((n) => [n.id, n]));
    this.#items = new Map(company.dataItems.map((d) => [d.id, d]));
    this.#criteria = this.#buildCriteriaUsage();
  }

  get flows(): readonly FlowStep<string, string>[] {
    return this.company.flows;
  }

  get items(): readonly DataItem<string>[] {
    return this.company.dataItems;
  }

  node(id: string): SystemNode<string> {
    const node = this.#nodes.get(id);
    if (!node) throw new Error(`알 수 없는 노드: ${id}`);
    return node;
  }

  item(id: string): DataItem<string> | undefined {
    return this.#items.get(id);
  }

  flow(id: string): FlowStep<string, string> | undefined {
    return this.flows.find((f) => f.id === id);
  }

  stepNumber(flow: FlowStep<string, string>): number {
    return this.flows.indexOf(flow) + 1;
  }

  route(flow: FlowStep<string, string>): string {
    return `${this.node(flow.from).label} → ${this.node(flow.to).label}`;
  }

  flowsCarrying(itemId: string): FlowStep<string, string>[] {
    return this.flows.filter((f) => f.data.includes(itemId));
  }

  flowsRemoving(itemId: string): FlowStep<string, string>[] {
    return this.flows.filter((f) => f.removes?.includes(itemId));
  }

  criterionUsage(id: CriterionId): CriterionUsage | undefined {
    return this.#criteria.get(id);
  }

  get usedCriteria(): readonly CriterionUsage[] {
    return [...this.#criteria.values()].sort((a, b) => compareCriterionId(a.id, b.id));
  }

  criteriaForItem(itemId: string): CriterionId[] {
    const ids = new Set<CriterionId>();
    for (const flow of [...this.flowsCarrying(itemId), ...this.flowsRemoving(itemId)]) {
      for (const link of flow.criteria) ids.add(link.id);
    }
    return [...ids].sort(compareCriterionId);
  }

  isValid(selection: Selection): boolean {
    switch (selection.kind) {
      case 'none':
        return true;
      case 'step':
        return this.flow(selection.id) !== undefined;
      case 'item':
        return this.item(selection.id) !== undefined;
      case 'criterion':
        return isCriterionId(selection.id) && this.#criteria.has(selection.id);
    }
  }

  highlightedFlows(selection: Selection): ReadonlySet<string> {
    switch (selection.kind) {
      case 'none':
        return new Set();
      case 'step':
        return new Set([selection.id]);
      case 'item':
        return new Set(this.flowsCarrying(selection.id).map((f) => f.id));
      case 'criterion': {
        const usage = this.#criteria.get(selection.id as CriterionId);
        if (!usage) return new Set();
        if (usage.page) return new Set(this.flows.map((f) => f.id));
        return new Set(usage.steps.map((s) => s.flow.id));
      }
    }
  }

  #buildCriteriaUsage(): Map<CriterionId, CriterionUsage> {
    const usage = new Map<CriterionId, { page: CriterionLink | undefined; steps: CriterionUsage['steps'][number][] }>();
    const entry = (id: CriterionId) => {
      let found = usage.get(id);
      if (!found) {
        found = { page: undefined, steps: [] };
        usage.set(id, found);
      }
      return found;
    };
    for (const link of this.company.pageCriteria) entry(link.id).page = link;
    this.flows.forEach((flow, index) => {
      for (const link of flow.criteria) entry(link.id).steps.push({ step: index + 1, flow, link });
    });
    return new Map([...usage].map(([id, u]) => [id, { id, page: u.page, steps: u.steps }]));
  }
}

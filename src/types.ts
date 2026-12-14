import type { CriterionId } from './data/criteria';

export type ZoneId = 'external' | 'dmz' | 'internal' | 'partner';

export type Stage = 'collect' | 'store' | 'use' | 'entrust' | 'provide' | 'destroy';

export type Requirement = 'required' | 'optional' | 'generated';

export type EvidenceKind = 'document' | 'lab';
export type EvidenceStatus = 'planned' | 'collected';

export interface Evidence {
  readonly label: string;
  readonly kind: EvidenceKind;
  readonly status: EvidenceStatus;
}

export interface SystemNode<N extends string> {
  readonly id: N;
  readonly label: string;
  readonly detail: string;
  readonly zone: ZoneId;
  readonly at: { readonly x: number; readonly y: number };
}

export interface DataItem<D extends string> {
  readonly id: D;
  readonly label: string;
  readonly requirement: Requirement;
  readonly purpose: string;
  readonly retention: string;
  readonly protection: string;
}

export interface CompanySetting {
  readonly label: string;
  readonly value: string;
}

export interface CriterionLink {
  readonly id: CriterionId;
  readonly reason: string;
}

export interface FlowStep<N extends string, D extends string> {
  readonly id: string;
  readonly title: string;
  readonly from: N;
  readonly to: N;
  readonly stage: Stage;
  readonly channel: string;
  readonly data: readonly D[];
  readonly removes?: readonly D[];
  readonly summary: string;
  readonly criteria: readonly CriterionLink[];
  readonly checkpoints: readonly string[];
  readonly evidence: readonly Evidence[];
}

export interface Company<N extends string = string, D extends string = string> {
  readonly id: string;
  readonly name: string;
  readonly status: 'ready';
  readonly service: string;
  readonly summary: string;
  readonly pageCriteria: readonly CriterionLink[];
  readonly settings: readonly CompanySetting[];
  readonly nodes: readonly SystemNode<N>[];
  readonly dataItems: readonly DataItem<D>[];
  readonly flows: readonly FlowStep<N, D>[];
}

export interface PlannedCompany {
  readonly id: string;
  readonly name: string;
  readonly status: 'planned';
  readonly teaser: string;
}

export type CompanyEntry = Company | PlannedCompany;

export function defineCompany<const N extends string, const D extends string>(company: {
  readonly id: string;
  readonly name: string;
  readonly service: string;
  readonly summary: string;
  readonly pageCriteria: readonly CriterionLink[];
  readonly settings: readonly CompanySetting[];
  readonly nodes: readonly SystemNode<N>[];
  readonly dataItems: readonly DataItem<D>[];
  readonly flows: readonly FlowStep<NoInfer<N>, NoInfer<D>>[];
}): Company<N, D> {
  return { ...company, status: 'ready' };
}

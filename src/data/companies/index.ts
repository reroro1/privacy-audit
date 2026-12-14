import type { CompanyEntry } from '../../types';
import { companyA } from './a';

export const companies: readonly CompanyEntry[] = [
  companyA,
  { id: 'b', name: 'B사', status: 'planned', teaser: 'A사의 고객상담을 맡은 수탁사 관점' },
  { id: 'c', name: 'C사', status: 'planned', teaser: 'A사에서 개인정보를 제공받는 제휴사 관점' },
];

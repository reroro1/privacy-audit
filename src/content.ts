import { Marked } from 'marked';
import { CRITERION_IDS, criterion, isCriterionId, type CriterionId } from './data/criteria';

export const SECTIONS = [
  { key: 'standard', heading: '인증기준', core: true },
  { key: 'checks', heading: '주요 확인사항', core: true },
  { key: 'evidence', heading: '증거자료', core: true },
  { key: 'pitfalls', heading: '결함사례', core: true },
  { key: 'law', heading: '관련 법규', core: false },
  { key: 'note', heading: '설명', core: true },
  { key: 'mine', heading: '내 정리', core: false },
] as const;

export type SectionKey = (typeof SECTIONS)[number]['key'];
export type Progress = 'todo' | 'doing' | 'done';
export type Applicability = '선정' | '미선정';

export const PROGRESS_LABEL: Record<Progress, string> = {
  todo: '정리 전',
  doing: '정리 중',
  done: '정리 완료',
};

const CORE_TOTAL = SECTIONS.filter((s) => s.core).length;

export interface CriterionContent {
  readonly id: CriterionId;
  readonly file: string;
  readonly exists: boolean;
  readonly applicability: Applicability | null;
  readonly reason: string;
  readonly html: Partial<Record<SectionKey, string>>;
  readonly coreFilled: number;
  readonly coreTotal: number;
  readonly progress: Progress;
  readonly problems: readonly string[];
}

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);

const markdown = new Marked({ gfm: true, breaks: false });
markdown.use({ renderer: { html: ({ text }) => escapeHtml(text) } });

const files = import.meta.glob<string>('../content/criteria/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

function splitFrontmatter(text: string): { meta: Map<string, string>; body: string } {
  const meta = new Map<string, string>();
  const match = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(text);
  if (!match) return { meta, body: text };
  for (const line of (match[1] ?? '').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const colon = trimmed.indexOf(':');
    if (colon < 0) continue;
    meta.set(trimmed.slice(0, colon).trim(), trimmed.slice(colon + 1).trim());
  }
  return { meta, body: text.slice(match[0].length) };
}

function splitSections(body: string, problems: string[]): Map<string, string> {
  const sections = new Map<string, string>();
  const parts = body.split(/^##[ \t]+(.+?)[ \t]*$/m);
  if ((parts[0] ?? '').trim()) problems.push('첫 번째 ## 제목 앞에 내용이 있어요. 해당 칸 아래로 옮겨 주세요.');
  for (let i = 1; i < parts.length; i += 2) {
    const heading = (parts[i] ?? '').trim();
    const text = (parts[i + 1] ?? '').trim();
    if (sections.has(heading)) problems.push(`"${heading}" 칸이 두 번 나와요.`);
    sections.set(heading, text);
  }
  return sections;
}

function parse(id: CriterionId, text: string | undefined): CriterionContent {
  const file = `content/criteria/${id}.md`;
  const problems: string[] = [];
  const { meta, body } = splitFrontmatter(text ?? '');
  const raw = splitSections(body, problems);

  const known = new Set<string>(SECTIONS.map((s) => s.heading));
  for (const heading of raw.keys()) {
    if (!known.has(heading)) problems.push(`"${heading}"는 알 수 없는 칸이에요. 정해진 제목(${[...known].join(', ')})을 써 주세요.`);
  }

  const html: Partial<Record<SectionKey, string>> = {};
  let coreFilled = 0;
  for (const section of SECTIONS) {
    const md = raw.get(section.heading) ?? '';
    if (!md) continue;
    html[section.key] = markdown.parse(md, { async: false });
    if (section.core) coreFilled++;
  }

  const status = meta.get('a-status') ?? '';
  const reason = meta.get('a-reason') ?? '';
  let applicability: Applicability | null = null;
  if (status === '선정' || status === '미선정') applicability = status;
  else if (status) problems.push(`a-status에는 "선정" 또는 "미선정"만 쓸 수 있어요. (지금: ${status})`);

  if (applicability === '미선정') {
    if (criterion(id).part === 1) problems.push('1장(관리체계 수립 및 운영)은 모두 필수라 미선정할 수 없어요.');
    if (!reason) problems.push('미선정이면 a-reason에 사유를 적어 주세요.');
  }

  const progress: Progress = coreFilled === 0 ? 'todo' : coreFilled === CORE_TOTAL ? 'done' : 'doing';
  return {
    id,
    file,
    exists: text !== undefined,
    applicability,
    reason,
    html,
    coreFilled,
    coreTotal: CORE_TOTAL,
    progress,
    problems,
  };
}

const byId = new Map<string, string>();
for (const [path, text] of Object.entries(files)) {
  const name = path.slice(path.lastIndexOf('/') + 1).replace(/\.md$/, '');
  if (isCriterionId(name)) byId.set(name, text);
  else if (import.meta.env.DEV) console.warn(`[content] 인증기준 번호가 아닌 파일이에요: ${path}`);
}

const contents = new Map<CriterionId, CriterionContent>(CRITERION_IDS.map((id) => [id, parse(id, byId.get(id))]));

export function getContent(id: CriterionId): CriterionContent {
  const found = contents.get(id);
  if (!found) throw new Error(`인증기준 정리를 찾을 수 없어요: ${id}`);
  return found;
}

export function progressCounts(ids: readonly CriterionId[] = CRITERION_IDS): Record<Progress, number> {
  const counts: Record<Progress, number> = { todo: 0, doing: 0, done: 0 };
  for (const id of ids) counts[getContent(id).progress]++;
  return counts;
}

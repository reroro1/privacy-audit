// 출처: 개인정보보호위원회·과학기술정보통신부, 정보보호 및 개인정보보호 관리체계 인증기준 안내서(2023.11)

export type PartNumber = 1 | 2 | 3;

export interface Part {
  readonly part: PartNumber;
  readonly title: string;
  readonly total: number;
  readonly optional: boolean;
}

export const PARTS = [
  { part: 1, title: '관리체계 수립 및 운영', total: 16, optional: false },
  { part: 2, title: '보호대책 요구사항', total: 64, optional: true },
  { part: 3, title: '개인정보 처리 단계별 요구사항', total: 21, optional: true },
] as const satisfies readonly Part[];

export const TOTAL_CRITERIA = PARTS.reduce((sum, p) => sum + p.total, 0);

export const GUIDE_SOURCE =
  '개인정보보호위원회, 과학기술정보통신부 「정보보호 및 개인정보보호 관리체계 인증기준 안내서」 2023.11.';

export const DOMAINS = {
  '1.1': '관리체계 기반 마련',
  '1.2': '위험 관리',
  '1.3': '관리체계 운영',
  '1.4': '관리체계 점검 및 개선',
  '2.1': '정책, 조직, 자산 관리',
  '2.2': '인적 보안',
  '2.3': '외부자 보안',
  '2.4': '물리 보안',
  '2.5': '인증 및 권한관리',
  '2.6': '접근통제',
  '2.7': '암호화 적용',
  '2.8': '정보시스템 도입 및 개발 보안',
  '2.9': '시스템 및 서비스 운영관리',
  '2.10': '시스템 및 서비스 보안관리',
  '2.11': '사고 예방 및 대응',
  '2.12': '재해 복구',
  '3.1': '개인정보 수집 시 보호조치',
  '3.2': '개인정보 보유 및 이용 시 보호조치',
  '3.3': '개인정보 제공 시 보호조치',
  '3.4': '개인정보 파기 시 보호조치',
  '3.5': '정보주체 권리보호',
} as const;

export type DomainId = keyof typeof DOMAINS;

export const CRITERIA = {
  '1.1.1': { title: '경영진의 참여', page: 10 },
  '1.1.2': { title: '최고책임자의 지정', page: 12 },
  '1.1.3': { title: '조직 구성', page: 15 },
  '1.1.4': { title: '범위 설정', page: 17 },
  '1.1.5': { title: '정책 수립', page: 19 },
  '1.1.6': { title: '자원 할당', page: 22 },
  '1.2.1': { title: '정보자산 식별', page: 24 },
  '1.2.2': { title: '현황 및 흐름분석', page: 26 },
  '1.2.3': { title: '위험 평가', page: 32 },
  '1.2.4': { title: '보호대책 선정', page: 35 },
  '1.3.1': { title: '보호대책 구현', page: 37 },
  '1.3.2': { title: '보호대책 공유', page: 39 },
  '1.3.3': { title: '운영현황 관리', page: 40 },
  '1.4.1': { title: '법적 요구사항 준수 검토', page: 42 },
  '1.4.2': { title: '관리체계 점검', page: 45 },
  '1.4.3': { title: '관리체계 개선', page: 47 },
  '2.1.1': { title: '정책의 유지관리', page: 49 },
  '2.1.2': { title: '조직의 유지관리', page: 52 },
  '2.1.3': { title: '정보자산 관리', page: 54 },
  '2.2.1': { title: '주요 직무자 지정 및 관리', page: 55 },
  '2.2.2': { title: '직무 분리', page: 57 },
  '2.2.3': { title: '보안 서약', page: 59 },
  '2.2.4': { title: '인식제고 및 교육훈련', page: 61 },
  '2.2.5': { title: '퇴직 및 직무변경 관리', page: 64 },
  '2.2.6': { title: '보안 위반 시 조치', page: 66 },
  '2.3.1': { title: '외부자 현황 관리', page: 67 },
  '2.3.2': { title: '외부자 계약 시 보안', page: 69 },
  '2.3.3': { title: '외부자 보안 이행 관리', page: 71 },
  '2.3.4': { title: '외부자 계약 변경 및 만료 시 보안', page: 73 },
  '2.4.1': { title: '보호구역 지정', page: 75 },
  '2.4.2': { title: '출입통제', page: 77 },
  '2.4.3': { title: '정보시스템 보호', page: 79 },
  '2.4.4': { title: '보호설비 운영', page: 80 },
  '2.4.5': { title: '보호구역 내 작업', page: 82 },
  '2.4.6': { title: '반출입 기기 통제', page: 83 },
  '2.4.7': { title: '업무환경 보안', page: 85 },
  '2.5.1': { title: '사용자 계정 관리', page: 87 },
  '2.5.2': { title: '사용자 식별', page: 89 },
  '2.5.3': { title: '사용자 인증', page: 91 },
  '2.5.4': { title: '비밀번호 관리', page: 94 },
  '2.5.5': { title: '특수 계정 및 권한 관리', page: 96 },
  '2.5.6': { title: '접근권한 검토', page: 98 },
  '2.6.1': { title: '네트워크 접근', page: 100 },
  '2.6.2': { title: '정보시스템 접근', page: 103 },
  '2.6.3': { title: '응용프로그램 접근', page: 105 },
  '2.6.4': { title: '데이터베이스 접근', page: 108 },
  '2.6.5': { title: '무선 네트워크 접근', page: 110 },
  '2.6.6': { title: '원격접근 통제', page: 112 },
  '2.6.7': { title: '인터넷 접속 통제', page: 115 },
  '2.7.1': { title: '암호정책 적용', page: 117 },
  '2.7.2': { title: '암호키 관리', page: 120 },
  '2.8.1': { title: '보안 요구사항 정의', page: 122 },
  '2.8.2': { title: '보안 요구사항 검토 및 시험', page: 124 },
  '2.8.3': { title: '시험과 운영 환경 분리', page: 128 },
  '2.8.4': { title: '시험 데이터 보안', page: 129 },
  '2.8.5': { title: '소스 프로그램 관리', page: 130 },
  '2.8.6': { title: '운영환경 이관', page: 132 },
  '2.9.1': { title: '변경관리', page: 134 },
  '2.9.2': { title: '성능 및 장애관리', page: 136 },
  '2.9.3': { title: '백업 및 복구관리', page: 138 },
  '2.9.4': { title: '로그 및 접속기록 관리', page: 140 },
  '2.9.5': { title: '로그 및 접속기록 점검', page: 143 },
  '2.9.6': { title: '시간 동기화', page: 145 },
  '2.9.7': { title: '정보자산의 재사용 및 폐기', page: 146 },
  '2.10.1': { title: '보안시스템 운영', page: 148 },
  '2.10.2': { title: '클라우드 보안', page: 151 },
  '2.10.3': { title: '공개서버 보안', page: 155 },
  '2.10.4': { title: '전자거래 및 핀테크 보안', page: 157 },
  '2.10.5': { title: '정보전송 보안', page: 159 },
  '2.10.6': { title: '업무용 단말기기 보안', page: 161 },
  '2.10.7': { title: '보조저장매체 관리', page: 164 },
  '2.10.8': { title: '패치관리', page: 166 },
  '2.10.9': { title: '악성코드 통제', page: 168 },
  '2.11.1': { title: '사고 예방 및 대응체계 구축', page: 170 },
  '2.11.2': { title: '취약점 점검 및 조치', page: 173 },
  '2.11.3': { title: '이상행위 분석 및 모니터링', page: 175 },
  '2.11.4': { title: '사고 대응 훈련 및 개선', page: 177 },
  '2.11.5': { title: '사고 대응 및 복구', page: 178 },
  '2.12.1': { title: '재해·재난 대비 안전조치', page: 181 },
  '2.12.2': { title: '재해 복구 시험 및 개선', page: 184 },
  '3.1.1': { title: '개인정보 수집·이용', page: 186 },
  '3.1.2': { title: '개인정보 수집 제한', page: 192 },
  '3.1.3': { title: '주민등록번호 처리 제한', page: 194 },
  '3.1.4': { title: '민감정보 및 고유식별정보의 처리 제한', page: 197 },
  '3.1.5': { title: '개인정보 간접수집', page: 199 },
  '3.1.6': { title: '영상정보처리기기 설치·운영', page: 203 },
  '3.1.7': { title: '마케팅 목적의 개인정보 수집·이용', page: 208 },
  '3.2.1': { title: '개인정보 현황관리', page: 212 },
  '3.2.2': { title: '개인정보 품질보장', page: 215 },
  '3.2.3': { title: '이용자 단말기 접근 보호', page: 217 },
  '3.2.4': { title: '개인정보 목적 외 이용 및 제공', page: 219 },
  '3.2.5': { title: '가명정보 처리', page: 223 },
  '3.3.1': { title: '개인정보 제3자 제공', page: 228 },
  '3.3.2': { title: '개인정보 처리 업무 위탁', page: 233 },
  '3.3.3': { title: '영업의 양도 등에 따른 개인정보 이전', page: 235 },
  '3.3.4': { title: '개인정보 국외이전', page: 237 },
  '3.4.1': { title: '개인정보 파기', page: 240 },
  '3.4.2': { title: '처리목적 달성 후 보유 시 조치', page: 243 },
  '3.5.1': { title: '개인정보 처리방침 공개', page: 245 },
  '3.5.2': { title: '정보주체 권리보장', page: 248 },
  '3.5.3': { title: '정보주체에 대한 통지', page: 254 },
} as const satisfies Record<string, { readonly title: string; readonly page: number }>;

export type CriterionId = keyof typeof CRITERIA;

export const CRITERION_IDS = Object.keys(CRITERIA) as CriterionId[];

export interface CriterionMeta {
  readonly id: CriterionId;
  readonly part: PartNumber;
  readonly domainId: DomainId;
  readonly domain: string;
  readonly title: string;
  readonly page: number;
}

export function isCriterionId(value: string): value is CriterionId {
  return Object.hasOwn(CRITERIA, value);
}

export function criterion(id: CriterionId): CriterionMeta {
  const domainId = id.slice(0, id.lastIndexOf('.')) as DomainId;
  return {
    id,
    part: Number(id[0]) as PartNumber,
    domainId,
    domain: `${domainId} ${DOMAINS[domainId]}`,
    title: CRITERIA[id].title,
    page: CRITERIA[id].page,
  };
}

export function compareCriterionId(a: string, b: string): number {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

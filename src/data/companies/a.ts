import { defineCompany } from '../../types';

export const companyA = defineCompany({
  id: 'a',
  name: 'A사',
  service: '간편송금',
  summary:
    '개인 간 간편송금 서비스를 운영하는 가상의 핀테크 회사예요. 회원은 약 12만 명이고, 실제 기업이나 인물과는 관계없어요.',

  settings: [
    { label: '서버 위치', value: '사내 서버실 (보호구역으로 지정)' },
    { label: '무선랜', value: '사용함. 인터넷만 쓸 수 있고 업무망에는 접속할 수 없음' },
    { label: '망분리', value: '업무망과 인터넷망을 분리함' },
    { label: 'CCTV', value: '사무실 안에는 없음. 엘리베이터와 복도 CCTV는 건물 관리회사가 운영' },
    { label: '가명정보', value: '처리하지 않음. 내부 관리계획에 처리 절차만 마련' },
    { label: '클라우드', value: '백업 보관용으로 AWS 서울 리전 사용' },
    { label: '국외 이전', value: '없음' },
    { label: '주민등록번호', value: '처리 여부 확인 필요' },
  ],

  pageCriteria: [
    {
      id: '1.1.4',
      reason:
        '이 흐름도에 그린 시스템과 구간이 곧 A사 인증 범위예요. 범위 정의서에 넣은 것과 흐름도가 서로 맞아야 해요.',
    },
    {
      id: '1.2.1',
      reason: '흐름도의 서버, DB, PC가 식별해야 할 정보자산이에요. 자산 목록에 빠진 것이 없는지 흐름도와 맞춰 봐요.',
    },
    {
      id: '1.2.2',
      reason:
        '이 흐름도와 아래 흐름표가 안내서에서 증거자료로 드는 개인정보 흐름도·흐름표에 해당해요. 실제 흐름과 다르거나 바뀐 흐름을 반영하지 않으면 그 자체로 결함이 돼요.',
    },
  ],

  nodes: [
    { id: 'customer', label: '고객', detail: '웹 브라우저, 모바일 앱', zone: 'external', at: { x: 90, y: 220 } },
    { id: 'web', label: '웹 서버', detail: 'Rocky Linux, Nginx', zone: 'dmz', at: { x: 286, y: 220 } },
    { id: 'admin', label: '관리자 PC', detail: 'Windows, 개인정보취급자', zone: 'internal', at: { x: 552, y: 86 } },
    { id: 'db', label: '회원 DB', detail: 'Rocky Linux, MariaDB', zone: 'internal', at: { x: 552, y: 220 } },
    { id: 'archive', label: '분리 보관 DB', detail: '탈퇴 회원 거래내역', zone: 'internal', at: { x: 552, y: 354 } },
    { id: 'companyB', label: 'B사', detail: '고객상담 수탁사', zone: 'partner', at: { x: 828, y: 130 } },
    { id: 'companyC', label: 'C사', detail: '제휴 보험사', zone: 'partner', at: { x: 828, y: 310 } },
  ],

  dataItems: [
    {
      id: 'name',
      label: '이름',
      requirement: 'required',
      purpose: '회원 식별, 계좌 예금주 확인',
      retention: '회원 탈퇴 시까지',
      protection: '조회 화면에서 일부를 가려서 표시',
    },
    {
      id: 'phone',
      label: '휴대폰번호',
      requirement: 'required',
      purpose: '본인확인, 송금 알림 발송',
      retention: '회원 탈퇴 시까지',
      protection: '조회 화면에서 가운데 자리를 가려서 표시',
    },
    {
      id: 'email',
      label: '이메일',
      requirement: 'required',
      purpose: '로그인 아이디, 서비스 공지',
      retention: '회원 탈퇴 시까지',
      protection: '암호화 대상인지 내부 암호정책에서 정해야 함',
    },
    {
      id: 'password',
      label: '비밀번호',
      requirement: 'required',
      purpose: '로그인 인증',
      retention: '회원 탈퇴 시까지',
      protection: '안전한 일방향 암호화(해시)로 저장, 관리자도 원문 확인 불가',
    },
    {
      id: 'birth',
      label: '생년월일',
      requirement: 'required',
      purpose: '만 14세 미만 가입 제한 확인',
      retention: '회원 탈퇴 시까지',
      protection: '나이 확인에 실제로 쓰는지, 꼭 필요한 항목인지 따져 볼 대상',
    },
    {
      id: 'account',
      label: '계좌번호',
      requirement: 'required',
      purpose: '송금에 쓸 본인 계좌 연결',
      retention: '회원 탈퇴 시까지',
      protection: '암호화해서 저장, 조회 화면에서 일부를 가려서 표시',
    },
    {
      id: 'marketing',
      label: '마케팅 수신 동의',
      requirement: 'optional',
      purpose: '이벤트 안내, 제휴 보험 상품 안내(C사 제공)',
      retention: '동의 철회 또는 탈퇴 시까지',
      protection: '동의 일시와 철회 이력을 저장하고, 2년마다 수신 동의 여부를 확인',
    },
    {
      id: 'transaction',
      label: '송금 거래내역',
      requirement: 'generated',
      purpose: '송금 처리, 고객 상담, 분쟁 대응',
      retention: '탈퇴 후에도 전자금융거래법에 따른 기간 동안 보존',
      protection: '탈퇴 시 보존 의무가 있는 항목만 남겨 분리 보관 DB로 이관',
    },
  ],

  flows: [
    {
      id: 'signup',
      title: '회원가입',
      from: 'customer',
      to: 'web',
      stage: 'collect',
      channel: 'HTTPS (TLS 1.2 이상)',
      data: ['name', 'phone', 'email', 'password', 'birth', 'marketing'],
      summary:
        '고객이 회원가입 화면에서 기본 정보를 입력해요. 필수 항목과 마케팅 수신 같은 선택 항목을 한 화면에서 받기 때문에, 항목마다 어떤 근거로 받는지와 동의를 어떻게 나눠 받는지가 핵심이에요.',
      criteria: [
        {
          id: '3.1.1',
          reason:
            '항목마다 동의를 받을지, 계약 이행처럼 동의 없이 처리할 근거로 받을지 정했는지 봐요. 동의를 받는다면 목적, 항목, 보유기간, 거부 권리와 불이익을 알려야 하고, 만 14세 미만이면 법정대리인 동의가 필요해요.',
        },
        { id: '3.1.2', reason: '서비스에 꼭 필요한 최소한의 정보만 받는지, 선택 항목을 거부해도 가입할 수 있는지 봐요.' },
        { id: '3.1.7', reason: '마케팅 수신 동의를 다른 동의와 구분해서 받고, 목적을 구체적으로 알리는지 봐요.' },
        { id: '2.10.3', reason: '외부에 공개된 웹 서버라서 서버 보안 설정과 개인정보 노출 여부를 봐요.' },
        { id: '2.7.1', reason: '입력한 개인정보와 비밀번호가 전송 구간에서 암호화되는지 봐요.' },
      ],
      checkpoints: [
        '입력 화면에서 항목마다 필수와 선택이 구분돼 있는가?',
        '선택 항목에 동의하지 않아도 가입할 수 있는가?',
        '동의를 받는 항목은 목적, 항목, 보유기간, 거부 권리와 불이익을 모두 알리고, 항목을 "~ 등"으로 뭉뚱그리지 않았는가?',
        '동의 없이 처리하는 항목이 있다면 그 항목과 법적 근거를 처리방침에 따로 공개했는가?',
        '생년월일로 만 14세 미만 가입을 실제로 막고 있는가? 나이 확인만 필요하다면 생년월일 전체가 꼭 필요한가?',
        '마케팅 수신 동의가 기본으로 체크돼 있지 않은가?',
        'HTTP로 접속하면 HTTPS로 넘어가고, 오래된 TLS 버전은 막혀 있는가?',
      ],
      evidence: [
        { label: '회원가입 화면 (온라인 개인정보 수집 양식)', kind: 'document', status: 'planned' },
        { label: '개인정보 수집 동의 기록', kind: 'document', status: 'planned' },
        { label: '개인정보 처리방침', kind: 'document', status: 'planned' },
        { label: 'Nginx TLS 설정과 접속 테스트 결과', kind: 'lab', status: 'planned' },
      ],
    },
    {
      id: 'link-account',
      title: '계좌 등록',
      from: 'customer',
      to: 'web',
      stage: 'collect',
      channel: 'HTTPS (TLS 1.2 이상)',
      data: ['name', 'account'],
      summary:
        '송금을 쓰려면 본인 명의 계좌를 연결해야 해요. 예금주 이름과 계좌번호를 받아 본인 계좌인지 확인해요. 간편송금의 핵심 기능이라 핀테크 보안 기준도 같이 봐요.',
      criteria: [
        { id: '3.1.1', reason: '계좌번호 수집이 가입 때 알린 범위에 들어 있는지, 아니면 이 시점에 따로 알리고 받는지 봐요.' },
        { id: '2.10.4', reason: '핀테크 서비스라서 계좌 연결 과정에 본인 확인, 암호화 같은 보호대책이 있는지 봐요.' },
        {
          id: '2.7.1',
          reason: '계좌번호를 보낼 때와 저장할 때 암호화하는지 봐요. 안내서에는 이용자 계좌번호를 암호화 없이 저장한 것이 결함사례로 나와요.',
        },
      ],
      checkpoints: [
        '계좌번호를 왜 받고 언제까지 보관하는지 고객이 알 수 있게 안내하는가?',
        '본인 명의 계좌인지 확인하는 절차가 있는가?',
        '계좌번호가 주소창(URL)이나 웹 서버 로그에 남지 않는가?',
        '은행 같은 외부 시스템과 연계한다면 그 구간의 암호화와 보안성 검토를 했는가?',
      ],
      evidence: [
        { label: '계좌 등록 화면과 안내 문구', kind: 'document', status: 'planned' },
        { label: '전자거래 및 핀테크 서비스 보호대책', kind: 'document', status: 'planned' },
        { label: '웹 서버 로그의 계좌번호 노출 여부 확인 결과', kind: 'lab', status: 'planned' },
      ],
    },
    {
      id: 'store',
      title: '회원 DB 저장',
      from: 'web',
      to: 'db',
      stage: 'store',
      channel: 'MariaDB 3306 (DMZ에서 내부망으로)',
      data: ['name', 'phone', 'email', 'password', 'birth', 'account', 'marketing', 'transaction'],
      summary:
        '웹 서버가 받은 정보를 내부망의 회원 DB에 저장해요. DMZ에서 내부망으로 들어가는 유일한 길이라 방화벽 정책과 DB 계정 권한을 같이 봐야 해요. 송금할 때 생기는 거래내역도 이 DB에 쌓여요.',
      criteria: [
        { id: '2.6.1', reason: '개인정보를 가진 DB 서버를 사설 IP의 내부망에 두고, DMZ에서는 필요한 포트만 열어 두었는지 봐요.' },
        { id: '2.6.4', reason: '웹 애플리케이션용 DB 계정과 사람이 쓰는 계정을 나누고, 필요한 테이블에만 권한을 주는지 봐요.' },
        { id: '2.7.1', reason: '비밀번호는 안전한 일방향 암호화로, 계좌번호는 암호화해서 저장하는지 봐요.' },
        { id: '3.2.1', reason: '어떤 개인정보를 얼마나, 어떤 목적으로, 언제까지 보관하는지 현황으로 관리하는지 봐요.' },
      ],
      checkpoints: [
        '방화벽에서 웹 서버 → DB 서버는 3306 포트만 허용하고 나머지는 막혀 있는가?',
        'DB 서버가 사설 IP를 쓰고, 외부망에서 바로 들어오는 경로가 없는가?',
        '웹 애플리케이션용 DB 계정을 사람이 같이 쓰지 않고, 관리자 권한(root)도 쓰지 않는가?',
        '비밀번호 해시에 MD5 같은 안전하지 않은 알고리즘을 쓰지 않는가?',
        'DB 접속 비밀번호가 웹 서버 설정 파일이나 소스코드에 평문으로 들어 있지 않은가?',
      ],
      evidence: [
        { label: 'pfSense 방화벽 정책표', kind: 'lab', status: 'planned' },
        { label: 'DMZ → 내부망 접근 차단 확인 결과', kind: 'lab', status: 'planned' },
        { label: 'DB 접속자 계정·권한 목록', kind: 'lab', status: 'planned' },
        { label: '데이터베이스 현황 (테이블, 컬럼)', kind: 'lab', status: 'planned' },
        { label: '암호통제 정책과 암호화 적용현황', kind: 'document', status: 'planned' },
        { label: '개인정보 현황표', kind: 'document', status: 'planned' },
      ],
    },
    {
      id: 'admin-view',
      title: '관리자 조회',
      from: 'db',
      to: 'admin',
      stage: 'use',
      channel: '관리자 페이지 (내부망)',
      data: ['name', 'phone', 'email', 'account', 'transaction'],
      summary:
        '개인정보취급자가 관리자 PC로 회원 정보와 거래내역을 조회해요. 누가 언제 누구의 정보를 봤는지가 기록으로 남고, 그 기록을 다시 점검해야 하는 구간이에요.',
      criteria: [
        { id: '2.5.1', reason: '개인정보취급자 계정을 승인 절차를 거쳐 사람마다 발급하고, 업무에 필요한 최소 권한만 주는지 봐요.' },
        { id: '2.6.4', reason: 'DB에 직접 접속할 수 있는 사람과 PC를 정해 두고, 나머지는 관리자 페이지를 통해서만 접근하게 하는지 봐요.' },
        { id: '2.9.4', reason: '접속기록에 계정, 접속 일시, 접속지 IP, 처리한 정보주체, 수행업무가 남고 법령에서 정한 기간만큼 보관되는지 봐요.' },
        { id: '2.9.5', reason: '접속기록을 월 1회 이상 점검하고, 이상한 조회나 대량 다운로드를 확인하는지 봐요.' },
        { id: '2.10.6', reason: '관리자 PC에 공유폴더 제한 같은 보안 설정이 적용되고 주기적으로 점검되는지 봐요.' },
      ],
      checkpoints: [
        '계정 발급과 권한 변경이 신청과 승인 기록으로 남는가?',
        '공용 관리자 계정이 없고, 휴가나 출장 때 계정을 빌려주지 않는가?',
        '조회 화면에서 계좌번호와 휴대폰번호 일부가 가려져 보이는가?',
        '접속기록에 처리한 정보주체와 수행업무(조회, 변경, 다운로드 등)까지 남는가?',
        '회원이 5만 명을 넘으니 접속기록을 2년 이상 보관하는가?',
        '접속기록을 월 1회 이상 점검하고, 대량 다운로드는 사유를 확인하는가?',
      ],
      evidence: [
        { label: '사용자 계정 및 권한 관리대장', kind: 'document', status: 'planned' },
        { label: '개인정보취급자 목록', kind: 'document', status: 'planned' },
        { label: '개인정보 접속기록 내역', kind: 'lab', status: 'planned' },
        { label: '개인정보 접속기록 점검 내역', kind: 'document', status: 'planned' },
        { label: '업무용 단말기 보안설정', kind: 'lab', status: 'planned' },
      ],
    },
    {
      id: 'outsourcing',
      title: '고객상담 위탁',
      from: 'db',
      to: 'companyB',
      stage: 'entrust',
      channel: 'SSL-VPN으로 상담 시스템 접속',
      data: ['name', 'phone', 'transaction'],
      summary:
        'B사 상담원이 A사 상담 시스템에 원격으로 접속해 고객 문의를 처리해요. B사가 개인정보를 자기 목적으로 가져가는 게 아니라 A사 업무를 대신 처리하는 위탁이라서, 제3자 제공과는 다르게 다뤄요.',
      criteria: [
        { id: '3.3.2', reason: '위탁 업무와 수탁사(B사)를 처리방침에 공개하고, 바뀌면 바로 반영하는지 봐요.' },
        { id: '2.3.2', reason: '위탁 계약서에 법령이 요구하는 항목과 상담 업무에 맞는 보안 요구사항이 들어 있는지 봐요.' },
        { id: '2.3.3', reason: 'B사가 보안을 지키는지 직접 점검하고 교육했는지 확인하며, 재위탁하려면 A사 동의를 받게 하는지 봐요.' },
        { id: '2.6.6', reason: 'B사의 원격접속을 승인된 사람, 정해진 기간, 필요한 시스템으로만 제한하는지 봐요.' },
      ],
      checkpoints: [
        '처리방침에 B사와 위탁 업무 내용이 빠짐없이 적혀 있는가?',
        '위탁 계약서에 목적 외 처리 금지, 기술적·관리적 보호조치, 재위탁 제한, 관리·감독, 손해배상 같은 내용이 들어 있는가?',
        'B사가 보낸 자체 점검 결과만 받지 않고, 실제로 점검하고 교육 참석까지 확인하는가?',
        'SSL-VPN 계정을 승인과 사용 기간을 정해서 발급하고, 상담 시스템 말고 다른 구간에는 접근할 수 없는가?',
      ],
      evidence: [
        { label: '개인정보 처리 위탁 계약서', kind: 'document', status: 'planned' },
        { label: '수탁자 보안점검 결과와 교육 내역', kind: 'document', status: 'planned' },
        { label: 'VPN 계정 목록과 접근제어 정책', kind: 'lab', status: 'planned' },
      ],
    },
    {
      id: 'third-party',
      title: '제휴사 제공',
      from: 'db',
      to: 'companyC',
      stage: 'provide',
      channel: 'SFTP, 월 1회 파일 전송',
      data: ['name', 'phone', 'marketing'],
      summary:
        '제휴 보험 상품 안내에 동의한 회원의 이름과 휴대폰번호만 C사에 넘겨요. C사가 자기 목적으로 쓰는 제3자 제공이라서, 제공 동의를 따로 받았는지가 출발점이에요.',
      criteria: [
        { id: '3.3.1', reason: '제공받는 자, 목적, 항목, 보유기간, 거부 권리를 알리고 따로 동의를 받았는지, 제공 내역을 기록하는지 봐요.' },
        { id: '3.1.7', reason: '마케팅 목적 제공이라 동의한 회원만 추려서 넘기고, 철회한 회원은 바로 빼는지 봐요.' },
        { id: '2.10.5', reason: 'C사와 파일을 주고받는 방식, 암호화, 담당자, 법적 근거를 협약으로 정하고 관리하는지 봐요.' },
      ],
      checkpoints: [
        '제공 동의가 다른 동의와 나뉘어 있고, 동의하지 않아도 가입과 서비스 이용이 되는가?',
        '제공받는 자를 "C사 등"처럼 뭉뚱그리지 않고 특정했는가?',
        '전송 직전에 동의 여부를 다시 확인해서, 동의하지 않았거나 철회한 회원이 섞이지 않는가?',
        '동의받은 항목(이름, 휴대폰번호)만 나가고, 전송 파일은 암호화되는가?',
        '언제, 누구의 정보를, 무엇을 보냈는지 제공 내역이 남는가?',
      ],
      evidence: [
        { label: '개인정보 제3자 제공 동의 화면', kind: 'document', status: 'planned' },
        { label: '제3자 제공 내역', kind: 'document', status: 'planned' },
        { label: '정보전송 협약서', kind: 'document', status: 'planned' },
        { label: 'SFTP 전송 설정과 전송 기록', kind: 'lab', status: 'planned' },
      ],
    },
    {
      id: 'withdraw',
      title: '탈퇴와 파기',
      from: 'db',
      to: 'archive',
      stage: 'destroy',
      channel: '탈퇴 처리 배치 (내부망)',
      data: ['transaction'],
      removes: ['name', 'phone', 'email', 'password', 'birth', 'account', 'marketing'],
      summary:
        '회원이 탈퇴하면 개인정보는 바로 파기해요. 다만 송금 거래내역은 전자금융거래법에 따라 일정 기간 보존해야 해서, 보존 의무가 있는 항목만 남겨 분리 보관 DB로 옮겨요.',
      criteria: [
        { id: '3.4.1', reason: '탈퇴하면 지체 없이, 복구할 수 없게 파기하고 파기 기록을 남기는지 봐요. 백업이나 연계 시스템의 복제본도 대상이에요.' },
        { id: '3.4.2', reason: '법령 때문에 남기는 거래내역을 다른 정보와 분리해 두고, 접근권한을 최소 인원으로 제한하는지 봐요.' },
      ],
      checkpoints: [
        '탈퇴 회원 정보를 Flag 값만 바꿔 같은 테이블에 남겨 두지 않는가?',
        '분리 보관 DB는 별도 권한이 있는 사람만 조회할 수 있는가?',
        '보존 의무가 있는 거래내역만 남기고, 선택 정보 같은 나머지는 파기하는가?',
        '회원 DB뿐 아니라 백업과 연계 시스템의 복제본도 파기하는가?',
        '보존 기간이 끝난 거래내역을 파기하고 파기관리대장에 기록하는가?',
      ],
      evidence: [
        { label: '개인정보 보유기간 및 파기 관련 규정', kind: 'document', status: 'planned' },
        { label: '개인정보 파기관리대장', kind: 'document', status: 'planned' },
        { label: '분리 데이터베이스 현황과 접근권한', kind: 'lab', status: 'planned' },
      ],
    },
  ],
});

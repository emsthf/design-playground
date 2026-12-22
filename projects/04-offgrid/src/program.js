export const dates = ['09.11 SAT', '09.12 SUN']
export const stages = ['GRID', 'WAVE']
export const lineup = [
  [
    'YURA NOISE',
    '유라 노이즈',
    'KR',
    'PUNK ROCK',
    0,
    0,
    '20:30',
    '22:00',
    '피드백이 길게 울리고 유라의 첫 마디가 들리면 무대 앞에 둥근 빈자리가 생긴다. 데뷔 EP의 첫 곡부터 미발표곡까지, 토요일 밤을 닫는 90분.',
  ],
  [
    'PHASE 88',
    '페이즈 88',
    'FR',
    'ELECTRO',
    1,
    0,
    '20:30',
    '22:00',
    '드럼 머신 두 대와 낡은 샘플러로 파리 지하 클럽을 흔들던 듀오. 이번 무대에서는 서울 곳곳에서 채집한 소리를 첫 트랙에 섞어 들려준다.',
  ],
  [
    'KAYA VEIL',
    '카야 베일',
    'UK',
    'ALT R&B',
    0,
    1,
    '19:45',
    '21:00',
    '브리스틀에서 자란 카야는 자신의 목소리를 여러 번 겹쳐 즉석에서 합창을 만든다. 강바람을 타고 퍼지는 낮은 베이스 위로 한 음씩 쌓이는 목소리를 따라가 보자.',
  ],
  [
    'TOKYO STATIC',
    '도쿄 스태틱',
    'JP',
    'INDIE ROCK',
    1,
    1,
    '19:45',
    '21:00',
    '기타와 베이스, 드럼 세 대의 앰프를 통과한 도쿄의 밤. 멤버들이 한 소절씩 번갈아 부르는 마지막 곡은 관객의 목소리로 완성된다.',
  ],
  [
    'K-VOID',
    '케이보이드',
    'KR',
    'HIP HOP',
    1,
    0,
    '18:00',
    '19:00',
    '정교하게 잘라낸 한국어 랩과 비틀린 브레이크 비트. 이번에는 라이브 드러머와 함께 데뷔 믹스테이프를 처음부터 끝까지 달린다.',
  ],
  [
    'LUX RIOT',
    '럭스 라이엇',
    'AU',
    'ART POP',
    0,
    0,
    '18:00',
    '19:00',
    '호주의 작은 해안 도시에서 출발한 싱어송라이터. 목소리와 신시사이저만으로 시작한 공연은 후반부에 네 명의 밴드가 합류하며 폭발한다.',
  ],
  [
    'BAD SIGNAL',
    '배드 시그널',
    'UK',
    'GARAGE ROCK',
    0,
    1,
    '17:15',
    '18:15',
    '커다란 앰프와 줄이 세 번이나 끊어진 기타 한 대. 맨체스터 차고에서 시작된 두 마디짜리 리프를 끝까지 밀어붙인다.',
  ],
  [
    'LOW UNIT',
    '로우 유닛',
    'DE',
    'TECHNO',
    1,
    1,
    '17:15',
    '18:15',
    '베를린의 새벽을 압축한 하드웨어 라이브 세트. 매 공연마다 다른 패턴으로 이어지는 킥과 금속성 퍼커션에 귀 기울여 보자.',
  ],
  [
    'SILT CLUB',
    '실트 클럽',
    'KR',
    'POST PUNK',
    0,
    0,
    '15:00',
    '16:00',
    '성수동 연습실에서 만난 두 사람. 까슬한 베이스와 짧은 문장을 주고받는 보컬로 페스티벌의 첫 무대를 연다.',
  ],
  [
    'DRUM SPILL',
    '드럼 스필',
    'US',
    'BREAKBEAT',
    1,
    0,
    '15:00',
    '16:00',
    '라이브 드럼에 직접 녹음한 루프를 얹는다. 리듬 하나가 수십 개의 조각으로 흩어졌다가 다시 모이는 과정을 무대 위에서 보여준다.',
  ],
  [
    'NIKA FM',
    '니카 에프엠',
    'NL',
    'HOUSE',
    1,
    1,
    '16:00',
    '17:00',
    '암스테르담의 작은 라디오 스튜디오에서 이어진 하우스 셀렉션. 오래된 디스코 레코드 사이에 자신의 새 트랙을 숨겨 두었다.',
  ],
  [
    'NOONLAKE',
    '눈레이크',
    'KR',
    'DREAM POP',
    0,
    1,
    '16:00',
    '17:00',
    '기타의 잔향과 속삭이는 목소리로 강가의 오후를 채우는 서울의 뮤지션. 테이프에 녹음한 파도 소리로 첫 곡의 박자를 잡는다.',
  ],
].map(([name, ko, country, genre, day, stage, start, end, story], id) => ({
  id,
  name,
  ko,
  country,
  genre,
  day,
  stage,
  start,
  end,
  story,
}))
export const minutes = (s) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3))
export const clashes = (a, b) => a.id !== b.id && a.day === b.day && a.start < b.end && b.start < a.end
export const ordered = (ids) =>
  lineup.filter((a) => ids.has(a.id)).sort((a, b) => a.day - b.day || a.start.localeCompare(b.start))
// Festival dates use Seoul local time (UTC+9), with all shows starting after 09:00.
export function calendar(ids) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'
  const time = (a, t) =>
    '2027091' +
    (1 + a.day) +
    'T' +
    String(Math.floor(minutes(t) / 60) - 9).padStart(2, '0') +
    t.slice(3) +
    '00Z'
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//OFFGRID//Demo//KO',
    ...ordered(ids).flatMap((a) => [
      'BEGIN:VEVENT',
      'UID:offgrid-demo-2027-' + a.id + '@offgrid.invalid',
      'DTSTAMP:' + stamp,
      'DTSTART:' + time(a, a.start),
      'DTEND:' + time(a, a.end),
      'SUMMARY:[시연] OFFGRID - ' + a.name,
      'LOCATION:난지한강공원 / ' + stages[a.stage] + ' STAGE',
      'END:VEVENT',
    ]),
    'END:VCALENDAR',
    '',
  ].join('\r\n')
}
export const passes = [
  { name: '1 DAY', date: dates[0], price: 119000 },
  { name: '1 DAY', date: dates[1], price: 119000 },
  { name: '2 DAYS', date: '09.11 — 12', price: 189000 },
]

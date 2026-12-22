# 05 · STILL 스틸

**Find your Still.** 국내의 작은 숙소 일곱 곳을 사진으로 둘러보고, 여행 일정에 맞춰 위치와 총액을 비교하는 반응형 예약 서비스입니다. 첫 화면의 평창 온림에서 시작해 제주 해온과 경주 소유재까지 표지를 넘길 수 있습니다.

![평창 온림의 저녁 풍경과 숙소 검색창](preview/desktop.jpg)

숙소와 요금, 위치, 예약 가능 여부는 모두 시연용입니다. 개인정보를 입력하거나 결제하는 단계는 없습니다. 위시리스트와 예약 내역은 같은 브라우저의 같은 주소에만 남습니다.

## 화면과 조작

### 사진에서 숙소로

첫 화면의 화살표로 표지를 바꾸고 사진이나 오른쪽 아래 숙소 이름을 누르면 해당 숙소가 열립니다. **Still Picks**에서 추천 숙소를 넘기거나 **Collections**에서 숲, 바다, 한옥 중 하나를 골라 보세요. 하트를 누른 숙소는 위시리스트에 모입니다.

### 여행 조건으로 비교하기

**여행지 → 날짜 → 인원 → 검색** 순으로 선택합니다. 날짜를 비워 두면 1박 기준 요금이 표시됩니다. 날짜를 고르면 숙박 가능한 곳만 남고, 목록과 지도의 가격도 전체 일정에 맞춰 바뀝니다. 필터는 기준 1박 예산과 원하는 편의시설을 함께 적용합니다.

| 목록 | 지도 |
| --- | --- |
| [![사진과 지역, 최대 인원, 가격을 나란히 보여 주는 검색 결과](preview/list.jpg)](preview/list.jpg) | [![지역별 숙박비를 표시한 지도와 선택한 숙소](preview/map.jpg)](preview/map.jpg) |

지도를 드래그하거나 확대해 보세요. 가격을 누르면 지도 아래에 해당 숙소의 정보가 나타납니다. 카드를 누르면 숙소 상세로 이어집니다.

### 요금 확인과 시연 예약

온림의 기본 요금은 1박 380,000원입니다. 세 명이 수요일부터 금요일까지 머물면 숙박료 760,000원에 한 명의 이틀치 추가 요금 60,000원이 붙습니다. 금요일은 체크아웃하는 날이라 금·토 추가 요금이 없습니다.

[![온림 사진 세 장과 3인 2박 요금 명세](preview/booking.jpg)](preview/booking.jpg)

**예약하기**를 누르면 입퇴실 일정과 총액을 확인할 수 있습니다. **시연 예약 확정**을 누르면 해당 숙소의 같은 날짜를 다시 선택할 수 없습니다. **예약 내역 → 예약 취소 → 취소 확정**으로 취소하면 다시 선택할 수 있습니다.

### 모바일

표지와 갤러리는 좌우로 쓸어 넘길 수 있습니다. 숙소 상세에서는 날짜와 요금을 긴 소개글 앞에 배치했습니다. 예약 내역은 화면 오른쪽 위 메뉴에서 엽니다.

| 첫 화면 | 날짜 선택 | 요금 명세 | 예약 확인 |
| --- | --- | --- | --- |
| [![모바일 홈](preview/mobile.jpg)](preview/mobile.jpg) | [![체크인과 체크아웃 선택](preview/mobile-dates.jpg)](preview/mobile-dates.jpg) | [![숙박비와 인원 추가 요금](preview/mobile-booking.jpg)](preview/mobile-booking.jpg) | [![시연 예약 확인](preview/mobile-review.jpg)](preview/mobile-review.jpg) |

## 사용한 스킬과 기술

| 도구 | 사용한 곳 |
| --- | --- |
| Impeccable | [서비스 방향](PRODUCT.md)과 [디자인 원칙](DESIGN.md) 정리, 화면과 스타일 점검 |
| ImageGen, cwebp | [생성 프롬프트 5개](IMAGE-PROMPTS.md)로 제작한 사진을 숙소별로 분리해 WebP 21장으로 저장 |
| React 19, JavaScript, Vite 7 | 검색 조건, 숙소 상세, 달력, 예약 내역의 상태 관리와 정적 빌드 |
| CSS, Lucide React | 반응형 레이아웃, 아이콘, 모션 줄이기 환경 설정 반영 |
| Cormorant Garamond, Pretendard Variable, DM Sans | 영문 제목, 한국어 본문, 달력과 사진 순번에 사용한 로컬 글꼴 |
| HTML dialog, Pointer Events, localStorage | 키보드로 닫는 대화상자, 지도 이동, 위시리스트와 예약 내역 저장 |
| world-atlas, topojson-client, SVG | [Natural Earth 공개 데이터](https://www.naturalearthdata.com/about/terms-of-use/)에서 해안선을 추출한 [지도](public/land.svg) |
| Node.js test runner, Playwright, Chrome | 날짜와 금액 단위 테스트, 데스크톱과 모바일 크기에서 예약과 취소 조작 확인, 캡처 |

지도 API 키나 서버가 필요 없습니다. 지도는 [생성 스크립트](scripts/map.mjs)로 단순화했으며 핀은 가상의 위치입니다. 지도와 글꼴의 [라이선스](public/licenses/)를 함께 보관합니다.

## 실행과 검증

Node.js 22.19에서 확인했습니다. 저장소 루트에서 다음 명령을 실행하면 [로컬 미리보기](http://127.0.0.1:5177/)가 열립니다. 포트가 사용 중이면 터미널에 안내된 주소를 이용하세요.

```sh
cd projects/05-still
npm ci
npm run dev
```

같은 폴더에서 `npm test`로 [단위 테스트](tests/stays.test.js)를 실행합니다. `npm run build`는 정적 파일을 `dist/`에 만들고, `npm run preview`는 이 빌드 결과를 제공합니다. 지도를 다시 만들 때는 `node scripts/map.mjs`를 실행합니다.

- [숙소와 가격 규칙](src/data.js)에서 오늘을 한국 시간 기준으로 계산합니다. 체크아웃은 오늘부터 365일 이내이며, 숙소별로 31일마다 하루를 예약 마감으로 처리합니다.
- 기본 2명 초과 시 1인 1박당 30,000원, 금요일과 토요일에 묵으면 1박당 40,000원이 추가됩니다. 1박 예산 필터는 인원 추가 요금을 포함하고 금·토 추가 요금은 제외합니다.
- 저장 키는 `still.saved`와 `still.orders`입니다. 다른 기기나 탭과의 실시간 동기화, 실제 재고 조회, 결제는 지원하지 않습니다.

[AI Design Lab으로 돌아가기](../../README.md)

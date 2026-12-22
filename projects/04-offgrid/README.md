# OFFGRID · 오프그리드

네 번째 실험은 서울 난지한강공원에서 이틀간 열리는 가상의 음악 페스티벌입니다. 포스터를 보고, 열두 팀의 음악과 공연 시간을 살펴보고, 두 무대를 오가는 나만의 시간표를 짜는 과정을 한 페이지에 담았습니다.

[![형광 라임 바탕에 무대 위 보컬리스트와 OFFGRID 레터링을 겹친 페스티벌 포스터](preview/desktop.jpg)](preview/desktop.jpg)

[화면과 조작](#화면과-조작) · [로컬 실행](#로컬-실행) · [사용한 스킬과 기술](#사용한-스킬과-기술) · [이미지 생성 프롬프트](IMAGE-PROMPTS.md) · [검증](#검증)

## 화면과 조작

### 포스터에 소리 더하기

상단 **SOUND OFF** 또는 휴대폰의 파형을 누르면 128 BPM의 비트가 시작됩니다. 드럼과 베이스에 맞춰 인쇄가 어긋나듯 제목 일부가 움직이고 핑크색 도장이 뜁니다. 다른 탭으로 이동하면 소리가 꺼집니다. 아티스트 이름이 흐르는 띠는 오른쪽 끝에서 멈출 수 있습니다. 동작 줄이기 설정에서는 포스터가 정지된 상태로 시작합니다.

### LINEUP에서 공연 고르기

토요일과 일요일 라인업을 따로 볼 수 있습니다. 사진을 누르면 장르, 무대, 공연 시간과 짧은 소개가 열립니다. 별표로 원하는 공연을 담으세요.

[![요일별 필터와 흑백 아티스트 사진을 배치한 라인업](preview/lineup.jpg)](preview/lineup.jpg)

[![유라 노이즈의 공연 시간과 무대를 확인하는 상세 화면](preview/artist.jpg)](preview/artist.jpg)

### 두 무대를 오가는 시간표

**TIMETABLE**에서는 15분을 한 칸으로 공연의 시작과 끝을 표시합니다. 토요일의 **KAYA VEIL**과 **YURA NOISE**를 모두 선택해 보세요. 오후 8시 30분부터 30분 동안 두 공연이 겹쳐서 둘 다 남길지, 기존 공연을 교체할지 선택할 수 있습니다.

| 무대별 공연 시간 | MY GRID에 담은 공연 |
| :---: | :---: |
| [![라임색과 핑크색으로 구분한 무대별 타임테이블](preview/timetable.jpg)](preview/timetable.jpg) | [![겹친 시간을 안내하고 캘린더 파일을 저장하는 MY GRID](preview/grid.jpg)](preview/grid.jpg) |

선택한 공연은 현재 브라우저의 `localStorage`에 저장됩니다. **MY GRID → 캘린더 일정 저장**으로 내려받은 `.ics` 파일을 캘린더로 가져올 수 있습니다. 각 일정 제목에는 시연용 표시가 붙습니다.

### 모바일과 티켓

| 포스터 | 라인업 | 중복 안내 | 티켓 선택 |
| :---: | :---: | :---: | :---: |
| [![모바일 포스터](preview/mobile.jpg)](preview/mobile.jpg) | [![두 열로 배치한 아티스트 사진](preview/mobile-lineup.jpg)](preview/mobile-lineup.jpg) | [![두 공연 중 선택하거나 둘 다 담기](preview/mobile-conflict.jpg)](preview/mobile-conflict.jpg) | [![날짜와 수량 선택](preview/mobile-ticket.jpg)](preview/mobile-ticket.jpg) |

**GET TICKETS**에서 하루 또는 이틀과 수량 1~4매를 선택하면 합계를 계산합니다. **시연용 티켓 만들기**를 누르면 선택한 날짜와 수량이 인쇄된 [기념 티켓 PNG](preview/pass.png)를 저장할 수 있습니다. 행사, 아티스트, 가격은 가상 설정입니다. 개인 정보를 수집하거나 결제를 처리하지 않습니다.

## 로컬 실행

Node.js 22.19.0과 npm에서 확인했습니다. 저장소 루트에서 시작합니다.

```sh
cd projects/04-offgrid
npm ci
npm run dev
```

[로컬 미리보기](http://127.0.0.1:5176/)를 엽니다. 포트가 사용 중이라면 터미널에 나온 주소를 사용하세요.

```sh
npm test
npm run build
npm run preview
```

빌드 결과인 `dist/`를 정적 서버에서 제공할 수 있습니다. 백엔드와 별도 API 키가 필요 없습니다.

## 사용한 스킬과 기술

| 도구 | 사용한 곳 |
| --- | --- |
| Impeccable | [사용 시나리오](PRODUCT.md)와 [포스터 설계](DESIGN.md), 반응형 구성, 정적 디자인 검사 |
| ImageGen · cwebp | 보컬리스트 투명 컷아웃과 열두 팀의 흑백 프레스 사진. [생성 프롬프트와 변환 과정](IMAGE-PROMPTS.md) |
| JavaScript · Vite 7 | [공연 데이터](src/program.js), 일정 충돌 검사, 정적 빌드 |
| SVG · CSS | 직접 그린 [워드마크](public/type.svg), [심벌](public/mark.svg), 손그림 장식과 타이포그래피 모션 |
| Canvas 2D · Web Audio | 종이의 인쇄 질감, [기념 티켓](src/ticket.js) 생성, [비트 합성](src/sound.js) |
| Anton · Archivo · Permanent Marker · Pretendard | 공연 제목과 날짜, 메뉴, 손글씨, 한국어 본문. [폰트 라이선스](public/licenses/) |
| Node.js · Playwright Core · Chrome | 공연 데이터 테스트, 브라우저 동작과 화면 크기별 검사 및 캡처 |

## 검증

- `npm test`는 공연 배치와 이미지 누락, 시간 충돌, 정렬, 캘린더 시간 변환, 권종 가격을 확인합니다.
- 제작 환경에서 Chrome으로 320×568부터 1920×1080까지 20개 크기를 점검했습니다. 배포용 빌드에서 소리·움직임 제어, 날짜 필터, 공연 추가와 삭제, 중복 선택, 새로고침 후 복원, 가격 계산, ICS·PNG 다운로드를 확인했습니다. 휴대폰 조작은 Chrome의 터치 에뮬레이션으로 확인했습니다.

# AI Design Lab

주제를 바꿔 가며 AI로 만든 웹 디자인을 비교하는 실험 모음입니다. 각 프로젝트에는 실행 가능한 코드와 함께 화면 캡처, 사용한 스킬과 기술, 이미지 출처나 생성 프롬프트를 기록합니다.

## 01 · ORVÉE 오르베

니치 향수 세 가지를 빛과 색으로 구분한 반응형 브랜드 페이지입니다. 향을 바꾸면 같은 자리에 놓인 향수병 뒤로 호박빛 오후, 이슬 맺힌 무화과 숲, 붉은 장미가 차례로 나타납니다.

[![ORVÉE 데스크톱 첫 화면. 호박빛 햇살 속 상탈 베일 향수병과 세 가지 향 선택 버튼](projects/01-orvee/preview/desktop.jpg)](projects/01-orvee/README.md)

[화면과 조작](projects/01-orvee/README.md#화면과-조작) · [제작 스킬과 기술](projects/01-orvee/README.md#사용한-스킬과-기술) · [이미지 프롬프트](projects/01-orvee/IMAGE-PROMPTS.md) · [소스 코드](projects/01-orvee/)

HTML, CSS, JavaScript로 구현했습니다. 향 노트와 용량을 확인하고 쇼핑백에 담아 모의 주문까지 진행할 수 있습니다.

### 로컬 실행

저장소 루트에서 아래 명령을 실행한 뒤 [ORVÉE 미리보기](http://127.0.0.1:5173/01-orvee/)를 엽니다.

```sh
python3 -m http.server 5173 --bind 127.0.0.1 --directory projects
```

## 02 · Flowdesk 플로우데스크

리빙 편집숍 모노하우스의 네 판매 채널을 관리하는 대시보드입니다. 매출 추이에서 날짜나 채널을 선택해 주문을 확인하고, 재고가 부족한 상품을 입고할 수 있습니다.

[![Flowdesk의 매출 추이와 판매 채널 비중, 최근 주문 및 인기 상품](projects/02-flowdesk/preview/desktop.jpg)](projects/02-flowdesk/README.md)

[화면과 조작](projects/02-flowdesk/README.md#화면과-조작) · [제작 스킬과 기술](projects/02-flowdesk/README.md#사용한-스킬과-기술) · [이미지 프롬프트](projects/02-flowdesk/IMAGE-PROMPTS.md) · [소스 코드](projects/02-flowdesk/)

React, TypeScript, Vite로 구현했습니다. 가상 주문 1,428건을 바탕으로 기간별 지표를 계산합니다. 주문과 재고 변경은 브라우저에 저장합니다.

### 로컬 실행

저장소 루트에서 아래 명령을 실행하고 터미널에 표시된 [Flowdesk 미리보기](http://127.0.0.1:5174/) 주소를 엽니다.

```sh
cd projects/02-flowdesk
npm ci
npm run dev -- --port 5174
```

## 03 · AETHER 에테르

토성의 고리에서 시작하는 3D 태양계 전시관입니다. 여덟 행성을 직접 돌려 보고, 궤도 지도에서 다음 행성을 고르거나 그곳을 방문한 탐사선의 기록을 읽을 수 있습니다.

[![AETHER의 토성과 행성 선택 화면](projects/03-aether/preview/desktop.jpg)](projects/03-aether/README.md)

[화면과 조작](projects/03-aether/README.md#화면과-조작) · [제작 스킬과 기술](projects/03-aether/README.md#사용한-스킬과-기술) · [이미지와 자료 출처](projects/03-aether/SOURCES.md) · [소스 코드](projects/03-aether/)

Three.js와 GLSL로 행성의 표면과 대기, 고리의 그림자를 렌더링합니다. 배경음은 Web Audio로 합성하고, WebGL을 사용할 수 없는 환경에는 정지 이미지를 제공합니다.

### 로컬 실행

저장소 루트에서 아래 명령을 실행한 뒤 [AETHER 미리보기](http://127.0.0.1:5175/)를 엽니다. 포트가 이미 사용 중이면 터미널에 표시된 주소를 확인하세요.

```sh
cd projects/03-aether
npm ci
npm run dev
```

## 04 · OFFGRID 오프그리드

형광색 공연 전단지에 흑백 사진과 손글씨를 겹친 가상의 음악 페스티벌입니다. 비트에 맞춰 움직이는 포스터에서 열두 팀의 공연을 살펴보고, 나만의 시간표와 기념 티켓을 만들 수 있습니다.

[![형광 라임과 핑크색, 흑백 보컬리스트 사진을 조합한 OFFGRID 포스터](projects/04-offgrid/preview/desktop.jpg)](projects/04-offgrid/README.md)

[화면과 조작](projects/04-offgrid/README.md#화면과-조작) · [제작 스킬과 기술](projects/04-offgrid/README.md#사용한-스킬과-기술) · [이미지 프롬프트](projects/04-offgrid/IMAGE-PROMPTS.md) · [소스 코드](projects/04-offgrid/)

JavaScript, SVG, Canvas, Web Audio로 구현했습니다. 공연 시간이 겹치면 두 일정을 비교해 고를 수 있고, 선택한 공연은 캘린더 파일로 저장할 수 있습니다.

### 로컬 실행

저장소 루트에서 아래 명령을 실행하고 [OFFGRID 미리보기](http://127.0.0.1:5176/)를 엽니다. 포트가 사용 중이면 터미널에 표시된 주소를 확인하세요.

```sh
cd projects/04-offgrid
npm ci
npm run dev
```

## 05 · STILL 스틸

숲과 바다, 한옥을 주제로 고른 국내 스테이 일곱 곳을 둘러보는 숙소 예약 서비스입니다. 사진에서 바로 숙소를 열거나, 여행 일정에 맞는 곳을 지도와 목록에서 비교할 수 있습니다.

[![평창의 숲과 수영장을 배경으로 한 STILL의 숙소 검색 화면](projects/05-still/preview/desktop.jpg)](projects/05-still/README.md)

[화면과 조작](projects/05-still/README.md#화면과-조작) · [제작 스킬과 기술](projects/05-still/README.md#사용한-스킬과-기술) · [이미지 프롬프트](projects/05-still/IMAGE-PROMPTS.md) · [소스 코드](projects/05-still/)

React와 Vite로 구현했습니다. 숙박일과 인원에 따라 요금을 계산하고, 위시리스트와 시연 예약은 브라우저에 저장합니다.

### 로컬 실행

저장소 루트에서 아래 명령을 실행한 뒤 [STILL 미리보기](http://127.0.0.1:5177/)를 엽니다. 포트를 사용 중이면 터미널에 표시된 주소를 확인하세요.

```sh
cd projects/05-still
npm ci
npm run dev
```

## 06 · WAVELENGTH 웨이브렝스

주황색 재생 키를 누르면 드럼과 신스가 한 마디씩 반복되는 브라우저 전자악기입니다. 노브로 음색을 바꾸고 건반으로 화음을 연주해 16스텝 시퀀서에 녹음할 수 있습니다.

[![WAVELENGTH의 은색 패널과 녹색 계기판, 드럼 시퀀서와 건반](projects/06-wavelength/preview/desktop.jpg)](projects/06-wavelength/README.md)

[화면과 조작](projects/06-wavelength/README.md#화면과-조작) · [제작 스킬과 기술](projects/06-wavelength/README.md#사용한-스킬과-기술) · [Night Drive 듣기](projects/06-wavelength/preview/night-drive.wav) · [소스 코드](projects/06-wavelength/)

React와 Web Audio로 소리를 합성하고 Canvas로 파형과 스펙트럼을 그립니다. 내 패턴은 브라우저에 저장하고 스테레오 WAV로 내보낼 수 있습니다.

### 로컬 실행

저장소 루트에서 아래 명령을 실행한 뒤 [WAVELENGTH 미리보기](http://127.0.0.1:5178/)를 엽니다. 포트가 사용 중이면 터미널에 표시된 주소를 확인하세요.

```sh
cd projects/06-wavelength
npm ci
npm run dev
```

## 07 · 달빛우체국

달이 뜬 숲에서 여우 우체국장과 세 친구를 만나는 인터랙티브 그림책입니다. 친구에게 답장을 부치면 뒷이야기가 열리고, 숲으로 돌아갈 때마다 마중 나오는 얼굴이 늘어납니다.

[![초승달이 뜬 숲속 우체국과 편지를 든 여우 여울](projects/07-moonlight/preview/desktop.jpg)](projects/07-moonlight/README.md)

[화면과 조작](projects/07-moonlight/README.md#화면과-조작) · [제작 스킬과 기술](projects/07-moonlight/README.md#사용한-스킬과-기술) · [이미지 프롬프트](projects/07-moonlight/IMAGE-PROMPTS.md) · [소스 코드](projects/07-moonlight/)

React와 Canvas로 숲과 편지를 구현하고 Web Audio로 배경 음악과 효과음을 합성했습니다. 편지를 쓰고 우표를 붙여 PNG 엽서로 저장할 수 있습니다.

### 로컬 실행

저장소 루트에서 아래 명령을 실행한 뒤 [달빛우체국 미리보기](http://127.0.0.1:5179/)를 엽니다. 포트가 사용 중이면 터미널에 표시된 주소를 확인하세요.

```sh
cd projects/07-moonlight
npm ci
npm run dev
```

## 08 · FORMA

모듈 소파를 조립하는 3D 디자인 스튜디오입니다. 카우치를 끌어 좌우를 바꾸고, 패브릭과 다리를 골라 나만의 조합을 저장합니다.

[![FORMA의 모스 그린 소파와 원단 샘플](projects/08-forma/preview/desktop.jpg)](projects/08-forma/README.md)

[화면과 조작](projects/08-forma/README.md#화면과-조작) · [제작 스킬과 기술](projects/08-forma/README.md#사용한-스킬과-기술) · [렌더링과 조립 방식](projects/08-forma/DESIGN.md) · [소스 코드](projects/08-forma/)

React와 Three.js로 구현했습니다. 분해 슬라이더로 부품을 살펴보고, 조합에 따른 치수와 예상 가격을 확인한 뒤 현재 시점을 PNG로 내보낼 수 있습니다.

### 로컬 실행

저장소 루트에서 아래 명령을 실행한 뒤 [FORMA 디자인 스튜디오](http://127.0.0.1:5180/)를 엽니다. 포트가 사용 중이면 터미널에 표시된 주소를 확인하세요.

```sh
cd projects/08-forma
npm ci
npm run dev
```

## 09 · NIGHT SHIFT

비 내리는 서울의 작은 편의점을 자정부터 아침 6시까지 운영하는 픽셀 게임입니다. 손님과 대화하고 거스름돈을 건네고, 새벽 배송을 정리하며 다음 날의 가게를 준비합니다.

[![NIGHT SHIFT의 자정 풍경과 첫 손님](projects/09-night-shift/preview/desktop.png)](projects/09-night-shift/README.md)

[첫 근무](projects/09-night-shift/README.md#첫-근무) · [화면](projects/09-night-shift/README.md#화면) · [제작 스킬과 기술](projects/09-night-shift/README.md#사용한-스킬과-기술) · [이미지 프롬프트](projects/09-night-shift/IMAGE-PROMPTS.md) · [소스 코드](projects/09-night-shift/)

Canvas 2D로 캐릭터와 날씨를 그리고 Web Audio로 음악과 효과음을 합성합니다. 정산금으로 구매한 시설과 단골의 방문 기록은 다음 근무로 이어집니다.

### 로컬 실행

저장소 루트에서 아래 명령을 실행한 뒤 [달밤 편의점](http://127.0.0.1:5181/)을 엽니다. 포트가 사용 중이면 터미널에 표시된 주소를 확인하세요.

```sh
cd projects/09-night-shift
npm ci
npm run dev
```

## 프로젝트 구성

- 각 실험은 `projects/01-orvee/`처럼 번호와 이름을 붙인 폴더에 모읍니다.
- 프로젝트별 README에 실행 방법과 제작 과정을 적고, 대표 화면은 해당 프로젝트의 `preview/`에 저장합니다.
- 새 프로젝트를 추가할 때는 이 문서에 대표 화면과 상세 README 링크를 함께 올립니다. Git 이력은 저장소 루트에서 관리합니다.

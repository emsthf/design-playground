# 07 · 달빛우체국

달이 뜨면 문을 여는 숲속 우체국입니다. 여우 우체국장 여울에게서 편지를 받아 답장을 보내 보세요. 숲으로 돌아왔을 때 누가 마중 나오는지 찾아보는 것도 잊지 마세요.

[![밤하늘의 초승달, 숲속 우체국과 편지를 든 여우 여울](preview/desktop.jpg)](http://127.0.0.1:5179/)

[로컬 미리보기](http://127.0.0.1:5179/) · [그림 생성 프롬프트](IMAGE-PROMPTS.md) · [디자인 기록](DESIGN.md)

## 화면과 조작

### 숲에서

오른쪽 위의 **소리 켜기**를 누르면 작은 연주가 시작됩니다. 왼쪽 아래 **맑은 밤**을 누르면 비나 눈이 내리는 밤으로 바꿀 수 있습니다. 같은 메뉴에 **움직임 줄이기**가 있습니다.

별 조각 세 개를 모으면 여울 우표가 열립니다. 오른쪽 아래 **별 조각**을 누르면 힌트를 볼 수 있습니다. 우체국 문, 빨간 우체통, 여울도 각각 눌러 보세요.

### 우체국 안에서

[![나무 카운터에서 편지 세 장을 건네는 여울](preview/inside.jpg)](preview/inside.jpg)

탁자 위 봉투마다 다른 이야기가 담겨 있습니다. 새집에 이사한 토끼 소담, 도토리를 잃어버린 다람쥐 토리, 호수를 처음 건너는 부엉이 루루에게 답장을 쓸 수 있습니다.

| 편지 읽기 | 편지지와 우표 고르기 |
| --- | --- |
| [![소담의 편지](preview/letter.jpg)](preview/letter.jpg) | [![분홍 편지지에 붙인 여울 우표](preview/write.jpg)](preview/write.jpg) |

**답장 쓰기 → 미리 보기 → 우체통에 넣기** 순서로 진행합니다. 답장을 보내면 해당 친구의 뒷이야기와 그림이 열립니다. **새 편지 쓰기**에서는 받는 사람을 직접 정할 수 있습니다. **내 편지함**에 받은 편지, 보낸 편지, 쓰던 편지가 모입니다.

<details>
<summary>답장 뒤의 풍경 미리 보기</summary>

![답장을 받고 이웃을 만난 토끼 소담](preview/delivered.jpg)

![여울과 세 친구가 함께 마중 나온 숲길](preview/reunion.jpg)

</details>

### 그림엽서 간직하기

**그림엽서 저장**을 누르면 작성한 편지와 고른 우표, 날짜를 담은 PNG를 기기에 내려받습니다. 아래는 앱에서 만든 엽서를 문서용으로 줄인 예시입니다.

[![분홍색 편지지와 여우 우표가 있는 그림엽서](preview/postcard.jpg)](preview/postcard.jpg)

이 동화는 실제 우편이나 메시지를 보내지 않습니다. 편지 내용과 읽음 표시, 별 조각은 같은 브라우저와 주소의 로컬 저장소에만 남습니다. 브라우저 데이터를 지우면 사라지므로 간직할 편지는 그림엽서로 저장해 주세요.

### 모바일

| 세로 표지 | 나무 탁자 | 답장 쓰기 |
| --- | --- | --- |
| [![모바일 표지](preview/mobile.jpg)](preview/mobile.jpg) | [![여울이 건네는 편지](preview/mobile-inside.jpg)](preview/mobile-inside.jpg) | [![우표와 편지지 선택](preview/mobile-write.jpg)](preview/mobile-write.jpg) |

## 사용한 스킬과 기술

| 도구 | 역할 |
| --- | --- |
| Impeccable | [제품 방향](PRODUCT.md), [시각 설계](DESIGN.md), 반응형 화면과 스타일 점검 |
| ImageGen · cwebp | [8개의 생성 프롬프트](IMAGE-PROMPTS.md)로 장면, 캐릭터, 레터링, 봉투를 제작하고 [WebP 13개](public/art/)로 분리·압축 |
| React 19 · Vite 7 | 장면 전환, 편지 작성과 보관, 정적 빌드 |
| Canvas 2D | [반딧불, 별똥별, 연못과 날씨](src/Scene.jsx), [흔들리는 나뭇잎](src/grove.js), [엽서 이미지 생성](src/postcard.js) |
| CSS · HTML dialog | 봉투의 덮개와 편지지, 여우의 눈과 꼬리, 키보드로 닫을 수 있는 편지 창 |
| Web Audio | [8마디의 오리지널 연주와 환경음](src/music.js), 종이와 우체국 문소리 합성 |
| 고운바탕 · 나눔손글씨 펜 · Cormorant Garamond · Lucide | 본문, 손편지, 영문 로고와 조작 아이콘. [라이선스](public/licenses/) |
| Node.js · Playwright Core · Chrome | 편지 상태와 엽서 줄바꿈, 데스크톱 및 모바일 터치 조작, 다운로드 검증 |

## 실행과 검증

Node.js 22.19에서 확인했습니다. 저장소 루트에서 실행합니다.

```sh
cd projects/07-moonlight
npm ci
npm run dev
```

기본 주소는 [127.0.0.1:5179](http://127.0.0.1:5179/)입니다. 포트가 사용 중이면 터미널에 표시된 주소를 확인하세요. 별도의 서버 계정이나 이미지 생성 키는 필요 없습니다.

- `npm test`로 [단위 테스트 4개](tests/story.test.js)를 실행합니다.
- `npm run test:browser`는 로컬 Chrome에서 [답장과 저장 시나리오](tests/browser.mjs)를 실행합니다. 필요하면 `CHROME_PATH`에 Chrome 실행 파일 경로를 지정합니다.
- `npm run build`로 정적 파일을 만들고 `npm run preview`로 빌드 결과를 봅니다.

[AI Design Lab으로 돌아가기](../../README.md)

# ORVÉE · 오르베

니치 향수 세 종류를 비교할 수 있는 반응형 프런트엔드 목업입니다. HTML, CSS, JavaScript와 로컬 이미지 및 서체만 사용합니다. 별도 패키지 설치나 빌드는 필요 없습니다.

## 미리보기

프로젝트 폴더에서 아래 명령을 실행하고 [미리보기](http://127.0.0.1:5173/)를 엽니다.

```sh
python3 -m http.server 5173 --bind 127.0.0.1
```

`index.html`을 파일로 열어도 향 전환과 쇼핑백은 작동합니다. 첫 화면 등장과 스크롤에 따른 원료 사진의 색상 변화는 로컬 서버에서 볼 수 있습니다.

## 화면과 조작

- 화살표, 원료 사진, 좌우 방향키 또는 터치 스와이프로 향을 바꿉니다. 메뉴에서도 향을 고를 수 있습니다.
- **향 살펴보기**를 누르면 향의 단계별 구성과 두 가지 용량을 볼 수 있습니다. 아래 컬렉션에서는 향 이름에 마우스를 올리거나 키보드로 이동하면 원료 사진이 바뀝니다.
- 상세 화면에서 30 ml 또는 50 ml를 선택해 쇼핑백에 담습니다. 같은 향과 용량은 수량을 합칩니다. Esc로 창을 닫을 수 있습니다.
- 쇼핑백은 새로고침하면 초기화됩니다. 모의 주문은 브라우저 안에서만 처리하며 실제 결제와 배송은 없습니다.

## 사용한 스킬과 기술

한 페이지에서 제품 세 가지를 전환하고 쇼핑백을 관리하는 구조라서 브라우저 기본 기능으로 구현했습니다. 프런트엔드 프레임워크, 번들러, 백엔드, 데이터베이스는 사용하지 않았습니다.

### 제작에 사용한 Codex 스킬

| 스킬 | 이 프로젝트에서 맡은 역할 |
| --- | --- |
| `design-taste-frontend` 2.5.1 | 첫 화면과 컬렉션의 구도, 서체와 여백을 검토했습니다. 스킬의 모션 모듈을 프로젝트에 포함하고 화면 캡처, 레이아웃, 문구, 성능 검사에 스킬의 스크립트를 사용했습니다. |
| `imagegen` | 내장 ImageGen으로 제품 사진 3장과 원료 사진 1장을 생성했습니다. 향마다 병의 형태와 구도를 유지하는 방법은 [이미지 생성 프롬프트](#이미지-생성-프롬프트)에 정리했습니다. |

### 브라우저에서 실행되는 코드와 리소스

| 기술 | 적용한 부분 |
| --- | --- |
| HTML5, SVG | [index.html](index.html)의 `<dialog>`를 메뉴, 향 상세 화면, 쇼핑백에서 함께 사용합니다. 화살표와 쇼핑백 등의 아이콘은 인라인 SVG로 그렸습니다. |
| CSS Grid, Flexbox, 미디어 쿼리 | [style.css](style.css)에서 가로 화면은 향 설명과 병을 좌우로, 세로 화면은 위아래로 배치했습니다. `clamp()`와 `svh`로 글자 크기와 화면 높이를 조절합니다. |
| JavaScript와 DOM API | [app.js](app.js)의 `scents`와 `sizes` 배열에 향과 가격을 정의했습니다. 키보드와 터치 이벤트로 향을 전환하고 `bag` 배열에 쇼핑백을 보관합니다. |
| CSS 전환, Web Animations API | 제품 사진은 투명도를 바꿔 겹쳐 보이게 하고, 설명은 `Element.animate()`로 전환합니다. `prefers-reduced-motion` 설정도 반영합니다. |
| 로컬 모션 모듈 | [motion](assets/motion/motion.js)은 첫 화면의 등장을, [picture-develops](assets/moments/picture-develops/moment.js)는 컬렉션 사진이 화면에 들어올 때 색이 드러나는 효과를 담당합니다. HTTP로 열면 ES 모듈로 불러옵니다. |
| Fontsource, WOFF2 | `@fontsource/cormorant-garamond`와 `@fontsource/jost` 5.3.1에서 서체 파일과 라이선스를 [fonts/](fonts/)에 복사했습니다. 향 이름에는 Cormorant Garamond의 정체와 이탤릭체, 영문 메뉴에는 Jost, 한글에는 기기의 시스템 서체를 사용합니다. |

### 제작과 검증에 사용한 도구

아래 버전은 제작 당시 환경을 기록한 것입니다. 페이지를 보기 위해 개발 도구를 설치할 필요는 없습니다.

| 도구 | 사용 목적 |
| --- | --- |
| Node.js 22.19.0, npm 10.9.3 | 서체와 테스트 도구 설치, JavaScript 문법 확인, 디자인 스킬의 검사 스크립트 실행 |
| Python 3.15.2 | 표준 라이브러리 `http.server`로 로컬 미리보기 제공 |
| `cwebp` 1.6.0 | 생성된 PNG를 WebP로 변환하고 원료 이미지를 분리해 축소본 제작 |
| Google Chrome, `playwright-core` 1.66.1 | 9개 화면 크기에서 배치 확인, 터치와 키보드 입력, 쇼핑백, 모의 주문 테스트 |
| `shoot.mjs`, `copy-lint.mjs`, `gate.mjs`, `perf.mjs` | 화면 캡처, 문구, 디자인, 로딩 성능 검사. [화면 검증](#화면-검증)에 결과를 기록했습니다. |

서체를 비교할 때 `@fontsource/eb-garamond`도 시험했습니다. 최종 페이지에 포함한 영문 서체는 Cormorant Garamond와 Jost 두 종류입니다. 검사용 스크립트와 npm 패키지는 배포 파일에서 제외했습니다.

## 구성

| 파일 | 역할 |
| --- | --- |
| index.html | 페이지 구조, 초기 제품, 메뉴와 쇼핑백의 공용 대화상자 |
| style.css | 화면 비율별 사진 위치, 서체, 전환과 모션 감소 대응 |
| app.js | 향과 용량 데이터, 탐색, 쇼핑백과 모의 주문 |
| assets/ | design-taste-frontend의 등장 효과와 사진 애니메이션 |
| images/ | 제품 사진 3장, 원료 사진 3장, 축소 이미지 3장 |
| fonts/ | Cormorant Garamond, Jost 및 각 서체의 라이선스 |

브랜드명과 향 이름은 이번 디자인 실험에서 정한 가칭입니다. 상표나 도메인의 사용 가능 여부는 검토하지 않았습니다. 향 노트, 용량, 가격은 시연용 데이터입니다.

## 화면 검증

데스크톱 [첫 화면](preview/desktop.jpg)과 모바일 [첫 화면](preview/mobile.jpg)을 Chrome에서 캡처했습니다. 검증에는 실제 기기 대신 Chrome의 뷰포트 조절과 터치 에뮬레이션을 사용했습니다.

| 확인 항목 | 결과 |
| --- | --- |
| 320×568, 390×844, 768×1024, 820×1180, 844×390, 1024×768, 1280×800, 1440×900, 1920×800 | 세 향 모두 가로 넘침 없음 |
| 전환 | 화면 버튼, 메뉴, 좌우 방향키, 터치 스와이프로 향 변경 확인 |
| 접근성 | 순차 키보드 탐색 시 초점 표시, 모션 감소 설정, Esc로 패널 닫기 확인 |
| 쇼핑백 | 30 ml 두 개와 50 ml 한 개의 합계 344,000원, 30 ml 삭제 후 148,000원 확인 |
| 모의 주문 | 완료 후 쇼핑백 초기화 확인 |
| 파일 실행 | 외부 요청 없이 서체 3개 로드와 향 선택 확인 |
| 로컬 성능 검사 | 1440px와 390px 모두 전송량 약 650 KiB, 레이아웃 이동 0, 실패 요청 0 |

자동 디자인 검사에서 아래 다섯 항목을 예외 처리하고 화면 및 실제 동작을 별도로 확인했습니다.

- 첫 화면의 밑줄 버튼을 눌러 향 상세 화면을 열 수 있습니다.
- 컬렉션에서는 세 향의 행 전체가 각각 상세 화면을 여는 버튼입니다.
- 제품 사진을 겹쳐 전환하기 위해 배경에 세 이미지를 묶은 요소를 사용했습니다.
- 컬렉션에서 원료 사진은 왼쪽 열의 경계까지 표시됩니다.
- 같은 섹션 오른쪽 열은 향 목록과 조작 영역으로 사용합니다.

향 이름은 Cormorant Garamond, 메뉴 등 영문 조작 요소는 Jost를 사용했습니다. 사진 위 향수 유형 표기와 한글 설명은 세 향을 구분하기 위해 유지했습니다. 브랜드명과 향 이름의 서체, 사진의 등장 효과, 컬렉션 제목에 대한 자동 검사 권고는 이 레이아웃에 맞춰 적용하지 않았습니다.

최종 디자인 검사 결과는 **GATE: PASS**입니다. 예외 5건과 차단하지 않는 경고 7건이 있습니다. 성능 검사와 문구 검사에서는 오류와 경고가 없었습니다.

## 이미지 생성 프롬프트

내장 ImageGen에 입력한 영어 원문입니다. 아래 항목을 펼쳐 복사하거나 [프롬프트만 모은 문서](IMAGE-PROMPTS.md)를 열어 볼 수 있습니다.

1. **기준 사진**으로 Santal Veil을 먼저 만들었습니다. 화면 왼쪽에 향 이름과 설명이 들어갈 자리를 비워 두고 오른쪽에 병을 배치했습니다.
2. **두 가지 변형**은 각각 Santal Veil의 원본 PNG를 참조 이미지로 첨부해 생성했습니다. 병의 위치와 인쇄 방식은 유지하고 배경, 액체 색, 향 이름을 바꿨습니다. 프로젝트에는 참조용으로 사용할 수 있는 [Santal Veil의 WebP 변환본](images/santal.webp)이 있습니다.
3. **원료 사진**은 가로로 이어진 세 장면을 한 번에 생성했습니다. 2172×724px 원본에서 각 장면을 720×720px로 잘라 `*-note.webp`로 저장하고, 선택 버튼에는 144×144px 크기의 `*-thumb.webp`를 사용했습니다. 제품 사진의 WebP 품질은 91, 원료는 88, 축소본은 87로 설정했습니다.

<details>
<summary>01 · Santal Veil — 기준 사진</summary>

[santal.webp](images/santal.webp)

Create a cinematic luxury niche fragrance campaign PHOTOGRAPH, wide landscape 16:9, full bleed. A single striking real bottle of eau de parfum standing on a rugged crag of charcoal brown volcanic rock in very warm, glowing late afternoon amber sunlight. Extremely refined art direction, quiet, sensuous, expensive, high contrast analogue fashion photography, subtle film grain.
Composition is critical. Bottle is placed distinctly off center on the RIGHT, its vertical axis at 70% of the frame width. Entire bottle shown, from cap at about y=22% to base at y=77%. A substantial, thick clear glass rectangular perfume bottle with rounded vertical corners, almost square body, a very thick luminous clear base and deep honey amber perfume liquid. Show it from a very slightly low front three quarter angle, a slim right side visible. A short gold metal collar and a bold oversized flat wide cylindrical jet black lacquered cap with subtle specular highlights, cap half the width of the bottle. Directly printed in elegant crisp black high-contrast roman capitals across the front of the glass the brand "ORVÉE". In smaller fine black print below "SANTAL VEIL" and in very tiny type "EAU DE PARFUM". No paper label. Realistic internal refractions, warm orange highlights on glass edges, light passing through and glowing at the core of the liquid. Incredibly tactile, sharp glass, beautiful, iconic and simple shape.
Background is an out of focus warm burnt sienna ochre plaster wall bathed in diagonal sun and soft organic shadows of long wispy wild grasses, like a poetic abstract landscape. A few very soft blurred silhouetted dry grass blades rising along the extreme right edge, subtle. Smooth darker tobacco brown shaded negative space across the entire left 48% of the image. A swath of radiant pale gold sunlight behind the bottle, gradually fading into umber shadows on the left. Dark rough lava stone ledge starts low on left, rising to support the bottle on right, dark at bottom. No other products. No extra writing or typography anywhere except on bottle. No poster, no interface, no border.

</details>

<details>
<summary>02 · Figue Brume — 무화과 숲</summary>

[figue.webp](images/figue.webp)

Use this landscape campaign photograph as a strict reference for the next perfume in this line. Keep exact bottle shape, angle, glass details, black cap, collar, black printed brand "ORVÉE", typography and scale. Change the words "SANTAL VEIL" to "FIGUE BRUME" in exactly the same style with tiny "EAU DE PARFUM" under it. Keep the same framing with bottle on the right at x=73% from y=19% to y=79%, bottom very dark, left half empty very dark, landscape 16:9 edge to edge. But art direct an entirely new environment with new color grading for this fragrance. Replace amber background and all dry grasses. Fresh silvery green fig grove at cool misty dawn. Dappled luminous pale celadon light, forest green, moss and jade. Huge delicate soft focus dark fig leaves frame the far right and cast soft shadows across the backdrop. Change rough rock to a dramatic dark mossy rock with very detailed fine wet moss. Pale yellowish green luminous transparent perfume. A few tiny droplets on edges of glass, dew in the humid air. Atmospheric and magical. Keep left 48% dark shaded negative space. Editorial luxury fashion photography, analog film, no text outside the bottle.

</details>

<details>
<summary>03 · Rose Cendre — 장미와 석양</summary>

[rose.webp](images/rose.webp)

Use this landscape campaign photograph as a strict reference for the next perfume in this line. Keep exact bottle shape, angle, glass details, black cap, collar, black printed brand "ORVÉE", typography and scale. Change the words "SANTAL VEIL" to "ROSE CENDRE" in exactly the same style with tiny "EAU DE PARFUM" under it. Keep the same framing with bottle on the right at x=73% from y=19% to y=79%, bottom very dark, left half empty very dark, landscape 16:9 edge to edge. But art direct an entirely new environment with new color grading for this fragrance. Replace amber background and all dry grasses. Muted dusky rose sunset, rich oxblood shadows and soft luminous dusty pastel rose backlight. Bottle now contains rich translucent rosy tea perfume with ruby highlights. A few velvety dark burgundy red roses, artistically out of focus on the far right and overscale, some fallen curled dark crimson rose petals elegantly rest on the dark slate ledge underneath bottle. Textural, moody, brooding, luminous and sensual. Keep left 48% dark shaded negative space. Editorial luxury fashion photography, analog film, no text outside the bottle.

</details>

<details>
<summary>04 · 원료 사진 — 샌들우드, 무화과, 장미</summary>

[santal-note.webp](images/santal-note.webp) · [figue-note.webp](images/figue-note.webp) · [rose-note.webp](images/rose-note.webp)

A very wide landscape 3:1 photography triptych for a luxury fragrance campaign. THREE adjacent distinct square editorial photographs of perfume ingredients with absolutely equal width, edge to edge no margins, no dividers. Medium format extremely close sensual macro photography with lush, crisp and tactile details. Strong chiaroscuro with some crisp highlights and a lot of shadow, lush dark lower third in each photo. LEFT third: rich warm copper amber light on abstract, sinuous, twisted, sculptural, rippled sandalwood grain, macro detail of a piece of fragrant precious sandalwood curling diagonally up towards the sun, golden bokeh of a sunlit dry forest behind. MIDDLE third: plump green fig cut open showing its pink seedy center, a few whole ripe green figs with dewdrops in morning sun nestled among deep rich jade green fig leaves with sharply defined veins, dewy and fresh. RIGHT third: Extreme close up of luscious deep red and muted burgundy garden rose with curling velvety luminous red edges of the petals and deep shadows, full bloom, the rose fills the frame. Cinematic fine art photography with shallow focus, sensual and atmospheric. No text or typography of any kind, no frames, no branding, no bottles. Three panels exactly the same width.

</details>

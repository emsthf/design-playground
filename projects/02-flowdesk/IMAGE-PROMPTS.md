# Flowdesk 이미지 제작 기록

내장 ImageGen으로 상품 사진 한 장과 가상 관리자 인물 사진 한 장을 생성했습니다. [Flowdesk 로고](public/logo.svg)는 SVG 경로로 직접 그렸습니다.

## 상품 여덟 종

4열 2행 원본에서 왼쪽 위부터 행 순서대로 상품을 분리했습니다. 각 영역을 434 × 434px로 자른 뒤 cwebp로 280 × 280px, 품질 88로 저장했습니다. [상품 이미지 폴더](public/products/)의 파일명은 0.webp부터 7.webp까지입니다.

| 테이블 램프 | 헤드폰 | 라운지 체어 | 스피커 |
| :---: | :---: | :---: | :---: |
| ![주황색 램프](public/products/0.webp) | ![헤드폰](public/products/1.webp) | ![올리브색 의자](public/products/2.webp) | ![실버 스피커](public/products/3.webp) |
| **스툴** | **벽시계** | **머그** | **선풍기** |
| ![우드 스툴](public/products/4.webp) | ![코발트색 벽시계](public/products/5.webp) | ![아이보리 머그](public/products/6.webp) | ![탁상용 선풍기](public/products/7.webp) |

### 생성 프롬프트

A landscape 2:1 e-commerce product contact sheet of exactly EIGHT different premium modern industrial designer lifestyle goods. STRICT geometry: four equal square columns and two equal rows, 4 across by 2 down. Each cell a single sharp studio product photograph, filling 80% of square, centered and entirely in frame. All have the same off-white pale warm gray seamless studio backdrop and very subtle soft shadows. No grid lines, no borders, no lettering, no brands, no text or numbers, no people. Photorealistic high end design product catalog, simple bold clear silhouettes.
Top row from left to right exactly:
1. a striking bright tangerine orange glossy mushroom shaped metal table lamp, dome shade.
2. a pair of dark graphite over-ear modern premium headphones, three-quarter angle.
3. a sculptural olive green modern molded chair with modern chrome tubular legs.
4. a retro brushed silver portable radio speaker with black circular grille, tiny knob.
Bottom row from left to right exactly:
5. a richly grained walnut wood round short three-leg stool.
6. a cobalt blue minimalist round analog wall clock with white hands, only tick marks.
7. a creamy ivory cylindrical ceramic mug with a large round sculptural handle.
8. a black ridged cylindrical wireless desk fan, on a small stand.
All images are the same size. A precise grid with NO gutters or white spacing between photos, each one perfectly square.

## 관리자 프로필

[프로필 사진](public/profile.webp)은 128 × 128px, WebP 품질 85로 저장했습니다.

### 생성 프롬프트

Square professional profile photograph. Head and shoulders closeup of a fictional contemporary 30 year old Korean man, a creative director, neat short parted black hair, navy crewneck top, warm friendly relaxed subtle smile. Face large in frame, looking at the camera. Soft cool light blue-gray studio wall background. Natural skin and daylight, realistic. No text, no logos.

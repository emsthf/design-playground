# AETHER 이미지와 자료 출처

## 표면 지도

[Planet textures © Solar System Scope](https://www.solarsystemscope.com/textures/) · [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/)

[원본 지도 폴더](public/maps/)에 행성별 2K 지도, 금성 대기, 지구의 낮과 밤 및 구름, 토성 고리, 은하수 지도를 저장했습니다. 토성 고리의 투명도 지도는 ring.png로 이름을 바꾸었고 태양은 512 × 256px WebP로 변환했습니다.

- [행성 셰이더](src/globe.js)가 표면 지도를 구체에 투영하고 색상과 밝기를 조정합니다. 고리와 행성 사이의 그림자는 광선 방향과 교차점을 계산해 표현합니다.
- public/0.webp부터 public/7.webp까지는 같은 코드로 각 행성을 정면 렌더링하고 투명한 WebP로 저장한 파생 이미지입니다. 행성 선택과 지도, WebGL 미지원 기기에 씁니다.
- 은하수 지도를 회전하고 일부를 확대해 배경으로 썼습니다. 그 위의 별은 [Canvas 코드](src/sky.js)로 배치했습니다.
- 로고와 인터페이스 아이콘, 탐사선은 코드로 직접 그렸습니다. 생성형 이미지 도구나 외부 오디오 파일은 사용하지 않았습니다.

## 천문 자료

행성별 수치와 설명은 [NASA Planetary Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/), [NASA Science](https://science.nasa.gov/solar-system/planets/)와 [JPL 행성 물리량](https://ssd.jpl.nasa.gov/planets/phys_par.html)을 참고해 반올림한 근삿값입니다. 자전 주기는 방향과 별도로 기간을 양수로 표시했습니다. 화면의 조명과 색상, 기울기, 자전 속도는 전시용입니다.

| 행성 | 탐사 기록 |
| --- | --- |
| [수성](https://science.nasa.gov/mercury/facts/) | [메신저](https://science.nasa.gov/mission/messenger/) |
| [금성](https://science.nasa.gov/venus/facts/) | [마젤란](https://science.nasa.gov/mission/magellan/) |
| [지구](https://science.nasa.gov/earth/facts/) | [랜드샛 9호](https://science.nasa.gov/mission/landsat-9/) |
| [화성](https://science.nasa.gov/mars/facts/) | [퍼서비어런스](https://science.nasa.gov/mission/mars-2020-perseverance/) |
| [목성](https://science.nasa.gov/jupiter/facts/) | [주노](https://science.nasa.gov/mission/juno/) |
| [토성](https://science.nasa.gov/saturn/facts/) | [카시니 · 하위헌스](https://science.nasa.gov/mission/cassini/) · [탐사선 구조 참고 자료](https://science.nasa.gov/wp-content/uploads/2023/09/cassini-arrival-1.pdf#page=48) |
| [천왕성](https://science.nasa.gov/uranus/facts/)과 [해왕성](https://science.nasa.gov/neptune/facts/) | [보이저 2호](https://science.nasa.gov/mission/voyager/voyager-2/) |

## 글꼴

[Pretendard](https://github.com/orioncactus/pretendard)와 [Manrope](https://github.com/sharanda/manrope)는 각각 npm 패키지로 설치했습니다. 두 글꼴의 라이선스는 SIL Open Font License 1.1입니다.

배포 파일에도 [Pretendard](public/licenses/Pretendard.txt), [Manrope](public/licenses/Manrope.txt), [Three.js](public/licenses/three.txt)의 라이선스 원문을 포함했습니다.

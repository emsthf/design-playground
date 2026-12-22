# Flowdesk

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Delegated. React와 TypeScript로 기간별 집계와 여러 화면의 선택 상태를 관리한다. Vite로 상대 경로를 사용하는 정적 사이트를 빌드한다.

## Users

이번 디자인 실험에서 가정한 사용자는 여러 판매 채널을 관리하는 리빙 편집숍의 운영자다. 데스크톱에서 매출 변화를 살피고 이동 중에는 모바일로 미처리 주문을 확인한다.

## Product Purpose

많은 정보를 한 화면에 표시하면서 매출 변화의 근거가 되는 주문과 현재 재고에 빠르게 접근할 수 있는지 실험한다.

## Capabilities and Constraints

백엔드 없이 가상 데이터로만 동작한다. 기간에 따라 변하는 지표와 현재 시점의 재고를 구분한다. 외부 주문 처리나 고객 연락은 하지 않는다.

## Product Principles

- 요약 수치와 상세 목록은 같은 주문에서 계산한다.
- 필터와 비교 기간을 확인하고 해제할 수 있게 한다.
- 터치와 키보드에서도 그래프의 정보를 읽을 수 있게 한다.

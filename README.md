# Sokoban

웹 기반 소코반 퍼즐 게임 프로젝트입니다.

현재 이 저장소의 중심 목표는 UI를 먼저 다듬는 것이 아니라, `AI가 재미있는 퍼즐을 지속적으로 만들 수 있는 기준과 파이프라인`을 세우는 것입니다. 승인된 퍼즐만 `World > Stage` 구조로 편성해 게임에 넣습니다.

## 현재 프로젝트 정의

현재 MVP는 아래 흐름을 완성하는 데 있다.

1. 퍼즐을 `제약 기반`으로 설계한다.
2. AI가 해당 제약에 맞는 퍼즐 후보를 생성할 수 있게 한다.
3. 생성된 퍼즐을 검증하고 승인한다.
4. 승인된 퍼즐을 `World > Stage` 구조로 편성한다.
5. 각 스테이지에 canonical solution을 부여하고 테스트로 검증한다.
6. 검증된 퍼즐을 실제 게임 화면에서 플레이 가능하게 노출한다.

즉, 지금의 핵심은 `퍼즐 생성/검증/편성 체계`다.

## 먼저 읽을 문서

다음 에이전트나 작업자는 아래 순서로 읽으면 된다.

1. `AGENTS.md`
2. `docs/mvp-roadmap.md`
3. `docs/puzzle-constraint-framework.md`
4. `docs/puzzle-generation-spec.md`
5. `docs/implementation-spec.md`

## 문서 구조

핵심 문서:

- `docs/initial-game-design-document.md`
  제품 비전, 게임 정체성, 톤
- `docs/implementation-spec.md`
  화면 흐름, 조작, 저장, 인게임 UX
- `docs/mvp-roadmap.md`
  현재 MVP 정의와 실행 순서
- `docs/puzzle-constraint-framework.md`
  어떤 퍼즐 제약을 검증할지 정의
- `docs/puzzle-generation-spec.md`
  AI 퍼즐 생성 규칙과 승인 기준

보조 문서:

- `docs/letslogic-import-pipeline.md`
  외부 퍼즐 수입 참고 문서
- `docs/sokoban-research.md`
- `docs/sokoban-essential-elements.md`
- `docs/asset-sources.md`

## 현재 구현 상태

- 최소 플레이 가능한 웹 프로토타입 존재
- 소코반 엔진, 이동/밀기/클리어/Undo/Restart 구현
- 키보드, 온스크린 버튼, 모바일 스와이프 입력 지원
- `Auto Solve` 지원
- 로컬 진행 저장 지원
- replay 테스트 존재
- 브라우저 smoke test 존재
- 외부 퍼즐 import/generate 스캐폴딩 존재

## 실행

- `npm install`
- `npm run dev`
- `npm run test`
- `npm run e2e:smoke`
- `npm run lint`
- `npm run typecheck`
- `npm run build`

## 지금 당장 중요한 것

- 어떤 퍼즐 제약이 재미있는지 정의
- AI 퍼즐 생성 규칙 확정
- 승인 기준 확정
- 첫 월드 묶음 제작

## 검증 명령

- `npm run test`
- `npm run e2e:smoke`
- `npm run lint`
- `npm run typecheck`
- `npm run build`

# AGENTS.md

## Repository Goal

이 저장소는 `GameHub` 공개 모노레포다. 루트는 허브 앱, 문서, 공통 규약, CI/CD를 담당하고, 개별 게임은 `apps/<game-id>` 아래에서 독립적으로 개발한다.

## Folder Ownership

- `apps/hub`
  - 허브 홈, 게임 목록, 공통 진입 UX
- `apps/sokoban`
  - Sokoban 게임, 퍼즐 파이프라인, 관련 문서와 조사 자료
- `packages/game-sdk`
  - 게임 등록 타입, 공통 메타 계약
- `docs`
  - 저장소 구조, 작업 흐름, 배포/CI 문서
- `research`
  - 허브 차원의 조사 메모

## Required Workflow

1. 루트 작업 전 `README.md`와 이 문서를 읽는다.
2. 특정 게임 작업 전 해당 게임의 `README.md`와 `docs/`를 읽는다.
3. 공통 구조 변경은 가능한 한 루트에서만 처리한다.
4. 개별 게임 수정은 해당 `apps/<game-id>` 내부에 한정한다.
5. 다른 에이전트와 병렬 작업할 때는 파일 소유권을 먼저 나눈다.

## Parallel Work Rules

- 메인 에이전트:
  - 루트 문서
  - 허브 앱
  - CI/CD
  - 공통 패키지
- 게임 담당 에이전트:
  - 자기 게임 폴더만 수정
- 공통 파일을 여러 에이전트가 동시에 수정하지 않는다.
- 새 게임 추가 시 `apps/<game-id>`와 `packages/game-sdk` 계약만 맞추면 허브에 등록할 수 있어야 한다.

## Validation

작업 완료 전 가능한 한 아래를 실행한다.

- `npm run lint`
- `npm run typecheck`
- `npm run test`
- `npm run e2e:smoke`
- `npm run build`

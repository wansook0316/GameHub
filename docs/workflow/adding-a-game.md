# Adding A Game

새 게임은 아래 구조를 기본으로 추가한다.

```text
apps/<game-id>/
  README.md
  package.json
  src/
  docs/
  research/
```

## Minimum Requirements

1. `@gamehub/game-sdk`의 `GameDefinition` 계약을 따른다.
2. 허브가 가져올 수 있는 export를 제공한다.
3. 게임 설명, 현재 상태, 실행 방법을 `README.md`에 적는다.
4. 기획/조사 문서를 `docs/` 또는 `research/`에 둔다.
5. 가능한 한 `lint`, `typecheck`, `test`, `build` 스크립트를 제공한다.

## Registration Flow

1. `apps/<game-id>/src/index.ts`에서 게임 정의를 export
2. `apps/hub/src/games.ts`에 등록
3. 필요 시 해당 게임 전용 테스트를 추가

## Ownership

- 새 게임 폴더는 해당 게임 담당 에이전트가 소유한다.
- 루트 공통 파일 수정은 메인 담당과 충돌하지 않게 최소화한다.

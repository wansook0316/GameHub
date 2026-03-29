# Cat Yarn Sokoban

웹 기반 Sokoban 프로토타입이자, AI-assisted puzzle production pipeline 실험용 게임입니다.

## Current Focus

- 퍼즐 제약 설계
- AI 후보 생성 규칙
- 후보 검증과 승인
- `World > Stage` 편성
- canonical solution 검증
- 게임형 UX와 game-feel 보강

## Folder Layout

- `src/`
  - 게임 엔진, UI, 런타임 데이터
- `data/`
  - 외부 퍼즐 데이터와 승인 manifest
- `scripts/`
  - import, validate, promote, generate 스크립트
- `docs/`
  - Sokoban 설계 및 실행 문서

## Commands

- `npm run dev --workspace @gamehub/sokoban`
- `npm run test --workspace @gamehub/sokoban`
- `npm run lint --workspace @gamehub/sokoban`
- `npm run typecheck --workspace @gamehub/sokoban`
- `npm run build --workspace @gamehub/sokoban`

Pipeline:

- `npm run validate:world --workspace @gamehub/sokoban -- <proposal-path>`
- `npm run preview:world --workspace @gamehub/sokoban -- <proposal-path>`
- `npm run promote:world --workspace @gamehub/sokoban -- <proposal-path> <review-path>`

## Read First

1. `AGENTS.md`
2. `docs/mvp-roadmap.md`
3. `docs/puzzle-constraint-framework.md`
4. `docs/puzzle-generation-spec.md`
5. `docs/implementation-spec.md`
6. `docs/world-generator-spec.md`
7. `docs/game-feel-spec.md`

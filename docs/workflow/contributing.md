# Contributing Workflow

## Branching

- `main`: 배포 가능한 기본 브랜치
- 기능 브랜치 예시:
  - `feat/hub-home`
  - `feat/sokoban-world-pipeline`
  - `feat/game-<id>-initial`

## Agent-Oriented Ownership

- 허브/루트 작업은 메인 담당이 처리한다.
- 게임 작업은 해당 게임 담당 에이전트가 처리한다.
- 공통 파일 충돌을 피하기 위해 루트 수정 권한을 좁게 유지한다.

## Pull Request Checklist

- 관련 게임 `README.md` 갱신
- 필요한 문서/조사 결과 갱신
- `npm run lint`
- `npm run typecheck`
- `npm run test`
- `npm run build`
- 필요한 경우 `npm run e2e:smoke`

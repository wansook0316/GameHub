# Monorepo Architecture

`GameHub`는 `apps/` 기반 공개 모노레포다.

## Principles

- 허브와 게임을 분리한다.
- 게임은 폴더 단위로 독립 작업 가능해야 한다.
- 공통 규약은 최소화한다.
- CI는 루트에서 공통으로 집행한다.
- 공개 저장소 기준으로 라이선스와 외부 콘텐츠 출처를 분리한다.

## Package Layout

- `apps/hub`
  - 메인 진입 앱
- `apps/sokoban`
  - 기존 Sokoban 게임과 퍼즐 파이프라인
- `packages/game-sdk`
  - 게임 등록용 타입

## Deployment Shape

- 기본 배포 대상: `apps/hub`
- 허브는 등록된 게임 컴포넌트를 렌더링한다.
- 필요 시 개별 게임을 별도 배포 대상으로 추가할 수 있다.

# GameHub

`GameHub`는 여러 웹 게임을 한 저장소에서 운영하는 공개 모노레포입니다. 허브 앱은 게임 목록, 현재 상태, 진입 경로를 제공하고, 각 게임은 `apps/<game-id>` 아래에서 독립적으로 개발됩니다.

현재 포함된 게임:

- `sokoban`: AI-assisted puzzle pipeline을 포함한 Sokoban prototype

## Repository Structure

```text
.
|-- apps/
|   |-- hub/
|   `-- sokoban/
|-- packages/
|   `-- game-sdk/
|-- docs/
|   |-- architecture/
|   `-- workflow/
|-- research/
|   `-- hub/
|-- .github/workflows/
|-- LICENSE
`-- THIRD_PARTY.md
```

## Working Model

- 루트는 허브, 공통 규약, CI/CD, 문서를 담당합니다.
- 각 게임은 `apps/<game-id>` 아래에서 독립적으로 빌드, 테스트, 문서화합니다.
- 새 게임을 추가할 때는 `apps/<game-id>`와 해당 게임의 `README.md`, `docs/`, `research/`를 함께 추가합니다.
- 허브에 게임을 노출하려면 해당 게임이 `@gamehub/game-sdk`의 `GameDefinition` 계약을 따라야 합니다.

## Commands

- `npm install`
- `npm run dev`
- `npm run dev:sokoban`
- `npm run lint`
- `npm run typecheck`
- `npm run test`
- `npm run e2e:smoke`
- `npm run build`

Sokoban pipeline commands:

- `npm run validate:world`
- `npm run preview:world`
- `npm run promote:world`
- `npm run generate:worlds`

## Public Repo Checklist

- 코드 라이선스는 루트 [`LICENSE`](./LICENSE)에 정의합니다.
- 외부 퍼즐 데이터, 오디오, 기타 자산 출처는 [`THIRD_PARTY.md`](./THIRD_PARTY.md)에 정리합니다.
- 각 게임은 자기 폴더의 `README.md`에서 게임 설명, 실행 방법, 테스트 방법, 조사 자료 위치를 명시해야 합니다.

## Deployment

- Vercel 메인 배포 대상은 `apps/hub`입니다.
- 허브는 저장소 내부 게임 목록을 렌더링하고, 각 게임 컴포넌트를 런타임에서 로드합니다.
- GitHub Actions는 lint, typecheck, unit test, smoke e2e, build를 수행합니다.

## Next Agent Guidance

1. 루트 [`AGENTS.md`](./AGENTS.md)를 읽습니다.
2. 작업할 게임의 `README.md`와 `docs/`를 먼저 확인합니다.
3. 공통 규약 변경은 루트에서, 게임 로직 변경은 해당 게임 폴더 안에서 처리합니다.

# World Generator Spec

## 목적

이 문서는 `AI World Generator`와 `AI World Reviewer`를 분리해서 운영하기 위한 기준 문서다.

핵심 아이디어는 단순하다.

- 생성기:
  - 새로운 `World`를 제안한다
  - 월드 컨셉, 난이도 곡선, 보스 스테이지까지 포함한 세트를 만든다
- 검증기:
  - 이 월드가 실제로 재미있고, 제약 정체성이 분명하고, 난이도 상승이 자연스러운지 판정한다
  - 부족하면 `reject` 또는 `regenerate`를 내린다

중요:

- `AI review`는 선택이 아니라 필수 게이트다.
- 월드는 `deterministic validation`만 통과했다고 승인할 수 없다.

즉, 프로젝트의 단위는 이제 `개별 스테이지`만이 아니라 `월드 제안서`다.

## World Generator의 책임

월드 생성기는 아래를 한 번에 만들어야 한다.

1. 월드 컨셉
2. 월드 학습 목표
3. 월드 내 스테이지 수
4. 초반 -> 중반 -> 후반 -> 보스의 난이도 전개
5. 각 스테이지의 의도된 핵심 질문
6. 각 스테이지의 canonical solution

즉, 월드 생성기의 출력은 `스테이지 모음`이 아니라 `progression package`다.

## World Reviewer의 책임

월드 검증기는 아래를 본다.

1. 각 스테이지가 유효한가
2. 각 스테이지가 의도된 constraint family를 잘 표현하는가
3. 스테이지 순서가 점점 어려워지는가
4. 중간 스테이지가 월드의 학습 연쇄를 제대로 만들고 있는가
5. 마지막 스테이지가 실제로 `boss` 역할을 하는가
6. 전체 월드가 플레이어에게 기억에 남는 한 줄 설명으로 요약 가능한가
7. 오디오/비주얼/보스 표현까지 고려했을 때 게임 안에서 개성 있는 월드로 느껴지는가

## World 단위 상태 전이

월드는 아래 상태를 거친다.

1. `proposed`
2. `stage-validity-pass`
3. `stage-solution-pass`
4. `ai-world-review`
5. `subagent-review`
6. `world-progression-review`
7. `boss-review`
8. 최종:
   - `approved`
   - `rejected`
   - `regenerate`

`ai-world-review`가 없으면 승인 불가다.

## 좋은 월드의 최소 조건

- 최소 5개 이상의 스테이지
- 난이도 상승이 눈에 띄게 존재
- 초반은 월드의 핵심 질문을 가르침
- 중반은 그 질문을 다른 형태로 변형
- 후반은 같은 질문을 더 빡빡하게 결합
- 마지막은 `boss`로서 월드의 아이디어를 가장 선명하게 압축

## 보스 스테이지 정의

보스 스테이지는 단순히 가장 긴 퍼즐이 아니다.

좋은 보스는 아래를 만족해야 한다.

- 월드의 핵심 제약을 가장 분명하게 드러낸다
- 이전 스테이지에서 배운 판단을 재사용하게 만든다
- 첫눈에 위압감이 있지만 억지 랜덤 데드락 퍼즐은 아니다
- 풀고 나면 "이 월드가 무슨 월드였는지"가 기억에 남는다

## World Generator 입력 형식

```json
{
  "worldId": "world-d",
  "constraintFamily": "repositioning-puzzle",
  "worldName": "Temporary Parking",
  "highConcept": "바로 목표로 보내지 말고 임시 위치를 활용해야 하는 월드",
  "worldLearningGoal": "실타래를 잠시 보관하고 다시 꺼내는 사고를 학습시킨다.",
  "themeDirection": "서랍과 좁은 수납 공간이 있는 정리 중심 공간",
  "targetStageCount": 6,
  "bossStageRequired": true,
  "stagePlan": [
    {
      "slot": 1,
      "stageId": "d-1",
      "role": "intro",
      "difficulty": "easy",
      "targetLearningBeat": "임시 위치가 필요하다는 사실을 처음 가르친다.",
      "targetCoreQuestion": "지금 바로 목표로 보내지 말아야 하는가",
      "targetSolutionLength": { "min": 8, "max": 16 },
      "boxCount": 2
    }
  ],
  "requiredFeatures": [
    "중간 대기 위치가 실제로 필요할 것"
  ],
  "forbiddenPatterns": [
    "직선 밀기만으로 해결되는 구조"
  ]
}
```

## World Proposal 출력 형식

생성기는 아래를 반환한다.

- 월드 brief
- 스테이지 계획
- 실제 스테이지 grid
- canonical solution

저장 위치:

```text
data/pipeline/world-proposals/
```

## World Reviewer 출력 형식

검증기는 아래를 반환한다.

- 전체 월드 verdict
- 스테이지별 verdict
- progression verdict
- boss verdict
- regenerate instructions

저장 위치:

```text
data/pipeline/world-reviews/
```

## 추천 운영 루프

1. World Generator가 월드 제안서 생성
2. 기계적 검사로 모든 스테이지 legality/solver 검증
3. AI review가 월드 전체 재미, 제약 정체성, 난이도 상승, 보스 적합성 검토
4. 서브에이전트가 독립적으로 월드 progression과 boss 적합성 재검토
5. `approved`면 승인 세트로 승격
6. `regenerate`면 월드 단위로 다시 생성

핵심은 `맵 몇 개가 풀리느냐`가 아니라 `하나의 월드가 실제로 학습 곡선을 가지느냐`다.

## 로컬 검증 명령

월드 제안서를 로컬에서 다루는 기본 명령은 아래다.

1. proposal 검증

```bash
npm run validate:world -- data/pipeline/world-proposals/<world>.proposal.json
```

결과:

- `data/pipeline/world-reviews/<world>.review.json` 생성

2. proposal 프리뷰

```bash
npm run preview:world -- data/pipeline/world-proposals/<world>.proposal.json
```

결과:

- proposal의 스테이지만으로 `src/game/data/generated/worlds.generated.ts`를 다시 씀
- `npm run dev`로 바로 브라우저 확인 가능

3. approved 승격

```bash
npm run promote:world -- data/pipeline/world-proposals/<world>.proposal.json data/pipeline/world-reviews/<world>.review.json
npm run generate:worlds
```

조건:

- deterministic validation, AI review, subagent review verdict가 모두 승인 가능 상태여야 한다
- 승격 후에는 게임 런타임 월드 데이터로 다시 생성한다

## 다음 에이전트에게 필요한 현재 우선순위

다음 에이전트는 아래를 바로 수행해야 한다.

1. `AI review mandatory`를 스크립트와 문서에 강제한다
2. 월드별 `review manifest`에 AI/world-level verdict를 명시적으로 저장한다
3. `docs/game-feel-spec.md`를 기준으로 실제 게임형 UX 작업을 시작한다
4. `Title Screen`, `World Select`, `Stage Select`, `Stage Clear`를 먼저 고친다
5. 최소 효과음과 BGM 연결 계획까지 포함해 제품 감각을 올린다

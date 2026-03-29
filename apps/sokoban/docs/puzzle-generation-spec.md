# Puzzle Generation Spec

## 목적

이 문서는 AI가 소코반 퍼즐 후보를 생성할 때 따라야 하는 규칙을 정의한다.

현재 목표는 `많은 퍼즐`이 아니라 `승인 가능한 퍼즐 후보를 안정적으로 생성하는 것`이다.

## 생성 원칙

- AI는 감성 테마보다 퍼즐 제약을 먼저 받아야 한다.
- 각 생성 요청은 하나의 제약 유형에 집중해야 한다.
- 퍼즐은 반드시 현재 엔진 포맷으로 변환 가능해야 한다.
- 퍼즐은 solver 또는 canonical solution 확보 가능성이 높아야 한다.

## 입력 단위

AI 생성 요청은 최소 아래 정보를 포함해야 한다.

- 제약 유형
- 목표 난이도
- 최대 맵 크기
- 상자 수 범위
- 금지 패턴
- 권장 해법 길이 범위

## 난이도 기준 초안

- `intro`
  - 1~2개 상자
  - 짧은 해법
  - 실수 복구가 쉬움
- `easy`
  - 1~2개 상자
  - 단순한 순서 판단 포함
- `medium`
  - 2~3개 상자
  - 재배치 또는 공간 압박 포함
- `hard`
  - 다중 상자
  - 선행 정리 또는 긴 계획 필요
- `expert`
  - 긴 해법
  - 고강도 순서 의존

## 공통 승인 기준

- 정확히 한 명의 플레이어 시작 위치를 가져야 한다
- 목표 수와 상자 수가 일치해야 한다
- 퍼즐의 핵심 질문이 분명해야 한다
- 같은 제약 내에서도 변형성이 있어야 한다
- replay 테스트에 넣을 수 있어야 한다

## 공통 반려 기준

- 사실상 랜덤 미로처럼 느껴지는 퍼즐
- 데드락 위험만 높고 통찰이 적은 퍼즐
- 처음 몇 수만 제외하면 기계 반복처럼 느껴지는 퍼즐
- 제약 정체성이 약한 퍼즐
- 같은 월드 안 다른 퍼즐과 지나치게 유사한 퍼즐

## 생성 후 처리

1. 퍼즐 후보 생성
2. 유효성 검사
3. 해답 탐색 또는 canonical solution 확보
4. 검증 리포트 생성
5. AI 게임성 검토
6. 서브에이전트 독립 검토
6. 태깅
7. 사람 검토
8. `approved`, `rejected`, `regenerate`

중요:

- `AI review`는 항상 진행한다.
- `AI review`가 없는 후보/월드는 승인할 수 없다.

## 현재 단계에서 중요한 것

- AI 생성량보다 승인률
- 감성 설명보다 퍼즐 품질
- 월드 이름보다 제약 정체성

## 다음 작업

- 제약별 프롬프트 템플릿 정의
- 제약별 금지 패턴 목록 확장
- 후보 생성 포맷과 승인 manifest 형식 확정

## 생성 파이프라인 원칙

AI는 `맵을 멋대로 발명하는 블랙박스`가 아니라, 우리가 정의한 `constraint family`를 만족하는 후보를 생성하는 작업자처럼 다뤄야 한다.

생성 파이프라인은 아래 순서를 따른다.

1. 월드 후보 또는 제약 가족 정의
2. 해당 제약에 맞는 생성 규정 작성
3. AI에게 후보 퍼즐 세트 생성 요청
4. 형식/유효성 검사
5. canonical solution 확보
6. 사람 검토 및 승인
7. 승인 세트를 월드로 편성

## AI에게 줄 생성 요청 형식

각 생성 요청은 아래 구조를 기본으로 한다.

```json
{
  "constraintFamily": "corridor-pressure",
  "worldLearningGoal": "좁은 통로에 진입하기 전에 작업 순서를 판단하게 만든다.",
  "difficulty": "easy",
  "mapSizeRange": { "minWidth": 6, "maxWidth": 8, "minHeight": 6, "maxHeight": 8 },
  "boxCountRange": { "min": 1, "max": 2 },
  "requiredFeatures": [
    "최소 하나의 병목 통로",
    "플레이어가 복도에 들어가기 전 판단해야 하는 상자"
  ],
  "forbiddenPatterns": [
    "복도를 쓰지 않고도 해결 가능한 우회 구조",
    "첫 3수 안에 벽 모서리 데드락이 너무 쉽게 발생하는 구조"
  ],
  "targetSolutionLength": { "min": 8, "max": 24 },
  "expectedCoreQuestion": "지금 이 상자를 복도 안으로 밀어도 되는가"
}
```

## AI 산출물 형식

AI는 각 요청마다 단일 퍼즐이 아니라 `후보 세트`를 반환하는 것이 좋다.

권장 출력 단위:

```json
{
  "constraintFamily": "corridor-pressure",
  "difficulty": "easy",
  "candidates": [
    {
      "candidateId": "corridor-pressure-easy-001",
      "grid": [
        "#######",
        "#..G..#",
        "#..Y..#",
        "#..P..#",
        "#######"
      ],
      "intendedCoreQuestion": "목표 진입 전에 통로를 열어야 하는가",
      "authorNotes": "복도 진입 순서를 시험하는 작은 후보"
    }
  ]
}
```

## 제약별 생성 규정의 최소 필드

각 제약에는 아래 필드를 반드시 채운다.

- `constraintFamily`
- `worldLabel`
- `worldLearningGoal`
- `difficultyBand`
- `recommendedMapSizes`
- `recommendedBoxCounts`
- `requiredFeatures`
- `forbiddenPatterns`
- `solutionLengthTarget`
- `reviewChecklist`

## 첫 생성 실험 권장 배치

초기 실험은 아래처럼 작게 시작하는 것이 좋다.

1. `Open Space Ordering`
   - `intro` 8개
   - `easy` 8개
2. `Corridor Pressure`
   - `intro` 6개
   - `easy` 8개
3. `Goal Commitment`
   - `easy` 8개
   - `medium` 8개
4. `Repositioning Puzzle`
   - `medium` 8개

이 정도면 어떤 제약이 월드로 성장 가능한지 빠르게 판단할 수 있다.

## 생성 후 검증 체크리스트

각 후보는 아래 순서로 걸러야 한다.

1. 문자 포맷이 엔진 입력과 호환되는가
2. 플레이어 시작 위치가 정확히 1개인가
3. 실타래 수와 목표 수가 같은가
4. solver 또는 canonical solution 확보가 가능한가
5. intendedCoreQuestion과 실제 플레이 경험이 일치하는가
6. 같은 배치 변형만 반복한 중복 후보가 아닌가
7. 데드락 위험만 높고 통찰은 빈약한 퍼즐이 아닌가
8. canonical solution보다 훨씬 단순한 우회 해법이 있는가
9. 해법 길이, 밀기 수, 구조 복잡도가 목표 난이도를 뒷받침하는가

## 후보 상태 전이

후보는 아래 상태를 명시적으로 거치는 것이 좋다.

1. `generated`
2. `legality-pass`
3. `solver-pass`
4. `quality-review`
5. `difficulty-placement`
6. 최종:
   - `approved`
   - `rejected`
   - `regenerate`

이 상태 구분이 없으면 승인 기준이 쉽게 흔들린다.

## 서브에이전트 검증 단계

생성 후보는 메인 에이전트만 보고 승인하지 않는다.

권장 루프:

1. 메인 에이전트가 후보 세트 생성
2. 로컬 스크립트가 기계적 유효성 검사
3. AI review가 게임성과 제약 적합성 1차 리뷰
4. 독립 서브에이전트가 2차 리뷰
5. 두 결과를 합쳐 `approve`, `reject`, `regenerate` 결정
6. `regenerate`면 더 엄격한 금지 패턴과 보정 지시를 넣어 다시 생성

서브에이전트는 아래에 특히 엄격해야 한다.

- 제약 정체성이 약한 퍼즐
- 겉보기만 다른 반복 배치
- 의도 난이도와 실제 체감 난이도가 어긋나는 퍼즐
- 실수 유도만 많고 통찰이 빈약한 퍼즐
- canonical solution은 있지만 더 단순한 치즈 해법이 있는 퍼즐
- 월드 내 인접 스테이지와 사실상 같은 아이디어를 반복하는 퍼즐

## 승인 manifest 형식

승인 또는 반려는 아래처럼 세트 단위로 관리하는 것이 좋다.

```json
{
  "constraintFamily": "open-space-ordering",
  "worldLabel": "World A",
  "reviewedAt": "2026-03-29",
  "stages": [
    {
      "id": "a-1",
      "status": "approved",
      "difficulty": "intro",
      "coreQuestion": "어느 실타래를 먼저 정리해야 하는가",
      "approvalReason": "열린 공간 안에서 순서 판단이 명확하고 초반 학습용으로 적합하다.",
      "grid": [
        "#######",
        "#..G..#",
        "#..Y..#",
        "#..P..#",
        "#######"
      ],
      "canonicalSolution": "U"
    }
  ]
}
```

## 답안 관리 원칙

AI 생성 퍼즐은 반드시 `해답 세트`와 같이 보관한다.

각 승인 퍼즐에는 최소 아래를 저장한다.

- `canonicalSolution`
- `solutionLength`
- `solverVerified`
- `replayVerified`
- `coreQuestion`
- `approvalReason`

선택적으로 아래도 저장할 수 있다.

- `alternateSolutions`
- `moveOptimalKnown`
- `pushOptimalKnown`
- `teachingNotes`

## 저장소 내 추천 저장 위치

실제 작업 파일은 아래처럼 분리하는 것이 좋다.

```text
data/
  pipeline/
    candidates/
      world-a-open-space-ordering.intro.json
      world-b-corridor-pressure.easy.json
    approved/
      world-a-open-space-ordering.approved.json
      world-b-corridor-pressure.approved.json
    reviews/
      world-a-open-space-ordering.intro.review.json
```

의도:

- `candidates/`는 AI가 만든 초안 세트
- `approved/`는 사람이 검토하고 답안까지 붙인 세트
- `reviews/`는 자동 검사와 AI 리뷰 결과
- 런타임 노출 전에는 이 디렉터리에서 먼저 품질과 제약 정체성을 검토

## Let's Logic 조사 결과의 사용 방식

`Let's Logic`은 프로덕션 맵 소스가 아니라 `제약 관찰용 레퍼런스 코퍼스`로 사용한다.

허용되는 활용:

- 어떤 제약이 실제로 재미를 만드는지 조사
- 어떤 컬렉션이 특정 제약 가족을 잘 보여주는지 관찰
- 난이도 구간별 대표 퍼즐 구조를 요약
- 금지 패턴과 권장 패턴을 정리

직접 목표로 삼지 않는 것:

- 원본 퍼즐을 그대로 게임 월드에 넣는 것
- 원본 맵을 거의 그대로 복제하는 것

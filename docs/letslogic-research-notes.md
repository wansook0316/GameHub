# Let's Logic Research Notes

## 목적

이 문서는 `Let's Logic`을 직접 프로덕션 레벨 공급원으로 쓰기보다, `World 설계`와 `AI 퍼즐 생성 규정`을 만들기 위한 레퍼런스 코퍼스로 사용하는 조사 노트다.

핵심 질문은 아래다.

- 어떤 퍼즐 구조가 월드 하나를 이끌 만큼 풍부한가
- 어떤 구조는 초반 학습용으로 좋고, 어떤 구조는 중후반용인가
- AI 생성 규칙에 어떤 `requiredFeatures`와 `forbiddenPatterns`를 넣어야 하는가

## 사용 원칙

- 원본 퍼즐을 그대로 게임에 넣는 것이 목적이 아니다.
- 원본 맵을 거의 그대로 복제하는 것도 목표가 아니다.
- 조사 결과는 `구조`, `난이도 신호`, `핵심 질문`, `금지 패턴` 중심으로 요약한다.
- 필요 시 원본 컬렉션, 레벨 ID, URL을 참조 메타데이터로만 남긴다.

## 조사 단위

각 관찰 항목은 아래 형식으로 남긴다.

```md
### Observation 001

- Source collection:
- Level reference:
- Constraint family:
- Difficulty signal:
- Core question:
- Why it works:
- Risk if copied naively:
- Derivable generation rule:
```

## 우선 볼 컬렉션

초기 조사 우선순위:

- `Microban`
  - 아주 작은 퍼즐에서 학습 질문이 선명한지 보기 좋음
- `Original + Extra`
  - 전통적인 소코반 구조를 폭넓게 관찰하기 좋음
- `Novoban`
  - 현재 저장소 파이프라인과도 연결돼 있어 비교가 쉬움

## 제약 가족별 관찰 포인트

### Open Space Ordering

관찰할 것:

- 넓어 보이는 공간에서도 실제 순서 의존이 생기는 방식
- 어느 상자를 먼저 처리해야 길이 열리는지
- 열린 공간이 단순 자유도가 아니라 `판단 부담`으로 바뀌는 조건

AI 규정으로 환원할 것:

- 열린 공간이 있어도 상자 간 간섭이 발생해야 한다
- 어느 상자를 먼저 처리할지 명확한 질문이 있어야 한다
- 넓기만 하고 판단이 없는 배치는 제외한다

### Corridor Pressure

관찰할 것:

- 병목 통로가 해법에서 실제로 의미를 가지는지
- 복도 진입 순서가 어떻게 장기 결과를 바꾸는지
- 회전 공간 부족이 단순 짜증이 아니라 계획성으로 이어지는지

AI 규정으로 환원할 것:

- 최소 하나의 병목 통로
- 복도 진입 전 결정해야 하는 상자 또는 목표
- 우회로가 너무 많아 압박이 사라지는 구조는 제외

### Goal Commitment

관찰할 것:

- 목표 칸 확정 시점이 공간 구조에 어떤 영향을 주는지
- 목표 순서가 퍼즐 핵심으로 읽히는지
- 목표가 단순 종착점이 아니라 전략적 잠금 장치로 작동하는지

AI 규정으로 환원할 것:

- 최소 두 개 이상의 목표 또는 목표 관련 순서 판단
- 목표 조기 확정이 손해일 수 있는 구조
- 목표 순서와 무관한 배치는 제외

### Repositioning Puzzle

관찰할 것:

- 임시 배치 지점이 실제로 해법의 일부인지
- 직행보다 우회 정리가 필요한 이유가 분명한지
- 임시 정리 후 다시 밀어야 하는 흐름이 자연스러운지

AI 규정으로 환원할 것:

- 중간 대기 위치가 실제로 필요해야 한다
- 한 번에 목표로 직행 가능한 구조는 제외한다
- 단순 왕복 노동처럼 느껴지는 구조는 제외한다

## World 설계로 연결하는 방식

조사 후에는 각 제약 가족을 아래 기준으로 평가한다.

- `intro` 퍼즐이 잘 나오는가
- `easy`에서 같은 질문을 더 풍부하게 확장할 수 있는가
- `medium` 이상에서 공간 관리나 순서 계획으로 자연스럽게 발전하는가
- 비슷한 배치 반복 없이 최소 6~10개 스테이지를 구성할 수 있는가

이 기준을 만족하면 월드 후보로 승격한다.

## AI 생성 작업 지시 예시

조사 결과를 바탕으로 AI에게는 아래처럼 지시한다.

```text
Constraint family: Goal Commitment
Difficulty: easy
Map size: 6x6 to 8x8
Boxes: 2
Required features:
- 목표 확정 순서가 중요할 것
- 너무 이른 목표 진입이 다른 상자의 경로를 막을 것
Forbidden patterns:
- 두 상자가 거의 독립적으로 처리되는 구조
- 목표 순서가 실제로 중요하지 않은 구조
Expected core question:
- 이 목표를 지금 확정해도 되는가
Return:
- 8 candidate grids
- one-sentence intent note per candidate
```

## 해답 세트 관리 원칙

생성된 후보가 승인되면 반드시 아래와 함께 저장한다.

- `grid`
- `constraintFamily`
- `difficulty`
- `canonicalSolution`
- `solutionLength`
- `coreQuestion`
- `approvalReason`

즉, 스테이지는 항상 `문제 + 의도 + 답안` 세트로 관리한다.

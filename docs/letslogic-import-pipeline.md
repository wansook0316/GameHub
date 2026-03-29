# Let's Logic Import Pipeline

## 목적

이 문서는 `Let's Logic`의 소코반 레벨을 현재 프로젝트에서 두 가지 방식으로 다루는 운영 기준을 정의한다.

핵심 목표는 아래와 같다.

- `research corpus`로 사용해 좋은 퍼즐 구조를 분석한다.
- 외부 레벨을 무분별하게 복사하지 않고, 추적 가능한 데이터 파이프라인으로 관리한다.
- 원본 메타데이터를 유지한다.
- 내부 포맷과 테스트 구조에 맞게 정규화한다.
- 최종 게임에 들어가는 스테이지는 반드시 사람이 큐레이션한다.

현재 우선순위는 `직접 게임 수입`보다 `월드 설계와 생성 규칙 수립을 위한 조사` 쪽이 더 높다.

## 우선 사용 방식: Research Corpus

현재 단계에서 `Let's Logic`의 1차 용도는 아래다.

1. 어떤 퍼즐 제약이 실제로 월드 하나를 이끌 수 있는지 조사
2. 어떤 난이도 구간에서 어떤 구조가 잘 작동하는지 관찰
3. AI 생성 규칙에 넣을 `requiredFeatures`와 `forbiddenPatterns`를 정리
4. 월드별 학습 곡선을 설계

즉, `맵 가져오기`보다 먼저 `구조 관찰`에 쓴다.

## 확인된 외부 조건

2026년 3월 29일 기준 확인한 내용:

- `Let's Logic`은 약 `670`개의 컬렉션과 `53,995`개의 레벨을 제공한다.
- API는 존재하지만 `API key`가 필요하다.
- API 문서에는 아래 엔드포인트가 명시돼 있다.
  - `POST /api/v1/collections`
  - `POST /api/v1/collection/{collection_id}`
  - `POST /api/v1/level/{level_id}`
  - `POST /api/v1/records`
- 사이트는 입문용 컬렉션으로 `Microban`, `Original + Extra`, `Novoban`을 직접 추천한다.

참고:

- https://www.letslogic.com/
- https://www.letslogic.com/api
- https://www.letslogic.com/faq

주의:

- 현재 저장소에는 `Let's Logic` API 키가 없다.
- 실제 importer 구현 전에는 응답 JSON 필드를 실데이터로 검증해야 한다.
- 저작권, 재배포 가능 여부, 이용 조건은 별도로 확인해야 한다.

## 파이프라인 개요

외부 레벨은 아래 5단계를 거쳐야 한다.

1. 수집
2. 정규화
3. 큐레이션
4. 검증
5. 게임 편성

### 1. 수집

API 또는 수동 수집으로 원본 컬렉션과 원본 레벨 데이터를 가져온다.

이 단계의 원칙:

- 원본 필드는 가능한 한 손대지 않고 보존한다.
- 컬렉션 ID, 레벨 ID, 작성자, 출처 URL을 반드시 저장한다.
- 응답 시점과 수집 시점을 기록한다.

산출물 위치:

- `data/external/letslogic/raw/`

파일 예시:

- `data/external/letslogic/raw/collections.json`
- `data/external/letslogic/raw/collection-44.json`

### 2. 정규화

원본 응답을 현재 프로젝트가 이해할 수 있는 일관된 내부 구조로 변환한다.

이 단계에서 수행할 작업:

- 문자 기반 맵 데이터를 `grid: string[]`로 정리
- 폭/높이 계산 또는 보정
- 해답 표기를 내부 기준으로 통일
- 원본 메타데이터를 `source` 아래에 보존
- 내부 난이도 태그와 검토 상태 필드 추가

산출물 위치:

- `data/external/letslogic/normalized/`

파일 예시:

- `data/external/letslogic/normalized/collection-44.normalized.json`

### 3. 큐레이션

정규화된 레벨을 그대로 게임에 넣지 않고, 사람이 선별한다.

검토 기준:

- 모바일 화면 크기에 맞는가
- 퍼즐 품질이 좋은가
- 현재 World의 학습 주제와 맞는가
- 고양이/실타래/방석 테마에 무리 없이 치환 가능한가
- canonical solution 검증이 가능한가

검토 결과:

- `candidate`
- `approved`
- `rejected`

산출물 위치:

- `data/external/letslogic/curated/`

파일 예시:

- `data/external/letslogic/curated/world-2-candidates.json`
- `data/external/letslogic/curated/world-3-approved.json`

### 4. 검증

게임에 편입되기 전 아래를 반드시 검증한다.

- 플레이어 시작 위치가 정확히 1개인지
- 목표 수와 실타래 수가 일치하는지
- 지원하지 않는 문자가 없는지
- canonical solution이 실제로 클리어되는지
- 우리 엔진에서 정상 재생되는지

현재 저장소 기준으로는 기존 `replaySolution` 테스트 체계에 들어가야 한다.

### 5. 게임 편성

최종 승인된 레벨만 게임의 `World > Stage` 구조에 맞게 재배치한다.

중요:

- `Let's Logic` 컬렉션 구조를 그대로 게임 월드 구조로 쓰지 않는다.
- 월드는 우리 게임의 난이도 곡선과 테마에 맞게 재조립한다.
- 현재 프로젝트에서는 가능하면 원본 퍼즐 직접 편입보다 `관찰된 제약을 바탕으로 새 퍼즐을 생성`하는 방향을 우선한다.

예시:

- `World 1`: Microban 계열에서 극초반 학습 퍼즐만 선별
- `World 2`: 다중 실타래와 순서 판단이 필요한 중급 퍼즐
- `World 3`: 복도 압박과 재배치가 중요한 퍼즐

## 권장 디렉터리 구조

```text
data/
  external/
    letslogic/
      raw/
      normalized/
      curated/

src/
  game/
    data/
      external/
        letslogic/
          index.ts
          types.ts
```

## 데이터 모델 요약

데이터 모델의 기준 타입은 [index.ts](/Users/tars/Documents/Sokoban/src/game/data/external/letslogic/index.ts)와 [types.ts](/Users/tars/Documents/Sokoban/src/game/data/external/letslogic/types.ts)에 둔다.

핵심 분류는 아래와 같다.

- `RawLetsLogicCollection`
- `RawLetsLogicLevel`
- `NormalizedExternalStage`
- `CuratedExternalStage`
- `StageReview`
- `CuratedStageSet`

## 운영 원칙

- 외부 레벨은 원본과 게임용 데이터를 분리해서 보관한다.
- 최종 게임 데이터에는 출처 메타데이터를 남긴다.
- 대량 자동 편입은 금지한다.
- 사람이 실제로 플레이해 본 퍼즐만 승인한다.
- 승인된 스테이지는 테스트를 통과해야 한다.
- 조사 결과는 `constraint family`, `difficulty signal`, `design note` 형태로 요약해 별도 문서에 남긴다.

## 추천 시작 전략

초기에는 아래 순서가 가장 현실적이다.

1. `Microban`, `Original + Extra`, `Novoban` 중심으로 소량 수집
2. `World 1`용 튜토리얼 퍼즐 5~8개 선별
3. `World 2`용 중급 퍼즐 8~12개 선별
4. 내부 replay 테스트에 연결
5. 이후 더 어려운 컬렉션으로 확장

## 다음 구현 순서

1. `Let's Logic` API 키 확보
2. 실제 응답 예시 저장
3. importer 스크립트 작성
4. raw -> normalized 변환기 작성
5. 큐레이션 manifest 작성
6. 승인된 레벨을 게임 월드 데이터로 편입

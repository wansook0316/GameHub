# 무료 에셋 및 오디오 소스 조사

이 문서는 MVP에 사용할 수 있는 무료 레퍼런스 및 에셋 소스 후보를 정리한 문서다. 우선순위는 다음과 같다.

- 사용 조건이 단순한 라이선스
- 웹게임 프로젝트에 바로 가져오기 쉬운 포맷
- 현재 고양이/레트로/퍼즐 톤과 잘 맞는지

최우선 후보는 `CC0` 또는 사실상 제약이 매우 낮은 소스다.

## 1. 캐릭터/비주얼 후보

### 1.1 Cute Pixel Cats - Free Pack

- 링크: https://suzanagamedev.itch.io/cute-pixel-cats-pack
- 라이선스: CC0
- 용도: 고양이 캐릭터 후보
- 판단: 현재 테마와 직접적으로 맞는다. 다만 64x64 기준이라 최종 픽셀 밀도와 맞는지 확인 필요

### 1.2 A Cat

- 링크: https://opengameart.org/content/a-cat
- 라이선스: CC0
- 용도: 단일 고양이 스프라이트 참고
- 판단: 프로토타입이나 플레이어 캐릭터 탐색용 레퍼런스로 적합

### 1.3 Cats - Pixel Art

- 링크: https://opengameart.org/content/cats-pixel-art
- 라이선스: CC-BY 4.0
- 용도: 고양이 및 실타래 관련 아이콘 레퍼런스
- 판단: 시각 방향 참고에는 좋지만, 실제 채택 시 attribution 관리 필요

### 1.4 Free Pixel Art Ball Pack

- 링크: https://pixelfyed.itch.io/free-pixel-art-ball-pack
- 사용 조건 안내: 다운로드 후 사용 및 수정 가능, credit not required but appreciated
- 용도: 실타래 공 임시 대체 또는 색감 참고
- 판단: 실타래 자체는 아니지만 MVP placeholder로 쓰기 쉬움

### 1.5 Roguelike Indoor Pack

- 링크: https://opengameart.org/content/roguelike-indoor-pack
- 라이선스: CC0
- 용도: 실내 가구, 벽, 장애물 타일 후보
- 판단: 월드 배경과 가구형 장애물에 잘 맞음

## 2. 오디오 후보

### 2.1 Happy Chiptunes (Collection)

- 링크: https://opengameart.org/content/happy-chiptunes-collection
- 라이선스: CC0
- 용도: 타이틀/인게임 BGM 후보
- 판단: 가볍고 레트로한 톤이라 현재 기획 방향과 잘 맞음

### 2.2 Interface SFX Pack 1

- 링크: https://obsydianx.itch.io/interface-sfx-pack-1
- 라이선스: CC0
- 용도: 버튼, 메뉴, 확인/취소 계열 효과음
- 판단: UI 사운드 용도로 우선 검토 가치가 높음

### 2.3 Sound Effects Pack

- 링크: https://opengameart.org/content/sound-effects-pack
- 라이선스: CC0
- 용도: 일반 효과음, UI, 충돌, 움직임 보강
- 판단: 범용성이 높아 보조 SFX 후보로 유용

### 2.4 8-Bit Sound Effect Pack (Vol. 001)

- 링크: https://opengameart.org/content/8-bit-sound-effect-pack-vol-001
- 라이선스: CC0
- 용도: 레트로 감성의 짧은 효과음
- 판단: 이동/목표 도달/클리어용 짧은 SFX 후보

## 3. 채택 원칙

현재 단계에서는 아래 원칙을 따른다.

- 구현 시작 전, 실제 사용 에셋은 라이선스 문구를 원본 페이지에서 다시 확인한다.
- 가능하면 CC0 우선 사용
- CC-BY 사용 시 별도 attribution 문서가 필요
- MVP는 placeholder 사용을 허용하고, 최종 아트는 이후 교체 가능하게 설계한다.

## 4. 현재 권장 조합

MVP에서 가장 현실적인 조합은 아래다.

- 캐릭터: `Cute Pixel Cats - Free Pack` 또는 `A Cat`
- 실내 타일: `Roguelike Indoor Pack`
- UI 효과음: `Interface SFX Pack 1`
- 인게임 효과음: `8-Bit Sound Effect Pack (Vol. 001)` + `Sound Effects Pack`
- BGM: `Happy Chiptunes (Collection)`

## 5. 후속 작업

- 실제 채택 에셋 다운로드 및 `assets/third-party/` 정리
- 라이선스 사본 또는 링크 정리
- 크기/팔레트 기준에 맞게 픽셀 스케일 정책 확정

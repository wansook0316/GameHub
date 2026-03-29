# Puzzle Pipeline Data

이 디렉터리는 `World > Constraint Family > Candidate/Approved` 흐름으로 퍼즐 데이터를 관리하기 위한 작업 공간이다.

원칙:

- `candidates/`
  - AI가 생성한 후보 세트를 저장
  - 아직 게임 런타임에 직접 연결하지 않음
- `approved/`
  - 사람이 검토하고 canonical solution까지 붙인 승인 세트를 저장
  - 이 중 일부만 런타임 월드 데이터로 승격

각 파일은 아래를 함께 담아야 한다.

- 어떤 `constraint family`인지
- 어떤 `world learning goal`을 위한 세트인지
- 어떤 규정으로 생성됐는지
- 왜 승인 또는 반려됐는지
- canonical solution이 무엇인지

즉, 퍼즐은 항상 `문제 + 제약 + 의도 + 답안` 세트로 관리한다.

추가로 월드 단위 흐름도 분리한다.

- `world-proposals/`
  - AI가 제안한 월드 전체 패키지
  - 컨셉, stage progression, boss 포함
- `world-reviews/`
  - 월드 전체에 대한 검증 결과
  - progression, boss 적합성, regenerate 여부 포함

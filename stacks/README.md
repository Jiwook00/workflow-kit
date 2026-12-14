# stacks

스택별 설정이다. **실제 프로젝트에서 돌려 본 것만** 넣는다. 각 폴더 README 맨 위에 검증한 곳을 적는다. 아직 검증 중인 것은 README에 계획과 진행 이슈만 적고 파일은 넣지 않는다.

| 폴더          | 내용                                                            | 검증                                 |
| ------------- | --------------------------------------------------------------- | ------------------------------------ |
| `node-ts/`    | `check` 스크립트, 커밋 전 훅, 시크릿 검사, ESLint, CI           | afternoon-store · game-common-server |
| `playwright/` | 1280px·390px 두 폭, 단계마다 공통 검사와 스크린샷               | afternoon-store                      |
| `vercel/`     | 프리뷰 끄기, 운영 배포 묶기                                     | afternoon-store · checkin #139       |
| `compose/`    | 선택: Docker Compose 서버의 `compose` CI job, 운영 Compose 검사 | game-common-server (#13·#20·#27)     |
| `supabase/`   | 로컬 Supabase에서 pgTAP으로 RLS·트리거 테스트                   | 검증 전 (checkin #144)               |

파일을 복사한 뒤에는 그 저장소에 맞게 고친다. 고치다가 키트에도 필요한 변경이 보이면 여기로 가져온다.

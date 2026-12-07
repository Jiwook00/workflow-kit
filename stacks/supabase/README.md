# supabase

검증 전: checkin #144 (pgTAP), #146 (`deno test`)

PLAYBOOK 9번 장치를 Supabase에 맞춘 것이다. 권한이 RLS 정책과 트리거에 있으므로 로컬 Supabase에 붙여 pgTAP으로 테스트한다. 검증이 끝나면 테스트 헬퍼와 CI job 파일을 이 폴더에 넣는다.

## 계획

- `supabase/tests/*.sql`에 pgTAP 테스트를 두고 `supabase test db`로 돌린다
- 테스트 안에서 사용자를 바꿔 끼운다: `set local role authenticated`, `request.jwt.claims`
- 테스트 데이터는 테스트 안에서 만든다. `seed.sql`에 기대지 않는다
- CI: Supabase CLI → `supabase start`(필요 없는 서비스는 `-x`로 뺀다) → `supabase db reset` → `supabase test db`
- 첫 합격 기준은 권한 불변식이다: 비로그인·화이트리스트 밖 차단, 본인 것만 수정·삭제, 관리자 플래그는 앱에서 못 바꿈
- Edge Function(Deno)은 `deno test`·`deno check`·`deno lint`로 따로 돌리고, 외부 호출은 `fetch`를 주입한다

## 이미 알고 있는 것

- DELETE 정책이 빠진 테이블은 삭제가 에러 없이 0행으로 끝난다(checkin #115). 정책마다 "할 수 있다"와 "할 수 없다"를 둘 다 테스트한다
- Supabase MCP `apply_migration`은 파일 이름이 아니라 적용한 시각으로 버전을 기록한다. 파일 이름과 운영 버전을 맞춘다
- 추적하지 않는 `deno.lock`이 함수 배포를 막은 적이 있다

# node-ts

검증: afternoon-store (npm 워크스페이스, NestJS + Vite, Node 22) · game-common-server (NestJS, PostgreSQL·Redis 서비스 컨테이너, 발급 키 규칙)

PLAYBOOK 5·6·7·8번 장치다.

## 파일

| 파일                        | 복사할 곳                   | 내용                                                      |
| --------------------------- | --------------------------- | --------------------------------------------------------- |
| `scripts/check-secrets.mjs` | `scripts/check-secrets.mjs` | 추적 파일(CI) 또는 스테이징된 내용(훅)에서 키 접두사 검색 |
| `scripts/husky-install.mjs` | `scripts/husky-install.mjs` | 배포·CI 설치에서는 훅 설치를 건너뜀                       |
| `husky/pre-commit`          | `.husky/pre-commit`         | lint-staged와 시크릿 검사                                 |
| `eslint.config.mjs`         | `eslint.config.mjs`         | `strictTypeChecked` + 버그를 잡는 규칙                    |
| `workflows/ci.yml`          | `.github/workflows/ci.yml`  | PR마다 포맷·린트·타입·시크릿·테스트·빌드                  |
| `package.json.md`           | `package.json`에 합침       | 스크립트와 lint-staged 설정                               |
| `editorconfig`              | `.editorconfig`             |                                                           |

## 설치

```sh
npm i -D prettier eslint @eslint/js typescript-eslint globals husky lint-staged typescript @types/node@22
echo 22 > .nvmrc
```

`tsconfig.json`에는 `"strict": true`, `"noUncheckedIndexedAccess": true`를 켜고, **`scripts/`와 루트의 `*.mjs`, 테스트 폴더도 `include`에 넣고** `"types": ["node"]`를 둔다(`"allowJs": true`, `"checkJs": true`). 타입 정보를 쓰는 ESLint는 tsconfig에 없는 파일을 `was not found by the project service`로 거절하므로, 빠뜨리면 `eslint.config.mjs`, `scripts/*.mjs`, 테스트 파일에서 `npm run lint`가 실패한다. `typescript`와 `@types/node`가 없거나 `types`가 빠지면 `npm run typecheck`가 Node 내장 모듈과 `process`를 찾지 못한다(새 저장소에 적용해 보고 확인했다).

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "allowJs": true,
    "checkJs": true,
    "types": ["node"],
    "noEmit": true
  },
  "include": ["src", "test", "scripts", "*.mjs"]
}
```

## 기존 프로젝트에 넣을 때

- **먼저 잰다**: `npx eslint .`, `npx prettier --check .`, 엄격 설정을 켰을 때의 건수. 임시 ESLint 설정 파일은 **저장소 안에** 두고 돌린 뒤 지운다. 저장소 밖에 두면 플러그인을 찾지 못한다
- **기존 위반 정리와 도구 추가는 다른 커밋**으로 한다
- `eslint.config.mjs`는 한 번에 바꾸지 않는다. 지금 설정에 `no-floating-promises`, `no-misused-promises`부터 하나씩 더한다(PLAYBOOK 8번)
- 공개된 값(로컬 Supabase 데모 키 등)은 `check-secrets.mjs`의 `allow`에 넣는다
- **프로젝트가 직접 발급하는 키**(게임 키, API 키 등)는 `rules`에 형식을 더한다. 주석으로 둔 예(`gcs_` + 43자)를 프로젝트의 접두사와 길이로 바꾼다. 발급 코드(`src/…/game-key.ts` 같은 곳)의 형식과 같은지 보고, **합성 값으로 막히는지, 문서의 자리표시자는 통과하는지** 확인한다
- React 프로젝트는 `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`를 그대로 두고 그 위에 더한다
- Deno 코드(Supabase Edge Function 등)는 ESLint 대상에서 빼고 `deno lint`·`deno check`로 따로 돌린다

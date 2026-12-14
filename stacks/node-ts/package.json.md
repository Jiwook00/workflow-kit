# package.json에 합칠 것

`test`는 프로젝트의 테스트 도구로 바꾼다(Vitest라면 `vitest run`). 테스트가 아직 없으면 `check`의 `npm test`와 `workflows/ci.yml`의 "테스트" 단계를 **둘 다** 빼고 시작한다. 하나만 빼면 첫 PR의 CI가 `npm test`에서 실패한다. 테스트를 처음 추가하는 PR에서 둘 다 되돌린다. `workflows/ci.yml`은 `npm run build`도 부르므로 빌드 스크립트가 없으면 그 단계를 뺀다.

```json
{
  "engines": { "node": ">=22 <23" },
  "scripts": {
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "lint": "eslint . --max-warnings 0",
    "typecheck": "tsc -b",
    "check:secrets": "node scripts/check-secrets.mjs",
    "check": "npm run format:check && npm run lint && npm run typecheck && npm run check:secrets && npm test",
    "prepare": "node scripts/husky-install.mjs"
  },
  "lint-staged": {
    "*.{ts,tsx,mts,cts,js,jsx,mjs,cjs}": [
      "prettier --write",
      "eslint --max-warnings 0 --no-warn-ignored"
    ],
    "*.{json,md,yml,yaml,css,html}": "prettier --write"
  }
}
```

`.npmrc`에 `engine-strict=true`를 두면 Node 버전이 다를 때 설치가 멈춘다. 배포 플랫폼의 Node 버전도 `engines`와 맞춘다. afternoon-store는 Vercel 기본 Node가 26이라 첫 빌드가 `EBADENGINE`으로 실패했다.

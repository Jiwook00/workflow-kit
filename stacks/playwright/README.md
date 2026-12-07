# playwright

검증: afternoon-store (`e2e/` 워크스페이스, F1~F8 흐름)

PLAYBOOK 11번 장치다. 모든 흐름을 1280px와 390px에서 돌리고, 단계마다 같은 검사를 한다.

## 파일

| 파일                   | 내용                                                                                                              |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `playwright.config.ts` | 두 폭(`desktop`, `mobile`), CI 리포트, 서버 띄우기. `webServer`는 afternoon-store의 API·화면 빌드 기준이라 바꾼다 |
| `fixtures.ts`          | `check(page, 라벨)`: 가로 스크롤 없음, 깨진 이미지 없음, 콘솔·네트워크 오류 없음, 전체 화면 스크린샷 첨부         |

`fixtures.ts`에서 afternoon-store에만 해당하는 부분은 지우거나 바꾼다.

- `expectedFailure`: 일부러 4xx를 받는 요청의 허용 목록(관리자 세션 확인)
- `context` 픽스처: 속도 제한을 피하려고 테스트마다 다른 IP 헤더를 붙인다

## 쓰는 법

```ts
import { test, expect } from "../support/fixtures";

test("F1 글 목록에서 상세로", async ({ page, check }) => {
  await page.goto("/");
  await check(page, "목록");
  await page.getByRole("link", { name: /첫 글/ }).click();
  await check(page, "상세");
});
```

## CI

`stacks/node-ts/workflows/ci.yml`에 job을 하나 더한다. 실패해도 스크린샷과 리포트를 올린다.

```yaml
e2e:
  name: e2e
  runs-on: ubuntu-latest
  timeout-minutes: 20
  steps:
    - uses: actions/checkout@v7
    - uses: actions/setup-node@v7
      with:
        node-version-file: .nvmrc
        cache: npm
    - run: npm ci
    - name: 브라우저 설치
      run: npx playwright install --with-deps chromium
    - name: 브라우저 테스트(1280px·390px)
      run: npm run e2e
    - name: 스크린샷·리포트 올리기
      if: always()
      uses: actions/upload-artifact@v7
      with:
        name: e2e-screenshots
        path: |
          e2e/test-results
          e2e/playwright-report
        if-no-files-found: ignore
        retention-days: 14
```

## 메모

- 로그인이 필요한 앱은 로컬 전용 로그인(시드 계정)을 쓴다. 그 조건을 테스트 때문에 넓히지 않는다
- UI를 크게 바꾸기 **전에** 들여서 지금 화면을 기준 스크린샷으로 남긴다

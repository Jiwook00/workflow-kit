// 타입 정보를 쓰는 린트가 1차 관문이다. 규칙을 끄려면 그 줄에 이유를 쓴다.
// 새 프로젝트는 이대로 쓴다. 기존 프로젝트는 한 번에 바꾸지 말고 규칙 단위로 더한다(PLAYBOOK 8번).
import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig(
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "**/coverage/**",
      "**/.vercel/**",
      "test-results/**",
      "playwright-report/**",
    ],
  },
  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  {
    languageOptions: {
      globals: { ...globals.node },
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    linterOptions: {
      reportUnusedDisableDirectives: "error",
    },
    rules: {
      // 놓친 await와 핸들러에 그냥 넘긴 Promise는 리뷰로 잘 안 보인다
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": "error",
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/restrict-template-expressions": [
        "error",
        { allowNumber: true },
      ],
      // 규칙을 끌 때는 이유를 남긴다
      "@typescript-eslint/ban-ts-comment": [
        "error",
        {
          "ts-expect-error": "allow-with-description",
          minimumDescriptionLength: 5,
        },
      ],
      eqeqeq: ["error", "always"],
    },
  },
  // 화면 코드는 브라우저 전역을 쓴다. 경로는 프로젝트에 맞게 바꾼다
  {
    files: ["src/**"],
    languageOptions: { globals: { ...globals.browser } },
  },
);

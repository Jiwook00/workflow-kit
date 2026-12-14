// 키·시크릿이 저장소에 들어가지 않게 막는다.
// 기본: git이 추적하는 모든 파일(CI). --staged: 커밋하려는 파일의 스테이징된 내용(커밋 전 훅).
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const staged = process.argv.includes("--staged");

/** 프로젝트에서 쓰는 서비스의 키 형식을 더한다 */
/** @type {{ name: string, pattern: RegExp }[]} */
const rules = [
  {
    name: "토스페이먼츠 키",
    pattern: /\b(?:live|test)_g?[cs]k_[A-Za-z0-9]{16,}/,
  },
  { name: "Supabase 비밀 키", pattern: /\bsb_secret_[A-Za-z0-9_-]{16,}/ },
  {
    name: "JWT(서비스 키 등)",
    pattern:
      /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/,
  },
  {
    name: "GitHub 토큰",
    pattern: /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})/,
  },
  { name: "Anthropic API 키", pattern: /\bsk-ant-[A-Za-z0-9_-]{20,}/ },
  { name: "OpenAI API 키", pattern: /\bsk-(?:proj-)?[A-Za-z0-9_-]{32,}/ },
  { name: "AWS 액세스 키", pattern: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: "개인 키", pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  // 프로젝트가 직접 발급하는 키는 형식을 그대로 더한다(PLAYBOOK 6번). 위 규칙은 외부 서비스의 키만 안다.
  // 예: 접두사 gcs_ + base64url 43자. 문서의 gcs_... 자리표시자는 통과하고 실제 길이만 막는다.
  // { name: "이 서버가 발급한 키", pattern: /\bgcs_[A-Za-z0-9_-]{43}(?![A-Za-z0-9_-])/ },
  {
    name: "비밀번호가 든 DB 주소",
    // 로컬·CI 컨테이너(localhost, 127.0.0.1, postgres)는 허용한다
    pattern:
      /postgres(?:ql)?:\/\/[^\s:/@]+:[^\s@]+@(?!localhost[:/]|127\.0\.0\.1[:/]|postgres[:/])/,
  },
];

/**
 * 공개된 값이라 커밋해도 되는 것. 값을 넣고 왜 공개인지 주석을 단다.
 * 예: 로컬 Supabase(`supabase start`)의 데모 anon 키는 모든 설치에서 같은 공개 값이다.
 * @type {string[]}
 */
const allow = [];

/** 환경 변수 파일은 예시만 허용한다 */
const isEnvFile = (/** @type {string} */ file) =>
  /(^|\/)\.env(\..+)?$/.test(file) && !file.endsWith(".env.example");

const git = (/** @type {string[]} */ args) =>
  execFileSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });

const files = (
  staged
    ? git(["diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z"])
    : git(["ls-files", "-z"])
)
  .split("\0")
  .filter(Boolean)
  .filter(
    (file) =>
      file !== "package-lock.json" && !file.startsWith("scripts/check-secrets"),
  );

/** @type {string[]} */
const problems = [];

for (const file of files) {
  if (isEnvFile(file)) {
    problems.push(
      `${file}: 환경 변수 파일은 커밋하지 않는다(.env.example만 허용)`,
    );
    continue;
  }
  let text;
  try {
    // 훅은 스테이징된 내용을, CI는 체크아웃된 파일을 읽는다
    text = staged ? git(["show", `:${file}`]) : readFileSync(file, "utf8");
  } catch {
    continue; // 지워졌거나 읽을 수 없는 파일
  }
  if (text.includes("\0")) continue; // 바이너리
  text.split("\n").forEach((line, index) => {
    const checked = allow.reduce(
      (rest, value) => rest.replaceAll(value, ""),
      line,
    );
    for (const rule of rules) {
      if (rule.pattern.test(checked))
        problems.push(`${file}:${index + 1}: ${rule.name}로 보이는 값`);
    }
  });
}

if (problems.length > 0) {
  console.error(
    "시크릿 검사 실패. 값은 환경 변수로 옮긴다.\n" +
      problems.map((p) => `  - ${p}`).join("\n"),
  );
  process.exit(1);
}
console.log(`시크릿 검사 통과 (${files.length}개 파일)`);

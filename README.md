# workflow-kit

AI 에이전트(Claude Code, Codex)와 함께 일하는 저장소에 작업 방식을 들이는 키트다. 합격 기준을 먼저 적고, 실패하는 테스트를 먼저 쓰고, `check`·커밋 전 훅·CI로 기계가 먼저 확인하고, 작은 PR과 결정 기록으로 사람은 판단만 본다.

> 코드는 대부분 AI가 쓴다. 사람이 모든 줄을 읽는 대신 테스트와 자동 검사가 먼저 확인하고, 사람은 합격 기준·화면·결정 기록을 본다.

**설치**

```sh
git clone https://github.com/Jiwook00/workflow-kit.git
cd workflow-kit
./install.sh
```

`adopt-workflow` 스킬이 Claude Code(`~/.claude/skills`)와 Codex(`~/.agents/skills`)에 링크된다. 그다음 적용할 저장소에서 "workflow-kit 적용해줘"라고 하면 된다(Claude Code는 `/adopt-workflow`, Codex는 `$adopt-workflow`).

**English summary.** workflow-kit is a small, opinionated set of working agreements for repositories where AI agents (Claude Code, Codex) write most of the code: acceptance criteria first, failing test first, one `check` command enforced by a pre-commit hook and CI, small PRs reviewed by a second agent before merge, and decision records. It ships a playbook (what each practice is for and when to drop it), document templates (`AGENTS.md`, acceptance criteria, ADRs, PR/issue templates), tested stack configs (Node/TypeScript, Playwright, Docker Compose CI), and an `adopt-workflow` skill that measures an existing repo and turns the plan into an epic and issues. Documentation is in Korean. MIT licensed. It is a starting point, not a dependency: copy what you need and own it.

## 구성

| 경로                     | 내용                                                                            |
| ------------------------ | ------------------------------------------------------------------------------- |
| `PLAYBOOK.md`            | 장치마다 무엇을, 왜 하는지, 언제 빼거나 바꾸는지. **판단은 여기서 한다**        |
| `base/`                  | 스택과 상관없는 문서 틀: `AGENTS.md`, 합격 기준, 결정 기록, PR·이슈 템플릿      |
| `stacks/`                | 스택별 설정. **실제 프로젝트에서 돌려 본 것만 넣는다**. 각 폴더 README에 검증처 |
| `skills/adopt-workflow/` | 저장소를 재고, 장치별로 판단하고, 에픽과 이슈로 나누는 스킬                     |

## 실제로 쓴 곳

키트의 내용은 아래 공개 저장소에서 돌려 보고 효과가 확인된 것만 들어 있다. 각 장치와 설정이 어디서 확인됐는지는 `PLAYBOOK.md`와 `stacks/*/README.md`에 적는다.

| 저장소                                                               | 쓴 방식                                                                                      |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| [afternoon-store](https://github.com/Jiwook00/afternoon-store)       | 처음 만든 곳. 합격 기준, 실제 DB 테스트, 모의 서버, 브라우저 테스트, 배포 묶기               |
| [checkin](https://github.com/Jiwook00/checkin)                       | 기존 저장소에 들인 곳. 지침 하나로 합치기, 결정 기록, 작업 모델 표기, PR 본문의 임시 결정 표 |
| [game-common-server](https://github.com/Jiwook00/game-common-server) | 이슈마다 워커 하나·PR 하나로 진행한 에픽. 병합 전 다른 에이전트 리뷰, 운영 Compose 검사      |

## 쓰는 법

- **기존 프로젝트**: 그 저장소에서 "workflow-kit 적용해줘"라고 하거나 `/adopt-workflow`(Codex는 `$adopt-workflow`)를 부른다. 진단 → 판단 표 → 결정 → 에픽·이슈 순서로 간다
- **새 프로젝트**: 같은 스킬에 "새로 시작"이라고 말한다. `base/`와 해당 스택의 `stacks/`를 첫 커밋으로 깐다

키트를 새 버전으로 바꾸려면 클론한 곳에서 `git pull --ff-only`를 한다. 스킬은 이 저장소를 가리키는 링크라서 다시 설치하지 않아도 바뀐다.

## 키트를 고치는 때

- 프로젝트에서 장치를 다르게 쓰게 되면 `PLAYBOOK.md`의 "언제 바꾸나"와 "사례"에 적는다
- 프로젝트에서 설정이 검증되면 `stacks/`로 옮기고 검증처를 적는다
- 에픽을 닫을 때 "키트에 반영할 것"을 한 줄씩 남기고 여기로 가져온다

키트는 의존성이 아니라 출발점이다. 각 저장소에 복사한 파일은 그 저장소가 관리하고, 키트와 동기화하지 않는다.

## 라이선스

[MIT](LICENSE)

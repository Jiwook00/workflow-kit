# vercel

PLAYBOOK 14번 장치다. Vercel Hobby는 하루 배포 100번이 한도이고 프리뷰 배포도 여기에 들어간다.

## 프리뷰 끄기 + main만 자동 배포

검증: afternoon-store (#32)

`vercel.json`(모노레포는 각 앱의 `vercel.json`):

```json
{
  "git": {
    "deploymentEnabled": {
      "main": true,
      "*": false
    }
  }
}
```

운영 배포까지 묶으려면 둘 중 하나를 고른다.

### A. develop에 모았다가 main으로

검증: afternoon-store

- 기능 브랜치는 `develop`에서 따고, PR 대상도 `develop`이다. CI는 PR마다 그대로 돈다
- 배포할 때 `develop` → `main` PR 하나를 열어 병합한다. **스쿼시가 아니라 병합 커밋**으로 해야 `develop`이 `main`과 갈라지지 않는다(저장소 설정에서 병합 커밋을 허용한다)
- 병합한 직후 헬스 체크 경로와 바뀐 경로를 확인한다
- 맞는 경우: 혼자 작업하고 release-please가 없을 때

### B. release-please 릴리즈 PR을 병합할 때만 배포

검증 전: checkin #139

- `"main": false`로 main 자동 배포도 끈다. 작업 PR은 그대로 main으로 올린다
- release-please 워크플로에서 `release_created`일 때 운영 배포를 부른다(Deploy Hook 또는 `vercel deploy --prod`)
- 맞는 경우: 기여자가 있거나 release-please를 이미 쓸 때. 브랜치 규칙이 늘지 않는다
- 확인할 것: main 자동 배포를 끈 상태에서 Deploy Hook이 동작하는지. 검증되면 워크플로 파일을 이 폴더에 넣는다

## 공통

- DB 마이그레이션은 운영 배포 **전에** 적용한다
- 프리뷰가 운영 환경 변수로 뜨는지 확인한다. 그렇다면 한도와 상관없이 끈다
- 배포 플랫폼의 Node 버전을 `engines`와 맞춘다

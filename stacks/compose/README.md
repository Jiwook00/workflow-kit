# compose

검증: game-common-server (`.github/workflows/ci.yml`의 `compose` job. #13에서 개발용 Compose 검사, #20에서 운영 Compose 검사, #27에서 마이그레이션 확인을 넣었다)

PLAYBOOK 7·9번 장치의 선택 항목이다. 서버가 Docker Compose로 뜨는 프로젝트에서 **`docker compose up` 한 번으로 서버·DB·Redis가 뜨는지**와 **운영 Compose가 의도한 대로 열리는지**를 PR마다 확인한다. `check` job이 실제 PostgreSQL·Redis에 붙는 테스트를 도는 것은 `stacks/node-ts/workflows/ci.yml`의 서비스 컨테이너 주석을 쓴다.

## 쓸 때

- 서버가 Compose로 뜬다. 개발용 `compose.yaml`과 운영용 `compose.prod.yaml`이 따로 있다
- 운영 Compose에서 DB·Redis 포트를 호스트에 게시하지 않아야 하고, 마이그레이션이 서버 시작 때 적용된다

운영 Compose가 없으면 첫 단계(개발용 Compose를 띄우고 `/health` 확인)만 쓴다.

## CI job

서버 서비스에 Compose `healthcheck`가 있어야 `up --wait`가 서버 준비를 기다린다(game-common-server `compose.yaml`은 `/health`를 확인하는 healthcheck를 둔다). 그래도 응답 형식이나 시작 시점 때문에 실패하지 않게, `/health` 확인은 30회(최대 60초) 다시 시도하고 JSON을 `jq`로 읽는다. game-common-server의 원본은 `grep -q '"status":"ok"'`로 한 번 확인하며, 다시 시도하는 이 형태는 모의 서버로만 확인했고 CI 전체를 다시 돌려 보지는 않았다.

`stacks/node-ts/workflows/ci.yml`의 `jobs:` 아래에 더하고, main 보호의 필수 체크에 `compose`를 건다. 이름, 도메인, 환경 변수는 프로젝트에 맞게 바꾼다.

```yaml
# 개발용 compose가 한 번에 뜨고, 운영 compose가 의도대로 열린다
compose:
  name: compose
  runs-on: ubuntu-latest
  timeout-minutes: 15
  steps:
    - uses: actions/checkout@v7
    - name: 서버·DB·Redis 띄우기
      run: docker compose up --build --detach --wait
    - name: /health 확인
      run: |
        for i in $(seq 1 30); do
          curl --fail --silent --output health.json http://localhost:3000/health && break
          sleep 2
        done
        cat health.json
        jq -e '.status == "ok"' health.json
    - name: 실패하면 서버 로그 보기
      if: failure()
      run: docker compose logs
    - name: 내리기
      if: always()
      run: docker compose down --volumes
    - name: 운영 설정의 HTTPS·마이그레이션·포트 확인
      run: |
        (umask 077; printf 'DEPLOY_DOMAIN=localhost\nPOSTGRES_PASSWORD=%s\nADMIN_TOKEN=%s\n' \
          "$(openssl rand -hex 32)" "$(openssl rand -hex 32)" > .env.prod-ci)
        docker compose --env-file .env.prod-ci -p prod-ci -f compose.prod.yaml up --build -d --wait
        sh test/production-compose.sh --env-file .env.prod-ci -p prod-ci
    - name: 기존 볼륨으로 서버를 다시 띄워도 마이그레이션이 끝까지 적용됨
      run: |
        docker compose --env-file .env.prod-ci -p prod-ci -f compose.prod.yaml up --build -d --wait --force-recreate server
        sh test/production-compose.sh --env-file .env.prod-ci -p prod-ci
    - name: 운영 설정 실패 로그 보기
      if: failure() && hashFiles('.env.prod-ci') != ''
      run: docker compose --env-file .env.prod-ci -p prod-ci -f compose.prod.yaml logs
    - name: 운영 설정 내리기
      if: always() && hashFiles('.env.prod-ci') != ''
      run: docker compose --env-file .env.prod-ci -p prod-ci -f compose.prod.yaml down --volumes
```

- 운영 비밀값은 job 안에서 `openssl rand`로 만든다. 저장소에 값을 두지 않는다. `.env.prod-ci`는 권한 600(`umask 077`)이고 `.gitignore`의 `.env.*`에 걸린다
- 개발용 Compose를 먼저 내린다(`down --volumes`). 운영 Compose는 프로젝트 이름(`-p`)을 따로 줘서 두 구성이 서로의 컨테이너·볼륨을 건드리지 않게 한다

## `production-compose.sh`가 확인하는 것

game-common-server의 [`test/production-compose.sh`](https://github.com/Jiwook00/game-common-server/blob/main/test/production-compose.sh)가 기준이다. 서비스 이름, DB 사용자, 마이그레이션 도구가 프로젝트마다 달라서 파일로 넣지 않고 확인할 것만 적는다.

1. **서버·DB·Redis 컨테이너의 `HostConfig.PortBindings`가 비어 있다**. 밖에 열리는 것은 프록시(Caddy)의 80·443뿐이다
2. **마이그레이션이 저장소의 마지막 항목까지 적용됐다**. `/health`는 `SELECT 1`만 해서 이력이 한 건만 있어도 통과한다. 마이그레이션 저널의 개수와 마지막 시각을 DB의 이력과 비교한다
3. **HTTP는 HTTPS로 308, HTTPS `/health`는 200**. `DEPLOY_DOMAIN=localhost`로 띄우면 Caddy 로컬 CA가 인증서를 만든다. 컨테이너에서 루트 인증서를 꺼내 `curl --cacert`로 확인한다

## 알려진 한계

- PR 실행 18회는 모두 통과했다. main 푸시 14회 중 2회는 운영 Compose 단계에서 Caddy의 호스트 포트 연결 오류(`driver failed programming external connectivity`)로 실패했다. 원인은 확인하지 못했다
- 직전 버전 볼륨을 새 이미지로 올리는 갱신 경로는 검증하지 않는다. `--force-recreate`는 같은 이미지로 다시 띄워 볼륨 재사용과 멱등성만 본다. 첫 운영 배포 뒤에 직전 릴리스의 이미지로 볼륨을 만들고 올리는 검사를 더하는 것으로 남겨 두었다(game-common-server #27의 리뷰 답글)

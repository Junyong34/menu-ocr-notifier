# 식단 OCR 알림봇

식단표 이미지를 Gemini API로 분석해 오늘의 메뉴 정보를 Slack 메시지로 전달합니다.

## 기능

- **AI 이미지 분석**: Google Gemini API를 통해 식단표 이미지에서 메뉴 정보를 구조화된 JSON 형식으로 변환
- **스케줄러스 시스템**: node-cron을 이용하여 주말을 제외한 오전 6시에 시스템 실행
- **연동 메시지 전달**: Slack으로 오늘의 메뉴를 공유
  - 두 가지 Slack 메시지 포맷 지원: 표준 형식(attachments)과 마크다운 형식(blocks)

## 사용 방법

### 1. 설치

```sh
pnpm install
```

### 2. 환경설정 (.env 파일 설정)

.env 파일에 다음 값을 설정합니다.

```ini
PORT=3890
IMAGE_API_URL=https://api-url.example.com
GEMINI_API_KEY=your_gemini_api_key
SLACK_WEBHOOK_URL=your_slack_webhook_url
SERVER_KILL_KEY=your_server_kill_key
```

### 3. 시작

```sh
pnpm start
```

### Cron 상태 조회와 수동 실행

- `GET /api/cron/start`: Cron 시작
- `GET /api/cron/stop`: Cron 중지
- `GET /api/cron/status`: Cron 활성 상태, 최근 예약 실행, 최근 수동 실행 결과 조회
- `GET /api/menu/send-menu-to-slack`: 표준 Slack 형식으로 메뉴 수동 전송
- `GET /api/menu/send-markdown-menu-to-slack`: 마크다운 Slack 형식으로 메뉴 수동 전송

`/api/cron/status`의 실행 기록은 서버 메모리에 보관되며, 서버 재시작 시 초기화됩니다. 오류는 외부 설정값이나 원문 응답을 제외한 요약으로만 반환됩니다.

## Docker를 통한 실행

### Docker Compose 실행

1. 프로젝트 루트 디렉토리에 있는 `docker-compose.yml` 파일을 사용하여 서비스를 시작합니다:

```sh
docker-compose up -d
# docker compose up --build
```

이 명령어는 다음 과정을 수행합니다:

- TypeScript 코드 빌드
- 서버 시작
- 자동으로 cron 작업 시작

2. 로그 확인:

```sh
docker-compose logs -f
```

3. 서비스 중지:

```sh
docker-compose down
```

### 환경 설정

도커 컴포즈 실행 시 다음 환경 변수가 사용됩니다:

- `PORT=3890`: 서버가 컨테이너 내부에서 실행되는 포트
- `NODE_ENV=production`: 프로덕션 모드로 실행

외부에서는 포트 3000으로 서비스에 접근할 수 있습니다 (포트 매핑: 3000:3890).

## 개발 환경

- **Backend**: Node.js, Express, TypeScript
- **AI 이미지 분석**: Google Gemini
- **Scheduler**: node-cron
- **AI API**: Google Gemini

## 디렉터리 역할

- `src/modules/menu-delivery`: 메뉴 분석·Slack 전송 workflow와 실행 기록
- `src/modules/scheduler`: 예약 실행 제어와 상태 조회
- `src/controllers`, `src/routes`: HTTP adapter
- `src/services`: 외부 연동 implementation

### Gemini API 통합

- Google의 Gemini API를 사용하여 메뉴 텍스트 분석 기능 추가
- 메뉴 데이터를 구조화된 JSON 형식으로 변환하여 더 정확한 메뉴 정보 제공

## 이미지 처리 및 알림 전송

![주간식단표](./src/image/menu.jpg)

식단표 이미지를 Gemini API로 분석하여
![주간식단표](./src/image/slack_msg.png)
결과를 Slack에 알림으로 전송합니다.

이 기능은 사용자가 매일의 식단 정보를 쉽게 확인할 수 있도록 제공합니다.

## 관련 링크


## 라이센스

이 프로젝트는 [MIT License](https://opensource.org/licenses/MIT) 을(를) 적용합니다.

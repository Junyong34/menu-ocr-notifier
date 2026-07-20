import express, { Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
import rootRoute from './routes';
import fs from 'fs';
import http from 'http';
import https from 'https';
import path from 'path';

// 환경 변수 로드
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const HTTPS_PORT = process.env.HTTPS_PORT || 443;
const USE_HTTPS = process.env.USE_HTTPS === 'true';

// 서버 인스턴스를 저장할 변수 선언
let httpServer: http.Server;
let httpsServer: https.Server | undefined;

// 요청 로깅 미들웨어
app.use((req: Request, _res: Response, next: NextFunction) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// JSON 요청 본문 파싱 미들웨어
app.use(express.json());

// 라우트 등록
app.use('/api', rootRoute);

// 서버 종료 API 엔드포인트
app.get('/server-kill', (_req: Request, res: Response) => {
  const key = _req.query.key; // 쿼리 파라미터에서 키 가져오기
  const validKey = process.env.SERVER_KILL_KEY; // 환경 변수에서 유효한 키 가져오기
  if (key !== validKey) {
    res.status(403).send('서버 종료 권한이 없습니다.'); // 권한이 없을 경우
    return;
  }

  res.send('서버를 종료합니다...');
  console.log('서버 종료 요청을 받았습니다...');

  // 1초 후에 서버 종료 (응답을 보내기 위한 지연)
  setTimeout(() => {
    console.log('HTTP 서버:', httpServer);
    console.log('HTTPS 서버:', httpsServer);

    let closedCount = 0;
    const totalServers = httpsServer ? 2 : 1;

    const checkAllClosed = () => {
      closedCount++;
      if (closedCount === totalServers) {
        console.log('모든 서버가 정상적으로 종료되었습니다.');
        process.exit(0);
      }
    };

    if (httpServer) {
      httpServer.close(() => {
        console.log('HTTP 서버가 정상적으로 종료되었습니다.');
        checkAllClosed();
      });
    }

    if (httpsServer) {
      httpsServer.close(() => {
        console.log('HTTPS 서버가 정상적으로 종료되었습니다.');
        checkAllClosed();
      });
    }
  }, 1000);
});

// 기본 라우트
app.get('/', (_req: Request, res: Response) => {
  res.send('식단표 이미지 OCR 메뉴 알람 서버가 실행 중입니다.');
});

// 404 라우트 핸들러
app.use((_req: Request, res: Response) => {
  console.log('404 오류 발생 - 요청한 경로를 찾을 수 없습니다.');
  res.status(404).send('요청한 경로를 찾을 수 없습니다.');
});

// 오류 처리 미들웨어
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('서버 오류:', err);
  res.status(500).send('서버 내부 오류가 발생했습니다.');
});

// HTTP 서버 시작
httpServer = http.createServer(app).listen(PORT, () => {
  console.log(`HTTP 서버가 포트 ${PORT}에서 실행 중입니다.`);
  printEndpoints('http', PORT);
});

// HTTPS 서버 시작 (설정된 경우)
if (USE_HTTPS) {
  try {
    // SSL 인증서 파일 경로 설정
    const privateKeyPath =
      process.env.SSL_KEY_PATH ||
      path.join(__dirname, '../ssl/private-key.pem');
    const certificatePath =
      process.env.SSL_CERT_PATH ||
      path.join(__dirname, '../ssl/certificate.pem');

    // SSL 인증서 파일 읽기
    const privateKey = fs.readFileSync(privateKeyPath, 'utf8');
    const certificate = fs.readFileSync(certificatePath, 'utf8');

    const credentials = {
      key: privateKey,
      cert: certificate,
    };

    // HTTPS 서버 생성 및 시작
    httpsServer = https
      .createServer(credentials, app)
      .listen(HTTPS_PORT, () => {
        console.log(`HTTPS 서버가 포트 ${HTTPS_PORT}에서 실행 중입니다.`);
        printEndpoints('https', HTTPS_PORT);
      });
  } catch (error) {
    console.error('HTTPS 서버 시작 실패:', error);
    console.log('HTTP 서버만 실행됩니다.');
  }
}

// API 엔드포인트 출력 함수
function printEndpoints(protocol: string, port: number | string) {
  if (protocol === 'http' && port === PORT) {
    console.log('\n=== API 엔드포인트 목록 ===');
  }

  console.log(`\n${protocol.toUpperCase()} 엔드포인트:`);
  console.log(`  - Webhook: ${protocol}://localhost:${port}`);
  console.log(
    `  - 서버 종료: ${protocol}://localhost:${port}/server-kill?key=`,
  );

  console.log('\n메뉴 관련 엔드포인트:');
  console.log(
    `  - 주간 메뉴 조회: ${protocol}://localhost:${port}/api/menu/weekly-menu`,
  );
  console.log(
    `  - Slack 메뉴 전송: ${protocol}://localhost:${port}/api/menu/send-menu-to-slack`,
  );
  console.log(
    `  - 마크다운 Slack 메뉴 전송: ${protocol}://localhost:${port}/api/menu/send-markdown-menu-to-slack`,
  );

  console.log('\nCron 관련 엔드포인트:');
  console.log(`  - Cron 시작: ${protocol}://localhost:${port}/api/cron/start`);
  console.log(`  - Cron 중지: ${protocol}://localhost:${port}/api/cron/stop`);

  console.log('\n로또 관련 엔드포인트:');
  console.log(
    `  - 로또 번호 추천: ${protocol}://localhost:${port}/api/lotto/recommend`,
  );
}

# Menu Notification

식단표에서 오늘의 메뉴를 확인해 사용자에게 전달하는 맥락입니다.

## Language

**Menu Delivery**:
주간 식단표에서 현재 날짜의 메뉴를 골라 알림으로 전달하는 일입니다.
_Avoid_: 메뉴 전송, Slack 메시지 전송

**Scheduler Control**:
정해진 시간의 Menu Delivery를 외부에서 확인하거나 명시적으로 시작·중지·실행하도록 관리하는 일입니다.
_Avoid_: Cron 확인, 배치 실행

**Delivery Attempt**:
Scheduler Control 또는 외부 요청으로 시작된 Menu Delivery의 한 번의 실행 기록입니다. 시작 시각, 완료 시각, 실행 출처, 정제된 결과를 가집니다.
_Avoid_: Cron 실행, 전송 로그

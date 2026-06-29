# 강의 일정 관리 웹앱 설정 가이드

## 1. 구글 클라우드 설정

### 서비스 계정 생성
1. [구글 클라우드 콘솔](https://console.cloud.google.com) 접속
2. 프로젝트 생성 (또는 기존 프로젝트 선택)
3. **API 및 서비스 → 라이브러리** → "Google Calendar API" 검색 후 활성화
4. **API 및 서비스 → 사용자 인증 정보** → **서비스 계정 만들기**
   - 이름 입력 후 생성
5. 생성된 서비스 계정 클릭 → **키 탭** → **키 추가 → JSON**
   - 다운로드된 JSON 파일에서 `client_email`, `private_key` 값을 확인

### 강의 전용 캘린더 만들기
1. [구글 캘린더](https://calendar.google.com) 접속
2. 왼쪽 사이드바 "다른 캘린더" 옆 **+** 클릭 → **새 캘린더 만들기**
3. 이름 입력 (예: "강의 일정") 후 저장
4. 만들어진 캘린더 옆 **⋮** → **설정 및 공유**
5. 서비스 계정 이메일 주소를 **특정 사용자와 공유** 에 추가 (권한: **일정 변경 가능**)
6. **캘린더 통합** 섹션에서 **캘린더 ID** 복사

## 2. 환경 변수 설정

프로젝트 루트에 `.env.local` 파일 생성:

```env
GOOGLE_SERVICE_ACCOUNT_EMAIL=your-service-account@your-project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\n...\n-----END RSA PRIVATE KEY-----\n"
GOOGLE_CALENDAR_ID=your-calendar-id@group.calendar.google.com
NEXT_PUBLIC_APP_TITLE=강의 일정 관리
```

> **주의:** `GOOGLE_PRIVATE_KEY` 안의 줄바꿈은 반드시 `\n`으로 표기하고 전체를 큰따옴표로 감싸세요.

## 3. 실행

```bash
npm install
npm run dev
```

브라우저에서 http://localhost:3000 접속

## 4. 배포 (Vercel 권장)

```bash
npm install -g vercel
vercel
```

Vercel 대시보드 → 프로젝트 설정 → **Environment Variables** 에 위 3개 환경변수 추가

## 기능 요약

| 기능 | 설명 |
|------|------|
| 일정 조회 | 월별 그룹으로 강의 일정 표시 |
| 기간 탐색 | ◀ ▶ 버튼으로 표시 기간 이동 |
| 검색 | 제목·장소·설명 키워드 검색 |
| 일정 추가 | 우상단 "새 일정" 버튼 |
| 일정 수정 | 카드 클릭 후 내용 수정 |
| 일정 삭제 | 수정 모달 하단 "삭제" 버튼 |
| 구글 캘린더 동기화 | 모든 변경사항이 실시간으로 구글 캘린더에 반영 |

# cozy-pixel-pet
A cozy 64×64 pixel cat desktop pet for Chrome! It types along when you work, chats when you're idle, and runs an adaptive background Pomodoro timer tailored per site (like auto-limiting YouTube). Right-click to customize focus/break timers per domain, earn XP to level up your cat with new pixel items, and enjoy a warmer browsing space.

# 🐾 Cozy Pixel Pet (크롬 데스크톱 펫 \& 적응형 뽀모도로)

브라우저 화면 위에서 함께 일하고 말을 걸어주는 **64×64 도트 고양이 크롬 확장 프로그램**입니다.  
타이핑에 맞춰 타닥타닥 반응하고, 마우스가 멈추면 말을 걸어주며, 사이트별 맞춤 뽀모도로 타이머와 레벨업 성장 시스템을 지원합니다.

\---

## ✨ 주요 기능

* **64×64 도트 스프라이트 애니메이션:** 평상시, 작업 중(타이핑), 휴식/졸음 상태에 따라 표정과 모션이 바뀝니다.
* **재치 있는 상황별 대사:** 작업 누적, 유휴(멍때림) 감지, 늦은 밤 작업, 클릭에 따라 다양한 대사를 건넵니다.
* **사이트별 적응형 백그라운드 뽀모도로 타이머:**

  * 유튜브·넷플릭스 등 영상/SNS 사이트 진입 시 자동으로 시청 제한 타이머(기본 15분)가 작동합니다.
  * Service Worker 기반으로 탭을 옮기거나 닫아도 백그라운드에서 타이머가 유지되며 완료 시 브라우저 알림을 보냅니다.
* **우클릭 사이트별 맞춤 설정:** 캐릭터를 마우스 우클릭(또는 `설정` 버튼)해 현재 도메인 전용 집중/휴식 시간을 저장할 수 있습니다.
* **레벨업 \& 성장 시스템:** 작업과 뽀모도로 완료로 경험치(XP)가 쌓이며, 레벨이 오르면 캐릭터 주변에 새싹·별 등 도트 소품이 추가됩니다.

\---

## 📥 설치 방법 (크롬 / 엣지 / 웨일 등 Chromium 브라우저)

1. 우측 \*\*[Releases](../../releases)\*\*에서 최신 `cozy-pixel-pet.zip`을 다운로드한 뒤 압축을 풉니다.  
*(또는 상단 초록색 **`<> Code` → `Download ZIP`** 클릭 후 압축 해제)*
2. 크롬 주소창에 `chrome://extensions/`를 입력해 확장 프로그램 관리 페이지로 이동합니다.
3. 오른쪽 상단의 **개발자 모드(Developer mode)** 스위치를 켭니다.
4. 왼쪽 상단의 **압축해제된 확장 프로그램을 로드합니다(Load unpacked)** 버튼을 클릭하고, 압축을 푼 폴더(`manifest.json`이 들어 있는 폴더)를 선택합니다.
5. 아무 웹페이지나 새로고침하면 오른쪽 아래에 도트 고양이가 나타납니다!

\---

## 🎮 조작법

|동작|기능|
|-|-|
|**좌클릭**|고양이 쓰다듬기 (대사 출력 + 소량 XP 획득)|
|**드래그**|원하는 화면 위치로 이동 (위치 자동 저장)|
|**우클릭**|현재 사이트별 집중/휴식 시간 설정 창 열기|
|**마우스 올리기**|타이머 `시작 / 일시정지 / 리셋 / 설정` 버튼 표시|

\---

## 🛠️ 기술 스택

* Chrome Extension **Manifest V3**
* **Shadow DOM** (웹페이지 CSS 스타일 간섭 완벽 차단)
* **HTML5 Canvas (`image-rendering: pixelated`)** 실시간 픽셀 아트 렌더링
* **Chrome Storage \& Alarms \& Notifications API**

\---

## 📄 License

MIT License


# 스탬프 카드 (stamp-card)

시술 횟수 기록용 스탬프 카드 PWA. 등/얼굴 카테고리, 로컬 저장, 관리 화면 지원.

## 주요 기능

- 등/얼굴 카테고리별 스탬프 카드 생성 및 관리
- 스탬프 클릭으로 체크/날짜 기록, 날짜 수정 및 삭제
- 완료된 카드는 삭제 전까지 이력으로 계속 표시 (완료 배지 + 삭제 버튼)
- 관리 화면에서 카드 목록 조회 및 삭제
- 로컬 저장(localStorage) 기반, 서비스워커로 오프라인 지원 (PWA)

## 업데이트 내역

- **완료 카드 이력 유지**: 스탬프를 모두 채워 완료된 카드도 메인 화면에서 삭제하기 전까지 계속 표시됩니다.
- **완료 카드 삭제 기능 분리**: 진행 중인 카드는 스탬프별 삭제/수정을 유지하고, 완료된 카드는 개별 스탬프 삭제 대신 카드 전체를 삭제하는 방식으로 변경했습니다.
- **완료 | 삭제 배지 디자인**: 완료된 카드 헤더에 "완료"와 "삭제" 버튼을 필(pill) 형태로 나란히 배치해 시각적으로 통일했습니다.
- **로컬 개발 서버 스크립트 추가**: Python/Node 없이도 `serve.ps1`로 PowerShell 기반 정적 서버를 바로 실행할 수 있습니다.

## 로컬 실행

```powershell
powershell -ExecutionPolicy Bypass -File serve.ps1 -Port 8080
```

브라우저에서 `http://localhost:8080/` 접속.

## 배포 (GitHub Pages)

1. **원격 저장소 푸시** (인증: 비밀번호 대신 [Personal Access Token](https://github.com/settings/tokens) 또는 SSH 사용)
   ```bash
   git add .
   git commit -m "Deploy"
   git push -u origin main
   ```

2. **GitHub에서 Pages 활성화**
   - 저장소 **Settings** → **Pages**
   - **Build and deployment** → Source: **Deploy from a branch**
   - Branch: **main**, Folder: **/ (root)** → Save

3. 수 분 후 접속: `https://imacbug.github.io/stamp-card/`

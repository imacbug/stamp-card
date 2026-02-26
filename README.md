# 스탬프 카드 (stamp-card)

시술 횟수 기록용 스탬프 카드 PWA. 등/얼굴 카테고리, 로컬 저장, 관리 화면 지원.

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

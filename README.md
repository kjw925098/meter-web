# OpenStreetMap 거리 측정 앱

이 프로젝트는 OpenStreetMap의 Nominatim API를 사용해 실제 장소명을 검색하고,
OSRM 경로 API로 도로 기준 거리를 계산하는 정적 웹앱입니다.

## 실행 방법

1. 이 폴더를 Netlify에 업로드하거나, 로컬에서 아래처럼 실행합니다.
2. 브라우저에서 `http://localhost:8000` 으로 접속합니다.

```bash
python -m http.server 8000
```

## Netlify 배포

- Netlify 대시보드에서 "New site from Git" 선택
- 이 저장소를 연결
- Publish directory를 현재 폴더로 설정
- 배포 완료

이 앱은 정적 파일만으로 동작하므로 추가 빌드 과정이 필요 없습니다.

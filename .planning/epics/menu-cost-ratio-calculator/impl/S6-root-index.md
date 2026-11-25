# S6 보정 기록: 루트 index.html

## 배경
- S6 빌드의 SEO 정적 검사가 `index.html` 부재로 막혔다(title·description·og·jsonld·본문·법적 링크 6건).
- 설계(ADR-0001, PRD 5절)는 `/` 에 페이지를 두지 않고 `firebase.json` 이 `/app/` 으로 301 이동시킨다.

## 조치
- PR #7 이 `apps/web/app/page.tsx` 를 더했다. `/app/` 의 화면과 메타를 그대로 써서 `out/index.html` 을 만든다.
- 배포에서는 리다이렉트가 정적 파일보다 먼저 걸려 사용자 동작은 그대로다.
- `release.seo_faq` 는 false 로 둔다. 승인된 화면에 FAQ 묶음이 없다(ADR-0001 상류 확인 요청의 (나) 안).

## 이 문서를 에픽 브랜치에 얹는 까닭
- S6 는 원장 `main_merge` 행의 머지 커밋만 빌드한다. PR #7 은 그 뒤 커밋이라 반영되지 않는다.
- 에픽 root 끝을 main 끝 위로 옮기면 S5 가 다시 열리고, 재승인 뒤 새 main 머지 커밋이 S6 의 빌드 대상이 된다.

## 남은 판단
- ADR-0001 44행 「페이지를 두지 않고」 는 글자 그대로는 어긋난다. 문장 보정은 다음 증분에서 정한다.

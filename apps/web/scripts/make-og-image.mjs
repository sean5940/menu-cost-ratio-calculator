// 공유 그림(public/og-image.png, 1200x630)을 Chromium 으로 한 번 찍어 만든다.
// 빌드·시험에서는 부르지 않고, 그림을 바꿀 때만 `npm run og:image` 로 돌려 결과 PNG 를 커밋한다.
import { fileURLToPath } from 'node:url';
import process from 'node:process';
import { chromium } from 'playwright';

const OUTPUT_PATH = fileURLToPath(new URL('../public/og-image.png', import.meta.url));

// 색은 DESIGN.md 표의 값만 쓴다. 그림자·그라디언트·rgba 는 쓰지 않는다.
const HTML = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1200px;
    height: 630px;
    display: flex;
    align-items: center;
    gap: 72px;
    padding: 0 96px;
    background: #F3F6F4;
    color: #17201C;
    font-family: 'Apple SD Gothic Neo', 'Noto Sans KR', 'Malgun Gothic', system-ui, sans-serif;
  }
  .copy { flex: 1; }
  .name { font-size: 40px; font-weight: 700; color: #0B6E4F; }
  .title {
    margin-top: 24px;
    font-size: 68px;
    font-weight: 700;
    line-height: 1.3;
    word-break: keep-all;
  }
  .card {
    width: 440px;
    padding: 40px;
    background: #FFFFFF;
    border: 2px solid #D5DCD8;
    border-radius: 16px;
  }
  .menu { font-size: 36px; font-weight: 700; }
  .price { margin-top: 8px; font-size: 28px; color: #55615B; }
  .ratio-label { margin-top: 32px; font-size: 28px; color: #55615B; }
  .ratio { font-size: 120px; font-weight: 700; line-height: 1.1; color: #0B6E4F; }
  .rows { margin-top: 24px; padding-top: 24px; border-top: 2px solid #D5DCD8; }
  .row { display: flex; justify-content: space-between; font-size: 28px; }
  .row + .row { margin-top: 12px; }
  .row span:first-child { color: #55615B; }
  .row span:last-child { font-weight: 700; }
</style>
</head>
<body>
  <div class="copy">
    <p class="name">메뉴 원가표</p>
    <h1 class="title">카페·식당 메뉴 원가율 계산기</h1>
  </div>
  <div class="card">
    <p class="menu">카페라테</p>
    <p class="price">판매가 4,500원</p>
    <p class="ratio-label">원가율</p>
    <p class="ratio">25.7%</p>
    <div class="rows">
      <p class="row"><span>원가</span><span>1,156원</span></p>
      <p class="row"><span>마진</span><span>3,344원</span></p>
    </div>
  </div>
</body>
</html>`;

async function main() {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({
      viewport: { width: 1200, height: 630 },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    await page.setContent(HTML);
    await page.screenshot({ path: OUTPUT_PATH, type: 'png' });
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});

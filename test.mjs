import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({
  preview: { host: "127.0.0.1", port: 0, open: false },
});
let browser;
try {
  browser = await chromium.launch({ channel: "chrome" });
  const p = await browser.newPage({ viewport: { width: 1440, height: 940 } });
  p.setDefaultTimeout(4000);
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e);
  });
  const $ = (s) => p.locator(s).first(),
    btn = (name) => p.getByRole("button", { name, exact: true }).first(),
    click = (name) => btn(name).click(),
    close = () => p.keyboard.press("Escape");
  await p.goto("http://127.0.0.1:" + server.httpServer.address().port);
  await p.waitForTimeout(400);
  await p.screenshot({ path: "docs/preview.png", fullPage: true });
  for (const width of [1250, 1000, 850, 768, 585, 430, 390, 360, 320]) {
    await p.setViewportSize({ width, height: 844 });
    await p.waitForTimeout(60);
    if (width === 390)
      await p.screenshot({ path: "docs/mobile.png", fullPage: true });
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "overflow " + width,
    );
  }
  await p.setViewportSize({ width: 1440, height: 940 });
  await $(".a0").click();
  await $(".claim").click();
  await $(".a1").click();
  await $(".a2").click();
  await $(".a3").click();
  await $(".cat").click();
  await $(".desk").click();
  await $("dialog input").fill("10");
  await click("确认买入");
  assert.match(await $("dialog [role=status]").innerText(), /买入/);
  await click("卖出");
  await click("100%");
  await click("确认卖出");
  assert.match(await $("dialog [role=status]").innerText(), /卖出/);
  await close();
  await $(".rig").click();
  await click("$75 购买");
  await close();
  await $(".next").click();
  await click("确认结算");
  await close();
  await p.reload();
  assert.match(await $(".day").innerText(), /2 天/);
  await p.setViewportSize({ width: 390, height: 844 });
  await $("nav button:nth-child(4)").click();
  await $("dialog .entry").waitFor();
  await close();
  await $(".a0").click();
  await $(".next").click();
  await click("确认结算");
  await close();
  await p.setViewportSize({ width: 1440, height: 940 });
  for (let i = 3; i <= 30; i++) {
    if (i % 5 === 0 && i < 30) {
      await $(".event").click();
      await $(".choice").first().click();
      assert.equal(await p.locator(".event").count(), 0);
    }
    await $(".a0").click();
    await $(".next").click();
    await click("确认结算");
    if (i !== 30) await close();
  }
  assert.match(await $("dialog").innerText(), /人生结局/);
  await click("再玩一次");
  await click("确认重新开始");
  assert.match(await $(".day").innerText(), /1 天/);

  assert.deepEqual(errors, []);
  console.log("Browser checks passed");
} catch (e) {
  await browser?.contexts()[0]?.pages()[0]?.screenshot({ path: "failure.png" });
  throw e;
} finally {
  await browser?.close();
  server.httpServer.close();
}

import { test, expect } from "@playwright/test";
test("sozlamalar va mobil menyu", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByLabel("Menyu").click();
  await page.getByText("Sozlamalar", { exact: true }).click();
  await page.getByLabel("Ismingiz").fill("Zilola");
  await page.reload();
  await expect(page.getByLabel("Ismingiz")).toHaveValue("Zilola");
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("dialog")).toBeVisible();
});
test("dars va xatcho‘p", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Darsni boshlash").click();
  await page.getByLabel("Darsni saqlash").click();
  await page.getByText("Saqlanganlar").click();
  await expect(page.getByText("1. Nutq tovushlari")).toBeVisible();
});
test("mashqda izoh", async ({ page }) => {
  await page.goto("/#practice/diagnostic");
  await page.getByRole("button", { name: /Undosh/ }).click();
  await page.getByText("Tekshirish").click();
  await expect(page.getByRole("status")).toContainText("Unli");
  await page.getByText("Keyingi savol").click();
});
test("tahlil", async ({ page }) => {
  await page.goto("/#tools");
  await page.getByLabel("Javob").fill("daraxt + lar + imiz");
  await page.getByText("Tekshirish").click();
  await expect(page.getByText("To‘g‘ri!", { exact: false })).toBeVisible();
});
test("kutubxona", async ({ page }) => {
  await page.goto("/#books");
  await page.getByText("Dahshat", { exact: true }).click();
  await expect(
    page.getByText("Unsin, Olimbek dodxo, Nodirmohbegim"),
  ).toBeVisible();
});
test("esse qoralamasi va taymer", async ({ page }) => {
  await page.goto("/#essay");
  await page.getByLabel("Esse matni").fill("O‘zbekcha so‘z.");
  await page.getByText("Taymerni boshlash").click();
  await page.reload();
  await expect(page.getByText("2 ta so‘z")).toBeVisible();
  await expect(page.getByText("Taymerni bekor qilish")).toBeVisible();
});
test("sinovda saqlash, yashirin izoh va yakun", async ({ page }) => {
  await page.goto("/#exam");
  await page.getByText("Sinovni boshlash").click();
  await page.locator(".options button").first().click();
  await expect(page.getByRole("status")).toHaveCount(0);
  await page.getByText("Belgilash", { exact: true }).click();
  await page.getByLabel("45-topshiriq", { exact: true }).click();
  await page.getByLabel("Esse matni").fill("Mening sinovim");
  await page.reload();
  await expect(page.getByLabel("Esse matni")).toHaveValue("Mening sinovim");
  await expect(page.locator(".flagged")).toHaveCount(1);
  page.once("dialog", (d) => d.accept());
  await page.getByText("Sinovni yakunlash").click();
  await expect(page.getByText("1-to‘plam natijasi")).toBeVisible();
});
test("takrorlash va natija", async ({ page }) => {
  await page.goto("/#cards");
  await page.getByText("Javobni ochish").click();
  await page.getByText("Esladim").click();
  await page.getByText("O‘quv rejam").click();
  await page.getByText("Diagnostikani boshlash").click();
  await page.getByRole("button", { name: /Undosh/ }).click();
  await page.getByText("Tekshirish").click();
  await page.getByText("Xatolar daftari").click();
  await page.getByText("Qayta ishlash").click();
  await page.getByRole("button", { name: /Unli/ }).click();
  await page.getByText("Tekshirish").click();
  await page.getByText("Natijalarim").click();
  await expect(page.getByText("1 / 2 to‘g‘ri · 50%")).toBeVisible();
});
test("kichik ekranda bo‘limlar", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 360, height: 800 });
  for (const route of [
    "home",
    "course",
    "course/6",
    "lesson/6-21",
    "practice",
    "test/7-7",
    "tools",
    "books",
    "essay",
    "exam",
    "plan",
    "stats",
    "settings",
    "errors",
    "cards",
    "saved",
  ]) {
    await page.goto("/#" + route);
    await page.waitForTimeout(100);
    await expect(page.locator("main")).not.toBeEmpty();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      route,
    ).toBeLessThanOrEqual(360);
  }
  expect(errors).toEqual([]);
});
test("vaqt tugashi qayta kirilganda ham amal qiladi", async ({ page }) => {
  await page.goto("/#exam");
  await page.getByText("Sinovni boshlash").click();
  await expect(page.getByLabel("45-topshiriq", { exact: true })).toBeVisible();
  await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("onatili.v1")!);
    data.paper.end = Date.now() - 10;
    localStorage.setItem("onatili.v1", JSON.stringify(data));
  });
  await page.reload();
  await expect(page.getByText("1-to‘plam natijasi")).toBeVisible();
});
test("qidiruv, rang rejimi, yakuniy test", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Rang rejimi" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveClass("dark");
  await page.keyboard.press("Control+k");
  await page.getByRole("textbox").fill("Urg'u");
  await page.getByRole("textbox").press("Enter");
  await expect(page.locator("h1")).toHaveText("Urg‘u");
  await page.getByText("Yakuniy test").click();
  await expect(page.getByText("1 / 6")).toBeVisible();
});

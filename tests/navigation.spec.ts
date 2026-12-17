import { expect, test } from "@playwright/test";
import { join } from "node:path";

test.beforeEach(async ({ page }) => {
  page.on("pageerror", (error) => {
    throw error;
  });
  // Exercise the built SPA, including the Firebase fallback, without external requests.
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.hostname !== "portfolio.test") return route.abort();
    const path = route.request().isNavigationRequest() ? "index.html" : url.pathname;
    return route.fulfill({ path: join("dist/client", path) });
  });
});

for (const mobile of [false, true]) {
  test(mobile ? "swipe and zoom" : "wheel and zoom", async ({ page }) => {
    const width = mobile ? 390 : 1440;
    const height = mobile ? 844 : 900;
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const home = page.locator("[data-phase]");
    await expect(home).toHaveAttribute("data-phase", "1");
    await expect
      .poll(
        () => page.locator("canvas").evaluate((el) => (el as HTMLCanvasElement).width),
        {
          timeout: 20000,
        },
      )
      .toBeGreaterThan(300);
    async function next(phase: number) {
      if (mobile) {
        await home.evaluate((el) => {
          for (const [type, y] of [
            ["touchstart", 500],
            ["touchmove", 200],
            ["touchend", 200],
          ] as const) {
            const touch = new Touch({
              identifier: 0,
              target: el,
              clientX: 120,
              clientY: y,
            });
            el.dispatchEvent(
              new TouchEvent(type, {
                bubbles: true,
                touches: type === "touchend" ? [] : [touch],
                changedTouches: [touch],
              }),
            );
          }
        });
      } else {
        await page.mouse.wheel(0, 120);
      }
      await expect(home).toHaveAttribute("data-phase", String(phase));
    }
    for (const [phase, path] of [
      [2, "/projects"],
      [3, "/aboutme"],
    ] as const) {
      await next(phase);
      const link = home.locator(`a[href="${path}"]`);
      const image = link.locator("../..").locator(":scope > div:last-child");
      const original = await image.elementHandle();
      // Listen before navigating, so even a fast transition must actually start.
      await image.evaluate((el) => {
        el.addEventListener("transitionrun", (event) => {
          if (event instanceof TransitionEvent && event.propertyName === "width") {
            const count = Number(el.getAttribute("data-width-transitions") || 0);
            el.setAttribute("data-width-transitions", String(count + 1));
          }
        });
      });
      await expect(image).toHaveCSS("transition-duration", "1s");
      const bounds = () =>
        image.evaluate((el) => {
          const { x, y, width, height } = el.getBoundingClientRect();
          return [x, y, width, height].map(Math.round);
        });
      const small = [
        width * (mobile ? 0.05 : 0.39),
        height * 0.12,
        width * (mobile ? 0.9 : 0.53),
        height * (mobile ? 0.4 : 0.76),
      ].map(Math.round);
      await expect.poll(bounds).toEqual(small);
      await link.click();
      await expect(page).toHaveURL(path);
      await expect
        .poll(bounds)
        .toEqual([
          mobile ? 0 : Math.round(width * 0.39),
          0,
          Math.round(width * (mobile ? 1 : 0.61)),
          Math.round(height * (mobile ? 0.6 : 1)),
        ]);
      expect(await original?.evaluate((el) => el.isConnected)).toBe(true);
      await expect(image).toHaveAttribute("data-width-transitions", "1");
      if (phase === 2) await page.goBack();
      else await page.locator('svg[class*="arrow"]').click();
      await expect(page).toHaveURL("/");
      await expect(home).toHaveAttribute("data-phase", String(phase));
      await expect.poll(bounds).toEqual(small);
      await expect(image).toHaveAttribute("data-width-transitions", "2");
      expect(await original?.evaluate((el) => el.isConnected)).toBe(true);
    }
    await next(4);
    await expect(page.locator("input[name=from_email]")).toBeInViewport();
  });
}

test("a direct project visit opens and closes the setup dialog", async ({ page }) => {
  await page.goto("/projects");
  await expect(page.locator("[data-phase]")).toHaveAttribute("data-phase", "2");
  await page.getByText("Job-Book", { exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Job-Book setup" });
  await expect(dialog).toBeVisible();
  const position = await page.evaluate(() => window.scrollY);
  await page.mouse.move(5, 5);
  await page.mouse.wheel(0, -350);
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
  expect(await page.evaluate(() => window.scrollY)).toBe(position);
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toBeHidden();
  await page.mouse.wheel(0, -350);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(position);
});

test("contact status dialog closes on Escape without changing the section", async ({
  page,
}) => {
  await page.route("https://api.emailjs.com/**", (route) =>
    route.fulfill({
      status: 200,
      body: "OK",
      headers: { "access-control-allow-origin": "*" },
    }),
  );
  await page.goto("/");
  await page.locator("aside span").last().click();
  await page.locator('[name="from_name"]').fill("Test");
  await page.locator('[name="from_email"]').fill("test@example.com");
  await page.locator('[name="message"]').fill("Test message");
  await page.getByRole("button", { name: "SEND REQUEST" }).click();
  const dialog = page.getByRole("dialog", { name: "Message status" });
  await expect(dialog).toContainText("Message sent!");
  await page.mouse.wheel(0, -120);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page.locator("[data-phase]")).toHaveAttribute("data-phase", "4");
});

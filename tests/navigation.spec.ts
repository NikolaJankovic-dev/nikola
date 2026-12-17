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
      const image = home.locator(`[data-preview="${path}"]`);
      const original = await image.elementHandle();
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
      // Sample the actual geometry, independent of the animation library.
      const expandedWidth = Math.round(width * (mobile ? 1 : 0.61));
      async function watchZoom(target: number) {
        await image.evaluate((el, target) => {
          el.removeAttribute("data-zoom-ms");
          let started = 0;
          const deadline = performance.now() + 5000;
          const initial = el.getBoundingClientRect().width;
          function sample(now: number) {
            const w = el.getBoundingClientRect().width;
            if (!started && Math.abs(w - initial) > 0.01) started = now;
            if (Math.abs(w - target) < 0.55) {
              el.setAttribute("data-zoom-ms", String(now - started));
            } else if (now < deadline) requestAnimationFrame(sample);
          }
          requestAnimationFrame(sample);
        }, target);
      }
      async function expectZoom() {
        await expect(image).toHaveAttribute("data-zoom-ms", /^[0-9]/);
        const duration = Number(await image.getAttribute("data-zoom-ms"));
        expect(duration).toBeGreaterThan(600);
        expect(duration).toBeLessThan(1500);
      }
      await watchZoom(expandedWidth);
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
      await expectZoom();
      await watchZoom(small[2]);
      if (phase === 2) await page.goBack();
      else await page.getByRole("button", { name: "Back to portfolio" }).click();
      await expect(page).toHaveURL("/");
      await expect(home).toHaveAttribute("data-phase", String(phase));
      await expect.poll(bounds).toEqual(small);
      await expectZoom();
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
  await page.locator("aside button").last().click();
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

test("the menu keeps the section still and navigates to Contact", async ({ page }) => {
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Menu", exact: true });
  await toggle.click();
  const contact = page.getByRole("link", { name: "CONTACT", exact: true });
  await expect(contact).toBeInViewport();
  await page.mouse.wheel(0, 120);
  await expect(page.locator("[data-phase]")).toHaveAttribute("data-phase", "1");
  await contact.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("[name=message]")).toBeInViewport();
  await page.mouse.wheel(0, -120);
  await expect(page.locator("[data-phase]")).toHaveAttribute("data-phase", "3");
});

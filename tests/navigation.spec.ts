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
      const original = await image.locator("img").elementHandle();
      const bounds = () =>
        image.evaluate((el) => {
          const { x, y, width, height } = el.getBoundingClientRect();
          return [x, y, width, height].map(Math.round);
        });
      const small = [0, 0, width, height];
      await expect.poll(bounds).toEqual(small);
      // Sample the actual geometry, independent of the animation library.
      const expandedWidth = Math.round(width * 1.34);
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
          Math.round(-width * 0.34 * (mobile ? 0.55 : 0.78)),
          Math.round(-height * 0.34 * (mobile ? 0.42 : 0.48)),
          expandedWidth,
          Math.round(height * 1.34),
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
  await page.setViewportSize({ width: 390, height: 844 });
  const toggle = page.getByRole("button", { name: "Menu", exact: true });
  await toggle.click();
  const contact = page.getByRole("link", { name: "Contact", exact: true });
  await expect(contact).toBeInViewport();
  await page.mouse.wheel(0, 120);
  await expect(page.locator("[data-phase]")).toHaveAttribute("data-phase", "1");
  await contact.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("[name=message]")).toBeInViewport();
  await page.mouse.wheel(0, -120);
  await expect(page.locator("[data-phase]")).toHaveAttribute("data-phase", "3");
});

test("a burst of wheel events advances only one scene", async ({ page }) => {
  await page.goto("/");
  const home = page.locator("[data-phase]");
  await home.evaluate((el) => {
    for (const deltaY of [50, 37, 20, 13, 5, 1])
      el.dispatchEvent(new WheelEvent("wheel", { bubbles: true, deltaY }));
  });
  await expect(home).toHaveAttribute("data-phase", "2");
  await expect(home.locator("[data-preview] img").first()).toHaveJSProperty(
    "complete",
    true,
  );
});

test("Back returns from below the project cover to the same section", async ({
  page,
}) => {
  await page.goto("/projects");
  await expect(page.locator("[data-phase]")).toHaveAttribute("data-phase", "2");
  await page.evaluate(() => window.scrollTo(0, window.innerHeight + 100));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
  await page.getByRole("button", { name: "Back to portfolio" }).click();
  await expect(page).toHaveURL("/");
  await expect(page.locator("[data-phase]")).toHaveAttribute("data-phase", "2");
});

test("the same Earth moves more slowly than the foreground in both directions", async ({
  page,
}) => {
  await page.goto("/");
  const scenes = page.locator("[data-phase] section");
  await expect(scenes.first()).toBeInViewport();
  const earth = page.locator("[data-earth]");
  const original = await earth.elementHandle();
  for (const delta of [120, -120]) {
    const start = await earth.evaluate((el) => el.getBoundingClientRect().width);
    await page.mouse.wheel(0, delta);
    await expect
      .poll(
        () =>
          scenes.evaluateAll(([home, projects]) => {
            const a = home.getBoundingClientRect(),
              b = projects.getBoundingClientRect();
            const globe = document.querySelector("[data-earth]")!.getBoundingClientRect();
            const planetCenter = (globe.top + globe.height / 2) / a.height;
            const foreground = projects.querySelector("picture")!.getBoundingClientRect();
            return (
              a.bottom > 0.25 * a.height &&
              a.bottom < 0.75 * a.height &&
              Math.abs(a.bottom - b.top) < 1 &&
              foreground.top > b.top + 0.025 * a.height &&
              Math.abs(planetCenter - (0.32 + (0.77 * a.bottom) / a.height)) < 0.025
            );
          }),
        { intervals: [30] },
      )
      .toBe(true);
    await expect(scenes.nth(delta > 0 ? 1 : 0)).toBeInViewport({ ratio: 1 });
    expect(await original?.evaluate((el) => el.isConnected)).toBe(true);
    expect(
      Math.abs((await earth.evaluate((el) => el.getBoundingClientRect().width)) - start),
    ).toBeGreaterThan(100);
  }
});
test("pointer parallax displaces the satellite further than Earth", async ({ page }) => {
  await page.goto("/");
  const gap = () =>
    page.evaluate(
      () =>
        document.querySelector("section img")!.getBoundingClientRect().left -
        document.querySelector("[data-earth] img")!.getBoundingClientRect().left,
    );
  await expect(page.locator("section img").first()).toBeVisible();
  const start = await gap();
  await page.mouse.move(10, 300);
  await expect.poll(gap).toBeGreaterThan(start + 15);
  await page.mouse.move(1250, 300);
  await expect.poll(gap).toBeLessThan(start - 15);
});

test("About and Contact share the ridge while the antenna enters from the right", async ({
  page,
}) => {
  await page.goto("/");
  const astronaut = page.locator('img[src="/scenes/explorer.webp"]');
  const antenna = page.locator('img[src="/scenes/antenna.webp"]');
  const ridge = page.locator('img[src="/scenes/ridge.webp"]');
  await page.locator("aside button").nth(3).click();
  await expect(page.locator("section").nth(2)).toBeInViewport({ ratio: 1 });
  await expect(astronaut).toBeInViewport();
  await expect(antenna).not.toBeInViewport();
  const original = await ridge.elementHandle();
  await page.mouse.wheel(0, 120);
  await expect(page.locator("section").nth(3)).toBeInViewport({ ratio: 1 });
  await expect(antenna).toBeInViewport();
  await expect(astronaut).not.toBeInViewport();
  await expect(page.locator("[data-earth]")).toBeInViewport();
  expect(await original?.evaluate((el) => el.isConnected)).toBe(true);
  await page.mouse.wheel(0, -120);
  await expect(page.locator("section").nth(2)).toBeInViewport({ ratio: 1 });
  await expect(astronaut).toBeInViewport();
  await expect(antenna).not.toBeInViewport();
});

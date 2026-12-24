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
      const routeScale = phase === 2 ? 0.82 : 1.34;
      const expandedWidth = Math.round(width * routeScale);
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
          Math.round(width * (1 - routeScale) * (mobile ? 0.55 : 0.78)),
          Math.round(height * (1 - routeScale) * (mobile ? 0.42 : 0.48)),
          expandedWidth,
          Math.round(height * routeScale),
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
    await expect(page.locator("[data-phase] a[href^=mailto]")).toBeInViewport();
  });
}

async function expectPullback(
  page: import("@playwright/test").Page,
  name = "Open AutoKonekt",
) {
  const camera = page.locator('[data-camera="exit"]');
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const layer = document.querySelector('[data-camera="exit"]');
          return layer ? layer.getBoundingClientRect().width / innerWidth : 1;
        }),
      { intervals: [16, 32, 50], timeout: 4000 },
    )
    .toBeLessThan(0.97);
  await expect(camera).toHaveCount(0);
  await expect(page.getByRole("link", { name })).toBeInViewport();
}

test("a direct project visit opens and closes project details", async ({ page }) => {
  await page.goto("/projects");
  await expect(page.locator("[data-phase]")).toHaveAttribute("data-phase", "2");
  await page.locator("#autokonekt").evaluate((el) => el.scrollIntoView());
  await page.getByRole("link", { name: "Open AutoKonekt" }).click();
  const title = page.getByRole("heading", { name: "AutoKonekt." });
  await title.click();
  await expect(title).toHaveCSS("user-select", "text");
  const dialog = page.getByRole("dialog", { name: "AutoKonekt gallery" });
  await expect(dialog).toBeHidden();
  const gallery = page.getByRole("button", { name: "Open gallery" });
  await expect(gallery).toHaveText(/Gallery\s*03/);
  await gallery.click();
  await dialog.getByRole("button", { name: "Previous image" }).click();
  await expect(dialog.locator("img")).toHaveAttribute("src", "/work/assistant.webp");
  await dialog.getByRole("button", { name: "Next image" }).click();
  await dialog.getByRole("button", { name: "Next image" }).click();
  await expect(dialog.locator("img")).toHaveAttribute("src", "/work/auto-mobile.webp");
  await expect(dialog.getByRole("button", { name: /Zoom/i })).toHaveCount(0);
  await dialog.locator("img").click();
  await expect(dialog.locator("img")).toBeInViewport({ ratio: 1 });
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
  await dialog.locator("img").click({ position: { x: 10, y: 100 } });
  await expect(dialog).toBeHidden();
  await gallery.click();
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toBeHidden();
  await page.goBack();
  await expectPullback(page);
  await expect(page.getByRole("link", { name: "Explore project" })).toBeInViewport();
});

test("About shows technology experience and direct email without project links", async ({
  page,
}) => {
  await page.goto("/aboutme");
  const main = page.getByRole("main");
  const frontend = main.getByRole("group", { name: "Frontend tools" });
  await expect(frontend.getByRole("button").first()).toHaveText("TanStack Start");
  await expect(main.getByRole("heading", { name: "TanStack Start." })).toBeVisible();
  for (const [area, tools] of [
    ["Frontend", ["Next.js", "Vue.js", "Nuxt", "Quasar"]],
    ["UI & design", ["UI SDK"]],
    ["Games", ["PixiJS", "Phaser"]],
    ["Backend", ["Convex"]],
  ] as const) {
    await main.getByRole("button", { name: area, exact: true }).click();
    for (const name of tools) {
      await main.getByRole("button", { name, exact: true }).click();
      await expect(
        main.getByRole("heading", { name: name + ".", exact: true }),
      ).toBeVisible();
      await expect(main.locator('a[href^="/projects"]')).toHaveCount(0);
    }
  }
  await expect(
    main.getByRole("link", { name: "nikola.jankovic.work@gmail.com" }),
  ).toHaveAttribute("href", "mailto:nikola.jankovic.work@gmail.com");
});

test("the menu keeps the section still and navigates to Contact", async ({ page }) => {
  await page.goto("/");
  await page.setViewportSize({ width: 390, height: 844 });
  const toggle = page.getByRole("button", { name: "Menu", exact: true });
  await toggle.click();
  const contact = page
    .getByRole("navigation", { name: "Main" })
    .getByRole("button", { name: "Contact", exact: true });
  await expect(contact).toBeInViewport();
  await page.mouse.wheel(0, 120);
  await expect(page.locator("[data-phase]")).toHaveAttribute("data-phase", "1");
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await toggle.click();
  await contact.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("[data-phase] a[href^=mailto]")).toBeInViewport();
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

test("keyboard navigation follows the active scene", async ({ page }) => {
  await page.goto("/");
  const active = page.locator("header nav [aria-current=step]");
  await expect(active).toHaveText("Home");
  await page.keyboard.press("ArrowDown");
  await expect(active).toHaveText("Projects");
  await page.keyboard.press("ArrowUp");
  await expect(active).toHaveText("Home");
  await page.keyboard.press("End");
  await expect(active).toHaveText("Contact");
  await expect(page.locator("[data-phase] a[href^=mailto]")).toHaveAttribute(
    "href",
    "mailto:nikola.jankovic.work@gmail.com",
  );
  await page.keyboard.press("Home");
  await expect(active).toHaveText("Home");
});

test("mobile menu opens detail routes directly and returns to their previews", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Menu", exact: true });
  const menu = page.getByRole("navigation", { name: "Main" });
  for (const [name, path, phase] of [
    ["Projects", "/projects", "2"],
    ["About", "/aboutme", "3"],
  ] as const) {
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await menu.getByRole("link", { name, exact: true }).click();
    await expect(page).toHaveURL(path);
    await expect(menu).toHaveCount(0);
    await expect(page.locator("#mobile-nav")).toHaveCSS("opacity", "0");
    await expect(page.locator("[data-expanded=true]")).toHaveCount(1);
    await page.getByRole("button", { name: "Back to portfolio" }).click();
    await expect(page).toHaveURL("/");
    await expect(page.locator("[data-phase]")).toHaveAttribute("data-phase", phase);
  }
  await toggle.click();
  await menu.getByRole("button", { name: "Home", exact: true }).click();
  await expect(page.locator("[data-phase]")).toHaveAttribute("data-phase", "1");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
});

for (const [path, phase] of [
  ["/projects", "2"],
  ["/aboutme", "3"],
] as const) {
  test(
    "NJ scrolls up, reverses the zoom and returns home from " + path,
    async ({ page }) => {
      if (phase === "3") await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(path);
      const stage = page.locator("[data-phase]");
      const picture = page.locator('[data-preview="' + path + '"]');
      await expect(stage).toHaveAttribute("data-phase", phase);
      await page.evaluate(() => window.scrollTo(0, window.innerHeight + 150));
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
      await page.getByRole("link", { name: "Home", exact: true }).click();
      await expect
        .poll(
          () =>
            page.evaluate(
              () => location.pathname !== "/" && scrollY > 0 && scrollY < innerHeight,
            ),
          { intervals: [30] },
        )
        .toBe(true);
      await expect(page).toHaveURL("/");
      await expect(stage).toHaveAttribute("data-phase", phase);
      await expect
        .poll(
          () =>
            picture.evaluate((el) => {
              const rect = el.getBoundingClientRect();
              return (
                (el.getAttribute("data-preview") === "/projects"
                  ? rect.width > innerWidth * 0.85 && rect.width < innerWidth * 0.98
                  : rect.width > innerWidth * 1.03 && rect.width < innerWidth * 1.29) &&
                el.closest("section")!.getBoundingClientRect().top === 0
              );
            }),
          { intervals: [30] },
        )
        .toBe(true);
      await expect(stage).toHaveAttribute("data-phase", "1");
      await expect(stage.locator("section").first()).toBeInViewport({ ratio: 1 });
    },
  );
}
test("NJ goes straight home with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/aboutme");
  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL("/");
  await expect(page.locator("[data-phase]")).toHaveAttribute("data-phase", "1");
});

test("one wheel gesture moves one project in either direction", async ({ page }) => {
  await page.goto("/projects");
  const first = page.locator("#autokonekt");
  await expect(first).toBeAttached();
  await page.mouse.wheel(0, 120);
  await expect
    .poll(() => first.evaluate((el) => Math.abs(el.getBoundingClientRect().top)))
    .toBeLessThan(1);
  await expect(page.getByRole("link", { name: "Explore project" })).toBeInViewport();
  for (const [delta, id] of [
    [100, "shaduler"],
    [100, "photofun"],
    [-100, "shaduler"],
    [-100, "autokonekt"],
  ] as const) {
    await page.mouse.wheel(0, delta);
    await expect
      .poll(() =>
        page.locator("#" + id).evaluate((el) => Math.abs(el.getBoundingClientRect().top)),
      )
      .toBeLessThan(1);
  }
  await page.mouse.wheel(0, -120);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test("home swipes start before release and move one scene per gesture", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const stage = page.locator("[data-phase]");
  await expect(stage).toHaveAttribute("data-phase", "1");
  await expect(page.locator("[data-cabin]")).toHaveCSS(
    "touch-action",
    "pan-x pinch-zoom",
  );
  const session = await page.context().newCDPSession(page);
  for (const [direction, from, to] of [
    [-1, "1", "2"],
    [1, "2", "1"],
  ] as const) {
    for (const offset of [0, 20, 65, 140, 220]) {
      await session.send("Input.dispatchTouchEvent", {
        type: offset === 0 ? "touchStart" : "touchMove",
        touchPoints: [{ x: 190, y: 420 + direction * offset }],
      });
      await expect(stage).toHaveAttribute("data-phase", offset < 35 ? from : to);
    }
    await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await expect(stage).toHaveAttribute("data-phase", to);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  }
});

test("a short swipe reveals the first project and returns to the station", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/projects");
  const first = page.locator("#autokonekt");
  await expect(first).toBeAttached();
  const session = await page.context().newCDPSession(page);
  await expect(page.getByRole("main")).toHaveCSS("touch-action", "pan-x pinch-zoom");
  async function swipe(direction: number, destination: string | null) {
    const start = await page.evaluate(() => window.scrollY);
    for (const offset of [0, 20, 70, 180, 300]) {
      await session.send("Input.dispatchTouchEvent", {
        type: offset === 0 ? "touchStart" : "touchMove",
        touchPoints: [{ x: 190, y: 420 + direction * offset }],
      });
      if (offset === 20) expect(await page.evaluate(() => window.scrollY)).toBe(start);
      if (offset === 70)
        await expect.poll(() => page.evaluate(() => window.scrollY)).not.toBe(start);
    }
    await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    if (destination)
      await expect
        .poll(() =>
          page
            .locator(destination)
            .evaluate((el) => Math.abs(el.getBoundingClientRect().top)),
        )
        .toBeLessThan(1);
    else await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  }
  await swipe(-1, "#autokonekt");
  const earthLeft = () =>
    page.locator("[data-earth]").evaluate((el) => el.getBoundingClientRect().left);
  const initialLeft = await earthLeft();
  await expect(page.getByRole("link", { name: "Explore project" })).toBeInViewport();
  await swipe(-1, "#shaduler");
  await expect(page.getByRole("link", { name: "Open Shaduler" })).toBeInViewport();
  await swipe(-1, "#photofun");
  await expect(page.getByRole("link", { name: "Open PhotoFun" })).toBeInViewport();
  expect(await earthLeft()).toBeCloseTo(initialLeft, 1);
  await swipe(1, "#shaduler");
  await swipe(1, "#autokonekt");
  await swipe(1, null);
});

test("the console completes each project switch after scrolling stops", async ({
  page,
}) => {
  await page.goto("/projects");
  await page.locator("#autokonekt").evaluate((el) => el.scrollIntoView());
  const horizon = () =>
    page.locator("[data-earth]").evaluate((el) => el.getBoundingClientRect().left);
  const start = await horizon();
  const step = Math.round((page.viewportSize()?.height ?? 720) * 0.36);
  await page.mouse.wheel(0, step);
  await expect(page.getByRole("link", { name: "Open Shaduler" })).toBeInViewport();
  await expect(page.getByRole("link", { name: "Read the docs" })).toBeInViewport();
  expect(await horizon()).toBeCloseTo(start, 1);
  await page.mouse.wheel(0, -step);
  await expect(page.getByRole("link", { name: "Explore project" })).toBeInViewport();
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await page.mouse.wheel(0, -120);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test("scrolling to the bottom after entering Projects from home reaches PhotoFun", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1910, height: 954 });
  await page.goto("/");
  await expect(page.locator("[data-phase]")).toHaveAttribute("data-phase", "1");
  await page.mouse.wheel(0, 120);
  await expect(page.locator("[data-phase]")).toHaveAttribute("data-phase", "2");
  await page.locator('[data-phase] a[href="/projects"]').click();
  await expect(page.getByRole("article", { name: "AutoKonekt" })).toBeAttached();
  for (const name of ["AutoKonekt", "Shaduler", "PhotoFun"]) {
    await page.mouse.wheel(0, 2000);
    await expect
      .poll(() =>
        page
          .locator("#" + name.toLowerCase())
          .evaluate((el) => Math.abs(el.getBoundingClientRect().top)),
      )
      .toBeLessThan(1);
    await expect(page.getByRole("article", { name })).toBeAttached();
  }
  await page.mouse.wheel(0, 3000);
  await expect(page.getByRole("button", { name: "Back to top" })).toHaveCount(0);
  await expect
    .poll(() =>
      page.evaluate(() =>
        Math.abs(document.documentElement.scrollHeight - window.scrollY - innerHeight),
      ),
    )
    .toBeLessThan(1);
  // The stage uses fractional dvh values while scrollY can round to a whole pixel.
  await expect(page.locator("[data-observatory]")).toBeInViewport({ ratio: 0.999 });
  await expect(page.getByRole("link", { name: "Open PhotoFun" })).toBeInViewport();
  await expect(page.getByRole("article", { name: "My Place" })).toHaveCount(0);
});

test("project previews work on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/projects");
  await expect(page.getByRole("article", { name: "AutoKonekt" })).toBeAttached();
  await page.locator("#shaduler").evaluate((el) => el.scrollIntoView());
  await expect(page.getByRole("link", { name: "Open Shaduler" })).toBeInViewport();
  await expect(page.locator('[data-console-screen="1"] h1')).toHaveText("Shaduler.");
  await page.locator("#photofun").evaluate((el) => el.scrollIntoView());
  await expect(page.getByRole("link", { name: "Open PhotoFun" })).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test("AutoKonekt hero is static on direct visits and reloads", async ({ page }) => {
  await page.goto("/projects/autokonekt");
  const title = page.getByRole("heading", { name: "AutoKonekt." });
  for (const reload of [false, true]) {
    if (reload) await page.reload();
    await expect(title).toBeAttached();
    expect(
      await page
        .locator("main [data-part]")
        .evaluateAll((parts) =>
          parts.every(
            (part) =>
              getComputedStyle(part).opacity === "1" && !part.getAnimations().length,
          ),
        ),
    ).toBe(true);
  }
});

test("AutoKonekt case study returns to the featured project", async ({ page }) => {
  // Some browsers return a promise from scrollTo. React must never receive it as cleanup.
  await page.addInitScript(() => {
    const scrollTo = window.scrollTo.bind(window);
    window.scrollTo = new Proxy(scrollTo, {
      apply(target, receiver, args) {
        return Promise.resolve(Reflect.apply(target, receiver, args));
      },
    });
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/projects");
  await page.locator("#autokonekt").evaluate((el) => el.scrollIntoView());
  await page.getByRole("link", { name: "Explore project" }).click();
  await expect(page.getByRole("heading", { name: "AutoKonekt." })).toBeInViewport();
  await expect(page.locator("main section")).toHaveCount(6);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.locator("#sync").scrollIntoViewIfNeeded();
  await expect(page.getByRole("link", { name: "Live site" })).toBeInViewport();
  const back = page.getByRole("link", { name: "Selected work" });
  await expect(back).toBeInViewport();
  await back.click();
  await expectPullback(page);
  await expect(page.getByRole("link", { name: "Explore project" })).toBeInViewport();
});

test("AutoKonekt storefront and assistant share the project gallery", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/projects/autokonekt");
  const demo = page.getByRole("group", { name: "AI assistant example" });
  await demo.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await demo.getByRole("button", { name: "Skip" }).click();
  await demo.getByRole("button", { name: "Replay" }).click();
  await expect(demo.getByRole("button", { name: "Skip" })).toBeVisible();
  await expect(demo.getByRole("button", { name: "Replay" })).toBeVisible();
  for (const [name, file] of [
    ["View assistant", "assistant.webp"],
    ["Enlarge Mobile", "auto-mobile.webp"],
    ["Enlarge Desktop", "auto-web.webp"],
  ]) {
    const trigger = page.getByRole("button", { name, exact: true });
    await expect(trigger).toHaveCSS("cursor", "pointer");
    await trigger.click();
    const gallery = page.getByRole("dialog", { name: "AutoKonekt gallery" });
    await expect(gallery.locator("img")).toHaveAttribute("src", "/work/" + file);
    await page.keyboard.press("Escape");
    await expect(gallery).toBeHidden();
  }
});
test("AutoKonekt switches questions and explains each request step", async ({ page }) => {
  await page.goto("/projects/autokonekt");
  const demo = page.getByRole("group", { name: "AI assistant example" });
  await demo.getByRole("button", { name: "Tyres" }).click();
  await expect(
    demo.getByText("Streaming response", { exact: true }).first(),
  ).toBeVisible();
  await demo.getByRole("button", { name: "Interior" }).click();
  await expect(demo.getByText(/My seats need/)).toBeVisible();
  await demo.getByRole("button", { name: "Skip" }).click();
  await expect(demo.getByText("Interior detailing", { exact: true })).toBeVisible();
  await expect(demo.getByText("Niš", { exact: true })).toBeVisible();
  await expect(demo.getByText("Tyre fitting", { exact: true })).toHaveCount(0);
  const steps = demo.locator("button[aria-expanded]");
  await expect(steps).toHaveCount(6);
  for (const step of await steps.all()) {
    await step.click();
    await expect(step).toHaveAttribute("aria-expanded", "true");
    await expect(demo.locator("button[aria-expanded=true]")).toHaveCount(1);
  }
});
test("AutoKonekt shows the full conversation with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/projects/autokonekt");
  const demo = page.getByRole("group", { name: "AI assistant example" });
  await expect(demo.getByText("AC inspection", { exact: true })).toBeVisible();
  await expect(demo.getByRole("button", { name: /Skip|Replay/ })).toHaveCount(0);
});

test("Booking sync updates the partner schedule after each change", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/projects/autokonekt");
  const demo = page.getByRole("group", { name: "Booking sync demo" });
  const slot = demo.getByRole("status");
  await demo.getByRole("button", { name: "Book slot" }).click();
  await expect(demo.getByText("Booking saved")).toBeVisible();
  await expect(slot).toHaveText("10:30Available");
  await expect(slot).toContainText("Oil change");
  await demo.getByRole("button", { name: "Cancel booking" }).click();
  await expect(demo.getByText("Sending the cancellation")).toBeVisible();
  await expect(slot).toContainText("Available");
  await expect(demo.getByRole("button", { name: "Book slot" })).toBeEnabled();
  expect(await demo.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
});
test("Workshop schedule respects duration, bay and day", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/projects/autokonekt");
  await page.locator("#scheduling").scrollIntoViewIfNeeded();
  const demo = page.getByRole("group", { name: "Workshop schedule" });
  const button = (name: string) => demo.getByRole("button", { name, exact: true });
  await expect(button("Bay 3 08:00 unavailable")).toBeDisabled();
  const service = demo.getByRole("combobox", { name: "Service" });
  await service.selectOption({ label: "Tyres" });
  await expect(button("Bay 1 09:00 unavailable")).toBeDisabled();
  await service.selectOption({ label: "Oil change" });
  await button("90 min").click();
  const slot = button("Bay 1 09:00 available");
  const preview = slot.getByText("09:00 – 10:30");
  await expect(preview).toHaveCSS("opacity", "0");
  await slot.hover();
  await expect(preview).toHaveCSS("opacity", "1");
  const height = await preview.evaluate((el) => el.clientHeight);
  expect(height).toBeLessThan(48);
  const nextSlot = button("Bay 1 09:30 available");
  await nextSlot.hover();
  const nextPreview = nextSlot.getByText("09:30 – 11:00");
  await expect(nextPreview).toHaveCSS("opacity", "1");
  await expect(preview).toHaveCSS("opacity", "0");
  expect(await nextPreview.evaluate((el) => el.clientHeight)).toBe(height);
  await button("Bay 1 09:00 available").click();
  await expect(demo.getByRole("status")).toContainText("09:00 – 10:30");
  await button("7 days").click();
  await expect(button("Mon 09:00 unavailable")).toBeDisabled();
  await button("3 days").click();
  await button("Reset").click();
  await expect(button("Mon 09:00 available")).toBeEnabled();
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBe(390);
});
test("Workshop schedule animates changes and accepts drag and cancellation", async ({
  page,
}) => {
  await page.goto("/projects/autokonekt");
  await page.locator("#scheduling").scrollIntoViewIfNeeded();
  const demo = page.getByRole("group", { name: "Workshop schedule" });
  await demo.scrollIntoViewIfNeeded();
  const status = demo.getByRole("status");
  await expect(status).toContainText("New booking");
  await expect(status).toContainText("Cancelled");
  await expect(demo.getByRole("button", { name: /Diagnostics, 11:00/ })).toHaveCount(0);
  await expect(status).toContainText("New booking · Tyres");
  await demo
    .getByRole("button", { name: /Oil change, 08:00/ })
    .dragTo(demo.getByRole("button", { name: "Bay 2 08:00 available" }));
  await expect(status).toContainText("Moved");
  await expect(status).toContainText("Bay 2");
  await demo.getByRole("button", { name: /Oil change, 08:00/ }).click();
  await demo.getByRole("button", { name: "Cancel booking" }).click();
  await expect(demo.getByRole("button", { name: "Bay 2 08:00 available" })).toBeEnabled();
});
test("Shaduler playground unfolds on mobile and supports resizing", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/projects/shaduler");
  const stage = page.locator(".shaduler-stage");
  await expect(stage).toHaveAttribute("inert", "");
  await stage.evaluate((el) => {
    const controls = el.querySelector(":scope > div > div")!;
    const observer = new MutationObserver(() => {
      const opacity = Number(getComputedStyle(controls).opacity);
      const glow = Number(getComputedStyle(el, "::before").opacity);
      if (
        el.hasAttribute("inert") &&
        opacity > 0 &&
        opacity < 1 &&
        glow > 0 &&
        glow < 1
      ) {
        el.setAttribute("data-fading-in", "");
        observer.disconnect();
      }
    });
    observer.observe(el, { attributes: true, attributeFilter: ["style"] });
  });
  await page.getByRole("button", { name: "Try the calendar" }).click();
  await expect(stage).not.toHaveAttribute("inert", "");
  await expect(stage).toHaveAttribute("data-fading-in", "");
  const task = page.getByRole("button", { name: /Design review, 08:00/ });
  await task.scrollIntoViewIfNeeded();
  const handle = await task.locator("[data-shaduler-resize-handle]").boundingBox();
  if (!handle) throw Error("Missing resize handle");
  await page.mouse.move(handle.x + 10, handle.y + 4);
  await page.mouse.down();
  await page.mouse.move(handle.x + 10, handle.y + 52, { steps: 6 });
  await page.mouse.up();
  await expect(stage.getByRole("status")).toContainText("09:30");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});
test("Shaduler examples advance, pause, wrap and retain picks", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/projects/shaduler");
  const carousel = page.getByRole("region", { name: "Shaduler use cases" });
  await carousel.scrollIntoViewIfNeeded();
  const agenda = carousel.getByRole("group", { name: "Conference agenda" });
  const left = () => agenda.evaluate((el) => el.getBoundingClientRect().left);
  const start = await left();
  await expect.poll(left).toBeLessThan(start - 8);
  const middle = await left();
  await expect.poll(left).toBeLessThan(middle - 8);
  await carousel.getByRole("button", { name: "Pause examples" }).click();
  const stopped = await left();
  await page.waitForTimeout(250);
  expect(await left()).toBeCloseTo(stopped, 0);
  const next = carousel.getByRole("button", { name: "Next example" });
  const previous = carousel.getByRole("button", { name: "Previous example" });
  await next.click();
  await next.click();
  const radio = carousel.getByRole("group", { name: "Pulse FM" });
  await radio.getByRole("button", { name: /Morning mix/ }).click();
  await expect(radio.getByRole("status")).toContainText("1 of 4");
  for (let i = 0; i < 3; i++) await previous.click();
  await carousel.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await expect(carousel.getByRole("group", { name: "Rally" })).toBeInViewport({
    ratio: 0.9,
  });
  for (let i = 0; i < 3; i++) await next.click();
  await carousel.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await expect(radio.getByRole("status")).toContainText("1 of 4");
  await expect(radio).toBeInViewport({ ratio: 0.9 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});
test("Shaduler examples filter talks and price a range of court time", async ({
  page,
}) => {
  await page.goto("/projects/shaduler");
  const agenda = page.getByRole("group", { name: "Conference agenda" });
  await agenda.getByRole("button", { name: /Type in motion/ }).click();
  await agenda.getByRole("button", { name: "My agenda (1)" }).click();
  await expect(agenda.getByRole("button", { name: /Local-first/ })).toHaveCount(0);
  await expect(agenda.getByRole("button", { name: /Type in motion/ })).toBeVisible();
  const courts = page.getByRole("group", { name: "Court reservations" });
  await courts.evaluate((el) => el.scrollIntoView({ block: "center" }));
  const cell = courts.getByRole("gridcell", { name: "Court 02 at 10:00" });
  const box = await cell.boundingBox();
  if (!box) throw Error("Court unavailable");
  await page.mouse.move(box.x + 10, box.y + 5);
  await page.mouse.down();
  await page.mouse.move(box.x + 10, box.y + 155, { steps: 5 });
  await page.mouse.up();
  await expect(courts.getByRole("status")).toContainText("€36");
  await courts.getByRole("button", { name: "Book" }).click();
  await expect(courts.getByText("Your match")).toBeVisible();
});
test("Shaduler playground moves sessions and returns to Shaduler", async ({ page }) => {
  await page.goto("/projects");
  await page.locator("#shaduler").evaluate((el) => el.scrollIntoView());
  const preview = page.locator('[data-console-screen="1"] .shaduler-stage');
  await expect(preview).toBeInViewport();
  const geometry = (stage: Element) => {
    const style = getComputedStyle(stage);
    return [style.transform, style.width, style.height];
  };
  const original = await preview.evaluate(geometry);
  expect(original[0]).not.toBe("none");
  await page.getByRole("link", { name: "Playground" }).click();
  const zoom = page.locator('[data-camera="enter"] .shaduler-stage');
  expect(await zoom.evaluate(geometry)).toEqual(original);
  expect(await zoom.evaluate((el) => el.getAnimations().length)).toBe(0);
  await expect(page.getByRole("heading", { name: "Shaduler." })).toBeInViewport();
  await expect(page.locator("[data-camera]")).toHaveCount(0);
  expect(await page.locator(".shaduler-stage").evaluate(geometry)).toEqual(original);
  await page.getByRole("button", { name: "Try the calendar" }).click();
  const demo = page.getByRole("group", { name: "Shaduler playground" });
  await demo
    .getByText("Design review", { exact: true })
    .first()
    .dragTo(demo.getByRole("button", { name: "Sam 08:00 available" }));
  await expect(demo.getByRole("status")).toContainText("Moved");
  const content = demo.locator('[data-slot="shaduler-content"]');
  await expect(content).toHaveCSS("overflow-y", "hidden");
  await expect(content).toHaveCSS("overflow-x", "auto");
  await demo.getByRole("button", { name: "Compact" }).click();
  const grid = demo.locator('[data-slot="shaduler-grid"]');
  await expect(grid).toHaveCSS("height", "360px");
  await expect(page.locator(".shaduler-stage")).toHaveCSS("transform", "none");
  await demo.getByRole("button", { name: "Roomy" }).click();
  await expect(grid).toHaveCSS("height", "480px");
  await expect(page.locator(".shaduler-stage")).toHaveCSS("transform", "none");
  const positions = (root: import("@playwright/test").Locator) =>
    root
      .locator('[data-slot="shaduler-task"]')
      .evaluateAll((tasks) =>
        tasks.map((task) => [
          task.getAttribute("aria-label"),
          (task as HTMLElement).style.left,
        ]),
      );
  const edited = await positions(demo);
  await page.getByRole("link", { name: "Selected work" }).click();
  await expect
    .poll(() => positions(page.locator('[data-camera="exit"]')), { intervals: [30, 60] })
    .toEqual(edited);
  await expectPullback(page, "Open Shaduler");
  await expect(page.getByRole("link", { name: "Playground" })).toBeInViewport();
});

test("Shaduler studio remixes, edits and restores a shared schedule", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/projects/shaduler");
  const track = page.getByRole("region", { name: "Shaduler use cases" });
  await track.getByRole("button", { name: "Pause examples" }).click();
  await track
    .getByRole("group", { name: "Conference agenda" })
    .locator("..")
    .getByRole("button", { name: "Remix this" })
    .click();
  const studio = page.getByRole("region", { name: "Schedule editor" });
  const calendar = studio.getByRole("group", { name: "Custom calendar" });
  await expect(calendar).toContainText("FORM / 26");
  await studio.getByLabel("Task style").click();
  await page.getByRole("option", { name: "Neon" }).click();
  await studio.getByRole("button", { name: "Layout" }).click();
  await studio.getByLabel("Columns").click();
  await page.getByRole("option", { name: "3", exact: true }).click();
  await calendar.getByRole("button", { name: "Add Studio C at 10:00" }).click();
  await expect(calendar).toContainText("5 sessions");
  await studio.getByRole("button", { name: "Behavior" }).click();
  await studio.getByLabel("Allow overlaps").uncheck();
  await studio.getByRole("button", { name: "View live code" }).click();
  await expect(studio.locator("pre")).toContainText('"overlap": false');
  await studio.getByRole("button", { name: "Share", exact: true }).click();
  await expect(studio).toContainText("Link copied");
  const link = await page.evaluate(() => navigator.clipboard.readText());
  await page.goto(link);
  await page.reload();
  await expect(calendar).toContainText("5 sessions");
  await expect(calendar).toBeInViewport();
  await expect(studio.getByLabel("Task style")).toContainText("Neon");
  await studio.getByRole("button", { name: "Surprise me" }).click();
  await expect(studio.getByLabel("Task style")).not.toContainText("Neon");
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("Shaduler studio suppresses empty slots during drag and resize", async ({
  page,
}) => {
  await page.goto("/projects/shaduler");
  const calendar = page.getByRole("group", { name: "Custom calendar" });
  await calendar.evaluate((el) => el.scrollIntoView({ block: "center" }));
  const task = calendar.getByRole("button", { name: /Morning mix/ });
  const slots = calendar.getByRole("button", { name: /^Add / });
  await expect(slots).toHaveCount(12);
  for (const target of [task, task.locator("[data-shaduler-resize-handle]")]) {
    const box = await target.boundingBox();
    if (!box) throw Error("Missing interaction target");
    const x = box.x + box.width / 2,
      y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + 52, { steps: 5 });
    await expect(calendar.locator("[data-dragging]")).toHaveCount(1);
    await expect(slots).toHaveCount(0);
    await page.mouse.up();
    await expect(slots).toHaveCount(12);
  }
});

test("Shaduler studio animates overlapping tasks in both directions", async ({
  page,
}) => {
  await page.goto("/projects/shaduler");
  const calendar = page.getByRole("group", { name: "Custom calendar" });
  await calendar.evaluate((el) => el.scrollIntoView({ block: "center" }));
  const moving = calendar.getByRole("button", { name: /Morning mix/ });
  const other = calendar.getByRole("button", { name: /Deep cuts/ });
  const from = await moving.boundingBox(),
    to = await other.boundingBox();
  if (!from || !to) throw Error("Missing tasks");
  await other.evaluate((el) =>
    el.addEventListener("transitionrun", (e) => {
      if (e instanceof TransitionEvent && e.propertyName === "width")
        el.setAttribute(
          "data-width-changes",
          String(Number(el.getAttribute("data-width-changes")) + 1),
        );
    }),
  );
  const x = from.x + from.width / 2,
    y = from.y + from.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 5 });
  await expect(other).toHaveAttribute("data-width-changes", "1");
  await expect
    .poll(async () => (await other.boundingBox())?.width)
    .toBeCloseTo(to.width / 2, 0);
  await page.mouse.move(x, y, { steps: 5 });
  await expect(other).toHaveAttribute("data-width-changes", "2");
  await expect
    .poll(async () => (await other.boundingBox())?.width)
    .toBeCloseTo(to.width, 0);
  await page.mouse.up();
  await expect(moving).toHaveAttribute("aria-pressed", "true");
  await other.click();
  await expect(moving).toHaveAttribute("aria-pressed", "false");
  await expect(other).toHaveAttribute("aria-pressed", "true");
  await expect(other.locator(":scope > div").first()).toHaveCSS("outline-width", "2px");
  await other.click();
  await expect(other).toHaveAttribute("aria-pressed", "false");
});

test("Shaduler studio menus fit mobile and support keyboard selection", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 760 });
  await page.goto("/projects/shaduler");
  const editor = page.getByRole("region", { name: "Schedule editor" });
  const preset = editor.getByRole("combobox", { name: "Starting point" });
  await preset.click();
  const menu = page.getByRole("listbox");
  await expect(menu).toBeInViewport({ ratio: 0.99 });
  await expect(menu.getByRole("option")).toHaveCount(24);
  await expect(menu).toHaveCSS("background-color", "rgb(23, 23, 31)");
  await page.keyboard.press("End");
  await page.keyboard.press("Enter");
  await expect(preset).toContainText("Rally");
  await editor.getByLabel("Typeface").click();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
});

test("Shaduler live code highlights tokens and scrolls on mobile without copying line numbers", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/projects/shaduler");
  const glowBounds = () =>
    page
      .locator("#studio [aria-hidden][style*=radial-gradient]")
      .evaluate((el) => [
        el.getBoundingClientRect().top + window.scrollY,
        el.getBoundingClientRect().height,
      ]);
  const closedBounds = await glowBounds();
  await page.getByRole("button", { name: "View live code" }).click();
  const view = page.getByLabel("TypeScript configuration");
  await expect(view.getByText("const", { exact: true }).first()).toHaveCSS(
    "color",
    "rgb(86, 156, 214)",
  );
  await expect(view.getByText("columns", { exact: true }).first()).toHaveCSS(
    "color",
    "rgb(79, 193, 255)",
  );
  await expect(page.locator('[data-slot="scroll-area-thumb"]:visible')).toHaveCount(2);
  await view.evaluate((el) => el.scrollTo(100, 180));
  await expect(view).toHaveJSProperty("scrollTop", 180);
  await expect(view).toHaveJSProperty("scrollLeft", 100);
  await page.getByRole("button", { name: "Copy code" }).click();
  await expect(page.getByText("Code copied")).toBeVisible();
  expect(await glowBounds()).toEqual(closedBounds);
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied.replaceAll("\r\n", "\n")).toBe(await view.locator("code").textContent());
  await page.getByRole("button", { name: "Hide live code" }).click();
  await expect(view).toBeHidden();
  await expect(page.getByRole("button", { name: "View live code" })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
});

test("Shaduler screen zooms in and browser Back restores the second project on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/projects");
  await page.locator("#shaduler").evaluate((el) => el.scrollIntoView());
  await page.getByRole("link", { name: "Open Shaduler" }).click();
  await expect(page.locator('[data-camera="enter"] h1')).toContainText("Shaduler");
  await expect(page.getByRole("heading", { name: "Shaduler." })).toBeInViewport();
  await expect(page.locator("[data-camera]")).toHaveCount(0);
  await page.goBack();
  await expectPullback(page, "Open Shaduler");
  await expect(page.getByRole("link", { name: "Playground" })).toBeInViewport();
});

for (const mobile of [false, true]) {
  test(
    "PhotoFun zoom and return " + (mobile ? "on mobile" : "on desktop"),
    async ({ page }) => {
      await page.setViewportSize(
        mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      );
      await page.goto("/projects");
      await page.locator("#photofun").evaluate((el) => el.scrollIntoView());
      const preview = page.getByRole("link", { name: "Open PhotoFun" });
      await expect(preview).toBeInViewport();
      const photo = 'img[src="/work/photofun-hero.webp"]';
      await expect(page.locator("[data-console-screen]").locator(photo)).toBeInViewport();
      await (
        mobile ? preview : page.getByRole("link", { name: "Explore PhotoFun" })
      ).click();
      await expect(page.locator('[data-camera="enter"]').locator(photo)).toBeAttached();
      await expect(page).toHaveURL(/projects\/photofun$/);
      await expect(page.locator("[data-camera]")).toHaveCount(0);
      await expect(page.locator("main h1")).toHaveText("PhotoFun.");
      await expect(page.locator("main").locator(photo)).toBeInViewport({ ratio: 0.99 });
      const bounds = await page.locator("main").evaluate((el) => {
        const heading = el.querySelector("h1")!.getBoundingClientRect(),
          image = el.querySelector("img")!.getBoundingClientRect();
        return { x: image.left - heading.right, y: image.top - heading.bottom };
      });
      expect(mobile ? bounds.y : bounds.x).toBeGreaterThan(0);
      if (mobile) await page.goBack();
      else await page.getByRole("link", { name: "Selected work" }).click();
      await expectPullback(page, "Open PhotoFun");
    },
  );
}

test("PhotoFun edits a local design and keeps it on a second product", async ({
  page,
}) => {
  await page.goto("/projects/photofun");
  await page.getByRole("button", { name: "Try the editor" }).click();
  const editor = page.getByRole("region", { name: "Photo editor" });
  const mug = editor.locator('canvas[aria-label="3D Mug preview"]');
  await expect(mug).toBeVisible();
  const print = editor.locator(".konvajs-content canvas").first();
  const artwork = () =>
    print.evaluate(async (el) => {
      // Konva batches changes until the next frame.
      await new Promise(requestAnimationFrame);
      return (el as HTMLCanvasElement).toDataURL();
    });
  const first = await mug.screenshot();
  await editor.getByRole("button", { name: "Choose sail" }).click();
  await expect(editor.getByRole("button", { name: "Choose sail" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect.poll(async () => first.equals(await mug.screenshot())).toBe(false);
  const beforeTurn = await mug.screenshot();
  await mug.hover();
  await page.mouse.down();
  const box = (await mug.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.7, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  expect(beforeTurn.equals(await mug.screenshot())).toBe(false);
  await editor.getByRole("button", { name: "Reset view" }).click();
  const sail = await artwork();
  await editor.locator('input[type="file"]').setInputFiles("public/work/pf-bloom.webp");
  await expect.poll(async () => sail === (await artwork())).toBe(false);
  await editor.getByRole("button", { name: "Text", exact: true }).click();
  await editor.getByLabel("Print text").fill("HELLO");
  await editor.getByRole("slider", { name: /Rotate/ }).press("ArrowRight");
  await editor.getByRole("slider", { name: /Scale/ }).press("ArrowRight");
  await expect(editor.getByText("101%")).toBeVisible();
  const design = await artwork();
  const surface = await mug.elementHandle();
  await editor.getByRole("button", { name: "Canvas", exact: true }).click();
  const canvas = editor.locator('canvas[aria-label="3D Canvas preview"]');
  await expect(canvas).toBeVisible();
  expect(await canvas.evaluate((el, original) => el === original, surface)).toBe(true);
  expect((await artwork()) === design).toBe(true);
  const withText = await canvas.screenshot();
  await editor.getByLabel("Print text").fill("PRINT");
  await expect.poll(async () => withText.equals(await canvas.screenshot())).toBe(false);
  await editor.getByRole("button", { name: "Photo", exact: true }).click();
  const beforePhoto = await canvas.screenshot();
  await editor.getByRole("button", { name: "Choose coast" }).click();
  await expect
    .poll(async () => beforePhoto.equals(await canvas.screenshot()))
    .toBe(false);
  const updated = await artwork();
  await editor.getByRole("button", { name: "T-shirt", exact: true }).click();
  const shirt = editor.getByLabel("3D T-shirt preview");
  await expect(shirt).toBeVisible();
  await expect(editor.getByText("Loading T-shirt?")).toBeHidden();
  await expect(editor.getByText("Could not load T-shirt.")).toBeHidden();
  expect(await shirt.evaluate((el, original) => el === original, surface)).toBe(true);
  expect((await artwork()) === updated).toBe(true);
  await editor.getByRole("button", { name: "Mug", exact: true }).click();
  await expect(mug).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("PhotoFun carries the design through the ecosystem in both directions", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 850 });
  await page.goto("/projects/photofun");
  const editor = page.getByRole("region", { name: "Photo editor" });
  await editor.getByRole("button", { name: "Choose sail" }).click();
  await expect(editor.getByRole("button", { name: "Choose sail" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  const section = page.getByRole("region", { name: "PhotoFun ecosystem" });
  for (const i of [0, 1, 2, 3, 2, 1, 0]) {
    await section.evaluate(
      (node, step) =>
        window.scrollBy({
          top:
            node.getBoundingClientRect().top +
            ((node.getBoundingClientRect().height - window.innerHeight) * (step + 0.5)) /
              4,
          behavior: "instant",
        }),
      i,
    );
    await expect(section.getByRole("button").nth(i)).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  }
  await section.getByRole("button", { name: "Partners" }).click();
  await expect(section.getByText("Order #1048")).toBeVisible();
  await expect
    .poll(() =>
      section.locator("canvas").evaluate((node: HTMLCanvasElement) => {
        const source = document.querySelector<HTMLCanvasElement>(
          ".konvajs-content canvas",
        )!;
        const copy = document.createElement("canvas");
        copy.width = node.width;
        copy.height = node.height;
        copy.getContext("2d")!.drawImage(source, 0, 0, node.width, node.height);
        return copy.toDataURL() === node.toDataURL();
      }),
    )
    .toBe(true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await section.getByRole("button", { name: "Mobile app" }).click();
  await expect(section.getByText("Save project")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("PhotoFun separates artwork and exports a double-resolution PNG", async ({
  page,
}) => {
  await page.goto("/projects/photofun");
  const editor = page.getByRole("region", { name: "Photo editor" });
  await editor.getByRole("button", { name: "Text", exact: true }).click();
  await editor.getByLabel("Print text").fill("PRINT");
  const section = page.getByRole("region", { name: "Print preparation" });
  await section.scrollIntoViewIfNeeded();
  await section.getByRole("button", { name: "Combine layers" }).click();
  await section.getByRole("button", { name: "Separate layers" }).click();
  const download = page.waitForEvent("download");
  await section.getByRole("button", { name: "Download PNG" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("photofun-design.png");
  const { readFile } = await import("node:fs/promises");
  const png = await readFile(await file.path());
  expect(png.readUInt32BE(16)).toBe(1920);
  expect(png.readUInt32BE(20)).toBe(1200);
});

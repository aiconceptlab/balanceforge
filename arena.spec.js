import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
for (const width of [1440, 390])
  test(
    "prediction, rematch, challenge link, tuning and export at " + width,
    async ({ page, context }) => {
      const errors = [];
      page.on("pageerror", (err) => errors.push(err.message));
      await context.grantPermissions(["clipboard-read", "clipboard-write"]);
      await page.setViewportSize({ width, height: 900 });
      await page.goto("./");
      const button = (name) => page.getByRole("button", { name, exact: true });
      await expect(page.locator(".canvas canvas")).toBeVisible();
      await expect(page.locator("body")).toHaveCSS("margin", "0px");
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
      await button("Back Atlas").click();
      await expect(page.locator(".victory")).toContainText("Atlas wins", {
        timeout: 12000,
      });
      await button("Same seed · Balanced").click();
      await button("Back Flux").click();
      await button("Skip replay").click();
      await expect(page.locator(".victory")).toContainText("Flux wins");
      await expect(page.locator(".tools b")).toHaveText("2 / 2");
      const replay = page.waitForEvent("download");
      await button("Save replay JSON").click();
      const saved = JSON.parse(
        await readFile(await (await replay).path(), "utf8"),
      );
      expect(saved.winner).toBe("Flux");
      expect(saved.frames.at(-1).hp[0]).toBe(0);
      await page.getByLabel("Car 1").selectOption("2");
      await page.getByLabel("Car 2").selectOption("4");
      await page.locator("#power2").press("End");
      await expect(page.locator(".status")).toContainText("Untested");
      await button("Share duel").click();
      const link = await page.evaluate(() => navigator.clipboard.readText());
      expect(new URL(link).searchParams.get("p2")).toBe("50000");
      await page.goto(link);
      await expect(page.locator("#power2")).toHaveValue("50");
      await expect(button("Back Vega")).toBeVisible();
      await expect(button("Back Rift")).toBeVisible();
      await button("Test 100k").click();
      await expect(page.locator(".status")).toContainText("Outside targets", {
        timeout: 10000,
      });
      await button("Auto-balance").click();
      await expect(page.locator(".status")).toContainText("Targets met", {
        timeout: 15000,
      });
      await expect(page.locator(".matrix button")).toHaveCount(20);
      await button("Before").click();
      await expect(page.locator("h2")).toHaveText("Outside targets.");
      await button("After").click();
      await expect(page.locator("h2")).toHaveText("All targets met.");
      await page.getByText(/Experiment log •/).click();
      expect(await page.locator(".evidence tbody tr").count()).toBeGreaterThan(
        1,
      );
      const event = page.waitForEvent("download");
      await button("Download fleet JSON").click();
      expect((await event).suggestedFilename()).toBe(
        "balanceforge-custom.json",
      );
      await page.locator(".matrix button").first().click();
      await expect(button("Back Atlas")).toBeVisible();
      expect(errors).toEqual([]);
    },
  );

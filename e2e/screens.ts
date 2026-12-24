import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect } from "./support";

const TABLET = { width: 820, height: 1180 };

export const menuOf = (page: Page) =>
  page
    .locator("aside nav a")
    .evaluateAll((links) => links.map((a) => a.getAttribute("href")!));

/** Waits until nothing loads any more. */
export async function settled(page: Page) {
  await expect(page.locator("main h1").first()).toBeVisible();
  await expect(page.locator("main [data-slot=skeleton]")).toHaveCount(0);
}

/** What an automatic check of the accessibility rules (WCAG 2.1 AA) finds */
export async function problemsOf(page: Page) {
  // Half-faded text would fail the contrast rule
  await page.evaluate(() =>
    Promise.allSettled(
      document
        .getAnimations()
        .filter(({ effect }) => effect?.getTiming().iterations !== Infinity)
        .map(({ finished }) => finished)
    )
  );
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  return violations.map(
    ({ id, nodes }) =>
      `${id} (${nodes.length}): ${nodes[0].target} ${nodes[0].html.slice(0, 160)}`
  );
}

/** Accessible as it is, and not too wide on a tablet */
export async function checkScreen(page: Page, name: string) {
  expect.soft(await problemsOf(page), name).toEqual([]);
  const size = page.viewportSize()!;
  await page.setViewportSize(TABLET);
  const overflow = await page
    .locator("main, [role=dialog]")
    .evaluateAll((parts) =>
      Math.max(...parts.map((part) => part.scrollWidth - part.clientWidth))
    );
  expect.soft(overflow, `${name} is too wide for a tablet`).toBe(0);
  await page.setViewportSize(size);
}

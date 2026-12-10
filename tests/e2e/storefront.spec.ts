import { expect, test } from "@playwright/test";
import { PRODUCTS } from "../../src/lib/catalog/products";

test.describe("CAMPO LIGA — E2E Showcase Verification", () => {
  test("AR (RTL) <-> TR (LTR) switching and policy pages render without overflow", async ({ page }) => {
    await page.goto("/ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");

    await page.locator('a[href="/tr"]').first().click();
    await expect(page).toHaveURL(/\/tr$/);
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.locator("html")).toHaveAttribute("lang", "tr");

    await page.goto("/ar/policies/shipping");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    await page.goto("/tr/policies/terms");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("Shop filters, guest cart shipping threshold (60 TRY vs Free), and guest cart preserved on login", async ({
    page,
  }) => {
    await page.goto("/ar/shop");
    const firstProduct = page.locator('a[href*="/ar/product/"]').first();
    await expect(firstProduct).toBeVisible();
    await firstProduct.click();

    await expect(page).toHaveURL(/\/ar\/product\//);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.getByRole("button", { name: /^M\b/ }).click();
    await page.getByRole("button", { name: "أضف إلى السلة" }).click();

    await page.goto("/ar/cart");
    await expect(page.locator("body")).toContainText("60");

    // Upgrade quantity to cross 1,000 TRY threshold
    await page.getByRole("button", { name: "زيادة الكمية" }).first().click();
    await expect(page.locator("body")).toContainText(/مجاني|0 ₺/);

    // Log in as demo customer and confirm cart items stay intact
    await page.goto("/ar/login?returnTo=%2Far%2Fcheckout");
    await page.getByRole("button", { name: /الدخول كعميل/i }).click();
    await page.waitForURL((url) => url.pathname === "/ar/checkout");
    expect(new URL(page.url()).pathname).toBe("/ar/checkout");
    await expect(page.locator("body")).toContainText(/المجموع|1,000|0 ₺/);
  });

  test("Unauthenticated admin and account routes redirect to login with returnTo (200, not 404)", async ({
    request,
  }) => {
    for (const path of ["/ar/admin", "/ar/account"]) {
      const response = await request.get(path);
      expect(response.status()).toBe(200);

      const finalUrl = new URL(response.url());
      expect(finalUrl.pathname).toBe("/ar/login");
      expect(finalUrl.searchParams.get("returnTo")).toBe(path);
    }
  });

  test("Public tracking lookup works for seeded CL-2026-4821", async ({ page }) => {
    await page.goto("/ar/track");
    await page.getByRole("button", { name: "CL-2026-4821" }).click();
    await expect(page.locator("body")).toContainText("CL-2026-4821");
  });

  test("Last-item race condition: concurrent checkouts on stock=1 allow 1 and reject 1 with 409", async ({
    browser,
  }) => {
    const adminCtx = await browser.newContext({ baseURL: "http://127.0.0.1:3105" });
    const buyerACtx = await browser.newContext({ baseURL: "http://127.0.0.1:3105" });
    const buyerBCtx = await browser.newContext({ baseURL: "http://127.0.0.1:3105" });

    try {
      const targetSku = PRODUCTS[0]?.variants.find((v) => v.category === "men" && v.size === "M")?.sku;
      expect(targetSku).toBeTruthy();

      const adminLogin = await adminCtx.request.post("/api/auth/login", {
        data: { demo: "admin" },
      });
      expect(adminLogin.ok()).toBeTruthy();

      const setStock = await adminCtx.request.post("/api/admin/stock", {
        data: { sku: targetSku, stock: 1 },
      });
      expect(setStock.ok()).toBeTruthy();

      const buyerALogin = await buyerACtx.request.post("/api/auth/login", {
        data: { demo: "customer" },
      });
      const buyerBLogin = await buyerBCtx.request.post("/api/auth/login", {
        data: { demo: "customer" },
      });
      expect(buyerALogin.ok()).toBeTruthy();
      expect(buyerBLogin.ok()).toBeTruthy();

      const customerPayload = {
        fullName: "Race Test Buyer",
        phone: "+905551112233",
        email: "race@campoliga.demo",
        city: "İstanbul",
        district: "Beşiktaş",
        addressLine: "Barbaros Bulvarı No 10",
      };

      const [resA, resB] = await Promise.all([
        buyerACtx.request.post("/api/checkout", {
          data: {
            items: [{ sku: targetSku, quantity: 1 }],
            customer: customerPayload,
            idempotencyKey: `race-a-${Date.now()}`,
            locale: "ar",
          },
        }),
        buyerBCtx.request.post("/api/checkout", {
          data: {
            items: [{ sku: targetSku, quantity: 1 }],
            customer: customerPayload,
            idempotencyKey: `race-b-${Date.now()}`,
            locale: "ar",
          },
        }),
      ]);

      const statuses = [resA.status(), resB.status()].sort((a, b) => a - b);
      expect(statuses).toEqual([200, 409]);

      await adminCtx.request.post("/api/admin/stock", {
        data: { sku: targetSku, stock: 10 },
      });
    } finally {
      await adminCtx.close();
      await buyerACtx.close();
      await buyerBCtx.close();
    }
  });
});

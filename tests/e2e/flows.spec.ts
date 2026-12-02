import { expect, test } from "@playwright/test";

test.describe("flujos principales", () => {
  test("inicio destaca el acceso al tutor", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Tu futuro empieza aquí");
    await page.getByRole("link", { name: "Hablar con el tutor" }).first().click();
    await expect(page).toHaveURL(/\/chat/);
  });

  test("chat sin clave API responde en modo local con fuentes", async ({ page }) => {
    await page.goto("/chat");
    await expect(page.getByText("Modo local (sin IA generativa)")).toBeVisible();
    await page.getByLabel("Escribe tu pregunta").fill("¿Me dan una laptop?");
    await page.getByRole("button", { name: "Enviar pregunta" }).click();
    const answer = page.getByRole("article", { name: "Respuesta de BecaGuía" }).last();
    await expect(answer).toContainText("Computadora portátil", { timeout: 15_000 });
    await expect(answer.getByText("Fuentes")).toBeVisible();
    await expect(answer.getByRole("button", { name: "Copiar respuesta" })).toBeVisible();
  });

  test("conversación con varias preguntas y nueva conversación", async ({ page }) => {
    await page.goto("/chat");
    const input = page.getByLabel("Escribe tu pregunta");
    await input.fill("¿Puedo estudiar Medicina?");
    await input.press("Enter");
    await expect(page.getByRole("article").last()).toContainText("Medicina", { timeout: 15_000 });
    await input.fill("¿y en la UPCH?");
    await input.press("Enter");
    await expect(page.getByRole("article").last()).toContainText("Cayetano", { timeout: 15_000 });
    await page.getByRole("button", { name: "Nueva" }).click();
    await expect(page.getByRole("heading", { name: "¡Hola! Soy BecaGuía." })).toBeVisible();
  });

  test("navegación exclusivamente por teclado: saltar al contenido y enviar en el chat", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Saltar al contenido" })).toBeFocused();
    await page.goto("/chat");
    await page.getByLabel("Escribe tu pregunta").focus();
    await page.keyboard.type("¿Tengo que pagar la inscripción?");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("article").last()).toContainText("gratuito", { timeout: 15_000 });
  });

  test("búsqueda por distrito y comparación de universidades", async ({ page }) => {
    await page.goto("/universidades");
    await page.getByLabel("Distrito (sede o campus)").selectOption("Villa El Salvador");
    await expect(page.getByRole("status")).toContainText("universidades encontradas");
    await page.getByRole("button", { name: "Añadir a comparar" }).first().click();
    await page.getByRole("button", { name: "Añadir a comparar" }).first().click();
    await page.getByRole("link", { name: /Comparar \(2\/3\)/ }).click();
    await expect(page).toHaveURL(/\/comparar\?u=/);
    await expect(page.getByRole("table", { name: "Comparación de universidades" })).toBeVisible();
  });

  test("evaluador de requisitos entrega un resultado orientativo", async ({ page }) => {
    await page.goto("/requisitos");
    for (const label of ["18 a 21", "Cursando 5.° de secundaria (2026)", "Tercio superior", "Pobre", "No", "Me estoy informando"]) {
      await page.getByText(label, { exact: true }).first().click();
    }
    await page.getByRole("button", { name: "Ver mi orientación" }).click();
    await expect(page.locator("#resultado-evaluacion")).toContainText("Podrías cumplir los requisitos generales");
    await expect(page.locator("#resultado-evaluacion")).not.toContainText("%");
  });

  test("ruta guarda el progreso localmente", async ({ page }) => {
    await page.goto("/mi-ruta");
    await page.getByLabel("Leer el resumen de requisitos y modalidades").check();
    await page.reload();
    await expect(page.getByLabel("Leer el resumen de requisitos y modalidades")).toBeChecked();
  });

  test("todas las rutas responden sin errores", async ({ page }) => {
    for (const path of ["/", "/chat", "/requisitos", "/universidades", "/universidades/unmsm", "/comparar", "/mi-ruta", "/cronograma", "/preparacion", "/oportunidades", "/preguntas-frecuentes", "/recursos", "/nosotros", "/privacidad"]) {
      const res = await page.goto(path);
      expect(res?.status(), path).toBe(200);
      await expect(page.locator("main h1, main h2").first()).toBeVisible();
    }
  });

  test("sin desbordamiento horizontal en celular", async ({ page, isMobile }) => {
    test.skip(!isMobile, "solo móvil");
    for (const path of ["/", "/chat", "/universidades", "/requisitos", "/comparar?u=uni,upc", "/preparacion"]) {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, path).toBeLessThanOrEqual(1);
    }
  });
});

import { chromium } from "playwright";
import { mkdirSync } from "fs";

mkdirSync("/opt/cursor/artifacts/screenshots", { recursive: true });

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.on("console", (msg) => console.log("CONSOLE", msg.type(), msg.text()));
  page.on("pageerror", (err) => console.log("PAGEERROR", err.message));

  await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
  await page.waitForSelector(".brand-name");
  await page.screenshot({
    path: "/opt/cursor/artifacts/screenshots/01-liste-voyages.png",
    fullPage: true,
  });
  console.log("HOME OK", await page.locator(".voyage-row").count());

  await page.goto("http://localhost:3000/voyages/nouveau", {
    waitUntil: "networkidle",
  });
  await page.fill("#prenom", "Claire");
  await page.fill("#nom", "Martin");
  await page.fill("#email", "claire.martin@example.com");
  await page.getByRole("radio", { name: /Mode automatique/i }).click();
  await page.waitForTimeout(300);
  const selected = await page.locator(".mode-choice.selected").count();
  console.log("MODE SELECTED", selected);
  await page.screenshot({
    path: "/opt/cursor/artifacts/screenshots/02-nouveau-mode.png",
    fullPage: true,
  });

  await Promise.all([
    page.waitForURL(/\/voyages\/.+\/questionnaire/, { timeout: 15000 }),
    page.getByRole("button", { name: "Continuer" }).click(),
  ]);
  console.log("NAVIGATED", page.url());

  await page.fill("#debut", "2027-06-01");
  await page.fill("#fin", "2027-06-12");
  await page.screenshot({
    path: "/opt/cursor/artifacts/screenshots/03-questionnaire-dates.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Suivant" }).click();
  await page.waitForSelector("text=Parcours");
  await page.getByRole("button", { name: "Tokyo" }).click();
  await page.getByRole("button", { name: "Kyoto" }).click();
  await page.screenshot({
    path: "/opt/cursor/artifacts/screenshots/04-questionnaire-parcours.png",
    fullPage: true,
  });
  console.log("QUESTIONNAIRE OK");

  // Aller à la fiche existante
  await page.goto(
    "http://localhost:3000/voyages/9f6fee72-8433-4203-987b-ab8dfea7cd01",
    { waitUntil: "networkidle" }
  );
  await page.waitForSelector("text=Dupont-MVJ-2026");
  await page.screenshot({
    path: "/opt/cursor/artifacts/screenshots/05-fiche-voyage.png",
    fullPage: true,
  });
  console.log("FICHE OK");

  await browser.close();
  console.log("UI E2E PASSED");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

// Opens every page in a browser and checks that it works. Run: npm test
const { test: base, expect } = require("@playwright/test");
const fs = require("fs"), os = require("os"), path = require("path");
const { execFileSync } = require("child_process");
const { P, PATHS, G } = require("./page-data");

const readAll = dir => Object.fromEntries(fs.readdirSync(dir, { recursive: true }).filter(f => fs.statSync(path.join(dir, f)).isFile()).sort()
  .map(f => [f, fs.readFileSync(path.join(dir, f), "utf8")]));

// Every test fails on a JavaScript error, console error or missing local file.
// Other sites (the web fonts) get an empty reply, so an outage there can't fail a test.
const test = base.extend({
  page: async ({ page, baseURL }, use) => {
    const errors = [];
    page.on("pageerror", e => errors.push(`JavaScript error: ${e.message}`));
    page.on("console", m => { if (m.type() === "error") errors.push(`console error: ${m.text()}`); });
    page.on("response", r => { if (r.status() >= 400) errors.push(`${r.status()} for ${r.url()}`); });
    await page.route(u => u.origin !== baseURL, r => r.fulfill({ status: 200, contentType: "text/css", body: "" }));
    await use(page);
    expect(errors, "errors while using the page").toEqual([]);
  }
});

// The page clips anything too wide instead of scrolling, so turn that off before measuring.
const fitsPhone = async page => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.addStyleTag({ content: "body{overflow-x:visible!important}" });
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(extra, "pixels cut off at phone width").toBeLessThanOrEqual(0);
};

test("home page lists every project and learning path", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#list article")).toHaveCount(P.length);
  await expect(page.locator("#pgrid .path")).toHaveCount(PATHS.length);
  await fitsPhone(page);
});

test("search, filter, open a guide and go back", async ({ page }) => {
  await page.goto("/");
  await page.fill("#q", P[0].t);
  await expect(page.locator(`#p-${P[0].id}`)).toBeVisible();
  expect(await page.locator("#list article").count()).toBeLessThan(P.length);
  await page.fill("#q", "zzzz-no-such-project");
  await expect(page.locator("#empty")).toBeVisible();
  await page.fill("#q", "");
  await page.check("#free");
  await expect(page.locator("#list article")).toHaveCount(P.filter(p => p.c === 0).length);
  await page.uncheck("#free");
  await page.click(`#p-${P[0].id} a.go`);
  await expect(page.locator("#guide h1")).toHaveText(P[0].t);
  await page.click("#back");
  await expect(page.locator(`#p-${P[0].id}`)).toBeVisible();
});

test("conventions page", async ({ page }) => {
  await page.goto("/#conventions");
  await expect(page.locator("#conventions h1")).toBeVisible();
  for (const id of ["csetup", "csetupd", "csetups", "csetupc", "clayout", "clevels", "crate", "crules", "cresults", "cmeta", "crunlog", "crunt"])
    await expect(page.locator(`#${id}`), id).not.toBeEmpty();
  await fitsPhone(page);
});

for (const p of P) {
  test(`guide: ${p.id}`, async ({ page, request }) => {
    const g = G[p.id];
    await page.goto(`/#${p.id}`);
    await expect(page.locator("#guide h1")).toHaveText(p.t);
    await expect(page.locator("#g-why .why")).toHaveText(g.why);
    await expect(page.locator("#g-goals .goal")).toHaveCount(g.goals.length);
    await expect(page.locator("#g-ms .steps > li")).toHaveCount(g.phases.length);
    await expect(page.locator("#g-start .setup code")).toContainText(`new-project.js ${p.id} ../${p.id}-project`);
    await expect(page.locator("#g-start .steps > li")).toHaveCount(g.start.length);
    await expect(page.locator("#g-read .rd > li")).toHaveCount(Object.values(g.read).flat().length);
    await expect(page.locator("#g-done .done > li")).toHaveCount(g.done.length);
    for (const id of ["g-pit", "g-q"])
      expect(await page.locator(`#${id} li`).count(), id).toBeGreaterThan(0);
    // "undefined" in the text means the page read a field that isn't in the data.
    expect(await page.locator("#guide").innerText()).not.toMatch(/\bundefined\b|\[object Object\]/);
    for (const a of await page.locator("#g-spec a[href^='specs/']").all()) {
      const href = await a.getAttribute("href");
      expect((await request.get("/" + href)).status(), href).toBe(200);
    }
    // The starter zip must unpack cleanly and hold exactly what tools/new-project.js makes.
    const [download] = await Promise.all([page.waitForEvent("download"), page.click("#g-start [data-zip]")]);
    expect(download.suggestedFilename()).toBe(`${p.id}-project.zip`);
    // Outside the repo, because new-project.js refuses to write inside it.
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "starter-"));
    try {
      const zip = path.join(dir, "starter.zip"), out = path.join(dir, "zip"), made = path.join(dir, "script");
      await download.saveAs(zip);
      execFileSync("unzip", ["-q", zip, "-d", out]);
      execFileSync(process.execPath, [path.join(__dirname, "new-project.js"), p.id, made]);
      expect(fs.readdirSync(out)).toEqual([`${p.id}-project`]);
      expect(readAll(path.join(out, `${p.id}-project`))).toEqual(readAll(made));
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
    await fitsPhone(page);
  });
}

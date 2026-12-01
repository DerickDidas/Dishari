import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import content from "../src/content.json" with { type: "json" };
import { getPageMetadata } from "../src/page-metadata.js";
import homeMetadata from "../src/routes/+meta.js";
import { setErrorPageMetadata } from "../src/routes/+middleware.js";
import { phoneLinks } from "../src/lib/phone.js";
import { hasIcon } from "../src/lib/icons.js";

const { projects, serviceAreas, site, trainings } = content;

const root = fileURLToPath(new URL("..", import.meta.url));

test("organisation identity and contact details are present", () => {
  assert.equal(site.name, "Dishari");
  assert.equal(site.establishedYear, 2001);
  assert.equal("phoneE164" in site, false);
  assert.equal(site.email, "info@dishari.orgs.bd");
  assert.ok(site.summary.length >= 100 && site.summary.length <= 160);
});

test("hero phrases remain suitable for the one-line headline", () => {
  assert.deepEqual(site.heroPhrases, [
    "education for children",
    "employment for women",
    "shelter for the elderly",
  ]);
  assert.ok(site.heroPhrases.every((phrase) => phrase.length <= 23));
});

test("services, shelter projects and training programmes are complete", () => {
  assert.equal(serviceAreas.length, 3);
  assert.deepEqual(
    projects.map((project) => project.name),
    ["Project Sandhyatara", "Project Aparajita", "Project Suktara"],
  );
  assert.equal(trainings.length, 6);
  assert.ok(projects.every((project) => project.provisions.length >= 5));
});

test("every training photo and shared image exists", () => {
  for (const training of trainings) {
    assert.ok(existsSync(`${root}/public/img/training/${training.image}`), training.image);
  }
  for (const image of ["logo.png", "about.jpg", "social-preview.png", "apple-touch-icon.png"]) {
    assert.ok(existsSync(`${root}/public/img/${image}`), image);
  }
});

test("social preview is an opaque-sized PNG under 300 KB", () => {
  const path = `${root}/public/img/social-preview.png`;
  const png = readFileSync(path);
  assert.ok(png.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])));
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  assert.ok(statSync(path).size < 300 * 1024);
});

test("error page metadata does not claim the homepage", async () => {
  const notFound = getPageMetadata("", {});
  assert.equal(notFound.title, "Page not found · Dishari");
  assert.equal(notFound.canonicalUrl, undefined);
  assert.equal(notFound.ogUrl, undefined);

  const context = {
    meta: homeMetadata,
    render: (_template, _input, init) => init,
  };
  await setErrorPageMetadata(context, () => context.render(null, null, { status: 500 }));

  const serverError = getPageMetadata("/", context.meta);
  assert.equal(serverError.title, "Server error · Dishari");
  assert.equal(serverError.canonicalUrl, undefined);
  assert.equal(serverError.ogUrl, undefined);

  const homepage = getPageMetadata("/", homeMetadata);
  assert.equal(homepage.title, "Dishari · Dream of New Earth");
  assert.equal(homepage.canonicalUrl, "https://dishari.orgs.bd/");
  assert.equal(homepage.ogUrl, "https://dishari.orgs.bd/");
});

test("phone links are derived from the displayed number", () => {
  assert.deepEqual(phoneLinks(site.phone), {
    tel: "+8801864272727",
    whatsapp: "8801864272727",
  });
});

test("icon names are recognized only when the icon is supported", () => {
  assert.equal(hasIcon("phone"), true);
  assert.equal(hasIcon("not-an-icon"), false);
});

import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import content from "../src/content.json" with { type: "json" };

const { projects, serviceAreas, site, trainings } = content;

const root = fileURLToPath(new URL("..", import.meta.url));

test("organisation identity and contact details are present", () => {
  assert.equal(site.name, "Dishari");
  assert.equal(site.establishedYear, 2001);
  assert.equal(site.phoneE164, "+8801864272727");
  assert.equal(site.email, "dishari.org2023@gmail.com");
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

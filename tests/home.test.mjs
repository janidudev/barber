import { demo } from "../lib/site.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

const html = readFileSync(".next/server/app/index.html", "utf8");

test("static landing page with the headline and booking links", () => {
  assert.match(html, /Fresh fades\. Every time\./);
  assert.match(html, /href="\/#book"/);
  assert.doesNotMatch(html, /api\/admin/);
});
test("no starter sample content is published", () => {
  assert.doesNotMatch(html, /Forma|hello@example\.com|Start a project/);
});
test("unapproved videos never reach the page or its scripts", () => {
  const source = readFileSync("lib/videos.ts", "utf8");
  const posts = [
    ...source.matchAll(/id: "(\d+)"[\s\S]*?approved: (true|false)/g),
  ];
  assert.ok(posts.length > 0);
  const published =
    html +
    readdirSync(".next/static", { recursive: true })
      .filter((f) => f.endsWith(".js"))
      .map((f) => readFileSync(".next/static/" + f, "utf8"))
      .join("");
  for (const [, id, approved] of posts)
    if (approved === "false") assert.ok(!published.includes(id), id);
  assert.doesNotMatch(html, /awaiting approval/);
});
test("example details are labelled and kept out of search", () => {
  if (demo) {
    assert.match(html, /Preview: example/);
    assert.match(html, /google\.com\/maps\?output=embed/);
    assert.match(html, /\/hero\/start\.webp/);
    assert.match(html, /name="robots" content="noindex/);
  } else {
    assert.doesNotMatch(html, /Preview: example|content="noindex/);
  }
  assert.doesNotMatch(html, /lib\/site\.ts|\$0\b/);
});
test("booking always leads somewhere real", () => {
  assert.match(html, /id="book"/);
  // Either the working form, or the TikTok message route. Never a dead form.
  assert.match(html, /What are you after|Message on TikTok/);
});
test("every navigation link lands on a section", () => {
  const targets = new Set(
    [...html.matchAll(/href="\/#([\w-]+)"/g)].map((m) => m[1]),
  );
  assert.ok(targets.has("about"));
  for (const id of targets) assert.ok(html.includes(`id="${id}"`), id);
});
test("search and sharing details are published", () => {
  const data = JSON.parse(
    html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1],
  );
  assert.equal(data.name, "JS_TRIMS");
  assert.equal(data.address.addressLocality, "Brisbane");
  // Example details must never be offered to search engines as fact.
  if (demo) {
    assert.equal(data.makesOffer, undefined);
    assert.equal(data.openingHoursSpecification, undefined);
    assert.equal(data.address.streetAddress, undefined);
  }
  assert.match(html, /property="og:image" content="[^"]+\/share\.png"/);
  assert.match(html, /property="og:title"/);
  assert.match(readFileSync("public/robots.txt", "utf8"), /Allow: \//);
});

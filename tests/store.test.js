"use strict";
const test = require("node:test");
const assert = require("node:assert");
const { createStore, PIPELINE } = require("../src/store");

test("listJobs filters keyword/location/remote/salary", () => {
  const s = createStore();
  assert.equal(s.listJobs({ q: "react" }).length, 1);
  assert.equal(s.listJobs({ loc: "Bekasi" }).length, 1);
  assert.equal(s.listJobs({ remote: true }).length, 4);
  assert.equal(s.listJobs({ minSalary: 15 }).length, 1);
  assert.equal(s.listJobs({ level: "Magang" })[0].id, "magang-web");
});

test("postJob adds to listings and validates", () => {
  const s = createStore();
  const j = s.postJob({ title: "Backend Developer (Go)", company: "Arunika Cloud", skills: ["Go"] });
  assert.equal(s.listJobs({ q: "go" }).some((x) => x.id === j.id), true);
  assert.throws(() => s.postJob({ company: "X" }));
  assert.throws(() => s.postJob({ title: "X" }));
});

test("toggleSave bookmarks per user", () => {
  const s = createStore();
  assert.deepEqual(s.toggleSave("a", "frontend-react"), ["frontend-react"]);
  assert.deepEqual(s.toggleSave("a", "frontend-react"), []);
  assert.throws(() => s.toggleSave("a", "nope"));
});

test("apply creates Terkirim application and blocks duplicates", () => {
  const s = createStore();
  const app = s.apply("a", "data-analyst", { cover: "Halo" });
  assert.equal(app.status, "Terkirim");
  assert.equal(s.getJob("data-analyst").applicants, 1);
  assert.throws(() => s.apply("a", "data-analyst"));
  assert.throws(() => s.apply("a", "nope"));
});

test("advance walks the whole pipeline to Diterima", () => {
  const s = createStore();
  const app = s.apply("a", "uiux-designer");
  for (let i = 1; i < PIPELINE.length; i++) {
    assert.equal(s.advance("a", app.id).status, PIPELINE[i]);
  }
  assert.equal(s.advance("a", app.id).status, "Diterima");
  assert.equal(app.history.length, PIPELINE.length);
});

test("setStatus validates and records Ditolak", () => {
  const s = createStore();
  const app = s.apply("a", "magang-web");
  assert.equal(s.setStatus("a", app.id, "Ditolak").status, "Ditolak");
  assert.throws(() => s.setStatus("a", app.id, "Ngawur"));
  assert.equal(s.setStatus("a", "missing", "Tes"), null);
});

test("users isolated", () => {
  const s = createStore();
  s.apply("a", "frontend-react");
  assert.equal(s.listApps("b").length, 0);
});

test("alerts count matching jobs", () => {
  const s = createStore();
  const r = s.addAlert("a", "developer");
  assert.equal(r.matches >= 2, true);
  assert.throws(() => s.addAlert("a", "  "));
});

test("matchScore from skills", () => {
  const s = createStore();
  const job = s.getJob("frontend-react");
  assert.equal(s.matchScore(job, ["React", "CSS"]), 67);
  assert.equal(s.matchScore(job, []), 0);
});

test("stats aggregates statuses", () => {
  const s = createStore();
  const a1 = s.apply("a", "frontend-react");
  s.apply("a", "data-analyst");
  s.advance("a", a1.id);
  const st = s.stats("a");
  assert.equal(st.total, 2);
  assert.equal(st.byStatus.Screening, 1);
  assert.equal(st.active, 2);
});

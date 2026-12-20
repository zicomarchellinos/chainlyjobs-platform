"use strict";
// ChainlyJobs store (in-memory mirror of the demo's localStorage model).
const PIPELINE = ["Terkirim", "Screening", "Tes", "Interview", "Offering", "Diterima"];
const JOBS = [
  { id: "frontend-react", title: "Frontend Developer (React)", company: "Nusantara Digital", loc: "Jakarta", type: "Full-time", level: "Mid", cat: "Teknologi", salMin: 9, salMax: 14, remote: true, skills: ["React", "JavaScript", "CSS"] },
  { id: "data-analyst", title: "Data Analyst", company: "Finara", loc: "Jakarta", type: "Full-time", level: "Mid", cat: "Data", salMin: 9, salMax: 15, remote: true, skills: ["SQL", "Python", "Excel"] },
  { id: "magang-web", title: "Magang Web Developer", company: "Chainly Studio", loc: "Bekasi", type: "Magang", level: "Magang", cat: "Teknologi", salMin: 2, salMax: 3, remote: true, skills: ["HTML", "CSS", "JavaScript"] },
  { id: "uiux-designer", title: "UI/UX Designer", company: "Chainly Studio", loc: "Jakarta", type: "Full-time", level: "Mid", cat: "UI/UX", salMin: 8, salMax: 14, remote: true, skills: ["Figma", "Design System"] },
];
function createStore(seedJobs = JOBS) {
  const jobs = seedJobs.map((j) => ({ ...j, applicants: j.applicants || 0 }));
  const users = new Map(); // userId -> {saved:[], apps:[], alerts:[]}
  const ensure = (u) => {
    if (!users.has(u)) users.set(u, { saved: [], apps: [], alerts: [] });
    return users.get(u);
  };
  let seq = 0;
  return {
    PIPELINE,
    listJobs(filter = {}) {
      const q = String(filter.q || "").toLowerCase();
      return jobs.filter((j) =>
        (!q || (j.title + " " + j.company + " " + j.skills.join(" ")).toLowerCase().includes(q)) &&
        (!filter.loc || j.loc === filter.loc) &&
        (!filter.type || j.type === filter.type) &&
        (!filter.level || j.level === filter.level) &&
        (!filter.remote || j.remote) &&
        (!filter.minSalary || j.salMax >= Number(filter.minSalary)));
    },
    getJob(id) { return jobs.find((j) => j.id === id) || null; },
    postJob(job) {
      if (!job || !String(job.title || "").trim()) throw new Error("title required");
      if (!String(job.company || "").trim()) throw new Error("company required");
      const j = { id: "custom-" + (++seq), loc: "Jakarta", type: "Full-time", level: "Junior",
        cat: "Teknologi", salMin: 0, salMax: 0, remote: false, skills: [], applicants: 0, ...job,
        title: String(job.title).trim(), company: String(job.company).trim() };
      jobs.unshift(j);
      return j;
    },
    toggleSave(user, jobId) {
      if (!this.getJob(jobId)) throw new Error("job not found");
      const s = ensure(user);
      s.saved = s.saved.includes(jobId) ? s.saved.filter((x) => x !== jobId) : [...s.saved, jobId];
      return s.saved;
    },
    apply(user, jobId, payload = {}) {
      const job = this.getJob(jobId);
      if (!job) throw new Error("job not found");
      const s = ensure(user);
      if (s.apps.some((a) => a.jobId === jobId)) throw new Error("already applied");
      const app = { id: "app-" + (++seq), jobId, status: "Terkirim",
        appliedAt: new Date().toISOString(), cover: payload.cover || "", answers: payload.answers || {},
        history: [{ status: "Terkirim", at: new Date().toISOString() }] };
      s.apps.unshift(app);
      job.applicants += 1;
      return app;
    },
    listApps(user) { return ensure(user).apps; },
    setStatus(user, appId, status) {
      if (![...PIPELINE, "Ditolak"].includes(status)) throw new Error("invalid status");
      const app = ensure(user).apps.find((a) => a.id === appId);
      if (!app) return null;
      app.status = status;
      app.history.push({ status, at: new Date().toISOString() });
      return app;
    },
    advance(user, appId) {
      const app = ensure(user).apps.find((a) => a.id === appId);
      if (!app) return null;
      const i = PIPELINE.indexOf(app.status);
      if (i < 0 || i >= PIPELINE.length - 1) return app;
      return this.setStatus(user, appId, PIPELINE[i + 1]);
    },
    addAlert(user, keyword, loc = "") {
      if (!String(keyword || "").trim()) throw new Error("keyword required");
      const alert = { keyword: String(keyword).trim(), loc };
      ensure(user).alerts.unshift(alert);
      return { alert, matches: this.listJobs({ q: alert.keyword, loc }).length };
    },
    matchScore(job, skills) {
      const mine = (skills || []).map((s) => String(s).toLowerCase());
      if (!mine.length || !job.skills.length) return 0;
      const hit = job.skills.filter((s) => mine.includes(s.toLowerCase())).length;
      return Math.round((hit / job.skills.length) * 100);
    },
    stats(user) {
      const apps = ensure(user).apps;
      const byStatus = {};
      for (const a of apps) byStatus[a.status] = (byStatus[a.status] || 0) + 1;
      return { total: apps.length, byStatus,
        active: apps.filter((a) => !["Ditolak", "Diterima"].includes(a.status)).length };
    },
  };
}
module.exports = { createStore, PIPELINE, JOBS };

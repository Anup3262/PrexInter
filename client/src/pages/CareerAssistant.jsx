import { useState } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import api from "../services/api";

const field = "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900";
const button = "rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white disabled:opacity-50";
const panel = "rounded-2xl border border-slate-200 bg-white p-6 shadow-sm";
const levels = ["Easy", "Medium", "Hard"];

export default function CareerAssistant() {
  const [role, setRole] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState(null);
  const [profile, setProfile] = useState(null);
  const [jobs, setJobs] = useState(null);
  const [difficulty, setDifficulty] = useState("Easy");
  const [current, setCurrent] = useState(null);
  const [answer, setAnswer] = useState("");
  const [results, setResults] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [report, setReport] = useState(false);

  async function action(fn) {
    setBusy(true);
    setError("");
    try { await fn(); }
    catch (e) {
      if (e.code === "ECONNABORTED") setError("The request timed out. Check the backend and Gemini configuration, then retry.");
      else if (!e.response) setError("Cannot reach the backend. Check that the server is running on port 5000.");
      else if (e.response.status === 401) setError("Your session expired. Log in again.");
      else setError(e.response.data?.message || ("Request failed (HTTP " + e.response.status + ")."));
    }
    finally { setBusy(false); }
  }
  function reset() {
    setProfile(null); setJobs(null); setCurrent(null); setResults([]);
    setReport(false); setAnswer(""); setDifficulty("Easy");
  }
  function analyze(e) {
    e.preventDefault();
    action(async () => {
      const form = new FormData();
      form.append("resume", file);
      form.append("role", role);
      form.append("description", description);
      const { data } = await api.post("/career/analyze", form, { timeout: 60000, headers: { "Content-Type": undefined } });
      reset(); setProfile(data.profile);
    });
  }
  function findJobs() {
    action(async () => {
      const { data } = await api.post("/career/jobs", { role, location }, { timeout: 20000 });
      setJobs(data);
    });
  }
  function next() {
    action(async () => {
      const type = results.length % 3 === 2 ? "HR" : "Technical";
      const { data } = await api.post("/career/question", { role, difficulty, type, profile }, { timeout: 60000 });
      setCurrent({ ...data.question, type, difficulty }); setAnswer("");
    });
  }
  function submit() {
    action(async () => {
      const { data } = await api.post("/career/evaluate", {
        role, difficulty: current.difficulty, type: current.type,
        question: current.question, answer
      }, { timeout: 60000 });
      setResults(old => [...old, { ...current, ...data.result }]);
      setDifficulty(data.nextDifficulty); setCurrent(null); setAnswer("");
    });
  }
  const score = results.length ? Math.round(results.reduce((sum, r) => sum + r.score, 0) * 10 / results.length) : null;
  const gaps = Array.isArray(profile?.gaps) ? profile.gaps : [];
  function download() {
    const lines = ["# PrexInter career report", "Role: " + role, "Score: " + (score === null ? "No answers evaluated" : score + "/100"),
      "## Résumé summary", profile?.summary || "No résumé analyzed",
      "## Topics to investigate", ...gaps.map(g => "- " + g),
      "## Interview feedback", ...results.map((r, i) => (i + 1) + ". " + r.question + "\nScore: " + r.score + "/10\n" + r.feedback + "\nExample: " + r.idealAnswer),
      "## Improvement roadmap", ...roadmap().map((s, i) => "Week " + (i + 1) + ": " + s)];
    const url = URL.createObjectURL(new Blob([lines.join("\n\n")], { type: "text/markdown" }));
    const a = document.createElement("a"); a.href = url; a.download = "prexinter-career-report.md"; a.click();
    URL.revokeObjectURL(url);
  }
  function roadmap() {
    const weak = results.filter(r => r.score < 7);
    return [
      "Review " + (gaps[0] || weak[0]?.category || "core role fundamentals") + ". Write notes and solve three practice questions.",
      "Build a small exercise for " + (gaps[1] || "the target role") + ". Explain your approach aloud.",
      "Repeat a mock interview. Review feedback and aim to improve your lowest scoring topic."
    ];
  }
  const searchUrl = "https://www.linkedin.com/jobs/search/?keywords=" + encodeURIComponent(role) + "&location=" + encodeURIComponent(location);
  return <div className="min-h-screen bg-slate-100">
    <Sidebar />
    <div className="lg:ml-64">
      <Navbar />
      <main className="mx-auto max-w-5xl space-y-6 p-4 sm:p-8">
        <section className="rounded-3xl bg-slate-950 p-7 text-white">
          <Link to="/dashboard" className="text-sm text-indigo-300">Back to dashboard</Link>
          <h1 className="mt-3 text-3xl font-bold">Career Assistant</h1>
          <p className="mt-2 text-slate-300">Analyze your résumé, explore roles and practice with adaptive interviews.</p>
        </section>
        {busy && <p role="status" className="rounded-xl bg-indigo-50 p-4 text-indigo-800">Working on your request. Please wait…</p>}
        {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-800">{error}</p>}
        <section className={panel}>
          <h2 className="text-xl font-bold text-slate-900">1. Career profile</h2>
          <form onSubmit={analyze} className="mt-4 space-y-4">
            <label className="block">Target role<input required maxLength={200} className={field} value={role} onChange={e => {setRole(e.target.value); reset();}} placeholder="e.g. Backend Developer" /></label>
            <label className="block">Location<input className={field} value={location} onChange={e => {setLocation(e.target.value); setJobs(null);}} placeholder="e.g. Gurugram" /></label>
            <label className="block">Job description (optional)<textarea className={field} value={description} onChange={e => setDescription(e.target.value)} maxLength={8000} /></label>
            <label className="block">Résumé PDF (up to 5 MB)<input required type="file" accept=".pdf,application/pdf" className={field} onChange={e => setFile(e.target.files[0])} /></label>
            <p className="text-sm text-slate-600">Résumé text is sent to Gemini for analysis when you submit.</p>
            <button disabled={busy || !file} className={button}>Analyze résumé</button>
          </form>
          {profile && <div className="mt-5 space-y-3 rounded-xl bg-indigo-50 p-4">
            <h3 className="font-bold">Résumé analysis</h3><p>{profile.summary}</p>
            <p><strong>Skills</strong> {Array.isArray(profile.skills) ? profile.skills.join(", ") : ""}</p>
            <h3 className="font-semibold">Experience</h3>
            <ul className="list-disc pl-5">{(Array.isArray(profile.experience) ? profile.experience : []).map((entry, i) =>
              <li key={i}>{typeof entry === "string" ? entry : JSON.stringify(entry)}</li>)}</ul>
            <h3 className="font-semibold">Projects</h3>
            <ul className="list-disc pl-5">{(Array.isArray(profile.projects) ? profile.projects : []).map((entry, i) =>
              <li key={i}>{entry.name} {entry.description}</li>)}</ul>
            <h3 className="font-semibold">Topics to investigate</h3>
            <ul className="list-disc pl-5">{gaps.map((g, i) => <li key={i}>{g}</li>)}</ul>
          </div>}
        </section>
        <section className={panel}>
          <h2 className="text-xl font-bold">2. Job finder</h2>
          <p className="my-3 text-slate-600">Search for the target role and location above.</p>
          <button disabled={busy || !role.trim()} className={button} onClick={findJobs}>Find jobs</button>
          {jobs && <div className="mt-4 space-y-3">
            {!jobs.configured && <p>Live Agensi search is not configured. <a className="text-indigo-700 underline" href={searchUrl} target="_blank" rel="noreferrer">Search LinkedIn jobs</a></p>}
            {jobs.configured && !jobs.jobs.length && <p>No results returned.</p>}
            {jobs.jobs.map((j, i) => <p key={i}><a className="text-indigo-700 underline" href={j.url} target="_blank" rel="noreferrer">{j.title}</a> · {j.company} · {j.location}</p>)}
          </div>}
        </section>
        <section className={panel}>
          <h2 className="text-xl font-bold">3. Adaptive mock interview</h2>
          <p className="my-3 text-slate-600">Current difficulty · {difficulty} | Answers evaluated · {results.length}</p>
          {!current && <button disabled={busy || !role.trim()} className={button} onClick={next}>Next question</button>}
          {current && <div className="space-y-3">
            <p className="font-semibold">{current.type} · {current.question}</p>
            <textarea className={field} value={answer} maxLength={10000} onChange={e => setAnswer(e.target.value)} placeholder="Write your answer" />
            <button disabled={busy || !answer.trim()} className={button} onClick={submit}>Evaluate answer</button>
          </div>}
          {results.map((r, i) => <article key={i} className="mt-4 rounded-xl bg-slate-50 p-4">
            <h3 className="font-semibold">{i + 1}. {r.question} · {r.score}/10</h3>
            <p className="mt-2">{r.feedback}</p><details className="mt-2"><summary>Example answer</summary><p>{r.idealAnswer}</p></details>
          </article>)}
        </section>
        <section className={panel}>
          <h2 className="text-xl font-bold">4. Career report</h2>
          <button className={button + " mt-4"} disabled={!profile && !results.length} onClick={() => setReport(true)}>Generate roadmap</button>
          {report && <div className="mt-4 space-y-3">
            <p>Interview score · {score === null ? "No answers evaluated" : score + "/100"}</p>
            {roadmap().map((r, i) => <p key={i}><strong>Week {i + 1}</strong> · {r}</p>)}
            <button className={button} onClick={download}>Download report</button>
          </div>}
        </section>
        <p className="text-sm text-slate-600">Scores are coaching estimates. This workspace keeps your session in the current page; download the report before leaving.</p>
      </main>
    </div>
  </div>;
}

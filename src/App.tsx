import { useMemo, useState } from "react";
import { FileText, Sparkles, UploadCloud, Target, CheckCircle2, AlertCircle, ArrowRight, RotateCcw, ShieldCheck, Download } from "lucide-react";
import * as pdfjs from "pdfjs-dist";
import mammoth from "mammoth";
import { analyzeResume, type Analysis } from "./analyzer";

(pdfjs as any).GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();

async function readFile(file: File): Promise<string> {
  if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
    const data = new Uint8Array(await file.arrayBuffer());
    const pdf = await pdfjs.getDocument({ data }).promise;
    const pages: string[] = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      pages.push(content.items.map((item: any) => item.str ?? "").join(" "));
    }
    return pages.join("\n");
  }
  if (file.name.toLowerCase().endsWith(".docx")) {
    const result = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    return result.value;
  }
  if (file.name.toLowerCase().endsWith(".txt")) return file.text();
  throw new Error("Please upload a PDF, DOCX, or TXT file.");
}

export default function App() {
  const [resume, setResume] = useState("");
  const [job, setJob] = useState("");
  const [fileName, setFileName] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"overview" | "matched" | "missing">("overview");
  const ready = resume.trim().length > 40 && job.trim().length > 20;
  const summary = useMemo(() => analysis ? `${analysis.score}% keyword overlap. ${analysis.matched.length} job-description terms appear in the resume and ${analysis.missing.length} do not.` : "", [analysis]);

  async function onFile(file?: File) {
    if (!file) return;
    setBusy(true); setError(""); setAnalysis(null);
    try { const text = await readFile(file); if (!text.trim()) throw new Error("No selectable text was found. If this is a scanned PDF, run OCR first."); setResume(text); setFileName(file.name); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not read this file."); }
    finally { setBusy(false); }
  }
  function runAnalysis() {
    if (!ready) return;
    const result = analyzeResume(resume, job);
    setAnalysis(result); setTab("overview");
  }
  function reset() { setResume(""); setJob(""); setFileName(""); setAnalysis(null); setError(""); }
  function exportReport() {
    if (!analysis) return;
    const body = [
      "RESUME REFINER AI — ANALYSIS REPORT", "",
      `Keyword overlap score: ${analysis.score}%`,
      `Resume words analysed: ${analysis.resumeWords}`,
      `Job description words analysed: ${analysis.jobWords}`, "",
      "MATCHED TERMS", analysis.matched.join(", ") || "None", "",
      "MISSING TERMS", analysis.missing.join(", ") || "None", "",
      "SUGGESTIONS", ...analysis.suggestions.map((s, i) => `${i + 1}. ${s}`), "",
      "Note: This is a local keyword comparison, not an ATS score or hiring prediction. Verify all suggestions before editing your resume."
    ].join("\n");
    const url = URL.createObjectURL(new Blob([body], { type: "text/plain" }));
    const a = document.createElement("a"); a.href = url; a.download = "resume-refiner-report.txt"; a.click(); URL.revokeObjectURL(url);
  }

  return <main className="shell">
    <nav className="nav"><a className="brand" href="#"><span className="brand-icon"><Sparkles size={18}/></span> Resume Refiner <span className="brand-ai">AI</span></a><span className="nav-note"><ShieldCheck size={15}/> Your files stay in this browser</span></nav>
    <section className="hero">
      <div className="eyebrow"><span className="pulse"/> SMARTER RESUME WORKFLOW</div>
      <h1>Make your resume<br/><span>match the opportunity.</span></h1>
      <p className="hero-copy">Compare your resume with a job description, spot relevant skills, and get practical suggestions to improve your application.</p>
    </section>
    <section className="workspace">
      <div className="panel">
        <div className="panel-head"><div><div className="step">STEP 01</div><h2>Your resume</h2><p>Upload a file or paste your resume text.</p></div><div className="round-icon"><FileText/></div></div>
        <label className="dropzone" htmlFor="resume-file">
          <input id="resume-file" type="file" accept=".pdf,.docx,.txt" onChange={e => onFile(e.target.files?.[0])}/>
          <span className="upload-icon"><UploadCloud size={22}/></span>
          <strong>{busy ? "Reading your file…" : fileName || "Choose a resume file"}</strong>
          <span>PDF, DOCX or TXT · processed locally</span>
          <span className="browse">Browse files <ArrowRight size={14}/></span>
        </label>
        <div className="or"><span/> OR PASTE TEXT <span/></div>
        <textarea value={resume} onChange={e => {setResume(e.target.value); setFileName("");}} placeholder="Paste your resume content here…" rows={8}/>
        <div className="char-count">{resume.trim() ? `${resume.trim().split(/\s+/).length} words` : "Your resume text will appear here"}</div>
      </div>
      <div className="panel">
        <div className="panel-head"><div><div className="step">STEP 02</div><h2>Target job</h2><p>Add the job description you want to match.</p></div><div className="round-icon target"><Target/></div></div>
        <textarea className="job-input" value={job} onChange={e => setJob(e.target.value)} placeholder={"Paste the job title, responsibilities, and required skills here…"} rows={15}/>
        <div className="char-count">{job.trim() ? `${job.trim().split(/\s+/).length} words` : "Include skills and responsibilities for better comparison"}</div>
      </div>
    </section>
    {error && <div className="error"><AlertCircle size={17}/>{error}</div>}
    <div className="actions"><button className="primary" disabled={!ready || busy} onClick={runAnalysis}><Sparkles size={17}/> Analyse my resume</button><button className="secondary" onClick={reset}><RotateCcw size={16}/> Reset</button></div>
    {!ready && <p className="hint">Add a resume and a job description to start the comparison.</p>}
    {analysis && <section className="results">
      <div className="results-title"><div><div className="step">YOUR RESULTS</div><h2>Resume match overview</h2><p>A quick, explainable comparison against the text you provided.</p></div><button className="secondary" onClick={exportReport}><Download size={16}/> Export report</button></div>
      <div className="score-card"><div><span className="score-label">KEYWORD OVERLAP</span><div className="score">{analysis.score}<small>%</small></div><p>{summary}</p></div><div className="score-ring" style={{background:`conic-gradient(#8b7cff ${analysis.score * 3.6}deg, #283348 0deg)`}}><div>{analysis.score}%</div></div></div>
      <div className="tabs"><button className={tab==="overview"?"active":""} onClick={()=>setTab("overview")}>Suggestions</button><button className={tab==="matched"?"active":""} onClick={()=>setTab("matched")}>Matched ({analysis.matched.length})</button><button className={tab==="missing"?"active":""} onClick={()=>setTab("missing")}>Missing ({analysis.missing.length})</button></div>
      {tab==="overview" && <div className="suggestions">{analysis.suggestions.map((s,i)=><div className="suggestion" key={i}><span>{i+1}</span>{s}</div>)}</div>}
      {tab==="matched" && <div className="chips">{analysis.matched.length ? analysis.matched.map(x=><span className="chip good" key={x}><CheckCircle2 size={13}/>{x}</span>) : <p>No matching terms found yet.</p>}</div>}
      {tab==="missing" && <div className="chips">{analysis.missing.length ? analysis.missing.slice(0,80).map(x=><span className="chip" key={x}>{x}</span>) : <p>No missing terms in this comparison.</p>}</div>}
      <p className="disclaimer"><AlertCircle size={15}/> This first version uses local keyword overlap, not an AI model or a commercial ATS algorithm. It does not predict hiring outcomes. Only include skills and experience you genuinely have.</p>
    </section>}
    <footer><span>Resume Refiner AI</span><span>Built for thoughtful, evidence-based applications.</span></footer>
  </main>;
}
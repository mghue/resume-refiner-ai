export type Analysis = {
  score: number;
  matched: string[];
  missing: string[];
  suggestions: string[];
  resumeWords: number;
  jobWords: number;
};

const STOP = new Set(("and the for with you your this that from have will are our was has but not can all any into about their them they a an to of in on at by as is be or it we i").split(" "));
const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9+#.\s-]/g, " ");
export function analyzeResume(resume: string, job: string): Analysis {
  const words = (s: string) => normalize(s).split(/\s+/).filter(w => w.length > 2 && !STOP.has(w));
  const resumeTokens = words(resume);
  const jobTokens = words(job);
  const uniqueJob = [...new Set(jobTokens)];
  const resumeSet = new Set(resumeTokens);
  const matched = uniqueJob.filter(w => resumeSet.has(w));
  const missing = uniqueJob.filter(w => !resumeSet.has(w));
  const score = uniqueJob.length ? Math.round((matched.length / uniqueJob.length) * 100) : 0;
  const suggestions = [
    missing.length ? `If accurate, add evidence for relevant terms such as: ${missing.slice(0, 8).join(", ")}.` : "Your resume contains the main terms found in this job description. Add concrete evidence to strengthen them.",
    "Rewrite experience bullets to show action, technical approach, and measurable outcome.",
    "Move the most relevant skills and projects closer to the top for this role.",
    "Use the job description's terminology naturally; do not add skills or experience you do not have.",
    "Check that dates, project ownership, metrics, and technical claims are accurate and consistent."
  ];
  return { score, matched, missing, suggestions, resumeWords: resumeTokens.length, jobWords: jobTokens.length };
}
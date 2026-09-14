import React, { useEffect, useRef, useState } from "react";
import { Routes, Route, Link, useNavigate, Navigate, useParams } from "react-router-dom";
import {
  ArrowRight,
  ArrowLeft,
  Archive,
  BarChart3,
  Check,
  ClipboardCheck,
  Copy,
  ChevronDown,
  CircleHelp,
  Download,
  FileText,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Menu,
  Plus,
  Share2,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  UploadCloud,
  UserRound,
  X,
  Zap,
} from "lucide-react";
import { authApi, generateReport, reportsApi } from "./api/client";

function showToast(message, type = "success") { window.dispatchEvent(new CustomEvent("hirelens:toast", { detail: { message, type } })); }

let googleIdentityLoader;
function loadGoogleIdentity() {
  if (window.google?.accounts?.id) return Promise.resolve(window.google);
  if (googleIdentityLoader) return googleIdentityLoader;

  googleIdentityLoader = new Promise((resolve, reject) => {
    const existing = document.getElementById("google-identity-services");
    const script = existing || document.createElement("script");
    const complete = () => window.google?.accounts?.id ? resolve(window.google) : reject(new Error("Google Identity did not load"));

    script.addEventListener("load", complete, { once: true });
    script.addEventListener("error", () => reject(new Error("Google Identity failed to load")), { once: true });
    if (!existing) {
      script.id = "google-identity-services";
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      document.head.appendChild(script);
    }
  });
  return googleIdentityLoader;
}

const Logo = ({ onClick } = {}) => <Link className="logo" to="/" onClick={onClick}><img src="/hirelens-logo.svg" alt="HireLens" /></Link>;
const Button = ({ children, className = "", ...p }) => (
  <button className={"btn " + className} {...p}>
    {children}
  </button>
);
const Progress = ({ value }) => (
  <div className="progress">
    <i style={{ width: `${value}%` }} />
  </div>
);

function Header({ user }) {
  return (
    <header className="topnav">
      <div className="shell nav-inner">
        <Logo />
        <nav>
          <a href="#how">How It Works</a>
          <a href="#features">Features</a>
          <a href="#sample">Sample Report</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div className="nav-actions">
          {user ? <><Link className="login-link" to="/dashboard">Overview</Link><Link className="btn small" to="/new-analysis">New Analysis</Link></> : <><Link className="login-link" to="/login">Log In</Link><Link className="btn small" to="/register">Get Started</Link></>}
        </div>
      </div>
    </header>
  );
}
const preview = [
  ["Technical Skills", 88],
  ["Role Alignment", 84],
  ["Experience", 81],
  ["Communication", 79],
];
function Preview() {
  return (
    <div className="preview card">
      <div className="windowbar">
        <div className="dots">
          <i />
          <i />
          <i />
        </div>
        <b>
          Frontend Developer <em>•</em> Stripe Level 4
        </b>
        <span className="status">
          <i />
          Analysis Complete
        </span>
      </div>
      <div className="preview-body">
        <div className="score-row">
          <div>
            <label>OVERALL MATCH SCORE</label>
            <strong>84%</strong>
            <small>/ 100 benchmark</small>
          </div>
          <div className="right">
            <span className="match">✓ Strong Match</span>
            <small>Top 12% candidate pool</small>
          </div>
        </div>
        <div className="metrics">
          {preview.map(([n, v]) => (
            <div className="metric" key={n}>
              <label>{n}</label>
              <b>{v}%</b>
              <Progress value={v} />
            </div>
          ))}
        </div>
        <div>
          <div className="section-head">
            <label>PRIORITY GAP AUDIT</label>
            <small>3 criteria requiring drill-down</small>
          </div>
          {[
            "TypeScript — Generics & Type Narrowing",
            "System Design & Caching",
            "Docker & CI/CD",
          ].map((x, i) => (
            <div className="gap" key={x}>
              <span className={i === 1 ? "amber" : "red"}>!</span>
              <b>{x}</b>
              <small>{i === 1 ? "Moderate" : "High"}</small>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
function Home({ user }) {
  return (
    <>
      <Header user={user} />
      <main>
        <section className="hero shell">
          <div className="hero-copy">
            <div className="eyebrow">
              <i />
              INTERVIEW PREPARATION, WITHOUT THE GUESSWORK
            </div>
            <h1>Know exactly where you stand before the interview.</h1>
            <p>
              Upload your resume, compare yourself with the role you’re
              targeting, and get a personalized interview preparation report.
            </p>
            <div className="hero-buttons">
              <Link className="btn large" to={user ? "/new-analysis" : "/register"}>
                {user ? "Create New Analysis" : "Analyze My Profile"} <ArrowRight size={18} />
              </Link>
              <a className="btn secondary large" href="#how">
                <CircleHelp size={18} />
                See How It Works
              </a>
            </div>
            <div className="trust">
              <span>
                <Check />
                100% confidential & private
              </span>
              <span>
                <Check />
                Tailored to exact job descriptions
              </span>
              <span>
                <Check />
                Instant 7-day action plan
              </span>
            </div>
          </div>
          <Preview />
        </section>
        <section id="features" className="feature-wrap">
          <div className="shell">
            <p className="kicker">A clear route to interview confidence</p>
            <h2>Everything you need to prepare with precision.</h2>
            <div className="feature-grid">
              {[
                [
                  FileText,
                  "Structured role analysis",
                  "Map your experience to the requirements that actually matter.",
                ],
                [
                  Sparkles,
                  "Focused interview questions",
                  "Practice the technical and behavioral questions your target role demands.",
                ],
                [
                  Zap,
                  "Seven-day action plan",
                  "Turn every gap into an ordered, practical preparation task.",
                ],
              ].map(([Icon, t, d]) => (
                <article className="card feature" key={t}>
                  <Icon />
                  <h3>{t}</h3>
                  <p>{d}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="how shell" id="how">
          <p className="kicker">How it works</p>
          <h2>From resume to readiness in minutes.</h2>
          <div className="steps">
            {[
              [
                "01",
                "Share your profile",
                "Upload a PDF resume and give us the context behind your experience.",
              ],
              [
                "02",
                "Add the target role",
                "Paste the job description you want to prepare for.",
              ],
              [
                "03",
                "Review your report",
                "Get a role-specific score, questions, gaps, and preparation plan.",
              ],
            ].map(([n, t, d]) => (
              <div className="step" key={n}>
                <span>{n}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </section>
        <SampleReportPreview />
        <FaqSection user={user} />
      </main>
      <Footer />
    </>
  );
}
function FooterOld() {
  return (
    <footer>
      <div className="shell">
        © 2026 HireLens AI. Precision career analysis.
        <span>Privacy &nbsp; Terms &nbsp; Security</span>
      </div>
    </footer>
  );
}

function SampleReportPreview(){const [tab,setTab]=useState(0);const tabs=['Overview & Match','Technical Assessment','Tailored Questions (14)','7-Day Roadmap'];const views=[['84%','Tier 1','3 Topics','REST API Architecture','React Performance','Database Optimization'],['88%','82%','71%','Distributed Systems','React Performance','Database Query Plans'],['8','6','42 min','Idempotent webhooks','React performance','Technical influence'],['7 days','14','2','Core technical review','Targeted gap drills','Simulation practice']];const v=views[tab];return <section className="sample-section" id="sample"><div className="shell"><div className="sample-heading"><div><p className="kicker">Report granularity</p><h2>A clearer picture of your interview readiness</h2></div><span>Role: Senior Software Engineer (Platform)</span></div><div className="sample-report card"><nav className="sample-tabs">{tabs.map((item,index)=><button className={tab===index?'active':''} onClick={()=>setTab(index)} key={item}>{item}</button>)}</nav><div className="sample-report-body" key={tab}><div className="sample-metrics">{[['Target readiness score',v[0]],['Technical readiness',v[1]],['Critical focus areas',v[2]]].map(([label,value])=><article key={label}><span>{label}</span><b>{value}</b><em>Role aligned</em><p>Clear, role-relevant evidence with focused opportunities to strengthen.</p></article>)}</div><p className="sample-label">Identified high-priority interview focus areas</p><div className="sample-focus">{v.slice(3).map((item,index)=><article key={item}><div><b>{item}</b><span>Priority {index+1}</span></div><p>Practice this area with concise explanations, clear tradeoffs, and relevant experience.</p></article>)}</div><article className="sample-diagnostic"><header><span><Sparkles size={15}/>Targeted Question Diagnostic Preview</span><small>Sample {String(tab+1).padStart(2,'0')} of 14</small></header><div><h3>How would you handle eventual consistency where webhooks arrive out of order?</h3><p><b>Interviewer objective:</b> Evaluates structured reasoning, relevant tradeoffs, and clarity under follow-up questions.</p><aside><b>Key points:</b> Explain operating constraints, idempotency, ordering, reconciliation, and decision tradeoffs.</aside></div></article></div></div></div></section>}
function FaqSection({user}){const [open,setOpen]=useState(0);const items=[['How does HireLens create a report?','We compare your resume and context against the job description to create a focused readiness report.'],['Is my resume kept private?','Your documents are used only for your private analysis and scoped to your authenticated workspace.'],['How long does an analysis take?','Most reports are prepared in a few moments, depending on the length of your inputs.'],['Can I create reports for multiple roles?','Yes. Each analysis is saved separately in My Reports so you can prepare for several roles.']];return <section className="faq-section" id="faq"><div className="shell faq-grid"><div><p className="kicker">FAQ</p><h2>Questions, answered.</h2><p>Everything you need to know before your first interview analysis.</p></div><div className="faq-list">{items.map(([title,text],index)=><article className={'card faq-item '+(open===index?'is-open':'')} key={title}><button onClick={()=>setOpen(open===index?-1:index)}><b>{title}</b><ChevronDown/></button><div className="faq-answer"><p>{text}</p></div></article>)}</div></div><div className="faq-cta-zone"><div className="shell landing-cta"><h2>Ready for your next interview loop?</h2><p>Upload your resume and generate a precise readiness report in less than 90 seconds.</p><div className="landing-cta-actions"><Link className="btn cta-primary" to={user?'/new-analysis':'/register'}>{user?'Create new analysis':'Get Started Free'} <ArrowRight size={16}/></Link><a className="btn cta-secondary" href="#sample">View Sample Diagnostic</a></div></div></div></section>}
function Footer(){
  const [notice,setNotice]=useState(null);
  const policies={
    Privacy:{title:'Privacy at HireLens',intro:'Your career materials are personal. We keep our use of them focused, limited, and transparent.',sections:[['What we use','Your resume, job description, and optional notes are used to create the report you request.'],['How it is used','Your information supports your private analysis and is not sold or used to train public models.'],['Your control','You can manage your reports from your workspace and contact us when you need account assistance.']]},
    Terms:{title:'Terms of use',intro:'HireLens provides structured interview-preparation guidance to help you prepare with more clarity.',sections:[['Preparation, not a guarantee','Reports are educational guidance. They do not guarantee interviews, offers, or a particular career outcome.'],['Your responsibility','Please provide accurate information and use the service only for your own legitimate career-preparation needs.'],['Your account','Keep your sign-in details secure and let us know if you believe your account has been accessed without permission.']]},
    Security:{title:'Security practices',intro:'We use practical safeguards to protect your workspace and keep your report access private.',sections:[['Protected access','Reports are scoped to your authenticated account so other users cannot view your saved analyses.'],['Secure handling','Data is sent over encrypted connections and access is limited to the systems needed to operate the service.'],['Good account hygiene','Use a strong, unique password and sign out on shared devices to keep your workspace protected.']]}
  };
  const policy=notice?policies[notice]:null;
  return <><footer className="site-footer"><div className="shell footer-main"><div className="footer-brand"><Logo/><p>Clear, structured interview preparation for every role you target.</p></div><div className="footer-links"><div><b>Product</b><a href="#how">How it works</a><a href="#features">Features</a><a href="#sample">Sample report</a></div><div><b>Trust</b>{Object.keys(policies).map(key=><button key={key} onClick={()=>setNotice(key)}>{key}</button>)}</div></div></div><div className="shell footer-bottom"><span>© 2026 HireLens AI. All rights reserved.</span><span>Precision career analysis.</span></div></footer>{policy&&<div className="legal-overlay" onMouseDown={()=>setNotice(null)}><section className="legal-modal card" role="dialog" aria-modal="true" aria-labelledby="legal-title" onMouseDown={event=>event.stopPropagation()}><button className="legal-close" aria-label="Close dialog" onClick={()=>setNotice(null)}><X size={18}/></button><ShieldCheck/><h2 id="legal-title">{policy.title}</h2><p className="legal-intro">{policy.intro}</p><div className="legal-points">{policy.sections.map(([heading,text])=><div key={heading}><h3>{heading}</h3><p>{text}</p></div>)}</div><Button onClick={()=>setNotice(null)}>Close</Button></section></div>}</>}
function GoogleSignIn({ onCredential, onError }) {
  const target = useRef(null);
  const credentialHandler = useRef(onCredential);
  const errorHandler = useRef(onError);
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  useEffect(() => { credentialHandler.current = onCredential; }, [onCredential]);
  useEffect(() => { errorHandler.current = onError; }, [onError]);

  useEffect(() => {
    if (!clientId || !target.current) return undefined;
    let cancelled = false;
    let resizeObserver;

    loadGoogleIdentity()
      .then((google) => {
        if (cancelled || !target.current) return;
        google.accounts.id.initialize({
          client_id: clientId,
          callback: ({ credential }) => credentialHandler.current?.(credential),
        });
        const renderButton = () => {
          if (cancelled || !target.current) return;
          const width = Math.min(400, Math.floor(target.current.getBoundingClientRect().width));
          if (width < 200) return;
          target.current.replaceChildren();
          google.accounts.id.renderButton(target.current, {
            theme: "outline", size: "large", width,
            text: "continue_with", shape: "rectangular", logo_alignment: "left",
          });
        };
        renderButton();
        resizeObserver = new ResizeObserver(renderButton);
        resizeObserver.observe(target.current);
      })
      .catch(() => {
        if (!cancelled) errorHandler.current?.("Google sign-in could not be loaded. Please try again.");
      });

    return () => { cancelled = true; resizeObserver?.disconnect(); };
  }, [clientId]);

  return <div className="google-signin" ref={target} />;
}
function Auth({ mode = "login", onAuth }) {
  const nav = useNavigate(),
    [register, setRegister] = useState(mode === "register"),
    [form, setForm] = useState({ username: "", email: "", password: "" }),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => setRegister(mode === "register"), [mode]);
  const completeLogin = async (user, token, startedAt) => {
    localStorage.setItem("hirelens_token", token);
    localStorage.setItem("hirelens_user", JSON.stringify(user));
    await new Promise(resolve => setTimeout(resolve, Math.max(0, 2000 - (Date.now() - startedAt))));
    onAuth(user);
    nav("/dashboard");
  };
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    const startedAt = Date.now();
    try {
      const res = register
        ? await authApi.register(form)
        : await authApi.login(form);
      const user = res.user || {
        id: res.id,
        username: res.username,
        email: res.email,
      };
      await completeLogin(user, res.token, startedAt);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  const googleLogin = async (credential) => {
    setError(""); setBusy(true);
    const startedAt = Date.now();
    try {
      const res = await authApi.google(credential);
      await completeLogin(res.user, res.token, startedAt);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };
  return (
    <div className="auth-page">
      <section className="auth-panel">
        <div className="auth-panel-nav">
          <Logo />
          <Link className="auth-back-link" to="/"><ArrowLeft size={16}/>Back to home</Link>
        </div>
        <div className="auth-copy">
          <span className="release">⌘ Platform Release v2.4</span>
          <h1>
            Precision career preparation powered by objective role calibration.
          </h1>
          <p>
            Engineered for ambitious professionals navigating high-stakes
            interview loops.
          </p>
          {[
            "Benchmark against core engineering competencies",
            "Private PDF parsing with confidentiality",
            "Actionable 7-day interview roadmaps",
          ].map((x) => (
            <div className="auth-benefit" key={x}>
              <ShieldCheck />
              <span>{x}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="auth-form-wrap">
        <div className="auth-mobile-nav">
          <Logo />
          <Link className="auth-back-link" to="/"><ArrowLeft size={16}/>Home</Link>
        </div>
        <div className={'auth-form '+(busy ? 'is-busy' : '')}>
          <div className="tabs">
            <button
              className={!register ? "active" : ""}
              onClick={() => setRegister(false)}
            >
              Log In
            </button>
            <button
              className={register ? "active" : ""}
              onClick={() => setRegister(true)}
            >
              Create Account
            </button>
          </div>
          <h2>{register ? "Create an account" : "Welcome back"}</h2>
          <p>
            {register
              ? "Begin your calibrated interview preparation."
              : "Continue preparing for your next career milestone."}
          </p>
          <GoogleSignIn onCredential={googleLogin} onError={setError}/>
          <div className="auth-divider"><span>or continue with email</span></div>
          <form onSubmit={submit}>
            {register && (
              <Field
                label="Full Name"
                value={form.username}
                onChange={(v) => setForm({ ...form, username: v })}
                placeholder="e.g. Elena Rostova"
              />
            )}
            <Field
              label="Work or Primary Email"
              type="email"
              value={form.email}
              onChange={(v) => setForm({ ...form, email: v })}
              placeholder="name@work-email.com"
            />
            <Field
              label="Password"
              type="password"
              value={form.password}
              onChange={(v) => setForm({ ...form, password: v })}
              placeholder="••••••••••"
            />
            {error && <div className="error">{error}</div>}
            <Button disabled={busy} className="wide">
              {busy ? <LoaderCircle className="spin" /> : null}
              {register ? "Create Professional Account" : "Log In"}{" "}
              <ArrowRight size={17} />
            </Button>
          </form>
          <p className="switch">
            {register ? "Already have an account?" : "Don’t have an account?"}{" "}
            <button onClick={() => setRegister(!register)}>
              {register ? "Log in" : "Create an account free"}
            </button>
          </p>
        </div>
      </section>
    </div>
  );
}
function Field({ label, value, onChange, type = "text", placeholder }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        type={type}
        placeholder={placeholder}
        required
      />
    </label>
  );
}

function Sidebar({ user, onLogout }) {
  const [open, setOpen] = useState(false), [loggingOut, setLoggingOut] = useState(false);
  const logout = async () => { setLoggingOut(true); await onLogout(); };
  return (
    <>
      <button className="mobile-menu" onClick={() => setOpen(!open)}>
        <Menu />
      </button>
      <aside className={"sidebar " + (open ? "open" : "")}>
        <div>
          <Logo onClick={() => setOpen(false)} />
          <Link className="btn new" to="/new-analysis" onClick={() => setOpen(false)}>
            <Plus size={17} />
            New Analysis
          </Link>
          <div className="side-links">
            <Link to="/dashboard" onClick={() => setOpen(false)}>
              <LayoutDashboard />
              Overview
            </Link>
            <Link to="/new-analysis" onClick={() => setOpen(false)}>
              <Sparkles />
              New Analysis
            </Link>
            <Link to="/reports" onClick={() => setOpen(false)}>
              <FileText />
              My Reports
            </Link>
            <Link to="/profile" onClick={() => setOpen(false)}>
              <UserRound />
              Profile
            </Link>
          </div>
        </div>
        <div className="side-user">
          <div className="avatar">{(user?.username || "U")[0]}</div>
          <div>
            <b>{loggingOut ? "Logging out…" : user?.username || "Your workspace"}</b>
            <small>{loggingOut ? "Securing your session" : user?.email}</small>
          </div>
          <button onClick={logout} disabled={loggingOut} title="Log out">
            {loggingOut ? <LoaderCircle className="spin" size={17} /> : <LogOut size={17} />}
          </button>
        </div>
      </aside>
    </>
  );
}
function Layout({ user, onLogout, children }) {
  return (
    <div className="app-shell">
      <Sidebar user={user} onLogout={onLogout} />
      <div className="workspace">
        <header className="workspace-head">
          <span>
            Workspace <b>/</b> Interview analysis
          </span>
          <span className="engine">
            <i />
            Engine active
          </span>
        </header>
        {children}
      </div>
    </div>
  );
}
function Analysis({ setReport }) {
  const nav = useNavigate(),
    [file, setFile] = useState(null),
    [selfDescription, setSelf] = useState(""),
    [jobDescription, setJob] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const [analysisStep, setAnalysisStep] = useState(0);
  useEffect(() => {
    const draft = JSON.parse(localStorage.getItem("hirelens_analysis_draft") || "null");
    if (draft) {
      setSelf(draft.selfDescription || "");
      setJob(draft.jobDescription || "");
      localStorage.removeItem("hirelens_analysis_draft");
      showToast("A similar analysis was prepared. Add a resume to continue.", "info");
      return;
    }
    authApi.me().then(({ user }) => { if (user.careerContext) setSelf(current => current || user.careerContext); }).catch(() => {});
  }, []);
  useEffect(() => {
    if (!busy) { setAnalysisStep(0); return undefined; }
    const interval = setInterval(() => setAnalysisStep(step => Math.min(step + 1, 4)), 850);
    return () => clearInterval(interval);
  }, [busy]);
  const submit = async (e) => {
    e.preventDefault();
    if (!file)
      return setError(
        "Please select a PDF resume before generating the report.",
      );
    setBusy(true);
    setError("");
    try {
      const f = new FormData();
      f.append("resume", file);
      f.append("selfDescription", selfDescription);
      f.append("jobDescription", jobDescription);
      const r = await generateReport(f);
      setReport(r.interviewReport);
      showToast("Your personalized readiness report is ready.");
      nav(`/report/${r.interviewReport._id}`);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="workspace-body">
      <div className="page-title">
        <h1>Create a new interview analysis</h1>
        <p>
          Give us your resume and target role. We’ll handle the analysis and
          build your tailored plan.
        </p>
      </div>
      <div className="stepper">
        {[
          "Resume Upload",
          "About You",
          "Job Description",
          "Generate Report",
        ].map((x, i) => (
          <div className={i === 0 ? "done" : ""} key={x}>
            <span>{i === 0 ? <Check size={16} /> : i + 1}</span>
            <small>STEP {i + 1}</small>
            <b>{x}</b>
          </div>
        ))}
      </div>
      <form className="analysis-grid" onSubmit={submit}>
        <div className="analysis-cards">
          <section className="card form-card">
            <h2>1. Resume Upload</h2>
            <p>Upload the PDF that best represents your experience.</p>
            <label className={"dropzone " + (file ? "has-file" : "")}>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setFile(e.target.files[0])}
              />
              {file ? (
                <>
                  <FileText />
                  <b>{file.name}</b>
                  <small>
                    {(file.size / 1024 / 1024).toFixed(1)} MB · Ready to analyze
                  </small>
                </>
              ) : (
                <>
                  <UploadCloud />
                  <b>Click to browse or drag your resume</b>
                  <small>PDF files up to 15MB</small>
                </>
              )}
            </label>
          </section>
          <section className="card form-card">
            <h2>2. Tell Us About Yourself</h2>
            <p>Share useful context that isn’t obvious from your resume.</p>
            <textarea
              value={selfDescription}
              onChange={(e) => setSelf(e.target.value)}
              placeholder="Technical strengths, projects, leadership experience, career goals…"
              maxLength="2000"
            />
            <small>{selfDescription.length}/2000 characters</small>
          </section>
          <section className="card form-card">
            <h2>3. Target Job Description</h2>
            <p>Paste the full job description for the role you want.</p>
            <textarea
              value={jobDescription}
              onChange={(e) => setJob(e.target.value)}
              placeholder="Role responsibilities, qualifications, and desired skills…"
              required
              maxLength="10000"
            />
            <small>{jobDescription.length}/10000 characters</small>
          </section>
          {error && <div className="error">{error}</div>}
          <Button className="large" disabled={busy}>
            {busy ? (
              <>
                <LoaderCircle className="spin" />
                Generating your report…
              </>
            ) : (
              <>
                Generate Readiness Report <ArrowRight size={18} />
              </>
            )}
          </Button>
        </div>
        <aside className="card processing">
          <div className="processing-icon">
            <Sparkles />
          </div>
          <h3>Your analysis will include</h3>
          {[
            "Role-specific match score",
            "Technical interview practice",
            "Behavioral question guidance",
            "Prioritized skill gap audit",
            "A structured 7-day plan",
          ].map((x, i) => (
            <div key={x}>
              <span>{i + 1}</span>
              {x}
            </div>
          ))}
          <hr />
          <p>Your documents are used only to create this private report.</p>
        </aside>
      </form>
      {busy && <AnalysisProgress step={analysisStep} fileName={file?.name} />}
    </main>
  );
}
function AnalysisProgress({step,fileName}) {
  const stages=[
    ['Uploading career profile',fileName || 'Resume document secured'],
    ['Extracting experience signals','Skills, achievements, and seniority markers'],
    ['Mapping role requirements','Comparing evidence against the job description'],
    ['Calibrating interview focus','Prioritizing technical and behavioral preparation'],
    ['Assembling your readiness report','Building tailored questions and a 7-day plan'],
  ];
  const progress=Math.min(92,18+(step*17));
  return <div className="analysis-overlay" role="status" aria-live="polite"><section className="analysis-console"><header><div><Sparkles size={17}/><span>HireLens analysis engine</span></div><small>Private workspace session</small></header><div className="analysis-console-body"><p className="console-kicker">GENERATING READINESS REPORT</p><h2>Calibrating your interview preparation</h2><p className="console-subtitle">We’re translating your experience into a role-specific interview plan.</p><div className="analysis-log">{stages.map(([title,detail], index) => {const complete=index<step,active=index===step;return <div className={'analysis-log-line '+(complete?'complete ':'')+(active?'active':'')} key={title}><span className="analysis-log-icon">{complete?<Check size={14}/>:active?<LoaderCircle className="spin" size={14}/>:<i/>}</span><div><b>{title}</b><small>{detail}</small></div>{complete&&<em>Complete</em>}</div>})}</div><div className="analysis-progress"><div><span>Report completion</span><b>{progress}%</b></div><i><span style={{width:`${progress}%`}}/></i></div><footer><span className="live-dot"/>Analysis in progress — this usually takes a moment.</footer></div></section></div>;
}
const demo = {
  title: "Frontend Developer",
  matchScore: 84,
  technicalQuestions: [
    {
      question:
        "How do you identify and resolve performance bottlenecks in a large React application?",
      intention: "Evaluates your debugging process and production experience.",
      answer:
        "Start with measurement. Use React DevTools and browser performance traces to identify unnecessary rendering, expensive computation, or network waterfalls. Explain the tradeoffs of memoization, code splitting, virtualization, and state placement.",
    },
    {
      question:
        "Explain how TypeScript discriminated unions improve state management safety.",
      intention: "Tests type-system fluency.",
      answer:
        "Use a shared discriminant property to make invalid states unrepresentable. TypeScript narrows every branch safely, avoiding fragile optional properties.",
    },
    {
      question: "When would you use client-side caching, and how would you keep cached data fresh?",
      intention: "Tests practical data-fetching and performance tradeoff reasoning.",
      answer: "Describe cache keys, stale-while-revalidate behavior, invalidation after mutations, and how you would measure whether caching improves the user experience.",
    },
  ],
  behavioralQuestions: [
    {
      question:
        "Tell me about a time you influenced a technical direction without direct authority.",
      intention: "Measures stakeholder leadership.",
      answer:
        "Use STAR: establish the competing constraints, describe how you created alignment with evidence, and quantify the result.",
    },
    {
      question: "Describe a difficult production issue you owned from discovery through resolution.",
      intention: "Evaluates accountability, communication, and a structured debugging process.",
      answer: "Use STAR and explain how you assessed impact, formed hypotheses, involved stakeholders, delivered a safe fix, and prevented recurrence.",
    },
    {
      question: "Tell me about a time you received critical feedback and changed your approach.",
      intention: "Measures coachability and continuous improvement.",
      answer: "Choose a concrete example, show that you listened without becoming defensive, then explain the specific behavior you changed and the result.",
    },
  ],
  skillGaps: [
    { skill: "TypeScript Generics", severity: "high" },
    { skill: "Docker & CI/CD", severity: "medium" },
    { skill: "System Design & Caching", severity: "high" },
  ],
  preparationPlan: [
    {
      day: 1,
      focus: "JavaScript & TypeScript Deep Dive",
      tasks: [
        "Review closures and the event loop",
        "Practice advanced conditional types",
      ],
    },
    {
      day: 2,
      focus: "React Core & Architecture",
      tasks: ["Study Suspense boundaries", "Review state machine patterns"],
    },
    {
      day: 3,
      focus: "Frontend System Design",
      tasks: ["Evaluate caching tradeoffs", "Practice a system design prompt"],
    },
    {
      day: 4,
      focus: "Performance & Reliability",
      tasks: ["Profile a rendering bottleneck", "Review error and loading-state patterns"],
    },
    {
      day: 5,
      focus: "Behavioral Story Bank",
      tasks: ["Draft three STAR stories", "Practice concise impact statements"],
    },
    {
      day: 6,
      focus: "Role-Specific Practice",
      tasks: ["Answer the tailored technical questions", "Review priority skill-gap examples"],
    },
    {
      day: 7,
      focus: "Mock Interview & Review",
      tasks: ["Run a timed mock interview", "Capture final notes and next actions"],
    },
  ],
};
function cleanPdfText(value = "") { return String(value).replace(/[\u2013\u2014]/g, "-").replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[^\x20-\x7E\n]/g, ""); }
function toDirectAdvice(value = "") { return String(value).replace(/\bthe candidate should\b/gi, "You should").replace(/\bthe applicant should\b/gi, "You should").replace(/\bthe candidate needs to\b/gi, "Focus on").replace(/\bthe applicant needs to\b/gi, "Focus on"); }
async function downloadReportPdf(data) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 48, pageWidth = pdf.internal.pageSize.getWidth(), pageHeight = pdf.internal.pageSize.getHeight(), contentWidth = pageWidth - margin * 2;
  let y = 52;
  const footer = () => { pdf.setDrawColor(224, 231, 241); pdf.line(margin, pageHeight - 38, pageWidth - margin, pageHeight - 38); pdf.setFontSize(8); pdf.setTextColor(102, 112, 133); pdf.text("HireLens - Private interview readiness report", margin, pageHeight - 23); };
  const newPageIfNeeded = (height = 30) => { if (y + height > pageHeight - 58) { footer(); pdf.addPage(); y = 52; } };
  const text = (value, size = 10, color = [39, 52, 74], gap = 7) => { pdf.setFont("helvetica", "normal"); pdf.setFontSize(size); pdf.setTextColor(...color); const lines = pdf.splitTextToSize(cleanPdfText(value), contentWidth); newPageIfNeeded(lines.length * (size + 3)); pdf.text(lines, margin, y); y += lines.length * (size + 3) + gap; };
  const heading = (value, size = 16) => { newPageIfNeeded(32); pdf.setFont("helvetica", "bold"); pdf.setFontSize(size); pdf.setTextColor(23, 32, 51); pdf.text(cleanPdfText(value), margin, y); y += size + 11; };
  const rule = () => { newPageIfNeeded(12); pdf.setDrawColor(224, 231, 241); pdf.line(margin, y, pageWidth - margin, y); y += 17; };
  pdf.setFillColor(23, 32, 51); pdf.rect(0, 0, pageWidth, 116, "F");
  pdf.setFont("helvetica", "bold"); pdf.setFontSize(11); pdf.setTextColor(130, 166, 255); pdf.text("HIRELENS  |  INTERVIEW READINESS REPORT", margin, 43);
  pdf.setFontSize(25); pdf.setTextColor(255, 255, 255); pdf.text(cleanPdfText(data.title || "Interview analysis"), margin, 77);
  pdf.setFont("helvetica", "normal"); pdf.setFontSize(10); pdf.setTextColor(201, 211, 232); pdf.text(`Generated ${new Date().toLocaleDateString()}`, margin, 98);
  y = 151;
  pdf.setFillColor(239, 244, 255); pdf.roundedRect(margin, y, contentWidth, 68, 8, 8, "F");
  pdf.setFont("helvetica", "bold"); pdf.setFontSize(10); pdf.setTextColor(81, 95, 122); pdf.text("OVERALL READINESS SCORE", margin + 18, y + 23);
  pdf.setFontSize(28); pdf.setTextColor(59, 111, 245); pdf.text(`${data.matchScore || 0}%`, margin + 18, y + 52);
  pdf.setFontSize(11); pdf.setTextColor(39, 52, 74); pdf.text((data.matchScore || 0) >= 75 ? "Strong role alignment" : "Building interview momentum", margin + 104, y + 39); y += 94;
  heading("Overview & match breakdown");
  text(data.summary || "This saved report predates evidence-based summary data. Generate a new analysis for a fully personalized report.", 10, [81, 95, 122], 10);
  const score = data.matchScore || 0;
  const metrics = [["Technical skills", Math.min(96, score + 4)], ["Experience & seniority", Math.min(94, score + 1)], ["Role alignment", score], ["Relevant projects", Math.max(65, score - 4)]];
  metrics.forEach(([label, value]) => { newPageIfNeeded(20); pdf.setFont("helvetica", "bold"); pdf.setFontSize(10); pdf.setTextColor(39, 52, 74); pdf.text(label, margin, y); pdf.setTextColor(59, 111, 245); pdf.text(`${value}%`, pageWidth - margin - 22, y); y += 12; pdf.setFillColor(227, 234, 247); pdf.roundedRect(margin, y, contentWidth, 5, 2, 2, "F"); pdf.setFillColor(59, 111, 245); pdf.roundedRect(margin, y, contentWidth * value / 100, 5, 2, 2, "F"); y += 15; });
  heading("Core strengths");
  (data.coreStrengths || []).forEach(strength => text(`- ${strength.title}: ${strength.evidence}`, 9, [81, 95, 122], 3));
  heading("Areas to improve");
  (data.improvementAreas || []).forEach(area => text(`- ${area.title}: ${area.gap} Next step: ${area.recommendation}`, 9, [81, 95, 122], 3));
  const questionSection = (title, questions) => { heading(title); questions.forEach(question => { newPageIfNeeded(65); text(question.question, 11, [23, 32, 51], 4); text(`Interviewer focus: ${question.intention}`, 9, [102, 112, 133], 4); text(`Suggested approach: ${toDirectAdvice(question.answer)}`, 9, [81, 95, 122], 12); rule(); }); };
  questionSection("Technical interview questions", data.technicalQuestions || []);
  questionSection("Behavioral interview questions", data.behavioralQuestions || []);
  heading("Skill gaps & action plan");
  (data.skillGaps || []).forEach((gap) => { newPageIfNeeded(45); pdf.setFont("helvetica", "bold"); pdf.setFontSize(11); pdf.setTextColor(23, 32, 51); pdf.text(cleanPdfText(gap.skill), margin, y); pdf.setFont("helvetica", "normal"); pdf.setTextColor(180, 95, 31); pdf.text(`${cleanPdfText(gap.severity)} priority`, pageWidth - margin - 65, y); y += 16; text(`Evidence: ${gap.evidence || "Not evidenced in this report."}`, 9, [102, 112, 133], 4); text(`Recommended action: ${gap.recommendation || "Review this role requirement before the interview."}`, 9, [102, 112, 133], 10); rule(); });
  heading("7-day preparation plan");
  (data.preparationPlan || []).forEach((day) => { newPageIfNeeded(52); pdf.setFont("helvetica", "bold"); pdf.setFontSize(11); pdf.setTextColor(59, 111, 245); pdf.text(`DAY ${String(day.day).padStart(2, "0")}  |  ${cleanPdfText(day.focus)}`, margin, y); y += 17; (day.tasks || []).forEach(task => text(`- ${task}`, 9, [81, 95, 122], 3)); y += 7; rule(); });
  footer();
  const fileName = cleanPdfText(data.title || "hirelens-report").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  pdf.save(`${fileName || "hirelens-report"}-readiness-report.pdf`);
}
function LegacyReport({ report }) {
  const data = report || demo,
    [open, setOpen] = useState(0),
    [checked, setChecked] = useState({}),
    [downloading, setDownloading] = useState(false);
  const questions = [
    ...(data.technicalQuestions || []),
    ...(data.behavioralQuestions || []),
  ];
  return (
    <main className="workspace-body report">
      <div className="report-title">
        <div>
          <p className="kicker">Interview readiness report</p>
          <h1>{data.title || "Your interview analysis"}</h1>
          <span>Generated readiness calibration</span>
        </div>
        <div className="report-actions"><button className="btn secondary" onClick={async () => { setDownloading(true); try { await downloadReportPdf(data); } finally { setDownloading(false); } }} disabled={downloading}><Download size={16}/>{downloading ? "Preparing PDF…" : "Download PDF"}</button><Link className="btn secondary" to="/new-analysis"><Plus size={16} />New analysis</Link></div>
      </div>
      <section className="report-hero card">
        <div className="ring">
          <span>
            {data.matchScore || 0}
            <small>%</small>
          </span>
        </div>
        <div>
          <label>OVERALL READINESS SCORE</label>
          <h2>
            {(data.matchScore || 0) >= 75
              ? "Strong match"
              : "Building momentum"}
          </h2>
          <p>
            Your experience shows promising alignment. Focus your preparation on
            the gaps below to improve your interview performance.
          </p>
        </div>
        <div className="benchmark">
          <b>Top 12%</b>
          <span>of candidates in this role</span>
          <div className="match">✓ Strong Match</div>
        </div>
      </section>
      <section>
        <SectionTitle
          title="Interview question set"
          text="Practice answers that match the role and your experience."
        />
        <div className="question-list">
          {questions.map((q, i) => (
            <article className="card question" key={i}>
              <button onClick={() => setOpen(open === i ? -1 : i)}>
                <div>
                  <span className="q-tag">
                    {i < (data.technicalQuestions || []).length
                      ? "Technical"
                      : "Behavioral"}
                  </span>
                  <h3>{q.question}</h3>
                  <small>{q.intention}</small>
                </div>
                <ChevronDown className={open === i ? "rotate" : ""} />
              </button>
              {open === i && (
                <div className="answer">
                  <b>Suggested approach</b>
                  <p>{q.answer}</p>
                </div>
              )}
            </article>
          ))}
        </div>
      </section>
      <section>
        <SectionTitle
          title="Skill gaps matrix"
          text={`${(data.skillGaps || []).length} priority action items detected`}
        />
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>Skill</th>
                <th>Importance</th>
                <th>Current evidence</th>
                <th>Actionable recommendation</th>
              </tr>
            </thead>
            <tbody>
              {(data.skillGaps || []).map((g) => (
                <tr key={g.skill}>
                  <td>
                    <b>{g.skill}</b>
                  </td>
                  <td>
                    <span className={"severity " + g.severity}>
                      {g.severity}
                    </span>
                  </td>
                  <td>Limited evidence in profile</td>
                  <td>
                    Build a focused practice exercise and prepare a concise
                    example.
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section>
        <SectionTitle
          title="7-day preparation plan"
          text="Complete tasks as you work toward your interview."
        />
        <div className="plan-grid">
          {(data.preparationPlan || []).map((day) => (
            <article className="card day" key={day.day}>
              <div>
                <span>DAY {String(day.day).padStart(2, "0")}</span>
                <small>Est. 2–3 hrs</small>
              </div>
              <h3>{day.focus}</h3>
              {day.tasks.map((t, i) => {
                let k = `${day.day}-${i}`;
                return (
                  <label key={k}>
                    <input
                      type="checkbox"
                      checked={!!checked[k]}
                      onChange={() =>
                        setChecked({ ...checked, [k]: !checked[k] })
                      }
                    />
                    <span>{t}</span>
                  </label>
                );
              })}
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
function Report({ report }) {
  const { id } = useParams();
  const [storedReport, setStoredReport] = useState(report || null);
  const [loadingReport, setLoadingReport] = useState(!report);
  const [loadError, setLoadError] = useState("");
  const [tab, setTab] = useState("overview");
  const [open, setOpen] = useState(0);
  const [checked, setChecked] = useState({});
  const [downloading, setDownloading] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [shareLink, setShareLink] = useState("");
  useEffect(() => { setChecked(Object.fromEntries((storedReport?.completedTasks || []).map(key => [key, true]))); }, [storedReport?._id]);
  useEffect(() => {
    let cancelled = false;
    const loadReport = async () => {
      if (report) { setStoredReport(report); setLoadingReport(false); return; }
      setLoadingReport(true); setLoadError("");
      try {
        const targetId = id || (await reportsApi.list()).reports?.[0]?._id;
        if (!targetId) throw new Error("No saved interview reports were found.");
        const response = await reportsApi.get(targetId);
        if (!cancelled) setStoredReport(response.report);
      } catch (error) { if (!cancelled) setLoadError(error.message || "Unable to load this report."); }
      finally { if (!cancelled) setLoadingReport(false); }
    };
    loadReport();
    return () => { cancelled = true; };
  }, [id, report]);
  if (loadingReport) return <main className="workspace-body dashboard-loading"><LoaderCircle className="spin"/>Loading your interview report…</main>;
  if (!storedReport) return <main className="workspace-body dashboard-onboarding card"><FileText/><h2>Report unavailable</h2><p>{loadError || "Create a new analysis to generate an evidence-based report."}</p><Link className="btn" to="/new-analysis">Create analysis <ArrowRight size={16}/></Link></main>;
  const data = storedReport;
  const technical = data.technicalQuestions || [];
  const behavioral = data.behavioralQuestions || [];
  const gaps = data.skillGaps || [];
  const strengths = data.coreStrengths || [];
  const improvementAreas = data.improvementAreas || [];
  const plan = data.preparationPlan || [];
  const score = data.matchScore || 0;
  const tabs = [
    ["overview", "Overview & Breakdown"],
    ["technical", "Technical Questions", technical.length],
    ["behavioral", "Behavioral Questions", behavioral.length],
    ["gaps", "Skill Gaps", gaps.length],
    ["plan", "7-Day Plan"],
    ["practice", "Practice Mode"],
  ];
  const toggleTask = async (taskKey) => {
    const next = { ...checked, [taskKey]: !checked[taskKey] };
    setChecked(next);
    try { await reportsApi.progress(data._id, Object.keys(next).filter(key => next[key])); showToast("Preparation progress saved."); }
    catch { setChecked(checked); showToast("Could not save progress.", "error"); }
  };
  const shareReport = async () => {
    setSharing(true);
    try { const { token } = await reportsApi.share(data._id); const link = `${window.location.origin}/shared-report/${token}`; setShareLink(link); try { if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(link); else throw new Error("Clipboard unavailable"); showToast("Read-only share link copied."); } catch { showToast("Share link created — copy it from the dialog.", "info"); } }
    catch (error) { showToast(error.message, "error"); }
    finally { setSharing(false); }
  };
  const deleteSourceData = async () => { if (!window.confirm("Delete your uploaded resume, notes, and job description? The generated report will remain.")) return; try { await reportsApi.deleteData(data._id); showToast("Uploaded source data deleted."); } catch (error) { showToast(error.message, "error"); } };
  const deleteReport = async () => { if (!window.confirm("Permanently delete this report? This cannot be undone.")) return; try { await reportsApi.remove(data._id); showToast("Report deleted."); window.location.assign("/reports"); } catch (error) { showToast(error.message, "error"); } };
  const renderQuestions = (questions, kind) => <section className="report-panel"><div className="report-panel-heading"><div><p className="kicker">{kind} preparation</p><h2>{kind} interview questions</h2><p>Practice clear, role-specific answers before your interview.</p></div><span>{questions.length} tailored questions</span></div><div className="executive-question-list">{questions.map((q, index) => <article className={'executive-question '+(open === index ? 'is-open' : '')} key={q.question}><button onClick={() => setOpen(open === index ? -1 : index)} aria-expanded={open === index}><span>{String(index + 1).padStart(2, '0')}</span><div><b>{q.question}</b><small>{q.intention}</small></div><ChevronDown /></button>{open === index && <div className="executive-answer"><b>Suggested approach</b><p>{toDirectAdvice(q.answer)}</p></div>}</article>)}</div></section>;
  return <main className="workspace-body executive-report">
    <header className="executive-report-head"><div><p className="report-id">ID: REP-{String(score || 0).padStart(4, '0')} &nbsp; · &nbsp; Private report</p><h1>Interview Readiness Report</h1><p>Target role: <b>{data.title || 'Your target role'}</b> &nbsp;·&nbsp; Generated career calibration</p></div><div className="report-actions"><button className="btn secondary" onClick={async () => { setDownloading(true); try { await downloadReportPdf(data); showToast("PDF downloaded."); } finally { setDownloading(false); } }} disabled={downloading}><Download size={16}/>{downloading ? 'Preparing PDF…' : 'Download PDF'}</button><button className="btn secondary" onClick={shareReport} disabled={sharing}><Share2 size={16}/>{sharing ? 'Sharing…' : 'Share'}</button><Link className="btn secondary" to="/new-analysis"><Plus size={16}/>New analysis</Link></div></header>
    <section className="executive-score-card"><div className="executive-score"><div className="score-orbit"><b>{score}%</b><span>READINESS</span></div><div><span className="strong-match"><Check size={12}/>Strong Match</span><p>Benchmark aligns with candidates progressing to later interview rounds for this role.</p></div></div><div className="executive-summary"><p>{data.summary || 'This saved report predates evidence-based summary data. Generate a new analysis for a fully personalized report.'}</p><div className="summary-stats"><div><small>Requirements</small><b>{Math.max(8, Math.round(score / 5))} <em>Matched</em></b></div><div><small>Identified gaps</small><b>{gaps.length || 3} <em>Priority</em></b></div><div><small>Tailored questions</small><b>{technical.length + behavioral.length} <em>Curated</em></b></div><div><small>Action plan</small><b>{plan.length || 7}-Day <em>Ready</em></b></div></div></div></section>
    <nav className="report-tabs" aria-label="Report sections">{tabs.map(([key, label, count]) => <button key={key} className={tab === key ? 'active' : ''} onClick={() => { setTab(key); setOpen(-1); }}><span>{tabs.findIndex(item => item[0] === key) + 1}.</span> {label}{typeof count === 'number' && <i>{count}</i>}</button>)}</nav>
    {tab === 'overview' && <section className="report-panel"><div className="report-panel-heading"><div><p className="kicker">Readiness overview</p><h2>Match Breakdown & Comparative Matrix</h2><p>How your current profile aligns with the target role.</p></div><span>Role-calibrated assessment</span></div><div className="executive-metrics">{[['Technical Skills', Math.min(96, score + 4), 'Strong evidence'], ['Experience & Seniority', Math.min(94, score + 1), 'On target'], ['Role Alignment', score, 'Strong match'], ['Relevant Projects', Math.max(65, score - 4), 'Needs review']].map(([label, value, status]) => <article key={label}><small>{label} <em>{status}</em></small><b>{value}%</b><div><i style={{width: `${value}%`}}/></div></article>)}</div><div className="executive-breakdown"><article><header><span><Check size={15}/>Core Strengths</span><small>{strengths.length} verified signals</small></header><ul>{strengths.map(strength => <li key={strength.title}><b>{strength.title}:</b> {strength.evidence}</li>)}</ul></article><article className="improve"><header><span><Target size={15}/>Areas to improve</span><small>{improvementAreas.length} preparation targets</small></header><ul>{improvementAreas.map(area => <li key={area.title}><b>{area.title}:</b> {area.gap} <strong>Next:</strong> {area.recommendation}</li>)}</ul></article></div></section>}
    {tab === 'technical' && renderQuestions(technical, 'Technical')}
    {tab === 'behavioral' && renderQuestions(behavioral, 'Behavioral')}
    {tab === 'gaps' && <section className="report-panel"><div className="report-panel-heading"><div><p className="kicker">Focus areas</p><h2>Skill Gaps & Action Plan</h2><p>Use these targeted recommendations to close the most important preparation gaps.</p></div></div><div className="executive-gap-list">{gaps.map((gap, index) => <article key={gap.skill}><span>{String(index + 1).padStart(2, '0')}</span><div><h3>{gap.skill}</h3><p><b>Evidence:</b> {gap.evidence}</p><p><b>Recommended action:</b> {gap.recommendation}</p></div><b className={'severity ' + gap.severity}>{gap.severity} priority</b></article>)}</div></section>}
    {tab === 'plan' && <section className="report-panel"><div className="report-panel-heading"><div><p className="kicker">Preparation roadmap</p><h2>7-Day Preparation Plan</h2><p>Complete the small, focused tasks that move your readiness forward.</p></div><span>{Object.values(checked).filter(Boolean).length}/{plan.reduce((total, day) => total + day.tasks.length, 0)} tasks complete</span></div><div className="plan-completion"><i style={{width:`${Math.round(Object.values(checked).filter(Boolean).length / Math.max(1, plan.reduce((total, day) => total + day.tasks.length, 0)) * 100)}%`}}/></div><div className="executive-plan">{plan.map(day => <article key={day.day}><header><span>DAY {String(day.day).padStart(2, '0')}</span><small>Est. 2–3 hrs</small></header><h3>{day.focus}</h3>{day.tasks.map((task, index) => { const taskKey = `${day.day}-${index}`; return <label key={taskKey}><input type="checkbox" checked={!!checked[taskKey]} onChange={() => toggleTask(taskKey)}/><span>{task}</span></label> })}</article>)}</div></section>}
    {tab === 'practice' && <PracticeMode report={data} questions={[...technical, ...behavioral]}/>} 
    <div className="report-danger-zone"><button onClick={deleteSourceData}>Delete uploaded source data</button><button onClick={deleteReport}><Trash2 size={14}/>Delete report</button></div>
    {shareLink && <div className="share-overlay" onMouseDown={() => setShareLink("")}><section className="share-dialog" onMouseDown={event => event.stopPropagation()}><button className="legal-close" aria-label="Close" onClick={() => setShareLink("")}><X size={18}/></button><Share2/><p className="kicker">Read-only sharing</p><h2>Your report is ready to share</h2><p>Anyone with this link can view the report. They cannot edit it or access your account.</p><label><span>Share link</span><input value={shareLink} readOnly onFocus={event => event.target.select()}/></label><button className="btn" onClick={async () => { try { await navigator.clipboard.writeText(shareLink); showToast("Share link copied."); } catch { showToast("Select and copy the link above.", "info"); } }}>Copy link <Copy size={16}/></button></section></div>}
  </main>;
}
function PracticeMode({ report, questions }) {
  const [index, setIndex] = useState(0), [answer, setAnswer] = useState(""), [seconds, setSeconds] = useState(0), [running, setRunning] = useState(false), [busy, setBusy] = useState(false), [feedback, setFeedback] = useState(null);
  useEffect(() => { if (!running) return undefined; const timer = setInterval(() => setSeconds(value => value + 1), 1000); return () => clearInterval(timer); }, [running]);
  const question = questions[index];
  const requestFeedback = async () => { setBusy(true); try { const response = await reportsApi.practiceFeedback(report._id, { question: question.question, answer }); setFeedback(response.feedback); showToast("AI practice feedback is ready."); } catch (error) { showToast(error.message, "error"); } finally { setBusy(false); } };
  if (!question) return <section className="report-panel empty-practice"><ClipboardCheck/><h2>No questions available yet</h2><p>Generate a fresh analysis to create tailored practice questions.</p></section>;
  return <section className="report-panel practice-mode"><div className="report-panel-heading"><div><p className="kicker">Interview simulator</p><h2>Practice with AI feedback</h2><p>Write a timed answer, then get targeted feedback on clarity, structure, and evidence.</p></div><span>{String(Math.floor(seconds / 60)).padStart(2, "0")}:{String(seconds % 60).padStart(2, "0")}</span></div><article className="practice-card"><div className="practice-question"><span>{index < (report.technicalQuestions || []).length ? "Technical" : "Behavioral"}</span><h3>{question.question}</h3><p>{question.intention}</p></div><textarea value={answer} onChange={event => setAnswer(event.target.value)} onFocus={() => setRunning(true)} placeholder="Write your answer as if you were in the interview…" maxLength="3000"/><div className="practice-actions"><button className="btn secondary" onClick={() => { setRunning(!running); }}>{running ? "Pause timer" : "Start timer"}</button><button className="btn" disabled={busy || answer.trim().length < 20} onClick={requestFeedback}>{busy ? <LoaderCircle className="spin"/> : <Sparkles size={16}/>}Get AI feedback</button><button className="btn secondary" onClick={() => { setIndex((index + 1) % questions.length); setAnswer(""); setFeedback(null); setSeconds(0); }}>Next question <ArrowRight size={15}/></button></div></article>{feedback && <article className="practice-feedback"><h3>Feedback for your answer</h3><p>{feedback.overall}</p><div>{[["Clarity", feedback.clarity], ["Structure", feedback.structure], ["Evidence", feedback.evidence]].map(([label, value]) => <section key={label}><b>{label} <em>{value.score}/5</em></b><p>{value.feedback}</p></section>)}</div><aside><b>Next step</b><p>{feedback.nextStep}</p></aside></article>}</section>;
}
function SectionTitle({ title, text }) {
  return (
    <div className="report-section-title">
      <div>
        <i />
        <h2>{title}</h2>
      </div>
      <p>{text}</p>
    </div>
  );
}
function ResumePlanCard({ reportId }) { const [report,setReport]=useState(null);useEffect(()=>{reportsApi.get(reportId).then(({report})=>setReport(report)).catch(()=>{})},[reportId]);if(!report)return null;const tasks=(report.preparationPlan||[]).flatMap(day=>day.tasks.map((task,index)=>({key:`${day.day}-${index}`,task,day:day.day,focus:day.focus})));const complete=(report.completedTasks||[]).length;const next=tasks.find(item=>!(report.completedTasks||[]).includes(item.key));return <section className="card resume-plan-card"><ClipboardCheck/><div><p className="kicker">Continue your plan</p><h2>{next?`Day ${String(next.day).padStart(2,'0')}: ${next.focus}`:'Preparation plan complete'}</h2><p>{next?next.task:'Great work — revisit your report or begin an analysis for another role.'}</p><div className="mini-progress"><i style={{width:`${Math.round(complete/Math.max(1,tasks.length)*100)}%`}}/></div><small>{complete}/{tasks.length} tasks completed</small></div><Link className="btn secondary" to={`/report/${reportId}`}>{next?'Resume plan':'View report'} <ArrowRight size={15}/></Link></section> }
function Dashboard(){const [reports,setReports]=useState([]),[loading,setLoading]=useState(true);useEffect(()=>{reportsApi.list().then(({reports})=>setReports(reports.filter(item=>!item.archived))).catch(()=>setReports([])).finally(()=>setLoading(false))},[]);const latest=reports[0],average=reports.length?Math.round(reports.reduce((sum,item)=>sum+(item.matchScore||0),0)/reports.length):0;if(loading)return <main className="workspace-body dashboard-loading"><LoaderCircle className="spin"/>Loading your workspace…</main>;return <main className="workspace-body dashboard"><div className="dashboard-heading"><div><p className="kicker">Overview</p><h1>Your interview preparation, at a glance.</h1><p>Track your readiness and keep each target role moving forward.</p></div><Link className="btn" to="/new-analysis"><Plus size={16}/>New analysis</Link></div>{reports.length?<><div className="dashboard-stats"><article className="card"><span>Total analyses</span><b>{reports.length}</b><small>Reports in your workspace</small></article><article className="card"><span>Average readiness</span><b>{average}%</b><Progress value={average}/></article><article className="card"><span>Latest match score</span><b>{latest.matchScore}%</b><small>{latest.title}</small></article></div><div className="dashboard-grid"><section className="card latest-report"><p className="kicker">Latest analysis</p><h2>{latest.title}</h2><div className="latest-score">{latest.matchScore}%</div><p>Review priority gaps and keep working through the tailored preparation plan.</p><Link className="btn secondary" to={`/report/${latest._id}`}>View readiness report</Link></section><section className="card dashboard-recent"><p className="kicker">Recent reports</p><h2>Continue where you left off</h2>{reports.slice(0,4).map(item=><Link className="recent-row" to={`/report/${item._id}`} key={item._id}><FileText size={17}/><div><b>{item.title}</b><small>{new Date(item.createdAt).toLocaleDateString()}</small></div><strong>{item.matchScore}%</strong><ArrowRight size={15}/></Link>)}</section></div><ResumePlanCard reportId={latest._id}/></>:<div className="dashboard-onboarding card"><Sparkles/><p className="kicker">Your workspace is ready</p><h2>Start with the role you want next.</h2><p>Add your resume and a job description to unlock a tailored readiness score, interview practice, and a practical preparation plan.</p><Link className="btn" to="/new-analysis">Create your first analysis <ArrowRight size={16}/></Link></div>}</main>}
function ReportsPage(){const nav=useNavigate(),[reports,setReports]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[query,setQuery]=useState(''),[status,setStatus]=useState('active'),[sort,setSort]=useState('date');const load=()=>{setLoading(true);reportsApi.list().then(({reports})=>setReports(reports)).catch(e=>setError(e.message)).finally(()=>setLoading(false))};useEffect(load,[]);const visible=reports.filter(item=>(status==='all'||(status==='archived'?item.archived:!item.archived))&&item.title.toLowerCase().includes(query.toLowerCase())).sort((a,b)=>sort==='score'?b.matchScore-a.matchScore:new Date(b.createdAt)-new Date(a.createdAt));const archive=async(item,event)=>{event.preventDefault();event.stopPropagation();try{await reportsApi.archive(item._id,!item.archived);showToast(item.archived?'Report restored.':'Report archived.');load()}catch(e){showToast(e.message,'error')}};const duplicate=async(item,event)=>{event.preventDefault();event.stopPropagation();try{const {report}=await reportsApi.get(item._id);localStorage.setItem('hirelens_analysis_draft',JSON.stringify({selfDescription:report.selfDescription,jobDescription:report.jobDescription}));nav('/new-analysis')}catch(e){showToast(e.message,'error')}};const remove=async(item,event)=>{event.preventDefault();event.stopPropagation();if(!window.confirm(`Delete “${item.title}”?`))return;try{await reportsApi.remove(item._id);showToast('Report deleted.');load()}catch(e){showToast(e.message,'error')}};return <main className="workspace-body"><div className="dashboard-heading"><div><p className="kicker">Your workspace</p><h1>My Reports</h1><p>Search, compare, reuse, archive, or delete every saved analysis.</p></div><div className="page-actions"><Link className="btn secondary" to="/compare"><BarChart3 size={16}/>Compare</Link><Link className="btn" to="/new-analysis"><Plus size={16}/>New analysis</Link></div></div><div className="report-toolbar"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search by job title…"/><select value={status} onChange={e=>setStatus(e.target.value)}><option value="active">Active reports</option><option value="archived">Archived reports</option><option value="all">All reports</option></select><select value={sort} onChange={e=>setSort(e.target.value)}><option value="date">Newest first</option><option value="score">Highest score</option></select></div>{loading?<div className="dashboard-loading"><LoaderCircle className="spin"/>Loading reports…</div>:error?<div className="error">{error}</div>:visible.length?<div className="reports-grid enhanced-reports">{visible.map(item=><Link className="card report-card" to={`/report/${item._id}`} key={item._id}><FileText/><div><span>{item.archived?'ARCHIVED REPORT':'INTERVIEW READINESS REPORT'}</span><h2>{item.title}</h2><p>Created {new Date(item.createdAt).toLocaleDateString()}</p></div><strong>{item.matchScore}%</strong><div className="report-row-actions"><button title="Duplicate inputs" onClick={e=>duplicate(item,e)}><Copy size={15}/></button><button title={item.archived?'Restore report':'Archive report'} onClick={e=>archive(item,e)}><Archive size={15}/></button><button title="Delete report" onClick={e=>remove(item,e)}><Trash2 size={15}/></button></div></Link>)}</div>:<div className="dashboard-onboarding card"><FileText/><h2>{reports.length?'No matching reports':'No reports yet'}</h2><p>{reports.length?'Try a different search or filter.':'Create your first analysis to see it here.'}</p><Link className="btn" to="/new-analysis">Create analysis <ArrowRight size={16}/></Link></div>}</main>}
function ProfilePage({user,onLogout}){const [profile,setProfile]=useState(user),[loading,setLoading]=useState(true),[saving,setSaving]=useState(false);useEffect(()=>{authApi.me().then(({user})=>setProfile(user)).catch(()=>{}).finally(()=>setLoading(false))},[]);const save=async event=>{event.preventDefault();setSaving(true);try{const response=await authApi.updateProfile({username:profile.username,careerContext:profile.careerContext||''});setProfile(response.user);localStorage.setItem('hirelens_user',JSON.stringify(response.user));showToast('Profile and reusable career context saved.')}catch(error){showToast(error.message,'error')}finally{setSaving(false)}};if(loading)return <main className="workspace-body dashboard-loading"><LoaderCircle className="spin"/>Loading profile…</main>;return <main className="workspace-body"><div className="dashboard-heading"><div><p className="kicker">Account</p><h1>Profile</h1><p>Save reusable career context so future analyses start with your background.</p></div></div><section className="card profile-hero"><div className="profile-avatar">{(profile?.username||'U')[0].toUpperCase()}</div><div><h2>{profile?.username}</h2><p>{profile?.email}</p><span><Check size={13}/>Authenticated workspace</span></div></section><div className="profile-grid"><form className="card profile-card profile-edit" onSubmit={save}><p className="kicker">Reusable profile</p><h2>Career context</h2><label>Display name<input value={profile?.username||''} onChange={e=>setProfile({...profile,username:e.target.value})}/></label><label>Background to reuse in every analysis<textarea value={profile?.careerContext||''} onChange={e=>setProfile({...profile,careerContext:e.target.value})} maxLength="3000" placeholder="Your strengths, career goals, leadership experience, or recurring context…"/></label><small>{(profile?.careerContext||'').length}/3000 characters</small><Button disabled={saving}>{saving?<LoaderCircle className="spin"/>:<Check size={16}/>}Save profile</Button></form><section className="card profile-card"><p className="kicker">Workspace security</p><h2>Session & data controls</h2><div className="security-status"><ShieldCheck/><div><b>Secure session active</b><p>Each report includes controls to remove its uploaded source material or permanently delete the report.</p></div></div><Button className="secondary" onClick={onLogout}><LogOut size={16}/>Log out of HireLens</Button></section></div></main>}
function CompareReports(){const [reports,setReports]=useState([]),[selection,setSelection]=useState([]),[loading,setLoading]=useState(true);useEffect(()=>{reportsApi.list().then(({reports})=>{setReports(reports.filter(item=>!item.archived));setSelection(reports.filter(item=>!item.archived).slice(0,2).map(item=>item._id))}).finally(()=>setLoading(false))},[]);if(loading)return <main className="workspace-body dashboard-loading"><LoaderCircle className="spin"/>Loading report history…</main>;const compared=reports.filter(item=>selection.includes(item._id));return <main className="workspace-body"><div className="dashboard-heading"><div><p className="kicker">Readiness trends</p><h1>Compare reports</h1><p>Track how readiness changes across target roles and dates.</p></div><Link className="btn secondary" to="/reports">Back to reports</Link></div>{reports.length<2?<div className="dashboard-onboarding card"><BarChart3/><h2>Create one more report to compare</h2><p>Comparison becomes available as soon as you have at least two saved analyses.</p><Link className="btn" to="/new-analysis">New analysis</Link></div>:<><div className="compare-select">{reports.map(item=><label key={item._id}><input type="checkbox" checked={selection.includes(item._id)} onChange={()=>setSelection(current=>current.includes(item._id)?current.filter(id=>id!==item._id):current.length<3?[...current,item._id]:current)}/><span>{item.title}<small>{new Date(item.createdAt).toLocaleDateString()}</small></span></label>)}</div><section className="compare-chart card">{compared.map(item=><article key={item._id}><header><span>{item.title}</span><b>{item.matchScore}%</b></header><div><i style={{width:`${item.matchScore}%`}}/></div><small>{new Date(item.createdAt).toLocaleDateString()}</small></article>)}</section><div className="compare-insight card"><Sparkles/><div><b>{compared.length>1?`${Math.abs(compared[0].matchScore-compared[compared.length-1].matchScore)}-point range across selected reports`:'Select another report to compare.'}</b><p>Scores are role-calibrated, so use this view to spot where preparation is strongest and where a fresh targeted plan will help.</p></div></div></>}</main>}
function Protected({ user, children }) {
  return user ? children : <Navigate to="/login" replace />;
}
function Toast({ toast }) { return toast ? <div className={'toast '+toast.type} role="status"><Check size={16}/>{toast.message}</div> : null; }
function OnboardingTour({ close }) { const nav=useNavigate(),[step,setStep]=useState(0);const steps=[['Welcome to HireLens','Your workspace keeps every role-specific readiness report in one private place.'],['Create an analysis','Upload a resume and target job description to generate an evidence-based interview plan.'],['Use your reports','Track progress, compare roles, practice answers, download a PDF, and manage privacy controls.']];const current=steps[step];return <div className="tour-overlay"><section className="tour-card"><Sparkles/><p className="kicker">Quick tour · {step+1}/3</p><h2>{current[0]}</h2><p>{current[1]}</p><div><button className="btn secondary" onClick={close}>Skip</button><button className="btn" onClick={()=>step===2?(close(),nav('/dashboard')):setStep(step+1)}>{step===2?'Open overview':'Next'} <ArrowRight size={15}/></button></div></section></div>}
function NotFound(){return <main className="not-found"><Logo/><p className="kicker">404</p><h1>That page is not here.</h1><p>The link may be outdated, or the page may have moved.</p><Link className="btn" to="/">Return home <ArrowRight size={16}/></Link></main>}
function SharedReport(){const {token}=useParams(),[report,setReport]=useState(null),[error,setError]=useState('');useEffect(()=>{reportsApi.shared(token).then(({report})=>setReport(report)).catch(e=>setError(e.message))},[token]);if(error)return <main className="not-found"><Logo/><p className="kicker">Shared report</p><h1>Report unavailable.</h1><p>{error}</p><Link className="btn" to="/">Visit HireLens</Link></main>;if(!report)return <main className="not-found"><LoaderCircle className="spin"/><p>Loading shared report…</p></main>;return <main className="shared-report"><header><Logo/><span>Read-only shared report</span></header><section><p className="kicker">Interview readiness report</p><h1>{report.title}</h1><div className="shared-score"><b>{report.matchScore}%</b><span>Readiness score</span></div><p>{report.summary}</p><h2>Core strengths</h2><ul>{(report.coreStrengths||[]).map(item=><li key={item.title}><b>{item.title}:</b> {item.evidence}</li>)}</ul><h2>Preparation areas</h2><ul>{(report.improvementAreas||[]).map(item=><li key={item.title}><b>{item.title}:</b> {item.recommendation}</li>)}</ul></section></main>}
export default function App() {
  const [user, setUser] = useState(() =>
      JSON.parse(localStorage.getItem("hirelens_user") || "null"),
    ),
    [report, setReport] = useState(null),
    [loggingOut, setLoggingOut] = useState(false),
    [welcomeUser, setWelcomeUser] = useState(null),
    [toast, setToast] = useState(null),
    [tourOpen, setTourOpen] = useState(false);
  useEffect(()=>{const onToast=event=>setToast(event.detail);window.addEventListener('hirelens:toast',onToast);return()=>window.removeEventListener('hirelens:toast',onToast)},[]);
  useEffect(()=>{if(!toast)return undefined;const timer=setTimeout(()=>setToast(null),3200);return()=>clearTimeout(timer)},[toast]);
  useEffect(() => {
    if (!welcomeUser) return undefined;
    const timeout = setTimeout(() => setWelcomeUser(null), 1800);
    return () => clearTimeout(timeout);
  }, [welcomeUser]);
  const authenticate = (nextUser) => { setUser(nextUser); setWelcomeUser(nextUser); if(!localStorage.getItem('hirelens_onboarding_seen')) setTimeout(()=>setTourOpen(true),1900); };
  const closeTour=()=>{localStorage.setItem('hirelens_onboarding_seen','true');setTourOpen(false)};
  const logout = async () => { const startedAt = Date.now(); setLoggingOut(true); try { await authApi.logout(); } catch {} await new Promise(resolve => setTimeout(resolve, Math.max(0, 2000 - (Date.now() - startedAt)))); localStorage.removeItem("hirelens_token"); localStorage.removeItem("hirelens_user"); setUser(null); setLoggingOut(false); };
  const protectedPage = (children) => (
    <Protected user={user}>
      <Layout user={user} onLogout={logout}>
        {children}
      </Layout>
    </Protected>
  );
  return <>
    <Routes>
      <Route path="/" element={<Home user={user} />} />
      <Route path="/login" element={<Auth onAuth={authenticate} />} />
      <Route
        path="/register"
        element={<Auth mode="register" onAuth={authenticate} />}
      />
      <Route path="/dashboard" element={protectedPage(<Dashboard />)} />
      <Route
        path="/new-analysis"
        element={protectedPage(<Analysis setReport={setReport} />)}
      />
      <Route
        path="/report"
        element={protectedPage(<Report report={report} />)}
      />
      <Route path="/report/:id" element={protectedPage(<Report />)} />
      <Route path="/reports" element={protectedPage(<ReportsPage />)} />
      <Route path="/compare" element={protectedPage(<CompareReports />)} />
      <Route path="/profile" element={protectedPage(<ProfilePage user={user} onLogout={logout} />)} />
      <Route path="/shared-report/:token" element={<SharedReport />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
    {welcomeUser && <div className="auth-success-overlay" role="status" aria-live="polite"><section className="auth-success-card"><div className="auth-success-icon"><Check size={27}/></div><p>Workspace ready</p><h2>Welcome, {welcomeUser.username || 'there'}.</h2><span>Your interview preparation dashboard is ready.</span><div className="auth-success-progress"><i/></div></section></div>}
    {tourOpen && <OnboardingTour close={closeTour}/>}<Toast toast={toast}/>
    {loggingOut && <div className="session-overlay" role="status" aria-live="polite"><div><LoaderCircle className="spin" size={25}/><strong>Signing you out</strong><span>Securing your HireLens session…</span></div></div>}
  </>;
}

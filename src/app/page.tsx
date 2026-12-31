"use client";

import { useRef, useState, type FormEvent } from "react";
import ScreenshotUpload from "@/components/ScreenshotUpload";

type CheckerMode = "message" | "link" | "claim" | "screenshot";
type AnalysisResult = {
  riskLevel: string;
  assessment: string;
  summary: string;
  indicators: { title: string; detail: string; severity: string; evidence?: string }[];
  checked: string[];
  nextSteps: string[];
  limitations: string[];
};

const checkerModes: {
  id: CheckerMode;
  label: string;
  short: string;
  placeholder: string;
  sample: string;
  detail: string;
}[] = [
  {
    id: "message",
    label: "Message",
    short: "SMS · Email · DM",
    placeholder: "Paste the suspicious message here…",
    sample:
      "URGENT: Your bank account will be blocked today. Verify your details immediately at the link below to avoid suspension.",
    detail: "Inspect wording, pressure tactics and unusual requests.",
  },
  {
    id: "link",
    label: "Website link",
    short: "URL inspection",
    placeholder: "Paste a website URL here…",
    sample: "https://example.com/login",
    detail: "Review URL structure and domain signals without opening the link.",
  },
  {
    id: "claim",
    label: "News / claim",
    short: "Evidence review",
    placeholder: "Paste a statement, headline or claim you want to verify…",
    sample:
      "A viral post claims that a newly discovered household ingredient can cure every illness.",
    detail: "Flag wording that needs evidence. Sources are not checked automatically.",
  },
  {
    id: "screenshot",
    label: "Screenshot text",
    short: "Image · OCR",
    placeholder: "Paste the text visible in your screenshot here…",
    sample:
      "CONGRATULATIONS! You have been selected for a reward. Send your account details to claim it now.",
    detail: "Upload a screenshot to extract its text, then review the warning signs.",
  },
];

const capabilities = [
  {
    number: "01",
    title: "Message intelligence",
    eyebrow: "LANGUAGE & BEHAVIOUR",
    description:
      "Surface pressure tactics, impersonation cues, suspicious requests and patterns that deserve a closer look.",
    points: ["Urgency and fear cues", "Impersonation patterns", "Unusual payment requests"],
    symbol: "✳",
    className: "message-card",
  },
  {
    number: "02",
    title: "Link intelligence",
    eyebrow: "URL & DOMAIN SIGNALS",
    description:
      "Look beyond the visible link. Examine its structure and make room for independent threat-intelligence checks.",
    points: ["Domain structure", "URL obfuscation signals", "Threat-list lookups"],
    symbol: "↗",
    className: "link-card",
  },
  {
    number: "03",
    title: "Claim verification",
    eyebrow: "SOURCES & CONTEXT",
    description:
      "Separate what a post says from what available evidence can actually support. Context matters.",
    points: ["Claim breakdown", "Source comparison", "Uncertainty disclosure"],
    symbol: "◈",
    className: "claim-card",
  },
];

const workflow = [
  ["01", "Submit", "Start with a message, link, claim or screenshot text."],
  ["02", "Inspect", "Extract useful signals and identify what needs checking."],
  ["03", "Cross-check", "Compare available evidence and independent sources."],
  ["04", "Understand", "Review the findings, limitations and safer next steps."],
];

function Mark({ small = false }: { small?: boolean }) {
  return (
    <span className={`brand-mark${small ? " brand-mark-small" : ""}`} aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
    </span>
  );
}

export default function Home() {
  const [mode, setMode] = useState<CheckerMode>("message");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [analysisError, setAnalysisError] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [ocrBusy, setOcrBusy] = useState(false);
  const requestId = useRef(0);

  const activeMode =
    checkerModes.find((item) => item.id === mode) ?? checkerModes[0];

  function clearResult() {
    requestId.current += 1; // ignore any reply still in flight
    setAnalysis(null);
    setAnalysisError("");
    setLoading(false);
  }

  async function analyse(text: string) {
    clearResult();
    const id = requestId.current;
    setLoading(true);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, mode }),
        signal: AbortSignal.timeout(15000),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.success) {
        throw new Error(data?.error || "The analysis service returned an unexpected response.");
      }
      if (id === requestId.current) setAnalysis(data);
    } catch (error) {
      if (id !== requestId.current) return;
      const network = error instanceof TypeError || (error instanceof DOMException && error.name === "TimeoutError");
      setAnalysisError(network ? "Could not reach the analysis service. Check your connection and try again." : error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!input.trim() || loading || ocrBusy) return;
    analyse(input);
  }

  function handleOcrText(text: string) {
    const clipped = text.slice(0, 5000);
    setInput(clipped);
    analyse(clipped);
  }

  function chooseMode(nextMode: CheckerMode) {
    setMode(nextMode);
    clearResult();
  }

  function loadSample() {
    setInput(activeMode.sample);
    clearResult();
  }

  return (
    <main className="trustlens">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="noise-layer" aria-hidden="true" />

      <header className="topbar">
        <a className="brand" href="#home" aria-label="TrustLens home">
          <Mark />
          <span>TRUST<span className="brand-light">LENS</span></span>
        </a>

        <nav className={`navlinks${mobileNavOpen ? " navlinks-open" : ""}`} aria-label="Main navigation">
          <a href="#intelligence" onClick={() => setMobileNavOpen(false)}>Intelligence</a>
          <a href="#process" onClick={() => setMobileNavOpen(false)}>How it works</a>
          <a href="#principles" onClick={() => setMobileNavOpen(false)}>Our standard</a>
        </nav>

        <a className="nav-cta" href="#checker">
          <span>OPEN CONSOLE</span>
          <span aria-hidden="true">↗</span>
        </a>

        <button
          className="menu-toggle"
          type="button"
          aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileNavOpen}
          onClick={() => setMobileNavOpen((open) => !open)}
        >
          <span />
          <span />
        </button>
      </header>

      <section className="hero" id="home">
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-content">
          <div className="hero-copy">
            <div className="eyebrow hero-eyebrow">
              <span className="status-pulse" />
              DIGITAL TRUST, RE-ENGINEERED
              <span className="eyebrow-line" />
              <span className="eyebrow-index">EST. 2026</span>
            </div>

            <h1>
              DON&apos;T JUST
              <span className="hero-outline">BELIEVE.</span>
              <span className="hero-last">VERIFY<span className="acid-dot">.</span></span>
            </h1>

            <p className="hero-description">
              The internet moves fast. Make your next decision with a little
              more signal, a little less noise, and evidence you can examine.
            </p>

            <div className="hero-actions">
              <a className="button-primary" href="#checker">
                <span>START AN INVESTIGATION</span>
                <span className="button-arrow">↗</span>
              </a>
              <a className="text-cta" href="#intelligence">
                EXPLORE THE SYSTEM <span>↓</span>
              </a>
            </div>

            <div className="hero-footnote">
              <span className="footnote-mark">✳</span>
              BUILT AROUND EVIDENCE. DESIGNED FOR EVERYDAY USERS.
            </div>
          </div>

          <div className="hero-visual" aria-label="Abstract TrustLens scanning interface illustration">
            <div className="visual-topline">
              <span>TL / SIGNAL ENGINE</span>
              <span><i /> VISUAL SYSTEM</span>
            </div>

            <div className="scanner-stage">
              <div className="scanner-cross cross-a" />
              <div className="scanner-cross cross-b" />
              <div className="scanner-ring ring-outer" />
              <div className="scanner-ring ring-mid" />
              <div className="scanner-ring ring-inner" />
              <div className="scanner-orbit">
                <span className="orbit-node node-a" />
                <span className="orbit-node node-b" />
                <span className="orbit-node node-c" />
              </div>
              <div className="scanner-core">
                <Mark small />
                <span>TL</span>
              </div>
              <div className="scanner-sweep" />
              <div className="float-label label-top">
                <span className="label-led" /> SIGNAL DETECTED
              </div>
              <div className="float-label label-bottom">
                <span>01</span> EVIDENCE FIRST
              </div>
              <div className="coordinate coordinate-left">28° 36&apos; N</div>
              <div className="coordinate coordinate-right">77° 12&apos; E</div>
            </div>

            <div className="visual-readout">
              <div>
                <span className="readout-label">SYSTEM PHILOSOPHY</span>
                <strong>Clarity over certainty.</strong>
              </div>
              <div className="readout-bars" aria-hidden="true">
                <i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i />
              </div>
              <span className="readout-code">TL—001</span>
            </div>
          </div>
        </div>

        <div className="hero-bottom">
          <span>01 / 04</span>
          <span className="hero-bottom-line" />
          <span>QUESTION WHAT YOU SEE</span>
          <span className="hero-scroll">SCROLL TO EXPLORE ↓</span>
        </div>
      </section>

      <section className="signal-strip" aria-label="TrustLens focus areas">
        <span>LESS GUESSWORK</span>
        <b>✳</b>
        <span>MORE CONTEXT</span>
        <b>✳</b>
        <span>VISIBLE EVIDENCE</span>
        <b>✳</b>
        <span>HONEST UNCERTAINTY</span>
      </section>

      <section className="checker-section section-pad" id="checker">
        <div className="section-kicker">
          <span>01</span>
          <span className="kicker-rule" />
          THE INVESTIGATION CONSOLE
        </div>

        <div className="checker-heading">
          <div>
            <p className="micro-label">YOUR FIRST LINE OF DEFENCE</p>
            <h2>Bring the doubt.<br /><em>We&apos;ll bring the lens.</em></h2>
          </div>
          <p className="checker-intro">
            Choose what you want to examine. Start with the signal you have;
            the interface will help organise the next step.
          </p>
        </div>

        <div className="console-shell">
          <div className="console-top">
            <div className="console-id">
              <Mark small />
              <span>TRUSTLENS <b>/</b> INVESTIGATION STUDIO</span>
            </div>
            <div className="console-status">
              <span className="status-pulse" />
              INTERFACE READY
            </div>
          </div>

          <div className="console-body">
            <div className="console-main">
              <div className="console-label-row">
                <span className="micro-label">SELECT INVESTIGATION TYPE</span>
                <span className="console-step">STEP 01 <b>—</b> INPUT</span>
              </div>

              <div className="mode-tabs" role="tablist" aria-label="Checker type">
                {checkerModes.map((item, index) => (
                  <button
                    key={item.id}
                    className={`mode-tab${mode === item.id ? " mode-tab-active" : ""}`}
                    type="button"
                    role="tab"
                    aria-selected={mode === item.id}
                    onClick={() => chooseMode(item.id)}
                  >
                    <span className="mode-index">0{index + 1}</span>
                    <span className="mode-name">{item.label}</span>
                    <span className="mode-arrow">↗</span>
                  </button>
                ))}
              </div>

              <div className="input-heading">
                <div>
                  <span className="input-type">{activeMode.short}</span>
                  <h3>{activeMode.detail}</h3>
                </div>
                <span className="input-lock">◈ &nbsp; PRIVATE SESSION</span>
              </div>

              {mode === "screenshot" && (
                <ScreenshotUpload
                  onStart={() => { setInput(""); clearResult(); }}
                  onText={handleOcrText}
                  onBusy={setOcrBusy}
                />
              )}

              <form onSubmit={handleSubmit}>
                <label className="sr-only" htmlFor="investigation-input">
                  Content to investigate
                </label>
                <div className="textarea-wrap">
                  <textarea
                    id="investigation-input"
                    value={input}
                    onChange={(event) => {
                      setInput(event.target.value);
                      clearResult();
                    }}
                    placeholder={activeMode.placeholder}
                    rows={5}
                    maxLength={5000}
                  />
                  <div className="textarea-corner" aria-hidden="true">↘</div>
                </div>

                <div className="form-meta">
                  <span>{mode === "link" ? "STRUCTURAL URL CHECK · LINK IS NOT OPENED" : mode === "claim" ? "WORDING CHECK · NOT A FACT CHECK" : mode === "screenshot" ? "OCR RUNS ON YOUR DEVICE" : "MESSAGE RULES ENGINE CONNECTED"}</span>
                  <span>{input.length.toLocaleString("en-IN")} / 5,000</span>
                </div>

                <div className="console-actions">
                  <button className="sample-button" type="button" onClick={loadSample}>
                    <span>＋</span> LOAD SAMPLE INPUT
                  </button>
                  <button className="analyse-button" type="submit" disabled={!input.trim() || loading || ocrBusy}>
                    <span>{loading ? "ANALYSING…" : `ANALYSE ${mode === "screenshot" ? "TEXT" : mode.toUpperCase()}`}</span>
                    <span className="analyse-arrow">↗</span>
                  </button>
                </div>
              </form>

              {loading && (
                <div className="preview-notice" role="status" aria-live="polite">
                  <div className="preview-icon">…</div>
                  <div><strong>Inspecting your input…</strong><p>Checking for warning signs. Links are never opened.</p></div>
                </div>
              )}

              {analysisError && (
                <div className="preview-notice" role="alert">
                  <div className="preview-icon">!</div>
                  <div><strong>Analysis unavailable</strong><p>{analysisError}</p></div>
                </div>
              )}

              {analysis && (
                <div className="preview-notice analysis-result" role="status" aria-live="polite">
                  <div className="analysis-result-content">
                    <strong>{mode === "screenshot" ? "SCREENSHOT TEXT" : mode.toUpperCase()} ANALYSIS · {String(analysis.riskLevel).toUpperCase()}</strong>
                    <p>{analysis.assessment}</p>
                    <p>{analysis.summary}</p>
                    <div className="analysis-indicators">
                      <strong>INDICATORS FOUND ({analysis.indicators.length})</strong>
                      {analysis.indicators.length === 0 ? <p>No matching warning patterns were detected. This does not prove it is safe, genuine or true.</p> : analysis.indicators.map((item, index) => (
                        <div className="analysis-indicator" key={`${item.title}-${index}`}>
                          <b>{item.title} · {item.severity.toUpperCase()}</b>
                          <p>{item.detail}</p>
                          {item.evidence && <p style={{ overflowWrap: "anywhere" }}>Evidence: {item.evidence}</p>}
                        </div>
                      ))}
                    </div>
                    <div className="analysis-indicators">
                      <strong>WHAT WAS CHECKED</strong>
                      {analysis.checked.map((item, index) => <p key={index}>• {item}</p>)}
                    </div>
                    <div className="analysis-indicators">
                      <strong>SAFER NEXT STEPS</strong>
                      {analysis.nextSteps.map((step: string, index: number) => <p key={index}>• {step}</p>)}
                    </div>
                    <div className="analysis-indicators">
                      <strong>LIMITATIONS</strong>
                      {analysis.limitations.map((item: string, index: number) => <p key={index}>• {item}</p>)}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <aside className="console-aside">
              <div className="aside-top">
                <span className="micro-label">ANALYSIS FRAMEWORK</span>
                <span className="aside-asterisk">✳</span>
              </div>
              <div className="aside-orbit-art">
                <div className="aside-orbit orbit-one" />
                <div className="aside-orbit orbit-two" />
                <div className="aside-orbit orbit-three" />
                <div className="aside-center"><Mark small /></div>
              </div>
              <div className="aside-copy">
                <span>THE TRUSTLENS METHOD</span>
                <h3>Signals are<br />not conclusions.</h3>
                <p>
                  A useful review explains what was checked, what was found,
                  and what remains unknown.
                </p>
              </div>
              <div className="aside-foot">
                <span>TRANSPARENCY PROTOCOL</span>
                <span>TL / 01</span>
              </div>
            </aside>
          </div>

          <div className="console-bottom">
            <span><i /> LOCAL INTERFACE</span>
            <span>EACH RESULT STATES WHAT WAS AND WAS NOT CHECKED</span>
            <span>TRUSTLENS™</span>
          </div>
        </div>
      </section>

      <section className="intelligence-section section-pad" id="intelligence">
        <div className="section-kicker">
          <span>02</span>
          <span className="kicker-rule" />
          WHAT THE SYSTEM IS DESIGNED TO EXAMINE
        </div>

        <div className="intelligence-heading">
          <h2>Different signals.<br /><em>One clearer picture.</em></h2>
          <p>
            Digital deception takes many forms. TrustLens brings different
            checks into one considered experience.
          </p>
        </div>

        <div className="capability-grid">
          {capabilities.map((item) => (
            <article className={`capability ${item.className}`} key={item.number}>
              <div className="cap-top">
                <span>{item.number} / {item.eyebrow}</span>
                <span className="cap-symbol">{item.symbol}</span>
              </div>
              <div className="cap-illustration" aria-hidden="true">
                {item.className === "message-card" && (
                  <div className="message-mock">
                    <div className="mock-head"><i /><i /><i /><span>MESSAGE SCAN</span></div>
                    <div className="mock-bubble">You have been selected for a reward. Act now.</div>
                    <div className="mock-signal"><span>Urgency language</span><b>REVIEW</b></div>
                    <div className="mock-signal"><span>Unusual request</span><b>REVIEW</b></div>
                  </div>
                )}
                {item.className === "link-card" && (
                  <div className="link-mock">
                    <div className="link-glyph">↗</div>
                    <div className="link-address"><span>https://</span> unknown-domain.example</div>
                    <div className="link-scan-line"><i /></div>
                    <div className="link-tags"><span>DOMAIN</span><span>REDIRECTS</span><span>THREAT LIST</span></div>
                  </div>
                )}
                {item.className === "claim-card" && (
                  <div className="claim-mock">
                    <span className="mock-label">CLAIM / EVIDENCE MAP</span>
                    <div className="claim-question">What does the evidence actually say?</div>
                    <div className="evidence-row"><i className="evidence-plus">＋</i><span>Supporting source</span><b>01</b></div>
                    <div className="evidence-row"><i className="evidence-minus">−</i><span>Contrasting source</span><b>02</b></div>
                    <div className="evidence-row"><i className="evidence-dot">·</i><span>Context to review</span><b>03</b></div>
                  </div>
                )}
              </div>
              <div className="cap-content">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <ul>
                  {item.points.map((point) => <li key={point}>{point}</li>)}
                </ul>
              </div>
              <div className="cap-bottom"><span>EXPLORE CAPABILITY</span><span>↗</span></div>
            </article>
          ))}
        </div>
      </section>

      <section className="process-section section-pad" id="process">
        <div className="section-kicker">
          <span>03</span>
          <span className="kicker-rule" />
          A MORE THOUGHTFUL WAY TO CHECK
        </div>

        <div className="process-heading">
          <h2>From a question<br />to <em>better context.</em></h2>
          <p>
            Good verification is a process, not a dramatic green tick or red
            warning. Each stage should be clear and explainable.
          </p>
        </div>

        <div className="workflow">
          {workflow.map(([number, title, description], index) => (
            <article className="workflow-step" key={number}>
              <div className="workflow-top">
                <span>{number}</span>
                <span className="workflow-node">{index === 3 ? "✳" : "↗"}</span>
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
              <div className="workflow-track"><i style={{ animationDelay: `${index * 0.22}s` }} /></div>
            </article>
          ))}
        </div>
      </section>

      <section className="principles-section section-pad" id="principles">
        <div className="principle-visual">
          <div className="principle-visual-grid" />
          <div className="principle-seal">
            <div className="seal-ring seal-ring-a" />
            <div className="seal-ring seal-ring-b" />
            <span>TL</span>
            <small>VERIFY<br />WITH CARE</small>
          </div>
          <div className="principle-caption">A STANDARD, NOT A SHORTCUT.</div>
        </div>

        <div className="principle-copy">
          <div className="section-kicker">
            <span>04</span>
            <span className="kicker-rule" />
            THE TRUSTLENS STANDARD
          </div>
          <h2>Trust is earned.<br /><em>Not assumed.</em></h2>
          <p className="principle-lead">
            The point is not to tell people what to think. It is to give them
            better information with which to think.
          </p>

          <div className="principle-list">
            <div><span>01</span><section><h3>Evidence before labels</h3><p>Show the signals behind every assessment.</p></section></div>
            <div><span>02</span><section><h3>Uncertainty is visible</h3><p>Be clear about what could not be checked.</p></section></div>
            <div><span>03</span><section><h3>People stay in control</h3><p>Explain safer next steps without panic.</p></section></div>
          </div>
        </div>
      </section>

      <section className="closing-section">
        <div className="closing-grid" aria-hidden="true" />
        <span className="closing-overline"><i /> YOUR NEXT CLICK DESERVES CONTEXT</span>
        <h2>PAUSE<span>.</span><br />QUESTION<span>.</span><br /><em>VERIFY.</em></h2>
        <p>Don&apos;t let urgency make the decision for you.</p>
        <a href="#checker" className="button-primary closing-button">
          <span>OPEN THE INVESTIGATION CONSOLE</span>
          <span className="button-arrow">↗</span>
        </a>
        <div className="closing-coordinate">TRUSTLENS / END OF TRANSMISSION</div>
      </section>

      <footer className="footer">
        <a className="brand footer-brand" href="#home">
          <Mark small />
          <span>TRUST<span className="brand-light">LENS</span></span>
        </a>
        <span className="footer-tagline">DON&apos;T JUST BELIEVE. VERIFY.</span>
        <span className="footer-copy">© 2026 TRUSTLENS · BUILT FOR A MORE INFORMED INTERNET</span>
        <a className="back-top" href="#home" aria-label="Back to top">↑</a>
      </footer>

      <style jsx global>{`
        :root { color-scheme: dark; }
        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; scroll-padding-top: 90px; }
        body { margin: 0; background: #0b0d0b; }
        button, textarea, a { font: inherit; }
        button, a { -webkit-tap-highlight-color: transparent; }
        button:focus-visible, a:focus-visible, textarea:focus-visible {
          outline: 2px solid #c9ff55;
          outline-offset: 4px;
        }

        .trustlens {
          --bg: #0b0d0b;
          --panel: #121611;
          --panel-soft: #171d15;
          --ink: #f2f0e7;
          --muted: #a2a69a;
          --dim: #6f766b;
          --line: rgba(236, 239, 222, .14);
          --acid: #c9ff55;
          --acid-dark: #a5d934;
          position: relative;
          min-height: 100vh;
          overflow: clip;
          isolation: isolate;
          background: var(--bg);
          color: var(--ink);
          font-family: Arial, Helvetica, sans-serif;
          -webkit-font-smoothing: antialiased;
        }
        .ambient {
          position: absolute;
          z-index: -2;
          width: 620px;
          height: 620px;
          border-radius: 50%;
          pointer-events: none;
          filter: blur(100px);
          opacity: .10;
        }
        .ambient-one { top: 200px; right: -320px; background: #b7ff45; }
        .ambient-two { top: 2100px; left: -400px; background: #84a94b; opacity: .07; }
        .noise-layer {
          position: absolute;
          inset: 0;
          z-index: -1;
          pointer-events: none;
          opacity: .035;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.5'/%3E%3C/svg%3E");
        }
        .topbar {
          position: absolute;
          z-index: 30;
          top: 0; left: 0; right: 0;
          min-height: 88px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 7.2%;
          border-bottom: 1px solid rgba(255,255,255,.10);
          background: rgba(11,13,11,.58);
          backdrop-filter: blur(18px);
        }
        .brand {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          color: var(--ink);
          text-decoration: none;
          font-size: 15px;
          font-weight: 900;
          letter-spacing: 3px;
          white-space: nowrap;
        }
        .brand-light { color: #aeb4a6; font-weight: 500; }
        .brand-mark {
          position: relative;
          width: 34px; height: 34px;
          display: inline-grid;
          grid-template-columns: repeat(2, 6px);
          grid-template-rows: repeat(2, 6px);
          place-content: center;
          gap: 3px;
          border: 1px solid rgba(201,255,85,.6);
          border-radius: 10px;
          background: rgba(201,255,85,.08);
          box-shadow: 0 0 24px rgba(201,255,85,.10), inset 0 0 12px rgba(201,255,85,.07);
          flex: 0 0 auto;
        }
        .brand-mark span {
          width: 6px; height: 6px;
          display: block;
          background: var(--acid);
          border-radius: 2px;
        }
        .brand-mark span:nth-child(2) { opacity: .55; }
        .brand-mark span:nth-child(3) { opacity: .75; }
        .brand-mark-small { width: 27px; height: 27px; border-radius: 8px; }
        .brand-mark-small span { width: 5px; height: 5px; }
        .navlinks { display: flex; align-items: center; gap: clamp(22px,3.2vw,48px); }
        .navlinks a {
          color: #b5baad;
          text-decoration: none;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          transition: color .25s ease;
        }
        .navlinks a:hover { color: var(--acid); }
        .nav-cta {
          display: inline-flex;
          align-items: center;
          gap: 25px;
          padding: 13px 16px;
          border: 1px solid rgba(201,255,85,.42);
          color: var(--acid);
          text-decoration: none;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.3px;
          transition: background .25s ease, color .25s ease, transform .25s ease;
        }
        .nav-cta:hover { color: #10140a; background: var(--acid); transform: translateY(-2px); }
        .menu-toggle { display: none; }

        .hero {
          position: relative;
          min-height: 850px;
          display: flex;
          align-items: center;
          padding: 155px 7.2% 105px;
          isolation: isolate;
        }
        .hero-grid, .closing-grid, .principle-visual-grid {
          position: absolute;
          inset: 0;
          z-index: -1;
          pointer-events: none;
          opacity: .20;
          background-image:
            linear-gradient(rgba(230,239,215,.08) 1px, transparent 1px),
            linear-gradient(90deg, rgba(230,239,215,.08) 1px, transparent 1px);
          background-size: 80px 80px;
          mask-image: linear-gradient(to bottom, black, transparent 90%);
        }
        .hero::after {
          content: "";
          position: absolute;
          z-index: -1;
          width: 800px; height: 800px;
          right: -150px; top: 65px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(174,220,75,.12), transparent 67%);
          pointer-events: none;
        }
        .hero-content {
          width: 100%;
          max-width: 1440px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: minmax(0,1.12fr) minmax(350px,.88fr);
          align-items: center;
          gap: clamp(30px,5vw,90px);
        }
        .hero-copy { position: relative; z-index: 2; padding: 20px 0; }
        .eyebrow, .micro-label, .section-kicker {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          color: var(--acid);
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 2.3px;
          line-height: 1.5;
        }
        .hero-eyebrow { color: #b6c0a7; animation: rise-in .8s both; }
        .status-pulse {
          position: relative;
          width: 7px; height: 7px;
          display: inline-block;
          border-radius: 50%;
          background: var(--acid);
          box-shadow: 0 0 12px rgba(201,255,85,.8);
          flex: 0 0 auto;
        }
        .status-pulse::after {
          content: "";
          position: absolute;
          inset: -5px;
          border: 1px solid rgba(201,255,85,.5);
          border-radius: 50%;
          animation: pulse-ring 2.2s ease-out infinite;
        }
        .eyebrow-line { width: 28px; height: 1px; background: rgba(201,255,85,.45); margin-left: 6px; }
        .eyebrow-index { color: #727b6d; font-size: 8px; }
        .hero h1 {
          margin: 29px 0 25px;
          font-size: clamp(66px,8.2vw,126px);
          line-height: .82;
          letter-spacing: -.095em;
          font-weight: 900;
          animation: rise-in .95s .08s both;
        }
        .hero h1 > span { display: block; }
        .hero-outline { color: transparent; -webkit-text-stroke: 1.2px rgba(242,240,231,.76); }
        .hero-last { color: var(--ink); }
        .acid-dot { color: var(--acid); }
        .hero-description {
          max-width: 480px;
          margin: 31px 0 0;
          color: #a8ad9f;
          font-size: 14px;
          line-height: 1.9;
          animation: rise-in .9s .2s both;
        }
        .hero-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 26px; margin-top: 34px; animation: rise-in .9s .3s both; }
        .button-primary {
          min-height: 54px;
          display: inline-flex;
          align-items: center;
          justify-content: space-between;
          gap: 35px;
          padding: 0 18px 0 21px;
          background: var(--acid);
          color: #10140a;
          text-decoration: none;
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 1.1px;
          box-shadow: 0 0 0 rgba(201,255,85,0);
          transition: transform .25s ease, box-shadow .25s ease, background .25s ease;
        }
        .button-primary:hover { transform: translateY(-4px); background: #d7ff82; box-shadow: 0 12px 35px rgba(201,255,85,.16); }
        .button-arrow { font-size: 18px; font-weight: 400; transition: transform .25s ease; }
        .button-primary:hover .button-arrow { transform: translate(3px,-3px); }
        .text-cta {
          color: #aeb3a6;
          text-decoration: none;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.3px;
          transition: color .25s ease;
        }
        .text-cta span { color: var(--acid); margin-left: 8px; }
        .text-cta:hover { color: var(--acid); }
        .hero-footnote { display: flex; align-items: center; gap: 11px; margin-top: 60px; color: #727a6c; font-size: 8px; font-weight: 700; letter-spacing: 1.35px; }
        .footnote-mark { color: var(--acid); font-size: 15px; }

        .hero-visual {
          position: relative;
          width: 100%;
          max-width: 550px;
          justify-self: end;
          padding: 15px 18px 0;
          border: 1px solid rgba(227,237,211,.15);
          background: linear-gradient(145deg, rgba(25,32,22,.72), rgba(12,16,12,.35));
          box-shadow: 0 35px 100px rgba(0,0,0,.32);
          animation: visual-arrive 1.2s .15s both;
        }
        .visual-topline, .visual-readout {
          display: flex;
          align-items: center;
          justify-content: space-between;
          color: #7d8876;
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 1.6px;
        }
        .visual-topline > span:last-child { display: inline-flex; align-items: center; gap: 8px; }
        .visual-topline i { width: 5px; height: 5px; background: var(--acid); border-radius: 50%; }
        .scanner-stage {
          position: relative;
          min-height: 420px;
          display: grid;
          place-items: center;
          overflow: hidden;
          margin: 13px 0;
          background: radial-gradient(circle at center, rgba(173,215,79,.09), transparent 57%);
        }
        .scanner-stage::before, .scanner-stage::after {
          content: "";
          position: absolute;
          width: 100%; height: 1px;
          background: rgba(201,255,85,.08);
          left: 0; top: 50%;
        }
        .scanner-stage::after { width: 1px; height: 100%; left: 50%; top: 0; }
        .scanner-ring {
          position: absolute;
          left: 50%; top: 50%;
          border: 1px solid rgba(201,255,85,.22);
          border-radius: 50%;
          transform: translate(-50%,-50%);
        }
        .ring-outer { width: 335px; height: 335px; border-style: dashed; animation: rotate 38s linear infinite; }
        .ring-mid { width: 270px; height: 270px; border-color: rgba(201,255,85,.3); animation: rotate-reverse 24s linear infinite; }
        .ring-inner { width: 185px; height: 185px; border-color: rgba(242,240,231,.20); }
        .scanner-orbit {
          position: absolute;
          width: 310px; height: 145px;
          border: 1px solid rgba(201,255,85,.42);
          border-radius: 50%;
          transform: rotate(-36deg);
          animation: rotate 18s linear infinite;
        }
        .orbit-node { position: absolute; width: 7px; height: 7px; background: var(--acid); border-radius: 50%; box-shadow: 0 0 16px var(--acid); }
        .node-a { top: 12px; left: 80px; }
        .node-b { right: 38px; bottom: 27px; width: 5px; height: 5px; }
        .node-c { left: 50%; top: -3px; width: 4px; height: 4px; opacity: .65; }
        .scanner-core {
          position: relative;
          z-index: 2;
          width: 108px; height: 108px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 7px;
          border: 1px solid rgba(201,255,85,.55);
          border-radius: 50%;
          background: radial-gradient(circle at 35% 25%, #38442b, #182014 65%, #10140e);
          color: var(--acid);
          box-shadow: 0 0 55px rgba(201,255,85,.14), inset 0 0 30px rgba(201,255,85,.1);
          animation: core-breathe 5s ease-in-out infinite;
        }
        .scanner-core .brand-mark { width: 25px; height: 25px; }
        .scanner-core .brand-mark span { width: 4px; height: 4px; }
        .scanner-core > span:last-child { font-size: 11px; letter-spacing: 4px; font-weight: 900; margin-left: 4px; }
        .scanner-sweep {
          position: absolute;
          z-index: 3;
          width: 250px; height: 1px;
          left: 50%; top: 50%;
          background: linear-gradient(90deg, transparent, rgba(201,255,85,.9), transparent);
          box-shadow: 0 0 15px rgba(201,255,85,.65);
          transform-origin: left center;
          animation: sweep 5s ease-in-out infinite;
        }
        .float-label {
          position: absolute;
          z-index: 4;
          padding: 9px 12px;
          border: 1px solid rgba(201,255,85,.22);
          background: rgba(16,21,13,.9);
          color: #c4d2b3;
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 1.4px;
          box-shadow: 0 10px 30px rgba(0,0,0,.2);
        }
        .label-top { top: 19%; right: 2%; animation: bob 5s ease-in-out infinite; }
        .label-bottom { bottom: 16%; left: 3%; animation: bob 6s -2s ease-in-out infinite; }
        .label-bottom span { color: var(--acid); margin-right: 8px; }
        .label-led { display: inline-block; width: 5px; height: 5px; margin-right: 7px; background: var(--acid); border-radius: 50%; }
        .coordinate { position: absolute; bottom: 9px; color: #5d6857; font-size: 7px; letter-spacing: 1.3px; }
        .coordinate-left { left: 3px; }
        .coordinate-right { right: 3px; }
        .visual-readout { padding: 16px 0 18px; border-top: 1px solid rgba(227,237,211,.12); }
        .visual-readout > div:first-child { display: flex; flex-direction: column; gap: 7px; }
        .readout-label { color: #727e69; font-size: 7px; }
        .visual-readout strong { color: #e4e9db; font-size: 12px; font-weight: 600; letter-spacing: -.2px; }
        .readout-bars { display: flex; align-items: center; gap: 3px; height: 20px; }
        .readout-bars i { display: block; width: 3px; background: var(--acid); opacity: .45; animation: equalize 1.2s ease-in-out infinite alternate; }
        .readout-bars i:nth-child(3n) { animation-delay: -.5s; }
        .readout-bars i:nth-child(2n) { animation-delay: -.9s; }
        .readout-bars i:nth-child(1) { height: 25%; }
        .readout-bars i:nth-child(2) { height: 60%; }
        .readout-bars i:nth-child(3) { height: 35%; }
        .readout-bars i:nth-child(4) { height: 90%; }
        .readout-bars i:nth-child(5) { height: 55%; }
        .readout-bars i:nth-child(6) { height: 100%; }
        .readout-bars i:nth-child(7) { height: 45%; }
        .readout-bars i:nth-child(8) { height: 75%; }
        .readout-bars i:nth-child(9) { height: 35%; }
        .readout-bars i:nth-child(10) { height: 85%; }
        .readout-bars i:nth-child(11) { height: 55%; }
        .readout-bars i:nth-child(12) { height: 25%; }
        .readout-code { color: #687261; font-size: 8px; letter-spacing: 1.3px; }

        .hero-bottom {
          position: absolute;
          left: 7.2%; right: 7.2%; bottom: 35px;
          display: flex; align-items: center; gap: 15px;
          color: #727b6d; font-size: 8px; letter-spacing: 1.5px; font-weight: 800;
        }
        .hero-bottom > span:first-child { color: var(--acid); }
        .hero-bottom-line { width: 52px; height: 1px; background: rgba(201,255,85,.35); }
        .hero-scroll { margin-left: auto; }

        .signal-strip {
          min-height: 72px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: clamp(18px,4vw,62px);
          padding: 15px 6%;
          border-top: 1px solid var(--line);
          border-bottom: 1px solid var(--line);
          background: #10140e;
          color: #a2aa95;
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 1.8px;
        }
        .signal-strip b { color: var(--acid); font-size: 12px; }

        .section-pad { padding: 125px 7.2%; }
        .section-kicker { color: #9ea895; font-size: 8px; letter-spacing: 2px; }
        .section-kicker > span:first-child { color: var(--acid); }
        .kicker-rule { display: inline-block; width: 34px; height: 1px; background: rgba(201,255,85,.45); }
        .checker-section { position: relative; }
        .checker-heading, .intelligence-heading, .process-heading {
          display: flex;
          justify-content: space-between;
          align-items: end;
          gap: 40px;
          margin: 30px 0 52px;
        }
        .micro-label { color: var(--acid); font-size: 8px; letter-spacing: 1.8px; }
        .checker-heading h2, .intelligence-heading h2, .process-heading h2, .principle-copy h2 {
          margin: 18px 0 0;
          color: var(--ink);
          font-size: clamp(42px,5.5vw,76px);
          line-height: .98;
          letter-spacing: -.075em;
          font-weight: 800;
        }
        .checker-heading h2 em, .intelligence-heading h2 em, .process-heading h2 em, .principle-copy h2 em {
          color: var(--acid);
          font-style: normal;
        }
        .checker-intro, .intelligence-heading > p, .process-heading > p {
          max-width: 350px;
          margin: 0 0 5px;
          color: #969e8e;
          font-size: 13px;
          line-height: 1.9;
        }

        .console-shell {
          border: 1px solid rgba(219,233,198,.18);
          background: linear-gradient(140deg, rgba(27,34,23,.96), rgba(15,19,14,.98));
          box-shadow: 0 40px 100px rgba(0,0,0,.27);
        }
        .console-top, .console-bottom {
          min-height: 58px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 0 25px;
          color: #899381;
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 1.4px;
        }
        .console-top { border-bottom: 1px solid var(--line); }
        .console-bottom { min-height: 42px; border-top: 1px solid var(--line); font-size: 7px; color: #697362; }
        .console-id, .console-status { display: flex; align-items: center; gap: 10px; }
        .console-id { color: #c0c8b7; }
        .console-id b { color: var(--acid); padding: 0 4px; }
        .console-status { color: #b1c59c; }
        .console-status .status-pulse { width: 5px; height: 5px; }
        .console-body { display: grid; grid-template-columns: minmax(0,1.55fr) minmax(250px,.75fr); }
        .console-main { min-width: 0; padding: clamp(24px,4vw,48px); }
        .console-label-row { display: flex; align-items: center; justify-content: space-between; gap: 15px; }
        .console-step { color: #687262; font-size: 8px; letter-spacing: 1.3px; }
        .console-step b { color: var(--acid); padding: 0 5px; }
        .mode-tabs {
          display: grid;
          grid-template-columns: repeat(4,minmax(0,1fr));
          margin-top: 19px;
          border: 1px solid rgba(225,236,210,.14);
        }
        .mode-tab {
          min-width: 0;
          min-height: 76px;
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: center;
          gap: 7px;
          padding: 12px 14px;
          border: 0;
          border-right: 1px solid rgba(225,236,210,.11);
          background: transparent;
          color: #828d78;
          text-align: left;
          cursor: pointer;
          transition: background .25s ease, color .25s ease;
        }
        .mode-tab:last-child { border-right: 0; }
        .mode-tab:hover { background: rgba(201,255,85,.055); color: #d3ddc8; }
        .mode-tab-active { background: rgba(201,255,85,.09); color: var(--acid); box-shadow: inset 0 -2px 0 var(--acid); }
        .mode-index { font-size: 7px; letter-spacing: 1.4px; opacity: .7; }
        .mode-name { font-size: 11px; font-weight: 800; letter-spacing: -.1px; }
        .mode-arrow { position: absolute; top: 13px; right: 13px; font-size: 12px; opacity: .6; }
        .input-heading { display: flex; justify-content: space-between; align-items: end; gap: 15px; margin: 29px 0 14px; }
        .input-type { color: var(--acid); font-size: 8px; letter-spacing: 1.5px; text-transform: uppercase; }
        .input-heading h3 { margin: 7px 0 0; color: #e8ebdf; font-size: 14px; font-weight: 600; }
        .input-lock { color: #6f7968; font-size: 7px; letter-spacing: 1.1px; white-space: nowrap; }
        .textarea-wrap { position: relative; }
        .textarea-wrap textarea {
          width: 100%;
          min-height: 160px;
          display: block;
          resize: vertical;
          border: 1px solid rgba(225,236,210,.16);
          border-radius: 0;
          outline: none;
          padding: 21px 24px 35px;
          background: rgba(7,10,7,.66);
          color: var(--ink);
          font-size: 13px;
          line-height: 1.8;
          transition: border-color .25s ease, box-shadow .25s ease;
        }
        .textarea-wrap textarea:focus { border-color: rgba(201,255,85,.65); box-shadow: 0 0 0 3px rgba(201,255,85,.07); }
        .textarea-wrap textarea::placeholder { color: #626c5d; }
        .textarea-corner { position: absolute; right: 16px; bottom: 13px; color: #697461; font-size: 14px; pointer-events: none; }
        .form-meta { display: flex; justify-content: space-between; gap: 15px; margin-top: 9px; color: #65705f; font-size: 7px; font-weight: 700; letter-spacing: 1.15px; }
        .console-actions { display: flex; justify-content: space-between; align-items: center; gap: 15px; margin-top: 23px; }
        .sample-button, .analyse-button {
          min-height: 46px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 11px;
          padding: 0 17px;
          cursor: pointer;
          font-size: 8px;
          font-weight: 900;
          letter-spacing: 1.1px;
          transition: transform .2s ease, background .2s ease, border-color .2s ease;
        }
        .sample-button { border: 1px solid rgba(225,236,210,.17); background: transparent; color: #a5af99; }
        .sample-button span { color: var(--acid); font-size: 14px; }
        .sample-button:hover { border-color: rgba(201,255,85,.5); color: var(--acid); }
        .analyse-button { min-width: 190px; border: 1px solid var(--acid); background: var(--acid); color: #10140a; }
        .analyse-button:hover:not(:disabled) { transform: translateY(-3px); background: #ddff9d; }
        .analyse-button:disabled { cursor: not-allowed; opacity: .35; }
        .analyse-arrow { font-size: 15px; }
        .preview-notice {
          display: flex;
          align-items: flex-start;
          gap: 13px;
          margin-top: 24px;
          padding: 17px;
          border: 1px solid rgba(201,255,85,.32);
          background: rgba(201,255,85,.055);
          animation: rise-in .35s ease both;
        }
        .preview-icon {
          width: 19px; height: 19px;
          display: grid; place-items: center;
          border: 1px solid var(--acid);
          border-radius: 50%;
          color: var(--acid);
          font-size: 11px;
          flex: 0 0 auto;
        }
        .preview-notice strong { display: block; color: #e1ebd5; font-size: 11px; line-height: 1.5; }
        .preview-notice p { margin: 6px 0 0; color: #9ba78f; font-size: 10px; line-height: 1.7; }
        .preview-notice > button { margin-left: auto; border: 0; background: transparent; color: #a7b29a; cursor: pointer; font-size: 18px; }
        .analysis-result { display: block; border-color: rgba(201,255,85,.28); }
        .analysis-result-content { width: 100%; }
        .analysis-result-content > strong { color: var(--acid); letter-spacing: 1.5px; }
        .analysis-result-content > p { color: #c4ceb9; font-size: 12px; line-height: 1.7; }
        .analysis-indicators { margin-top: 20px; padding-top: 15px; border-top: 1px solid rgba(225,236,210,.12); }
        .analysis-indicators > strong { color: #e1ebd5; font-size: 10px; letter-spacing: 1.3px; }
        .analysis-indicator { margin-top: 12px; padding: 12px; background: rgba(255,255,255,.035); }
        .analysis-indicator b { color: #e1ebd5; font-size: 11px; }
        .analysis-indicator p, .analysis-indicators p { color: #9ba78f; font-size: 11px; line-height: 1.7; }
        .console-aside {
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          min-height: 100%;
          overflow: hidden;
          padding: 28px;
          border-left: 1px solid var(--line);
          background: radial-gradient(circle at 50% 36%, rgba(201,255,85,.08), transparent 46%), rgba(7,10,7,.28);
        }
        .aside-top, .aside-foot { display: flex; align-items: center; justify-content: space-between; }
        .aside-asterisk { color: var(--acid); font-size: 22px; }
        .aside-orbit-art { position: relative; height: 190px; display: grid; place-items: center; }
        .aside-orbit { position: absolute; border: 1px solid rgba(201,255,85,.24); border-radius: 50%; }
        .aside-orbit.orbit-one { width: 150px; height: 150px; animation: rotate 22s linear infinite; }
        .aside-orbit.orbit-two { width: 115px; height: 115px; border-style: dashed; animation: rotate-reverse 18s linear infinite; }
        .aside-orbit.orbit-three { width: 75px; height: 75px; border-color: rgba(242,240,231,.24); }
        .aside-center { width: 50px; height: 50px; display: grid; place-items: center; border-radius: 50%; background: rgba(201,255,85,.1); box-shadow: 0 0 40px rgba(201,255,85,.10); }
        .aside-copy > span { color: var(--acid); font-size: 7px; font-weight: 800; letter-spacing: 1.5px; }
        .aside-copy h3 { margin: 13px 0; color: #edf0e5; font-size: clamp(26px,2.6vw,36px); line-height: 1.03; letter-spacing: -1.7px; }
        .aside-copy p { margin: 0; color: #899382; font-size: 10px; line-height: 1.8; }
        .aside-foot { margin-top: 25px; padding-top: 15px; border-top: 1px solid var(--line); color: #687362; font-size: 7px; letter-spacing: 1.1px; }

        .intelligence-section { background: #10140f; border-top: 1px solid rgba(255,255,255,.06); border-bottom: 1px solid rgba(255,255,255,.06); }
        .intelligence-heading { align-items: end; margin-bottom: 58px; }
        .capability-grid { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 17px; }
        .capability {
          position: relative;
          display: flex;
          flex-direction: column;
          min-height: 560px;
          padding: 22px 22px 0;
          overflow: hidden;
          border: 1px solid rgba(229,238,218,.13);
          background: linear-gradient(155deg, #1a2117, #111610 65%);
          transition: transform .35s ease, border-color .35s ease, background .35s ease;
        }
        .capability:hover { transform: translateY(-8px); border-color: rgba(201,255,85,.45); background: linear-gradient(155deg,#202a19,#111610 70%); }
        .cap-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; color: #788572; font-size: 7px; font-weight: 800; letter-spacing: 1.1px; }
        .cap-symbol { color: var(--acid); font-size: 21px; }
        .cap-illustration { min-height: 205px; display: grid; place-items: center; margin: 10px -5px 16px; }
        .message-mock, .link-mock, .claim-mock {
          width: 100%;
          max-width: 310px;
          padding: 17px;
          border: 1px solid rgba(220,235,206,.17);
          background: rgba(7,11,7,.72);
          box-shadow: 0 20px 50px rgba(0,0,0,.20);
          transition: transform .45s cubic-bezier(.2,.8,.2,1);
        }
        .capability:hover .message-mock { transform: perspective(500px) rotateY(-5deg) rotateX(2deg) translateY(-4px); }
        .capability:hover .link-mock { transform: perspective(500px) rotateY(5deg) rotateX(2deg) translateY(-4px); }
        .capability:hover .claim-mock { transform: perspective(500px) rotateX(-4deg) translateY(-4px); }
        .mock-head { display: flex; align-items: center; gap: 5px; padding-bottom: 15px; border-bottom: 1px solid var(--line); }
        .mock-head i { width: 5px; height: 5px; border-radius: 50%; background: #59634f; }
        .mock-head span { margin-left: auto; color: #72806a; font-size: 7px; letter-spacing: 1px; }
        .mock-bubble { margin: 17px 0; padding: 13px; background: #1a2116; color: #d1d9c6; font-size: 10px; line-height: 1.6; }
        .mock-signal { display: flex; justify-content: space-between; gap: 8px; padding: 10px 0; border-top: 1px solid rgba(225,236,210,.10); color: #87917d; font-size: 8px; }
        .mock-signal b { color: var(--acid); font-size: 7px; letter-spacing: 1px; }
        .link-mock { padding: 20px; }
        .link-glyph { color: var(--acid); font-size: 48px; line-height: 1.1; }
        .link-address { margin: 15px 0 20px; padding: 12px; overflow-wrap: anywhere; background: #141b11; color: #c2cbb7; font-size: 9px; }
        .link-address span { color: var(--acid); }
        .link-scan-line { height: 2px; overflow: hidden; background: rgba(201,255,85,.12); }
        .link-scan-line i { display: block; width: 40%; height: 100%; background: var(--acid); box-shadow: 0 0 15px var(--acid); animation: scan-line 2.8s ease-in-out infinite alternate; }
        .link-tags { display: flex; justify-content: space-between; gap: 5px; margin-top: 18px; color: #7d8973; font-size: 6px; letter-spacing: .7px; }
        .mock-label { color: var(--acid); font-size: 7px; letter-spacing: 1.3px; }
        .claim-question { margin: 18px 0; color: #e2e8d9; font-size: 17px; line-height: 1.25; letter-spacing: -.4px; }
        .evidence-row { display: flex; align-items: center; gap: 9px; padding: 10px 0; border-top: 1px solid rgba(225,236,210,.10); color: #9ba692; font-size: 8px; }
        .evidence-row b { margin-left: auto; color: #6e7b65; font-size: 7px; }
        .evidence-row i { width: 17px; height: 17px; display: grid; place-items: center; border: 1px solid rgba(201,255,85,.3); border-radius: 50%; color: var(--acid); font-size: 10px; font-style: normal; }
        .evidence-row .evidence-minus { border-color: rgba(231,176,107,.35); color: #e7b06b; }
        .evidence-row .evidence-dot { border-color: rgba(200,207,189,.3); color: #c8cfbd; }
        .cap-content { padding: 5px 2px 20px; }
        .cap-content h3 { margin: 0 0 12px; color: #edf0e6; font-size: 24px; letter-spacing: -1px; }
        .cap-content p { min-height: 67px; margin: 0; color: #939d89; font-size: 10px; line-height: 1.8; }
        .cap-content ul { display: grid; gap: 8px; margin: 18px 0 0; padding: 0; list-style: none; }
        .cap-content li { color: #aab39e; font-size: 9px; }
        .cap-content li::before { content: "↗"; margin-right: 9px; color: var(--acid); }
        .cap-bottom { display: flex; justify-content: space-between; align-items: center; margin: auto -22px 0; padding: 16px 22px; border-top: 1px solid var(--line); color: #78836e; font-size: 7px; font-weight: 800; letter-spacing: 1.5px; }
        .cap-bottom span:last-child { color: var(--acid); font-size: 15px; transition: transform .25s ease; }
        .capability:hover .cap-bottom span:last-child { transform: translate(3px,-3px); }

        .process-section { position: relative; }
        .process-heading { margin-bottom: 75px; }
        .workflow { display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); gap: 18px; }
        .workflow-step { position: relative; padding: 24px 20px 28px; border: 1px solid rgba(230,239,216,.12); background: linear-gradient(160deg,rgba(27,34,23,.8),rgba(14,18,13,.45)); transition: border-color .3s ease, transform .3s ease; }
        .workflow-step:hover { border-color: rgba(201,255,85,.45); transform: translateY(-5px); }
        .workflow-top { display: flex; align-items: center; justify-content: space-between; color: var(--acid); font-size: 9px; letter-spacing: 1.4px; }
        .workflow-node { width: 29px; height: 29px; display: grid; place-items: center; border: 1px solid rgba(201,255,85,.35); border-radius: 50%; font-size: 12px; }
        .workflow-step h3 { margin: 43px 0 11px; color: #e8eddf; font-size: 21px; letter-spacing: -.7px; }
        .workflow-step p { min-height: 62px; margin: 0; color: #929c87; font-size: 10px; line-height: 1.8; }
        .workflow-track { height: 2px; margin-top: 27px; background: rgba(201,255,85,.12); overflow: hidden; }
        .workflow-track i { display: block; width: 45%; height: 100%; background: var(--acid); transform: translateX(-110%); animation: track-pass 3.6s ease-in-out infinite; }

        .principles-section { display: grid; grid-template-columns: minmax(0,1fr) minmax(0,1fr); align-items: center; gap: clamp(45px,8vw,120px); border-top: 1px solid rgba(255,255,255,.07); background: #11160f; }
        .principle-visual {
          position: relative;
          min-height: 510px;
          display: grid;
          place-items: center;
          overflow: hidden;
          border: 1px solid rgba(230,239,216,.15);
          background: radial-gradient(circle at center, rgba(201,255,85,.11), transparent 46%), #0c100b;
        }
        .principle-visual-grid { opacity: .4; background-size: 46px 46px; mask-image: none; }
        .principle-seal { position: relative; width: 240px; height: 240px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 13px; border: 1px solid rgba(201,255,85,.5); border-radius: 50%; color: var(--acid); box-shadow: 0 0 90px rgba(201,255,85,.08), inset 0 0 50px rgba(201,255,85,.05); }
        .principle-seal > span { font-size: 47px; font-weight: 900; letter-spacing: -5px; }
        .principle-seal small { color: #9eae8b; font-size: 7px; font-weight: 800; letter-spacing: 2px; text-align: center; line-height: 1.7; }
        .seal-ring { position: absolute; border: 1px solid rgba(201,255,85,.28); border-radius: 50%; }
        .seal-ring-a { inset: -20px; border-style: dashed; animation: rotate 35s linear infinite; }
        .seal-ring-b { inset: -45px; border-color: rgba(201,255,85,.12); animation: rotate-reverse 45s linear infinite; }
        .principle-caption { position: absolute; bottom: 22px; left: 24px; color: #66725d; font-size: 7px; font-weight: 800; letter-spacing: 1.7px; }
        .principle-copy h2 { margin-top: 25px; }
        .principle-lead { max-width: 450px; margin: 25px 0 35px; color: #9da694; font-size: 12px; line-height: 1.9; }
        .principle-list { border-top: 1px solid var(--line); }
        .principle-list > div { display: flex; gap: 20px; padding: 19px 0; border-bottom: 1px solid var(--line); }
        .principle-list > div > span { padding-top: 2px; color: var(--acid); font-size: 8px; letter-spacing: 1px; }
        .principle-list h3 { margin: 0 0 6px; color: #e5eadc; font-size: 13px; }
        .principle-list p { margin: 0; color: #889381; font-size: 10px; line-height: 1.7; }

        .closing-section {
          position: relative;
          min-height: 660px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 100px 7%;
          overflow: hidden;
          border-top: 1px solid rgba(255,255,255,.08);
          border-bottom: 1px solid rgba(255,255,255,.08);
          text-align: center;
          background: radial-gradient(ellipse at 50% 52%, rgba(167,214,73,.11), transparent 48%), #0b0d0b;
          isolation: isolate;
        }
        .closing-grid { opacity: .11; mask-image: radial-gradient(ellipse at center, black, transparent 73%); }
        .closing-overline { display: inline-flex; align-items: center; gap: 10px; color: #9aa58e; font-size: 8px; font-weight: 800; letter-spacing: 2px; }
        .closing-overline i { width: 6px; height: 6px; border-radius: 50%; background: var(--acid); box-shadow: 0 0 12px var(--acid); }
        .closing-section h2 { margin: 32px 0 21px; color: #f0efe5; font-size: clamp(65px,10.8vw,145px); line-height: .78; letter-spacing: -.095em; font-weight: 900; }
        .closing-section h2 > span { color: var(--acid); }
        .closing-section h2 em { color: transparent; -webkit-text-stroke: 1px rgba(201,255,85,.8); font-style: normal; }
        .closing-section p { margin: 12px 0 28px; color: #9ca592; font-size: 12px; }
        .closing-button { margin-top: 8px; }
        .closing-coordinate { position: absolute; right: 7%; bottom: 28px; color: #64705b; font-size: 7px; letter-spacing: 1.5px; }

        .footer {
          min-height: 100px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          padding: 22px 7.2%;
          background: #090b09;
        }
        .footer-brand { font-size: 12px; }
        .footer-brand .brand-mark { width: 28px; height: 28px; }
        .footer-tagline, .footer-copy { color: #687263; font-size: 7px; font-weight: 800; letter-spacing: 1.2px; }
        .back-top { width: 32px; height: 32px; display: grid; place-items: center; border: 1px solid rgba(201,255,85,.3); color: var(--acid); text-decoration: none; transition: background .2s ease, color .2s ease; }
        .back-top:hover { background: var(--acid); color: #10140a; }

        .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }
        @keyframes rise-in { from { opacity: 0; transform: translateY(22px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes visual-arrive { from { opacity: 0; transform: translate3d(25px,12px,0) scale(.97); } to { opacity: 1; transform: translate3d(0,0,0) scale(1); } }
        @keyframes rotate { to { transform: rotate(360deg); } }
        @keyframes rotate-reverse { to { transform: rotate(-360deg); } }
        @keyframes pulse-ring { 0% { transform: scale(.7); opacity: .8; } 100% { transform: scale(1.9); opacity: 0; } }
        @keyframes core-breathe { 0%,100% { box-shadow: 0 0 40px rgba(201,255,85,.12), inset 0 0 22px rgba(201,255,85,.06); } 50% { box-shadow: 0 0 75px rgba(201,255,85,.22), inset 0 0 34px rgba(201,255,85,.12); } }
        @keyframes sweep { 0%,100% { transform: rotate(-35deg) scaleX(.6); opacity: .25; } 50% { transform: rotate(35deg) scaleX(1); opacity: .9; } }
        @keyframes bob { 0%,100% { translate: 0 0; } 50% { translate: 0 -9px; } }
        @keyframes equalize { from { transform: scaleY(.35); opacity: .3; } to { transform: scaleY(1); opacity: .8; } }
        @keyframes scan-line { from { transform: translateX(-5%); } to { transform: translateX(160%); } }
        @keyframes track-pass { 0% { transform: translateX(-110%); } 70%,100% { transform: translateX(260%); } }

        @media (max-width: 1050px) {
          .topbar { padding: 0 5%; }
          .hero { padding-left: 5%; padding-right: 5%; }
          .hero-content { grid-template-columns: minmax(0,1fr) minmax(320px,.85fr); gap: 25px; }
          .hero h1 { font-size: clamp(62px,8vw,95px); }
          .hero-visual { padding-left: 12px; padding-right: 12px; }
          .section-pad { padding-left: 5%; padding-right: 5%; }
          .capability { padding-left: 17px; padding-right: 17px; }
          .cap-bottom { margin-left: -17px; margin-right: -17px; padding-left: 17px; padding-right: 17px; }
          .footer { padding-left: 5%; padding-right: 5%; }
        }
        @media (max-width: 800px) {
          .topbar { min-height: 76px; }
          .menu-toggle {
            width: 38px; height: 38px;
            display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px;
            border: 1px solid var(--line); background: transparent; cursor: pointer;
          }
          .menu-toggle span { width: 15px; height: 1px; background: var(--acid); }
          .nav-cta { margin-left: auto; margin-right: 12px; padding: 11px 12px; gap: 13px; font-size: 8px; }
          .navlinks {
            position: absolute;
            top: 75px; left: 0; right: 0;
            display: none;
            flex-direction: column; align-items: stretch; gap: 0;
            padding: 10px 5% 18px;
            border-bottom: 1px solid var(--line);
            background: rgba(11,13,11,.97);
            backdrop-filter: blur(18px);
          }
          .navlinks-open { display: flex; }
          .navlinks a { padding: 15px 0; border-bottom: 1px solid rgba(255,255,255,.07); }
          .hero { min-height: auto; padding-top: 140px; padding-bottom: 95px; }
          .hero-content { grid-template-columns: 1fr; max-width: 650px; }
          .hero-copy { padding: 15px 0 5px; }
          .hero h1 { font-size: clamp(76px,14vw,115px); }
          .hero-visual { justify-self: center; max-width: 560px; margin-top: 35px; }
          .scanner-stage { min-height: 360px; }
          .hero-bottom { left: 5%; right: 5%; bottom: 25px; }
          .checker-heading, .intelligence-heading, .process-heading { align-items: flex-start; flex-direction: column; gap: 20px; }
          .checker-heading, .intelligence-heading, .process-heading { margin-bottom: 36px; }
          .checker-intro, .intelligence-heading > p, .process-heading > p { max-width: 520px; }
          .console-body { grid-template-columns: 1fr; }
          .analysis-result { display: block; border-color: rgba(201,255,85,.28); }
        .analysis-result-content { width: 100%; }
        .analysis-result-content > strong { color: var(--acid); letter-spacing: 1.5px; }
        .analysis-result-content > p { color: #c4ceb9; font-size: 12px; line-height: 1.7; }
        .analysis-indicators { margin-top: 20px; padding-top: 15px; border-top: 1px solid rgba(225,236,210,.12); }
        .analysis-indicators > strong { color: #e1ebd5; font-size: 10px; letter-spacing: 1.3px; }
        .analysis-indicator { margin-top: 12px; padding: 12px; background: rgba(255,255,255,.035); }
        .analysis-indicator b { color: #e1ebd5; font-size: 11px; }
        .analysis-indicator p, .analysis-indicators p { color: #9ba78f; font-size: 11px; line-height: 1.7; }
        .console-aside { min-height: auto; border-left: 0; border-top: 1px solid var(--line); }
          .aside-orbit-art { height: 155px; }
          .aside-copy h3 br { display: none; }
          .capability-grid { grid-template-columns: 1fr; max-width: 560px; margin: 0 auto; }
          .capability { min-height: auto; }
          .cap-illustration { min-height: 190px; }
          .cap-content p { min-height: auto; }
          .cap-content { padding-bottom: 25px; }
          .workflow { grid-template-columns: repeat(2,minmax(0,1fr)); }
          .principles-section { grid-template-columns: 1fr; }
          .principle-visual { min-height: 420px; }
          .footer { flex-wrap: wrap; }
        }
        @media (max-width: 520px) {
          .topbar { padding: 0 5%; }
          .brand { font-size: 12px; letter-spacing: 2px; gap: 8px; }
          .brand-mark { width: 30px; height: 30px; }
          .nav-cta { padding: 10px 9px; font-size: 7px; letter-spacing: .8px; gap: 8px; }
          .hero { padding: 125px 5% 85px; }
          .hero h1 { margin-top: 25px; font-size: clamp(59px,15vw,80px); letter-spacing: -.09em; }
          .hero-eyebrow { flex-wrap: wrap; font-size: 7px; letter-spacing: 1.5px; }
          .hero-description { max-width: 350px; font-size: 12px; }
          .hero-actions { align-items: flex-start; flex-direction: column; gap: 20px; }
          .hero-footnote { margin-top: 38px; font-size: 7px; line-height: 1.7; }
          .hero-visual { margin-top: 24px; padding: 12px 10px 0; }
          .scanner-stage { min-height: 300px; }
          .ring-outer { width: 265px; height: 265px; }
          .ring-mid { width: 215px; height: 215px; }
          .ring-inner { width: 150px; height: 150px; }
          .scanner-orbit { width: 240px; height: 115px; }
          .scanner-core { width: 88px; height: 88px; }
          .float-label { font-size: 6px; padding: 7px 8px; }
          .label-top { right: 0; }
          .label-bottom { left: 0; }
          .visual-readout { gap: 9px; }
          .readout-code { display: none; }
          .hero-bottom { font-size: 7px; gap: 8px; }
          .hero-bottom-line { width: 25px; }
          .hero-bottom > span:nth-child(3) { display: none; }
          .signal-strip { gap: 10px 15px; font-size: 7px; letter-spacing: 1px; }
          .signal-strip b { font-size: 9px; }
          .section-pad { padding: 82px 5%; }
          .checker-heading h2, .intelligence-heading h2, .process-heading h2, .principle-copy h2 { font-size: clamp(41px,11vw,58px); }
          .console-top, .console-bottom { padding: 0 13px; font-size: 6px; }
          .console-id { gap: 7px; font-size: 7px; }
          .console-id .brand-mark { width: 23px; height: 23px; }
          .console-status { font-size: 6px; }
          .console-main { padding: 22px 14px; }
          .console-label-row { align-items: flex-start; flex-direction: column; gap: 8px; }
          .mode-tabs { grid-template-columns: repeat(2,minmax(0,1fr)); }
          .mode-tab { min-height: 65px; border-bottom: 1px solid rgba(225,236,210,.11); }
          .mode-tab:nth-child(2) { border-right: 0; }
          .mode-tab:nth-child(3), .mode-tab:nth-child(4) { border-bottom: 0; }
          .mode-name { font-size: 10px; }
          .input-heading { align-items: flex-start; flex-direction: column; gap: 8px; }
          .textarea-wrap textarea { min-height: 145px; padding: 16px 15px 33px; font-size: 12px; }
          .form-meta { font-size: 6px; letter-spacing: .7px; }
          .console-actions { align-items: stretch; flex-direction: column; }
          .sample-button, .analyse-button { width: 100%; }
          .analysis-result { display: block; border-color: rgba(201,255,85,.28); }
        .analysis-result-content { width: 100%; }
        .analysis-result-content > strong { color: var(--acid); letter-spacing: 1.5px; }
        .analysis-result-content > p { color: #c4ceb9; font-size: 12px; line-height: 1.7; }
        .analysis-indicators { margin-top: 20px; padding-top: 15px; border-top: 1px solid rgba(225,236,210,.12); }
        .analysis-indicators > strong { color: #e1ebd5; font-size: 10px; letter-spacing: 1.3px; }
        .analysis-indicator { margin-top: 12px; padding: 12px; background: rgba(255,255,255,.035); }
        .analysis-indicator b { color: #e1ebd5; font-size: 11px; }
        .analysis-indicator p, .analysis-indicators p { color: #9ba78f; font-size: 11px; line-height: 1.7; }
        .console-aside { padding: 20px; }
          .aside-copy h3 { font-size: 30px; }
          .console-bottom span:nth-child(2) { display: none; }
          .capability { padding-top: 17px; }
          .cap-illustration { min-height: 175px; }
          .workflow { grid-template-columns: 1fr; }
          .workflow-step { padding: 20px; }
          .workflow-step h3 { margin-top: 25px; }
          .workflow-step p { min-height: auto; }
          .principle-visual { min-height: 340px; }
          .principle-seal { width: 185px; height: 185px; }
          .closing-section { min-height: 570px; padding: 80px 5%; }
          .closing-section h2 { font-size: clamp(64px,17vw,92px); }
          .closing-overline { font-size: 6px; letter-spacing: 1px; }
          .closing-coordinate { right: 5%; font-size: 6px; }
          .footer { justify-content: center; text-align: center; padding: 25px 5%; }
          .footer-brand { width: 100%; justify-content: center; }
          .footer-tagline { display: none; }
          .footer-copy { font-size: 6px; }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            scroll-behavior: auto !important;
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>
    </main>
  );
}

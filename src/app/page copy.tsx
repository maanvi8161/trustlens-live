
"use client";

import { useState } from "react";

const features = [
  {
    number: "01",
    title: "Message intelligence",
    description: "Uncover suspicious language, manipulation patterns and potential scam indicators.",
    icon: "✳",
  },
  {
    number: "02",
    title: "Link intelligence",
    description: "Examine URLs, domain patterns and available threat intelligence.",
    icon: "↗",
  },
  {
    number: "03",
    title: "Claim verification",
    description: "Explore claims against available evidence and independent sources.",
    icon: "◈",
  },
];

export default function Home() {
  const [input, setInput] = useState("");
  const [demo, setDemo] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!input.trim()) return;
    setDemo(true);
  }

  return (
    <main className="trustlens">
      <style jsx global>{`
        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body { margin: 0; }

        .trustlens {
          --ink: #f8f7ff;
          --muted: #b8b5d3;
          --violet: #7664ff;
          --line: rgba(255,255,255,.13);
          background: #080817;
          color: var(--ink);
          font-family: Arial, Helvetica, sans-serif;
          overflow: hidden;
        }

        .topbar {
          position: absolute;
          top: 0; left: 0; right: 0;
          z-index: 20;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 26px 7%;
          border-bottom: 1px solid rgba(255,255,255,.12);
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 19px;
          font-weight: 800;
          letter-spacing: 3px;
        }

        .brand-mark {
          display: grid;
          place-items: center;
          width: 34px; height: 34px;
          border: 1px solid rgba(255,255,255,.6);
          border-radius: 11px;
          background: linear-gradient(135deg,#9d8bff,#4936d8);
          box-shadow: 0 0 25px #7963ff55;
        }

        .navlinks {
          display: flex;
          align-items: center;
          gap: 34px;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 1.5px;
          text-transform: uppercase;
        }

        .navlinks a {
          color: #e2dfff;
          text-decoration: none;
          transition: color .25s;
        }
        .navlinks a:hover { color: #a99cff; }

        .nav-cta {
          padding: 12px 19px;
          border: 1px solid rgba(255,255,255,.45);
          border-radius: 30px;
          color: white;
          text-decoration: none;
          font-size: 11px;
          letter-spacing: 1px;
          transition: .3s;
        }
        .nav-cta:hover {
          background: white;
          color: #29205d;
          transform: translateY(-2px);
        }

        .hero {
          position: relative;
          min-height: 790px;
          display: flex;
          align-items: center;
          padding: 150px 7% 100px;
          isolation: isolate;
          background:
            radial-gradient(ellipse at 75% 40%,#6250dd 0%,transparent 38%),
            radial-gradient(ellipse at 20% 100%,#35217e 0%,transparent 50%),
            linear-gradient(120deg,#17134a,#3730a4 55%,#5143ce);
        }

        .hero::before {
          content: "";
          position: absolute;
          inset: 0;
          z-index: -1;
          opacity: .17;
          background-image: radial-gradient(#fff 0.7px,transparent .7px);
          background-size: 23px 23px;
          mask-image: linear-gradient(to bottom,black,transparent 85%);
        }

        .hero-content {
          position: relative;
          z-index: 5;
          width: 100%;
          max-width: 1100px;
          margin: auto;
        }

        .eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 30px;
          color: #d7d1ff;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 3px;
          animation: reveal .9s both;
        }

        .eyebrow-dot {
          width: 7px; height: 7px;
          border-radius: 50%;
          background: #a8ffdf;
          box-shadow: 0 0 15px #a8ffdf;
        }

        .hero h1 {
          max-width: 900px;
          margin: 0;
          font-size: clamp(64px,10vw,138px);
          font-weight: 900;
          letter-spacing: -.085em;
          line-height: .88;
          animation: reveal 1s .1s both;
        }

        .hero h1 span {
          display: block;
          color: #c6bdff;
        }

        .hero-description {
          max-width: 490px;
          margin-top: 35px;
          color: #e0dcff;
          font-size: 16px;
          line-height: 1.9;
          animation: reveal 1s .25s both;
        }

        .hero-actions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 24px;
          margin-top: 36px;
          animation: reveal 1s .4s both;
        }

        .primary-btn {
          display: inline-flex;
          align-items: center;
          gap: 17px;
          padding: 16px 24px;
          border-radius: 40px;
          background: #fff;
          color: #27205f;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1px;
          text-decoration: none;
          transition: .3s;
          box-shadow: 0 12px 40px #130b4c55;
        }
        .primary-btn:hover {
          transform: translateY(-4px);
          box-shadow: 0 18px 50px #130b4c88;
        }

        .text-link {
          color: white;
          font-size: 12px;
          text-decoration: none;
          letter-spacing: 1px;
        }

        .orb {
          position: absolute;
          z-index: -1;
          border-radius: 50%;
          pointer-events: none;
          background:
            radial-gradient(circle at 30% 23%,#e4dcff 0%,#a99bff 9%,#6554e8 38%,#30217d 72%,#171044 100%);
          box-shadow:
            inset -18px -20px 35px #17104488,
            inset 10px 10px 25px #ffffff55,
            0 30px 90px #0c073b66;
          animation: float 8s ease-in-out infinite;
        }

        .orb-one {
          width: 230px; height: 230px;
          right: 13%; top: 17%;
        }

        .orb-two {
          width: 115px; height: 115px;
          right: 8%; bottom: 16%;
          animation-delay: -3s;
        }

        .orb-three {
          width: 72px; height: 72px;
          right: 34%; top: 14%;
          animation-delay: -5s;
        }

        .ribbon {
          position: absolute;
          z-index: -1;
          right: 5%;
          top: 34%;
          width: 390px;
          height: 190px;
          border: 2px solid rgba(255,255,255,.45);
          border-left-color: transparent;
          border-radius: 50%;
          transform: rotate(-32deg);
          filter: drop-shadow(0 0 12px #b9adff88);
          animation: ribbonFloat 10s ease-in-out infinite;
        }

        .hero-caption {
          position: absolute;
          right: 7%;
          bottom: 45px;
          color: #e1ddff99;
          font-size: 10px;
          letter-spacing: 3px;
        }

        .section {
          padding: 115px 7%;
        }

        .section-label {
          color: #9d8cff;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 3px;
          text-transform: uppercase;
        }

        .section-heading {
          margin: 20px 0;
          font-size: clamp(36px,5vw,64px);
          font-weight: 800;
          letter-spacing: -.055em;
          line-height: 1.05;
        }

        .section-copy {
          max-width: 550px;
          color: #aaa9c1;
          font-size: 15px;
          line-height: 1.9;
        }

        .checker-section {
          background:
            radial-gradient(ellipse at 50% 0%,#31216d55,transparent 55%),
            #0b0a1d;
        }

        .checker {
          max-width: 950px;
          margin: 0 auto;
          padding: 38px;
          border: 1px solid rgba(174,157,255,.22);
          border-radius: 25px;
          background: linear-gradient(145deg,#17142e,#100f21);
          box-shadow: 0 35px 100px #0006;
        }

        .checker textarea {
          width: 100%;
          min-height: 145px;
          margin-top: 25px;
          padding: 22px;
          border: 1px solid #ffffff19;
          border-radius: 15px;
          outline: none;
          resize: vertical;
          background: #0b0a1b;
          color: white;
          font: inherit;
          font-size: 14px;
          line-height: 1.7;
          transition: border .3s;
        }
        .checker textarea:focus { border-color: #8975ff; }
        .checker textarea::placeholder { color: #77748f; }

        .checker-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 20px;
          margin-top: 20px;
        }

        .checker-bottom p {
          color: #89869f;
          font-size: 11px;
          line-height: 1.6;
        }

        .analyse-btn {
          padding: 15px 24px;
          border: 0;
          border-radius: 12px;
          background: linear-gradient(110deg,#7965ff,#5543d5);
          color: white;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1px;
          cursor: pointer;
          transition: .3s;
        }
        .analyse-btn:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 30px #6754ff55;
        }
        .analyse-btn:disabled { opacity: .4; cursor: not-allowed; }

        .demo-result {
          margin-top: 24px;
          padding: 20px;
          border: 1px solid #f6c66b55;
          border-radius: 14px;
          background: #f6c66b0c;
          color: #e9d9b8;
          font-size: 13px;
          line-height: 1.8;
          overflow-wrap: anywhere;
        }

        .feature-grid {
          display: grid;
          grid-template-columns: repeat(3,minmax(0,1fr));
          gap: 20px;
          margin-top: 55px;
        }

        .feature-card {
          position: relative;
          padding: 35px 30px;
          min-height: 280px;
          border: 1px solid #ffffff13;
          border-radius: 20px;
          background: linear-gradient(145deg,#17152d,#0e0d1d);
          transition: transform .4s,border-color .4s,background .4s;
        }
        .feature-card:hover {
          transform: translateY(-9px);
          border-color: #8d7cff77;
          background: linear-gradient(145deg,#211b48,#121026);
        }

        .feature-icon {
          display: grid;
          place-items: center;
          width: 52px; height: 52px;
          border: 1px solid #9380ff55;
          border-radius: 15px;
          background: #806bff18;
          color: #b4a6ff;
          font-size: 25px;
        }

        .feature-number {
          position: absolute;
          top: 40px; right: 30px;
          color: #ffffff40;
          font-size: 12px;
          letter-spacing: 2px;
        }

        .feature-card h3 {
          margin: 34px 0 13px;
          font-size: 19px;
        }
        .feature-card p {
          color: #aaa7c0;
          font-size: 13px;
          line-height: 1.9;
        }

        .process {
          background: #111027;
        }

        .process-grid {
          display: grid;
          grid-template-columns: repeat(4,minmax(0,1fr));
          gap: 30px;
          margin-top: 55px;
        }

        .process-item {
          border-top: 1px solid #8271ff55;
          padding-top: 25px;
        }
        .process-item span {
          color: #9b88ff;
          font-size: 12px;
          letter-spacing: 2px;
        }
        .process-item h3 {
          margin: 20px 0 10px;
          font-size: 20px;
        }
        .process-item p {
          color: #aaa7c0;
          font-size: 13px;
          line-height: 1.8;
        }

        .closing {
          position: relative;
          margin: 0 7% 100px;
          padding: 85px 30px;
          overflow: hidden;
          border: 1px solid #9381ff44;
          border-radius: 28px;
          text-align: center;
          background:
            radial-gradient(ellipse at 50% 100%,#5743cf66,transparent 60%),
            linear-gradient(120deg,#1a1642,#17132f);
        }
        .closing h2 {
          font-size: clamp(35px,5vw,60px);
          letter-spacing: -.05em;
        }
        .closing p {
          max-width: 550px;
          margin: 20px auto 30px;
          color: #b7b3d0;
          font-size: 14px;
          line-height: 1.9;
        }

        .footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          padding: 35px 7%;
          border-top: 1px solid #ffffff15;
          color: #89869f;
          font-size: 11px;
          letter-spacing: 1px;
        }

        @keyframes float {
          0%,100% { transform: translate3d(0,0,0); }
          50% { transform: translate3d(0,-22px,0); }
        }
        @keyframes ribbonFloat {
          0%,100% { transform: rotate(-32deg) translateY(0); }
          50% { transform: rotate(-28deg) translateY(-16px); }
        }
        @keyframes reveal {
          from { opacity: 0; transform: translateY(25px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @media(max-width:800px) {
          .hero { min-height: 700px; }
          .orb-one { width: 150px; height: 150px; right: 5%; top: 18%; opacity: .65; }
          .orb-two { width: 75px; height: 75px; }
          .ribbon { right: -20%; width: 280px; opacity: .6; }
          .feature-grid { grid-template-columns: 1fr; }
          .process-grid { grid-template-columns: repeat(2,1fr); }
          .navlinks { display: none; }
        }

        @media(max-width:520px) {
          .topbar { padding: 20px 6%; }
          .brand { font-size: 15px; }
          .nav-cta { padding: 10px 12px; font-size: 9px; }
          .hero { min-height: 690px; padding: 145px 6% 100px; }
          .hero h1 { font-size: clamp(59px,15vw,85px); }
          .hero-description { max-width: 330px; font-size: 14px; }
          .orb-one { right: -35px; top: 12%; }
          .orb-three { right: 15%; }
          .hero-caption { right: 6%; font-size: 8px; }
          .section { padding: 85px 6%; }
          .checker { padding: 22px; }
          .process-grid { grid-template-columns: 1fr 1fr; gap: 25px 16px; }
          .closing { margin: 0 6% 65px; padding: 65px 20px; }
          .footer { flex-direction: column; text-align: center; }
        }

        @media(prefers-reduced-motion:reduce) {
          *,*::before,*::after {
            scroll-behavior: auto !important;
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .01ms !important;
          }
        }/* TRUSTLENS PREMIUM LOWER SECTIONS */

.experience,
.capabilities,
.journey,
.principles,
.final-stage {
  position: relative;
  padding: 120px 8%;
  overflow: hidden;
}

.section-heading {
  max-width: 760px;
  margin: 0 auto 65px;
  text-align: center;
}

.eyebrow,
.cap-number,
.visual-label {
  font-size: 10px;
  letter-spacing: 3px;
  font-weight: 800;
  color: #8b83ff;
}

.section-heading h2,
.principles-copy h2 {
  font-size: clamp(42px, 6vw, 76px);
  line-height: 1.02;
  letter-spacing: -4px;
  margin: 24px 0;
  font-weight: 800;
}

.section-heading h2 span,
.principles-copy h2 span,
.final-stage h2 span {
  background: linear-gradient(100deg, #9b91ff, #54d7ff);
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
}

.section-heading p,
.principles-copy p {
  color: #9698b4;
  font-size: 16px;
  line-height: 1.8;
}

.studio {
  max-width: 1050px;
  margin: auto;
  border: 1px solid rgba(151, 139, 255, .2);
  border-radius: 28px;
  background: linear-gradient(145deg, #15152e, #0d1020);
  box-shadow: 0 35px 100px rgba(0,0,0,.35);
  overflow: hidden;
}

.studio-top {
  padding: 22px 28px;
  display: flex;
  justify-content: space-between;
  border-bottom: 1px solid rgba(255,255,255,.08);
  color: #a4a5c2;
  font-size: 10px;
  letter-spacing: 2px;
}

.studio-status {
  color: #6ee7b7;
}

.studio-art {
  height: 260px;
  display: grid;
  place-items: center;
  position: relative;
  overflow: hidden;
  background: radial-gradient(circle, rgba(101,88,255,.2), transparent 55%);
}

.lens-core {
  width: 110px;
  height: 110px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: linear-gradient(145deg,#7165ff,#24245c);
  color: white;
  font-size: 30px;
  font-weight: 900;
  box-shadow: 0 0 80px rgba(117,99,255,.7);
  animation: lensPulse 4s ease-in-out infinite;
}

.orbit {
  position: absolute;
  width: 210px;
  height: 210px;
  border: 1px solid rgba(147,132,255,.35);
  border-radius: 50%;
  animation: orbitSpin 16s linear infinite;
}

.orbit-b {
  width: 290px;
  height: 140px;
  transform: rotate(55deg);
  border-color: rgba(74,210,255,.3);
}

.orbit-c {
  width: 350px;
  height: 180px;
  transform: rotate(-40deg);
  border-color: rgba(147,132,255,.18);
}

.floating-chip {
  position: absolute;
  padding: 10px 14px;
  border: 1px solid rgba(255,255,255,.14);
  border-radius: 30px;
  background: rgba(20,20,48,.9);
  color: #c6c3ff;
  font-size: 9px;
  letter-spacing: 1.5px;
  animation: floatChip 5s ease-in-out infinite;
}

.chip-one { left: 13%; top: 25%; }
.chip-two { right: 13%; bottom: 24%; animation-delay: 1.5s; }

.input-stage {
  padding: 40px;
  border-top: 1px solid rgba(255,255,255,.08);
}

.input-stage h3 {
  font-size: 27px;
  margin: 15px 0 25px;
}

.input-stage textarea {
  width: 100%;
  resize: vertical;
  min-height: 120px;
  padding: 20px;
  border: 1px solid rgba(155,145,255,.25);
  border-radius: 16px;
  background: #090d1b;
  color: white;
  font: inherit;
  outline: none;
}

.input-stage textarea:focus {
  border-color: #8b83ff;
  box-shadow: 0 0 0 3px rgba(139,131,255,.12);
}

.form-footer,
.demo-options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  flex-wrap: wrap;
  margin-top: 18px;
}

.form-footer > span,
.demo-options > span {
  color: #888ba8;
  font-size: 11px;
}

.form-footer button {
  padding: 14px 22px;
  border: 0;
  border-radius: 30px;
  background: linear-gradient(100deg,#786aff,#4d9fff);
  color: white;
  font-weight: 700;
  cursor: pointer;
}

.demo-options {
  justify-content: flex-start;
  margin-top: 30px;
}

.demo-options button {
  background: transparent;
  border: 1px solid rgba(255,255,255,.13);
  border-radius: 20px;
  color: #c6c6e0;
  padding: 9px 13px;
  cursor: pointer;
  font-size: 11px;
}

.cap-row {
  max-width: 1100px;
  margin: 100px auto;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 70px;
  align-items: center;
}

.cap-row.reverse .cap-copy { order: 2; }
.cap-row.reverse .link-visual { order: 1; }

.cap-copy h3 {
  font-size: clamp(32px,4vw,48px);
  letter-spacing: -2px;
  margin: 22px 0;
}

.cap-copy p {
  color: #9698b4;
  line-height: 1.9;
  max-width: 420px;
}

.cap-tag {
  display: inline-block;
  margin-top: 25px;
  color: #8b83ff;
  font-size: 9px;
  letter-spacing: 1.5px;
}

.message-visual,
.link-visual,
.claim-visual {
  min-height: 330px;
  display: grid;
  place-items: center;
  border: 1px solid rgba(151,139,255,.16);
  border-radius: 25px;
  background: radial-gradient(circle at center,rgba(101,88,255,.15),#111225 70%);
  padding: 25px;
}

.visual-window,
.link-card,
.claim-card {
  width: 100%;
  max-width: 390px;
  padding: 22px;
  border: 1px solid rgba(255,255,255,.12);
  border-radius: 18px;
  background: rgba(12,15,32,.92);
  box-shadow: 0 25px 70px rgba(0,0,0,.25);
}

.window-bar {
  display: flex;
  gap: 6px;
  margin-bottom: 25px;
}

.window-bar span {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #7770ff;
}

.message-window h4 {
  font-size: 19px;
  margin: 18px 0 8px;
}

.message-window p {
  color: #9294af;
  line-height: 1.6;
  font-size: 13px;
}

.signal-line,
.claim-source {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding: 15px 0;
  border-bottom: 1px solid rgba(255,255,255,.08);
  font-size: 11px;
  color: #aaaac4;
}

.signal-line b,
.claim-source b {
  color: #a79eff;
  font-size: 9px;
  letter-spacing: 1px;
}

.url-symbol {
  font-size: 50px;
  color: #8b83ff;
  margin: 20px 0;
}

.url-line {
  padding: 15px;
  border-radius: 10px;
  background: #080c19;
  color: #b7b4ff;
  font-size: 12px;
  overflow-wrap: anywhere;
}

.url-divider {
  height: 1px;
  background: rgba(255,255,255,.1);
  margin: 20px 0 5px;
}

.claim-quote {
  font-size: 21px;
  line-height: 1.5;
  margin: 25px 0;
}

.claim-footer {
  margin-top: 20px;
  color: #8b83ff;
  font-size: 10px;
  letter-spacing: 2px;
}

.journey-track {
  max-width: 1100px;
  margin: auto;
  display: grid;
  grid-template-columns: repeat(4,1fr);
  gap: 25px;
}

.journey-step {
  padding: 25px;
  border-top: 1px solid rgba(139,131,255,.5);
  background: linear-gradient(180deg,rgba(110,96,255,.08),transparent);
}

.journey-index {
  color: #8b83ff;
  font-size: 12px;
  letter-spacing: 2px;
}

.journey-step h3 {
  font-size: 23px;
  margin: 25px 0 10px;
}

.journey-step p {
  color: #9698b4;
  font-size: 13px;
  line-height: 1.8;
}

.principles {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 80px;
  align-items: center;
  background: #101225;
}

.principle-symbol {
  font-size: 75px;
  color: #8b83ff;
  margin-bottom: 20px;
  animation: orbitSpin 25s linear infinite;
  width: fit-content;
}

.principle-item {
  display: flex;
  gap: 25px;
  padding: 22px 0;
  border-bottom: 1px solid rgba(255,255,255,.1);
}

.principle-item > span {
  color: #8b83ff;
  font-size: 12px;
}

.principle-item h3 {
  margin: 0 0 8px;
}

.principle-item p {
  margin: 0;
  color: #9698b4;
  font-size: 13px;
}

.final-stage {
  text-align: center;
  background: radial-gradient(ellipse at center,rgba(102,85,255,.2),transparent 65%);
}

.final-stage h2 {
  font-size: clamp(65px,11vw,130px);
  line-height: .92;
  letter-spacing: -8px;
  margin: 35px 0;
}

.final-stage p {
  color: #a1a2bd;
  margin-bottom: 35px;
}

.final-cta {
  display: inline-flex;
  gap: 20px;
  padding: 16px 25px;
  border-radius: 30px;
  color: white;
  text-decoration: none;
  background: linear-gradient(100deg,#786aff,#4d9fff);
  font-weight: 700;
}

.premium-footer {
  padding: 35px 8%;
  border-top: 1px solid rgba(255,255,255,.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
  color: #9294af;
  font-size: 10px;
  letter-spacing: 1px;
}

.footer-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  color: white;
  font-weight: 800;
  font-size: 15px;
}

.brand-mark {
  padding: 9px;
  border-radius: 9px;
  background: #7568ff;
  color: white;
}

@keyframes orbitSpin {
  to { transform: rotate(360deg); }
}

@keyframes lensPulse {
  0%,100% { transform: scale(1); }
  50% { transform: scale(1.08); }
}

@keyframes floatChip {
  0%,100% { transform: translateY(0); }
  50% { transform: translateY(-12px); }
}

@media(max-width:750px) {
  .experience,
  .capabilities,
  .journey,
  .principles,
  .final-stage {
    padding: 75px 6%;
  }

  .section-heading h2,
  .principles-copy h2 {
    letter-spacing: -2px;
  }

  .cap-row,
  .principles {
    grid-template-columns: 1fr;
    gap: 35px;
    margin: 65px auto;
  }

  .cap-row.reverse .cap-copy,
  .cap-row.reverse .link-visual {
    order: initial;
  }

  .journey-track {
    grid-template-columns: 1fr 1fr;
  }

  .input-stage {
    padding: 25px;
  }

  .final-stage h2 {
    letter-spacing: -4px;
  }
}

@media(max-width:480px) {
  .journey-track {
    grid-template-columns: 1fr;
  }

  .studio-top {
    font-size: 8px;
    padding: 16px;
  }

  .form-footer {
    align-items: flex-start;
    flex-direction: column;
  }
}
      `}</style>

      <header className="topbar">
        <a href="#" className="brand" style={{ textDecoration: "none", color: "white" }}>
          <span className="brand-mark">T</span>
          TRUSTLENS
        </a>
        <nav className="navlinks">
          <a href="#features">Intelligence</a>
          <a href="#process">Our process</a>
          <a href="#about">About</a>
        </nav>
        <a href="#checker" className="nav-cta">START VERIFYING ↗</a>
      </header>

      <section className="hero">
        <div className="orb orb-one" />
        <div className="orb orb-two" />
        <div className="orb orb-three" />
        <div className="ribbon" />

        <div className="hero-content">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            A NEW STANDARD OF DIGITAL TRUST
          </div>

          <h1>
            DON'T JUST
            <span>BELIEVE.</span>
            VERIFY.
          </h1>

          <p className="hero-description">
            The internet moves fast. So should your ability to question it.
            Investigate suspicious messages, links and claims with
            evidence-focused digital intelligence.
          </p>

          <div className="hero-actions">
            <a href="#checker" className="primary-btn">
              VERIFY SOMETHING <span>↗</span>
            </a>
            <a href="#features" className="text-link">DISCOVER TRUSTLENS ↓</a>
          </div>
        </div>
        <div className="hero-caption">INTELLIGENCE · CLARITY · TRUST</div>
      </section>

      <section id="checker" className="section experience">
  <div className="section-heading">
    <span className="eyebrow">THE TRUSTLENS EXPERIENCE</span>
    <h2>
      Don't guess.
      <br />
      <span>Investigate.</span>
    </h2>
    <p>
      One place to examine suspicious messages, links and claims.
      Understand the signals before you decide what to trust.
    </p>
  </div>

  <div className="studio">
    <div className="studio-top">
      <span>TRUSTLENS / INVESTIGATION STUDIO</span>
      <span className="studio-status">● SYSTEM READY</span>
    </div>

    <div className="studio-art">
      <div className="orbit orbit-a" />
      <div className="orbit orbit-b" />
      <div className="orbit orbit-c" />
      <div className="lens-core">
        <span>TL</span>
      </div>
      <div className="floating-chip chip-one">SIGNAL DETECTED</div>
      <div className="floating-chip chip-two">EVIDENCE FIRST</div>
    </div>

    <div className="input-stage">
      <span className="eyebrow">START AN INVESTIGATION</span>
      <h3>What would you like to verify?</h3>

      <form onSubmit={handleSubmit}>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste a suspicious message, website link, news claim..."
          rows={4}
        />

        <div className="form-footer">
          <span>Private by design. No permanent report storage.</span>
          <button type="submit">
            Analyse now <span>↗</span>
          </button>
        </div>
      </form>

      <div className="demo-options">
        <span>TRY AN EXAMPLE</span>
        <button
          type="button"
          onClick={() => {
            setInput("Congratulations! You have won a ₹50,000 prize. Click this link immediately to claim your reward.");
            setDemo(true);
          }}
        >
          Suspicious message ↗
        </button>
        <button
          type="button"
          onClick={() => {
            setInput("https://example.com");
            setDemo(true);
          }}
        >
          Website link ↗
        </button>
        <button
          type="button"
          onClick={() => {
            setInput("A viral post claims that drinking a particular household mixture can cure every illness.");
            setDemo(true);
          }}
        >
          News / claim ↗
        </button>
      </div>
    </div>
  </div>
</section>

<section className="section capabilities">
  <div className="section-heading">
    <span className="eyebrow">THREE LAYERS OF VERIFICATION</span>
    <h2>Different threats.
      <br />
      <span>One intelligent system.</span>
    </h2>
    <p>TrustLens examines the details that are easy to overlook.</p>
  </div>

  <div className="cap-row">
    <div className="cap-copy">
      <span className="cap-number">01 / MESSAGE INTELLIGENCE</span>
      <h3>Read between the lines.</h3>
      <p>
        Examine suspicious messages for urgency, manipulation,
        impersonation and unusual requests.
      </p>
      <span className="cap-tag">PATTERN DETECTION · LANGUAGE ANALYSIS</span>
    </div>

    <div className="message-visual">
      <div className="visual-window">
        <div className="window-bar">
          <span />
          <span />
          <span />
        </div>
        <div className="message-window">
          <span className="visual-label">MESSAGE SCAN</span>
          <h4>You've been selected!</h4>
          <p>Your reward is waiting. Verify your account immediately.</p>
          <div className="signal-line">
            <span>Urgency language</span>
            <b>DETECTED</b>
          </div>
          <div className="signal-line">
            <span>Unusual request</span>
            <b>REVIEW</b>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div className="cap-row reverse">
    <div className="cap-copy">
      <span className="cap-number">02 / LINK INTELLIGENCE</span>
      <h3>Look beyond the URL.</h3>
      <p>
        Examine domain patterns, suspicious structures and available
        threat-intelligence signals before you trust a website.
      </p>
      <span className="cap-tag">DOMAIN ANALYSIS · THREAT INTELLIGENCE</span>
    </div>

    <div className="link-visual">
      <div className="link-card">
        <span className="visual-label">URL INSPECTION</span>
        <div className="url-symbol">↗</div>
        <div className="url-line">website-address.example</div>
        <div className="url-divider" />
        <div className="signal-line">
          <span>Domain structure</span>
          <b>CHECKED</b>
        </div>
        <div className="signal-line">
          <span>Threat database</span>
          <b>LOOKUP</b>
        </div>
      </div>
    </div>
  </div>

  <div className="cap-row">
    <div className="cap-copy">
      <span className="cap-number">03 / CLAIM INTELLIGENCE</span>
      <h3>Evidence over virality.</h3>
      <p>
        Break down claims, find relevant fact-checking evidence
        and distinguish verified information from uncertainty.
      </p>
      <span className="cap-tag">SOURCE REVIEW · EVIDENCE COMPARISON</span>
    </div>

    <div className="claim-visual">
      <div className="claim-card">
        <span className="visual-label">CLAIM ANALYSIS</span>
        <div className="claim-quote">
          "Is this information actually supported?"
        </div>
        <div className="claim-source">
          <span>Source A</span>
          <b>SUPPORTING EVIDENCE</b>
        </div>
        <div className="claim-source">
          <span>Source B</span>
          <b>CONTRADICTING EVIDENCE</b>
        </div>
        <div className="claim-footer">CONTEXT MATTERS.</div>
      </div>
    </div>
  </div>
</section>

<section className="section journey">
  <div className="section-heading">
    <span className="eyebrow">BEHIND THE ANALYSIS</span>
    <h2>From uncertainty
      <br />
      <span>to understanding.</span>
    </h2>
    <p>Every investigation follows a structured process.</p>
  </div>

  <div className="journey-track">
    <div className="journey-step">
      <span className="journey-index">01</span>
      <h3>Input</h3>
      <p>Submit a message, URL, screenshot or claim.</p>
    </div>
    <div className="journey-step">
      <span className="journey-index">02</span>
      <h3>Inspect</h3>
      <p>Extract relevant signals and identify suspicious patterns.</p>
    </div>
    <div className="journey-step">
      <span className="journey-index">03</span>
      <h3>Verify</h3>
      <p>Compare available evidence and external threat information.</p>
    </div>
    <div className="journey-step">
      <span className="journey-index">04</span>
      <h3>Understand</h3>
      <p>Receive a risk assessment, explanation and safe next steps.</p>
    </div>
  </div>
</section>

<section className="section principles">
  <div className="principles-copy">
    <span className="eyebrow">OUR PRINCIPLES</span>
    <h2>Trust is earned.
      <br />
      <span>Not assumed.</span>
    </h2>
    <p>
      An intelligent system should explain its conclusions,
      acknowledge uncertainty and show the evidence behind its findings.
    </p>
  </div>

  <div className="principles-art">
    <div className="principle-symbol">✳</div>
    <div className="principle-item">
      <span>01</span>
      <div>
        <h3>Evidence first</h3>
        <p>Every conclusion should have a reason.</p>
      </div>
    </div>
    <div className="principle-item">
      <span>02</span>
      <div>
        <h3>Honest uncertainty</h3>
        <p>We show what could and couldn't be verified.</p>
      </div>
    </div>
    <div className="principle-item">
      <span>03</span>
      <div>
        <h3>User control</h3>
        <p>You decide what to do with the information.</p>
      </div>
    </div>
  </div>
</section>

<section className="section final-stage">
  <div className="final-glow" />
  <span className="eyebrow">THE INTERNET NEEDS BETTER QUESTIONS</span>
  <h2>Pause.
    <br />
    Question.
    <br />
    <span>Verify.</span>
  </h2>
  <p>Make your next click an informed one.</p>
  <a href="#checker" className="final-cta">
    Start verifying <span>↗</span>
  </a>
</section>

<footer className="premium-footer">
  <div className="footer-brand">
    <span className="brand-mark">TL</span>
    <span>TRUSTLENS</span>
  </div>
  <p>DON'T JUST BELIEVE. VERIFY.</p>
  <span>© 2026 TRUSTLENS · BUILT FOR A MORE INFORMED INTERNET</span>
</footer>

    </main>
  );
}

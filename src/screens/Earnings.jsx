// Earnings & pay guide: reported pay ranges (with sources), an earnings calculator, getting paid, tax basics.
// Figures are third-party reports gathered in November 2026; they change often and are never guaranteed.
import { useState } from "react";
import { Wallet, Calculator, AlertTriangle, ExternalLink, Banknote, Receipt, ShieldAlert } from "lucide-react";
import PageHero from "../components/PageHero.jsx";

const PLATFORMS = [
  ["Outlier (Scale AI)", "Generalist rating and writing; experts in coding, maths, science and other fields", "About $15–30/hr generalist; about $30–55/hr many experts; 'up to' $150/hr for some ML, engineering and quant roles", "Rate is set per project and shown before you start."],
  ["Mercor", "Expert contracts (medicine, law, finance, software, research) plus some entry data work", "Median listed role about $80/hr (middle half roughly $50–105); entry data work about $12–25/hr; senior engineers and doctors often $100–150+/hr", "Advertised averages move often; projects can end without warning."],
  ["Handshake AI (fellowship)", "Students, graduates and experts", "Roughly $40–125/hr reported for many roles; higher for some specialists", "US-only at the time of writing."],
  ["Alignerr (Labelbox)", "Experts and generalists", "Most roles reported around $40–120/hr", "Pay is usually weekly."],
  ["DataAnnotation", "Generalist writing/rating; experts; coding", "Up to about $50/hr generalist; around $125+/hr experts; coding up to about $150/hr", "One-attempt entry assessment reported; low acceptance rate."],
  ["micro1", "Annotation and expert roles, AI-interview screening", "About $15–40/hr annotation; about $60–120/hr experts", "Paid twice a month through Deel (reported)."],
];
const SOURCES = [
  ["aitraining.jobs: Outlier pay (Nov 2026)", "https://aitraining.jobs/platforms/outlier-scale-ai/pay"],
  ["getaiwork.com: Outlier review 2026", "https://getaiwork.com/articles/outlier-ai-review/"],
  ["legitreviewslab.com: Outlier review 2026", "https://legitreviewslab.com/reviews/sites/outlier-ai"],
  ["aitrainingpay.com: Mercor jobs (2026)", "https://www.aitrainingpay.com/guides/mercor-jobs"],
  ["dreamworkhq.com: Mercor review 2026", "https://www.dreamworkhq.com/blog/mercor-review"],
  ["herohunt.ai: Mercor 2026 pay", "https://www.herohunt.ai/blog/mercor-2026-how-it-works-pay-alternatives/"],
  ["keepertax.com: Best AI training jobs (2026)", "https://www.keepertax.com/posts/best-ai-training-jobs"],
  ["aitraining.jobs: micro1 alternatives", "https://aitraining.jobs/alternatives/micro1"],
  ["getaiwork.com: Outlier alternatives (2026)", "https://getaiwork.com/articles/outlier-alternatives/"],
];

function CalculatorCard() {
  const [f, setF] = useState({ rate: 20, hours: 15, weeks: 4.3, fees: 3, tax: 15, fx: "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const n = (v) => Math.max(0, Number(v) || 0);
  const gross = n(f.rate) * n(f.hours) * n(f.weeks);
  const fees = (gross * n(f.fees)) / 100;
  const tax = ((gross - fees) * n(f.tax)) / 100;
  const net = gross - fees - tax;
  const fx = n(f.fx);
  const money = (x) => `$${x.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
  return (
    <section className="card stack" id="calculator">
      <div className="row"><Calculator size={20} color="var(--brand)" /><h2 className="h3like grow">Earnings calculator</h2></div>
      <div className="earn-grid">
        <div className="field"><label htmlFor="e-r">Hourly rate (USD)</label><input id="e-r" type="number" min="0" className="input" value={f.rate} onChange={set("rate")} /></div>
        <div className="field"><label htmlFor="e-h">Paid hours per week</label><input id="e-h" type="number" min="0" className="input" value={f.hours} onChange={set("hours")} /></div>
        <div className="field"><label htmlFor="e-w">Weeks per month</label><input id="e-w" type="number" min="0" step="0.1" className="input" value={f.weeks} onChange={set("weeks")} /></div>
        <div className="field"><label htmlFor="e-f">Withdrawal / transfer fees (%)</label><input id="e-f" type="number" min="0" className="input" value={f.fees} onChange={set("fees")} /></div>
        <div className="field"><label htmlFor="e-t">Set aside for tax (%)</label><input id="e-t" type="number" min="0" className="input" value={f.tax} onChange={set("tax")} /></div>
        <div className="field"><label htmlFor="e-x">Your currency per 1 USD (optional)</label><input id="e-x" type="number" min="0" className="input" value={f.fx} onChange={set("fx")} placeholder="e.g. today's rate" /></div>
      </div>
      <div className="mini-stats">
        <div><b>{money(gross)}</b><span>gross / month</span></div>
        <div><b>{money(fees)}</b><span>fees</span></div>
        <div><b>{money(tax)}</b><span>tax set aside</span></div>
        <div><b>{money(net)}</b><span>to spend</span></div>
      </div>
      {fx > 0 && <p className="small" style={{ margin: 0 }}>In your currency: about <b>{(net * fx).toLocaleString(undefined, { maximumFractionDigits: 0 })}</b> to spend per month (at the rate you entered).</p>}
      <p className="small muted" style={{ margin: 0 }}>Only count hours you're actually paid for. On most platforms work comes and goes, so plan with a cautious number of hours.</p>
    </section>
  );
}

export default function Earnings() {
  return (
    <div className="page">
      <PageHero eyebrow="Step 5 · Get hired" title="Earnings & pay guide" photo="numbers" accent="teal"
        text="What AI-training platforms are reported to pay, how to estimate your income, get paid and handle tax. Realistic numbers, with sources." />

      <div className="notice" style={{ marginTop: 14 }}><AlertTriangle size={15} /> <span><b>Read this first:</b> these are ranges reported by third-party sites in November 2026, not promises. Rates are set per project, change often, depend on your country and qualifications, and <b>hours are never guaranteed</b>. Always check the rate shown on the platform before you accept work.</span></div>

      <section className="section">
        <div className="row" style={{ gap: 8 }}><Wallet size={20} color="var(--brand)" /><h2 className="h3like grow">Reported pay by platform</h2></div>
        <div className="earn-list">
          {PLATFORMS.map(([name, who, pay, note]) => (
            <div key={name} className="card earn-row">
              <b>{name}</b>
              <span className="small muted">{who}</span>
              <span className="earn-pay">{pay}</span>
              <span className="small">{note}</span>
            </div>
          ))}
        </div>
        <ul className="small muted" style={{ marginTop: 10 }}>
          <li><b>Pattern:</b> generalist work usually pays far less than expert work. Degrees, licences, coding skills and rare languages raise your rate the most.</li>
          <li><b>Entry rates</b> are often in the teens of dollars per hour; expert medical, legal and engineering roles are often reported above $100/hr.</li>
          <li><b>US-only</b> projects are common; check that a platform accepts your country before investing time.</li>
        </ul>
      </section>

      <CalculatorCard />

      <section className="section card stack">
        <div className="row" style={{ gap: 8 }}><Banknote size={20} color="var(--brand)" /><h2 className="h3like grow">Getting paid</h2></div>
        <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.7 }}>
          <li>Platforms pay through services such as <b>PayPal, Payoneer, Deel, Wise</b> or bank transfer. Which ones are available depends on the platform and your country: check before you apply.</li>
          <li>Use an account in <b>your own legal name</b>, matching your ID and platform profile. Mismatched names cause failed payments.</li>
          <li>Note each platform's <b>pay schedule</b> (weekly, twice a month) and minimum withdrawal.</li>
          <li>Compare <b>withdrawal and currency fees</b>; they can take several percent of your pay.</li>
          <li>Save every payment confirmation in your <a href="#/setup/worklog">work log</a>.</li>
        </ul>
      </section>

      <section className="section card stack">
        <div className="row" style={{ gap: 8 }}><Receipt size={20} color="var(--brand)" /><h2 className="h3like grow">Tax basics (general, not tax advice)</h2></div>
        <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.7 }}>
          <li>Most platforms treat you as an <b>independent contractor</b>: no tax is taken out for you, so you're responsible for declaring income.</li>
          <li>Set aside a share of every payment for tax (the calculator above helps). In the US, contractors also pay self-employment tax (reported at about 15.3%).</li>
          <li>Keep records: dates, hours, platform, amount, fees. Your work log here can export them.</li>
          <li>Rules differ by country: check your national tax authority's guidance for freelancers, or ask a local accountant.</li>
        </ul>
      </section>

      <section className="section card stack">
        <div className="row" style={{ gap: 8 }}><ShieldAlert size={20} color="var(--bad)" /><h2 className="h3like grow">Protect yourself</h2></div>
        <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.7 }}>
          <li><b>Never pay</b> to get an AI-training job, account or 'guaranteed' project. Real platforms are free to join.</li>
          <li>Never buy, rent or share accounts, and never use a VPN to hide your location: it gets accounts closed and pay withheld.</li>
          <li>Work on 2–3 platforms and keep 1–3 months of savings: projects can pause without notice.</li>
        </ul>
      </section>

      <section className="section">
        <h2 className="h3like">Sources (checked November 2026)</h2>
        <ul className="small earn-src">{SOURCES.map(([t, h]) => <li key={h}><a href={h} target="_blank" rel="noreferrer">{t} <ExternalLink size={12} /></a></li>)}</ul>
      </section>
    </div>
  );
}

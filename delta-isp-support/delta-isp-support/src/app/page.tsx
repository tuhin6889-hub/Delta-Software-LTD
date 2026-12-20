import { COMPANY } from "@/lib/company";
import { COVERAGE_AREAS } from "@/lib/coverage";
import SupportAgentWidget from "@/components/SupportAgentWidget";
import "./home.css";

const PACKAGES = [
  { name: "স্টার্টার", speed: "১০ Mbps", price: "৫০০৳/মাস", perks: ["আনলিমিটেড ডাটা", "ফ্রি ইনস্টলেশন"] },
  { name: "ফ্যামিলি", speed: "২০ Mbps", price: "৮০০৳/মাস", perks: ["আনলিমিটেড ডাটা", "ফ্রি রাউটার", "প্রায়োরিটি সাপোর্ট"] },
  { name: "পাওয়ার", speed: "৩০ Mbps", price: "১২০০৳/মাস", perks: ["আনলিমিটেড ডাটা", "ফ্রি রাউটার + ONU", "২৪/৭ প্রায়োরিটি সাপোর্ট"] },
];

export default function Home() {
  return (
    <main>
      <header className="hero">
        <h1>{COMPANY.name}</h1>
        <p className="tagline">{COMPANY.tagline} — {COMPANY.businessType}</p>
        <p className="phone">📞 সাপোর্ট হটলাইন: <a href={COMPANY.phoneHref}>{COMPANY.phone}</a> ({COMPANY.supportHours})</p>
      </header>

      <section className="section">
        <h2>আমাদের প্যাকেজ</h2>
        <div className="cards">
          {PACKAGES.map((p) => (
            <div key={p.name} className="card">
              <h3>{p.name}</h3>
              <p className="speed">{p.speed}</p>
              <p className="price">{p.price}</p>
              <ul>{p.perks.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>কভারেজ এলাকা</h2>
        <p>{COVERAGE_AREAS.join(" • ")}</p>
        <p className="muted">নতুন সংযোগের জন্য কল করুন {COMPANY.phone} — ব্রাঞ্চ ম্যানেজার {COMPANY.branchManager}</p>
      </section>

      <section className="section">
        <h2>২৪/৭ AI সাপোর্ট এজেন্ট</h2>
        <p>ডানদিকের চ্যাট উইজেটে লিখুন অথবা 🎙 ভয়েস মোডে কথা বলুন — বাংলা ও ইংরেজি দুটোতেই উত্তর পাবেন।</p>
      </section>

      <footer>
        <p>© {new Date().getFullYear()} {COMPANY.name} — সকল অধিকার সংরক্ষিত।</p>
      </footer>

      <SupportAgentWidget />
    </main>
  );
}

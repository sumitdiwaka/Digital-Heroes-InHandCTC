import Calculator from "@/components/Calculator";

export default function Home() {
  return (
    <main className="page">
      <header className="letterhead">
        <span className="eyebrow">
          Payslip <strong>Estimate</strong>
        </span>
        <span className="doc-number">FY 2025–26</span>
      </header>

      <h1 className="title">What&apos;s Actually Hitting Your Account?</h1>
      <p className="subtitle">
        Offer letters quote CTC. Banks credit something smaller and stranger, after EPF,
        professional tax, and income tax take their cut. Enter your offer, get the honest
        monthly number.
      </p>

      <Calculator />

      <div className="sheet" style={{ marginTop: 18 }}>
        <div className="identity-strip">
          <div className="identity">
            <strong>Sumit Diwakar</strong>
            sumitdiwakar476@gmail.com
          </div>
          <a
            className="dh-button"
            href="https://digitalheroesco.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            Built for Digital Heroes
          </a>
        </div>
      </div>

      <p className="footnote">
        This is a simplified estimate for planning purposes — it does not account for every
        company-specific CTC structure, perquisites, or tax-saving deduction, and is not tax
        advice. Always verify against your actual payslip.
      </p>
    </main>
  );
}

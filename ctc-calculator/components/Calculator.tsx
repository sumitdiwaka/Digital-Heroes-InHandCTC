"use client";

import { useMemo, useState } from "react";

type Regime = "new" | "old";

function formatINR(amount: number): string {
  const rounded = Math.round(amount);
  return rounded.toLocaleString("en-IN");
}

/** New regime slabs, FY 2025-26 (AY 2026-27) */
function newRegimeTax(taxableIncome: number): number {
  if (taxableIncome <= 1200000) return 0; // Section 87A full rebate
  const slabs: [number, number, number][] = [
    [0, 400000, 0],
    [400000, 800000, 0.05],
    [800000, 1200000, 0.1],
    [1200000, 1600000, 0.15],
    [1600000, 2000000, 0.2],
    [2000000, 2400000, 0.25],
    [2400000, Infinity, 0.3],
  ];
  let tax = 0;
  for (const [from, to, rate] of slabs) {
    if (taxableIncome > from) {
      tax += (Math.min(taxableIncome, to) - from) * rate;
    }
  }
  return tax;
}

/** Old regime slabs, individuals under 60 */
function oldRegimeTax(taxableIncome: number): number {
  if (taxableIncome <= 500000) return 0; // Section 87A full rebate
  const slabs: [number, number, number][] = [
    [0, 250000, 0],
    [250000, 500000, 0.05],
    [500000, 1000000, 0.2],
    [1000000, Infinity, 0.3],
  ];
  let tax = 0;
  for (const [from, to, rate] of slabs) {
    if (taxableIncome > from) {
      tax += (Math.min(taxableIncome, to) - from) * rate;
    }
  }
  return tax;
}

function withCess(tax: number): number {
  return tax * 1.04;
}

export default function Calculator() {
  const [ctc, setCtc] = useState<number>(1200000);
  const [variablePercent, setVariablePercent] = useState<number>(10);
  const [basicPercent, setBasicPercent] = useState<number>(40);
  const [cityTier, setCityTier] = useState<"metro" | "non-metro">("metro");
  const [regime, setRegime] = useState<Regime>("new");
  const [epfCapped, setEpfCapped] = useState<boolean>(true);
  const [proTaxMonthly, setProTaxMonthly] = useState<number>(200);
  const [rentMonthly, setRentMonthly] = useState<number>(0);

  const result = useMemo(() => {
    const safeCtc = Math.max(0, ctc || 0);
    const fixedCtc = safeCtc * (1 - Math.min(Math.max(variablePercent, 0), 100) / 100);
    const variablePay = safeCtc - fixedCtc;

    const basic = fixedCtc * (Math.min(Math.max(basicPercent, 10), 60) / 100);
    const hraPercent = cityTier === "metro" ? 0.5 : 0.4;
    const hra = basic * hraPercent;

    const employeeEpf = epfCapped ? Math.min(basic, 15000) * 0.12 * 12 : basic * 0.12;
    const employerEpf = employeeEpf; // matching contribution
    const gratuity = basic * 0.0481; // employer provision, part of CTC, not paid out monthly

    const specialAllowance = Math.max(
      0,
      fixedCtc - basic - hra - employerEpf - gratuity
    );

    const grossSalary = basic + hra + specialAllowance; // what's actually credited before deductions
    const standardDeduction = regime === "new" ? 75000 : 50000;

    let hraExemption = 0;
    if (regime === "old") {
      const annualRent = Math.max(0, rentMonthly) * 12;
      const rentMinusTenPctBasic = Math.max(0, annualRent - 0.1 * basic);
      hraExemption = Math.min(hra, rentMinusTenPctBasic, hraPercent * basic);
    }

    const section80C =
      regime === "old" ? Math.min(employeeEpf, 150000) : 0;

    const taxableIncome = Math.max(
      0,
      grossSalary - standardDeduction - hraExemption - section80C
    );

    const tax =
      regime === "new"
        ? newRegimeTax(taxableIncome)
        : oldRegimeTax(taxableIncome);
    const taxWithCess = withCess(tax);

    const proTaxAnnual = Math.max(0, proTaxMonthly) * 12;

    const netAnnual =
      grossSalary - employeeEpf - proTaxAnnual - taxWithCess;
    const netMonthly = netAnnual / 12;

    return {
      fixedCtc,
      variablePay,
      basic,
      hra,
      specialAllowance,
      employeeEpf,
      employerEpf,
      gratuity,
      grossSalary,
      standardDeduction,
      hraExemption,
      section80C,
      taxableIncome,
      taxWithCess,
      proTaxAnnual,
      netAnnual,
      netMonthly,
    };
  }, [ctc, variablePercent, basicPercent, cityTier, regime, epfCapped, proTaxMonthly, rentMonthly]);

  return (
    <div className="sheet">
      {/* Inputs */}
      <section className="sheet-section">
        <div className="section-label">Offer details</div>

        <div className="field-grid">
          <div className="field full">
            <label htmlFor="ctc">Annual CTC, as written on the offer letter</label>
            <div className="input-row">
              <span className="prefix">₹</span>
              <input
                id="ctc"
                type="number"
                min={0}
                step={10000}
                value={ctc}
                onChange={(e) => setCtc(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="variable">Variable / bonus component</label>
            <div className="input-row">
              <input
                id="variable"
                type="number"
                min={0}
                max={100}
                value={variablePercent}
                onChange={(e) => setVariablePercent(Number(e.target.value))}
              />
              <span className="prefix">%</span>
            </div>
            <p className="hint">Not paid monthly — excluded from the in-hand figure below.</p>
          </div>

          <div className="field">
            <label htmlFor="basic">Basic pay (% of fixed CTC)</label>
            <div className="input-row">
              <input
                id="basic"
                type="number"
                min={10}
                max={60}
                value={basicPercent}
                onChange={(e) => setBasicPercent(Number(e.target.value))}
              />
              <span className="prefix">%</span>
            </div>
            <p className="hint">Most Indian offer letters land between 35–50%.</p>
          </div>

          <div className="field">
            <label>City, for HRA</label>
            <div className="toggle-row">
              <button
                type="button"
                aria-pressed={cityTier === "metro"}
                onClick={() => setCityTier("metro")}
              >
                Metro
              </button>
              <button
                type="button"
                aria-pressed={cityTier === "non-metro"}
                onClick={() => setCityTier("non-metro")}
              >
                Non-metro
              </button>
            </div>
            <p className="hint">Delhi, Mumbai, Kolkata, Chennai count as metro.</p>
          </div>

          <div className="field">
            <label>Tax regime</label>
            <div className="toggle-row">
              <button
                type="button"
                aria-pressed={regime === "new"}
                onClick={() => setRegime("new")}
              >
                New
              </button>
              <button
                type="button"
                aria-pressed={regime === "old"}
                onClick={() => setRegime("old")}
              >
                Old
              </button>
            </div>
            <p className="hint">Most freshers default to the new regime.</p>
          </div>

          {regime === "old" && (
            <div className="field">
              <label htmlFor="rent">Monthly rent paid (for HRA exemption)</label>
              <div className="input-row">
                <span className="prefix">₹</span>
                <input
                  id="rent"
                  type="number"
                  min={0}
                  value={rentMonthly}
                  onChange={(e) => setRentMonthly(Number(e.target.value))}
                />
              </div>
            </div>
          )}

          <div className="field">
            <label>EPF (employee share)</label>
            <div className="toggle-row">
              <button
                type="button"
                aria-pressed={epfCapped}
                onClick={() => setEpfCapped(true)}
              >
                Capped ₹1,800/mo
              </button>
              <button
                type="button"
                aria-pressed={!epfCapped}
                onClick={() => setEpfCapped(false)}
              >
                12% of basic
              </button>
            </div>
            <p className="hint">Capped is the statutory default most companies use.</p>
          </div>

          <div className="field">
            <label htmlFor="protax">Professional tax (per month)</label>
            <div className="input-row">
              <span className="prefix">₹</span>
              <input
                id="protax"
                type="number"
                min={0}
                value={proTaxMonthly}
                onChange={(e) => setProTaxMonthly(Number(e.target.value))}
              />
            </div>
            <p className="hint">~₹200/mo in most states, ₹0 in several. Check your state.</p>
          </div>
        </div>
      </section>

      {/* Ledger */}
      <section className="sheet-section">
        <div className="section-label">Annual breakdown</div>
        <div className="ledger">
          <div className="ledger-row">
            <span className="label">Basic pay</span>
            <span className="leader" />
            <span className="value">₹{formatINR(result.basic)}</span>
          </div>
          <div className="ledger-row">
            <span className="label">HRA</span>
            <span className="leader" />
            <span className="value">₹{formatINR(result.hra)}</span>
          </div>
          <div className="ledger-row">
            <span className="label">Special allowance</span>
            <span className="leader" />
            <span className="value">₹{formatINR(result.specialAllowance)}</span>
          </div>
          <div className="ledger-row">
            <span className="label">Gross salary</span>
            <span className="leader" />
            <span className="value">₹{formatINR(result.grossSalary)}</span>
          </div>
          <div className="ledger-row deduction">
            <span className="label">Employee EPF</span>
            <span className="leader" />
            <span className="value">₹{formatINR(result.employeeEpf)}</span>
          </div>
          <div className="ledger-row deduction">
            <span className="label">Professional tax</span>
            <span className="leader" />
            <span className="value">₹{formatINR(result.proTaxAnnual)}</span>
          </div>
          <div className="ledger-row deduction">
            <span className="label">Income tax (incl. cess)</span>
            <span className="leader" />
            <span className="value">₹{formatINR(result.taxWithCess)}</span>
          </div>
          <div className="ledger-row total">
            <span className="label">Net annual in-hand</span>
            <span className="leader" />
            <span className="value">₹{formatINR(result.netAnnual)}</span>
          </div>
        </div>
        <p className="hint" style={{ marginTop: 4 }}>
          Employer also pays ₹{formatINR(result.employerEpf)} EPF and ₹
          {formatINR(result.gratuity)} gratuity provision — part of your CTC, never in your bank
          account.
          {result.variablePay > 0 && (
            <> Plus ₹{formatINR(result.variablePay)}/yr variable pay, separate from this.</>
          )}
        </p>
      </section>

      {/* Stamp */}
      <div className="stamp-wrap">
        <div className="stamp">
          <span className="stamp-eyebrow">In-hand</span>
          <span className="stamp-amount">₹{formatINR(result.netMonthly)}</span>
          <span className="stamp-sub">per month</span>
        </div>
      </div>
    </div>
  );
}

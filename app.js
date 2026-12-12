/**
 * FinFlow Hub — Smart Finance, Loan, SIP & Career Calculators
 * 100% Client-Side, Instant Calculations & Amortization Schedules
 */

const CALCULATORS = {
  emi: {
    id: "emi",
    title: "Loan & EMI Calculator",
    subtitle: "Calculate monthly EMI, total interest payable, and year-by-year amortization schedule.",
    guideTitle: "How Loan EMI & Interest Amortization Works",
    guideText: "An Equated Monthly Installment (EMI) combines both principal repayment and interest. In early years, a larger share goes toward interest; in later years, more goes toward principal. Making even one extra principal payment per year can cut years off your loan tenure."
  },
  sip: {
    id: "sip",
    title: "SIP & Wealth Growth Calculator",
    subtitle: "Estimate future wealth from disciplined monthly investing with compounding returns.",
    guideTitle: "The Power of Systematic Investment Plans (SIP)",
    guideText: "SIPs let you invest a fixed amount every month regardless of market highs or lows, averaging out your purchase cost over time. Starting 5 years earlier often doubles your final corpus due to exponential compounding."
  },
  compound: {
    id: "compound",
    title: "Compound Interest Calculator",
    subtitle: "Project long-term savings growth with regular monthly deposits and compounding.",
    guideTitle: "Why Compounding Frequency Matters",
    guideText: "Compound interest earns returns on both your original principal and previously accumulated interest. Monthly compounding grows slightly faster than annual compounding at the same nominal interest rate."
  },
  freelance: {
    id: "freelance",
    title: "Freelance Rate & Pricing Calculator",
    subtitle: "Find your ideal hourly, daily, and weekly rate after taxes, expenses, and non-billable time.",
    guideTitle: "Pricing Freelance Projects Profitably",
    guideText: "A common mistake is dividing your target salary by 2,080 hours. Freelancers spend time on marketing, invoicing, admin, and unpaid leave—so factoring in realistic billable hours and tax reserves protects your take-home pay."
  },
  salary: {
    id: "salary",
    title: "Salary & Take-Home Pay Calculator",
    subtitle: "Estimate monthly in-hand salary after deductions, retirement contributions, and estimated taxes.",
    guideTitle: "Understanding Gross CTC vs. In-Hand Salary",
    guideText: "Annual Cost-to-Company (CTC) often includes variable bonuses, employer retirement contributions, and benefits. Separating fixed base pay, deductions, and effective tax gives a realistic monthly budget number."
  },
  roi: {
    id: "roi",
    title: "ROI & Business Profit Margin",
    subtitle: "Measure Return on Investment (ROI), net profit, gross margin, and annualized return.",
    guideTitle: "ROI vs. Profit Margin: What's the Difference?",
    guideText: "Return on Investment (ROI) measures gain relative to your cost basis, while Profit Margin measures the percentage of final revenue you keep as profit. Tracking both helps compare business and marketing campaigns accurately."
  }
};

let activeCalc = "emi";
let currencySymbol = "$";
let lastTableRows = [];
let lastTableHeaders = [];

document.addEventListener("DOMContentLoaded", () => {
  if (window.lucide) lucide.createIcons();
  initCalcTabs();
  initCurrencySelector();
  const hash = window.location.hash.replace("#", "");
  if (hash && CALCULATORS[hash]) {
    switchCalculator(hash);
  } else {
    switchCalculator("emi");
  }
});

function initCalcTabs() {
  document.querySelectorAll(".ff-tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-calc");
      if (id && CALCULATORS[id]) {
        switchCalculator(id);
      }
    });
  });
}

function initCurrencySelector() {
  const sel = document.getElementById("currencySelect");
  if (!sel) return;
  sel.addEventListener("change", () => {
    currencySymbol = sel.value;
    switchCalculator(activeCalc);
  });
}

function fmtMoney(num) {
  if (!isFinite(num)) return currencySymbol + "0";
  return currencySymbol + Math.round(num).toLocaleString("en-US");
}

function switchCalculator(id) {
  activeCalc = id;
  window.history.replaceState(null, "", "#" + id);

  document.querySelectorAll(".ff-tab-btn").forEach(b => {
    b.classList.toggle("active", b.getAttribute("data-calc") === id);
  });

  const meta = CALCULATORS[id];
  document.getElementById("calcTitle").textContent = meta.title;
  document.getElementById("calcSubtitle").textContent = meta.subtitle;
  document.getElementById("guideTitle").textContent = meta.guideTitle;
  document.getElementById("guideText").textContent = meta.guideText;

  renderCalculatorInputs(id);
  recalculate();
}

function renderCalculatorInputs(id) {
  const box = document.getElementById("calcInputs");
  if (!box) return;

  if (id === "emi") {
    box.innerHTML = `
      ${sliderField("emiPrincipal", "Loan Amount", 500000, 10000, 10000000, 10000, true)}
      ${sliderField("emiRate", "Interest Rate (% p.a.)", 8.5, 1, 24, 0.1, false)}
      ${sliderField("emiYears", "Loan Tenure (Years)", 15, 1, 35, 1, false)}
    `;
  } else if (id === "sip") {
    box.innerHTML = `
      ${sliderField("sipMonthly", "Monthly Investment", 500, 50, 100000, 50, true)}
      ${sliderField("sipRate", "Expected Annual Return (%)", 12, 1, 30, 0.5, false)}
      ${sliderField("sipYears", "Investment Period (Years)", 15, 1, 40, 1, false)}
    `;
  } else if (id === "compound") {
    box.innerHTML = `
      ${sliderField("ciInitial", "Initial Deposit", 10000, 0, 1000000, 500, true)}
      ${sliderField("ciMonthly", "Monthly Contribution", 300, 0, 50000, 50, true)}
      ${sliderField("ciRate", "Annual Interest Rate (%)", 8, 1, 25, 0.25, false)}
      ${sliderField("ciYears", "Time Horizon (Years)", 10, 1, 40, 1, false)}
    `;
  } else if (id === "freelance") {
    box.innerHTML = `
      ${sliderField("flTarget", "Target Annual Net Income", 80000, 10000, 500000, 2000, true)}
      ${sliderField("flHours", "Billable Hours / Week", 28, 5, 60, 1, false)}
      ${sliderField("flWeeks", "Working Weeks / Year", 46, 20, 52, 1, false)}
      ${sliderField("flTax", "Taxes & Business Overhead (%)", 28, 0, 55, 1, false)}
    `;
  } else if (id === "salary") {
    box.innerHTML = `
      ${sliderField("salGross", "Annual Gross Salary / CTC", 90000, 12000, 1000000, 2000, true)}
      ${sliderField("salBonus", "Annual Variable Bonus (%)", 10, 0, 40, 1, false)}
      ${sliderField("salDeduct", "Retirement / PF Deductions (%)", 8, 0, 25, 0.5, false)}
      ${sliderField("salTax", "Effective Income Tax Rate (%)", 18, 0, 45, 0.5, false)}
    `;
  } else if (id === "roi") {
    box.innerHTML = `
      ${sliderField("roiCost", "Total Investment / Cost", 25000, 500, 2000000, 500, true)}
      ${sliderField("roiRev", "Total Revenue / Final Value", 42000, 500, 5000000, 500, true)}
      ${sliderField("roiYears", "Holding Period (Years)", 2, 0.5, 25, 0.5, false)}
    `;
  }
}

function sliderField(id, label, value, min, max, step, isMoney) {
  return `
    <div class="space-y-2">
      <div class="flex items-center justify-between gap-2">
        <label for="${id}" class="text-sm font-semibold text-slate-700">${label}</label>
        <div class="flex items-center border border-slate-300 rounded-lg bg-slate-50 px-2.5 py-1">
          ${isMoney ? `<span class="text-xs font-bold text-slate-500 mr-1">${currencySymbol}</span>` : ""}
          <input id="${id}Num" type="number" value="${value}" min="${min}" max="${max}" step="${step}"
            oninput="syncSlider('${id}', this.value)"
            class="w-24 text-right text-sm font-bold text-slate-900 bg-transparent outline-none">
        </div>
      </div>
      <input id="${id}" type="range" value="${value}" min="${min}" max="${max}" step="${step}"
        oninput="syncNumber('${id}', this.value)" class="w-full cursor-pointer">
    </div>
  `;
}

function syncNumber(id, val) {
  const numEl = document.getElementById(id + "Num");
  if (numEl) numEl.value = val;
  recalculate();
}

function syncSlider(id, val) {
  const rangeEl = document.getElementById(id);
  if (rangeEl) rangeEl.value = val;
  recalculate();
}

function getNum(id) {
  const el = document.getElementById(id + "Num");
  return el ? parseFloat(el.value) || 0 : 0;
}

function recalculate() {
  if (activeCalc === "emi") calcEMI();
  else if (activeCalc === "sip") calcSIP();
  else if (activeCalc === "compound") calcCompound();
  else if (activeCalc === "freelance") calcFreelance();
  else if (activeCalc === "salary") calcSalary();
  else if (activeCalc === "roi") calcROI();
}

function calcEMI() {
  const P = Math.max(0, getNum("emiPrincipal"));
  const annualRate = Math.max(0, getNum("emiRate"));
  const years = Math.max(1, getNum("emiYears"));
  const n = years * 12;
  const r = annualRate / 12 / 100;

  const emi = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const totalPay = emi * n;
  const totalInt = totalPay - P;
  const principalPct = totalPay > 0 ? Math.round((P / totalPay) * 100) : 100;

  renderSummaryCards([
    { label: "Monthly EMI", value: fmtMoney(emi), highlight: true },
    { label: "Principal Amount", value: fmtMoney(P) },
    { label: "Total Interest", value: fmtMoney(totalInt) },
    { label: "Total Payable", value: fmtMoney(totalPay) }
  ], principalPct, "Principal", "Interest");

  let bal = P;
  const rows = [];
  for (let y = 1; y <= years; y++) {
    let yearPrin = 0;
    let yearInt = 0;
    for (let m = 1; m <= 12; m++) {
      const interest = bal * r;
      const principal = Math.min(bal, emi - interest);
      yearInt += interest;
      yearPrin += principal;
      bal = Math.max(0, bal - principal);
    }
    rows.push([`Year ${y}`, fmtMoney(yearPrin), fmtMoney(yearInt), fmtMoney(bal)]);
  }
  renderScheduleTable(["Year", "Principal Paid", "Interest Paid", "Ending Balance"], rows);
}

function calcSIP() {
  const monthly = Math.max(0, getNum("sipMonthly"));
  const annualRate = Math.max(0, getNum("sipRate"));
  const years = Math.max(1, getNum("sipYears"));
  const r = annualRate / 12 / 100;

  let value = 0;
  let invested = 0;
  const rows = [];
  for (let y = 1; y <= years; y++) {
    for (let m = 1; m <= 12; m++) {
      invested += monthly;
      value = (value + monthly) * (1 + r);
    }
    rows.push([`Year ${y}`, fmtMoney(invested), fmtMoney(value - invested), fmtMoney(value)]);
  }
  const gains = value - invested;
  const invPct = value > 0 ? Math.round((invested / value) * 100) : 100;

  renderSummaryCards([
    { label: "Projected Value", value: fmtMoney(value), highlight: true },
    { label: "Total Invested", value: fmtMoney(invested) },
    { label: "Est. Wealth Gain", value: fmtMoney(gains) },
    { label: "Return Multiple", value: (invested > 0 ? (value / invested).toFixed(2) : "1.00") + "x" }
  ], invPct, "Invested", "Returns");

  renderScheduleTable(["Year", "Total Invested", "Total Returns", "Portfolio Value"], rows);
}

function calcCompound() {
  const initial = Math.max(0, getNum("ciInitial"));
  const monthly = Math.max(0, getNum("ciMonthly"));
  const annualRate = Math.max(0, getNum("ciRate"));
  const years = Math.max(1, getNum("ciYears"));
  const r = annualRate / 12 / 100;

  let bal = initial;
  let contributed = initial;
  const rows = [];
  for (let y = 1; y <= years; y++) {
    for (let m = 1; m <= 12; m++) {
      contributed += monthly;
      bal = (bal + monthly) * (1 + r);
    }
    rows.push([`Year ${y}`, fmtMoney(contributed), fmtMoney(bal - contributed), fmtMoney(bal)]);
  }
  const interest = bal - contributed;
  const contribPct = bal > 0 ? Math.round((contributed / bal) * 100) : 100;

  renderSummaryCards([
    { label: "Future Balance", value: fmtMoney(bal), highlight: true },
    { label: "Total Contributions", value: fmtMoney(contributed) },
    { label: "Compound Interest", value: fmtMoney(interest) },
    { label: "Effective Growth", value: (contributed > 0 ? ((interest / contributed) * 100).toFixed(1) : "0") + "%" }
  ], contribPct, "Contributions", "Interest");

  renderScheduleTable(["Year", "Contributions", "Interest Earned", "Total Balance"], rows);
}

function calcFreelance() {
  const targetNet = Math.max(0, getNum("flTarget"));
  const hoursWeek = Math.max(1, getNum("flHours"));
  const weeksYear = Math.max(1, getNum("flWeeks"));
  const taxPct = Math.min(80, Math.max(0, getNum("flTax")));

  const grossNeeded = targetNet / (1 - taxPct / 100);
  const totalBillableHours = hoursWeek * weeksYear;
  const hourlyRate = grossNeeded / totalBillableHours;
  const dayRate = hourlyRate * 7;
  const weeklyTarget = grossNeeded / weeksYear;

  const netPct = Math.round(100 - taxPct);
  renderSummaryCards([
    { label: "Required Hourly Rate", value: fmtMoney(hourlyRate) + "/hr", highlight: true },
    { label: "Day Rate (7h)", value: fmtMoney(dayRate) + "/day" },
    { label: "Gross Annual Target", value: fmtMoney(grossNeeded) },
    { label: "Weekly Billing Goal", value: fmtMoney(weeklyTarget) }
  ], netPct, "Net Take-Home", "Tax & Overhead");

  const rows = [
    ["10 Hours Sprint", fmtMoney(hourlyRate * 10), fmtMoney(hourlyRate * 10 * (1 - taxPct / 100)), fmtMoney(hourlyRate * 10 * (taxPct / 100))],
    ["1 Week (" + hoursWeek + "h)", fmtMoney(weeklyTarget), fmtMoney(weeklyTarget * (1 - taxPct / 100)), fmtMoney(weeklyTarget * (taxPct / 100))],
    ["1 Month (~4.3w)", fmtMoney(grossNeeded / 12), fmtMoney(targetNet / 12), fmtMoney((grossNeeded - targetNet) / 12)],
    ["Full Year (" + weeksYear + "w)", fmtMoney(grossNeeded), fmtMoney(targetNet), fmtMoney(grossNeeded - targetNet)]
  ];
  renderScheduleTable(["Scope", "Client Invoice", "Your Net Income", "Tax / Overhead"], rows);
}

function calcSalary() {
  const ctc = Math.max(0, getNum("salGross"));
  const bonusPct = Math.max(0, getNum("salBonus"));
  const deductPct = Math.max(0, getNum("salDeduct"));
  const taxPct = Math.max(0, getNum("salTax"));

  const bonus = ctc * (bonusPct / 100);
  const fixedBase = ctc - bonus;
  const deductions = fixedBase * (deductPct / 100);
  const taxable = Math.max(0, ctc - deductions);
  const taxes = taxable * (taxPct / 100);
  const annualNet = ctc - deductions - taxes;
  const monthlyInHand = (fixedBase - deductions - (fixedBase - deductions) * (taxPct / 100)) / 12;
  const netPct = ctc > 0 ? Math.round((annualNet / ctc) * 100) : 100;

  renderSummaryCards([
    { label: "Monthly In-Hand", value: fmtMoney(monthlyInHand), highlight: true },
    { label: "Annual Net Pay", value: fmtMoney(annualNet) },
    { label: "Annual Taxes", value: fmtMoney(taxes) },
    { label: "Retirement / Ded.", value: fmtMoney(deductions) }
  ], netPct, "Net Pay", "Tax & Deductions");

  const rows = [
    ["Base Salary", fmtMoney(fixedBase), fmtMoney(fixedBase / 12)],
    ["Variable Bonus", fmtMoney(bonus), fmtMoney(bonus / 12)],
    ["Deductions / PF", "-" + fmtMoney(deductions), "-" + fmtMoney(deductions / 12)],
    ["Estimated Tax", "-" + fmtMoney(taxes), "-" + fmtMoney(taxes / 12)],
    ["Net Take-Home", fmtMoney(annualNet), fmtMoney(annualNet / 12)]
  ];
  renderScheduleTable(["Component", "Annual", "Monthly Average"], rows);
}

function calcROI() {
  const cost = Math.max(1, getNum("roiCost"));
  const rev = Math.max(0, getNum("roiRev"));
  const years = Math.max(0.1, getNum("roiYears"));

  const profit = rev - cost;
  const roiPct = (profit / cost) * 100;
  const marginPct = rev > 0 ? (profit / rev) * 100 : 0;
  const cagr = (Math.pow(Math.max(0.01, rev / cost), 1 / years) - 1) * 100;
  const costPct = rev > 0 ? Math.min(100, Math.max(0, Math.round((cost / rev) * 100))) : 100;

  renderSummaryCards([
    { label: "Total ROI", value: roiPct.toFixed(1) + "%", highlight: true },
    { label: "Net Profit", value: fmtMoney(profit) },
    { label: "Profit Margin", value: marginPct.toFixed(1) + "%" },
    { label: "Annualized (CAGR)", value: cagr.toFixed(1) + "%/yr" }
  ], costPct, "Cost Basis", "Net Profit");

  const rows = [
    ["Initial Cost", fmtMoney(cost), "100% of Cost"],
    ["Final Revenue", fmtMoney(rev), ((rev / cost) * 100).toFixed(1) + "% of Cost"],
    ["Net Gain / Loss", fmtMoney(profit), roiPct.toFixed(1) + "% ROI"],
    ["Yearly Average", fmtMoney(profit / years), cagr.toFixed(1) + "% CAGR"]
  ];
  renderScheduleTable(["Metric", "Amount", "Percentage"], rows);
}

function renderSummaryCards(cards, barPct, leftLabel, rightLabel) {
  const grid = document.getElementById("summaryGrid");
  if (grid) {
    grid.innerHTML = cards.map(c => `
      <div class="p-4 rounded-xl border ${c.highlight ? "bg-emerald-900 text-white border-emerald-900 shadow-md" : "bg-slate-50 text-slate-900 border-slate-200"}">
        <div class="text-xs font-medium ${c.highlight ? "text-emerald-200" : "text-slate-500"}">${c.label}</div>
        <div class="text-xl sm:text-2xl font-extrabold mt-1">${c.value}</div>
      </div>
    `).join("");
  }

  const bar = document.getElementById("ratioBar");
  const lLabel = document.getElementById("ratioLeftLabel");
  const rLabel = document.getElementById("ratioRightLabel");
  if (bar) bar.style.width = Math.min(100, Math.max(0, barPct)) + "%";
  if (lLabel) lLabel.textContent = `${leftLabel}: ${barPct}%`;
  if (rLabel) rLabel.textContent = `${rightLabel}: ${Math.max(0, 100 - barPct)}%`;
}

function renderScheduleTable(headers, rows) {
  lastTableHeaders = headers;
  lastTableRows = rows;
  const thead = document.getElementById("scheduleHead");
  const tbody = document.getElementById("scheduleBody");
  if (thead) {
    thead.innerHTML = `<tr>${headers.map(h => `<th class="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-600">${h}</th>`).join("")}</tr>`;
  }
  if (tbody) {
    tbody.innerHTML = rows.map((row, idx) => `
      <tr class="${idx % 2 === 0 ? "bg-white" : "bg-slate-50/70"} border-t border-slate-100">
        ${row.map((cell, cIdx) => `<td class="px-4 py-2.5 text-sm ${cIdx === 0 ? "font-semibold text-slate-800" : "text-slate-600"}">${cell}</td>`).join("")}
      </tr>
    `).join("");
  }
}

function exportScheduleCSV() {
  if (!lastTableRows.length) return;
  const lines = [lastTableHeaders.join(","), ...lastTableRows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(","))];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `finflow-${activeCalc}-schedule.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

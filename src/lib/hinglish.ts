/**
 * Hinglish (Hindi written in Roman script) quick answers for the Hindi calculator pages.
 *
 * Why: Search Console shows people search in Roman script, not Devanagari, for example
 * "51000 ka 75 percent kitna hoga" and "5100 ka 18 gst kitna hoga". The Hindi pages are written in
 * Devanagari, so they don't contain those words. These short answers do, using the searchers' own
 * spelling ("kitna hoga", "kaise nikale"), and every figure is computed by the same function the
 * calculator uses, so the text can never disagree with the tool.
 *
 * Input numbers are written the way people type them (no commas); results use Indian grouping.
 * A native Hindi speaker should read the wording before it is relied on (see docs/PLAN.md).
 */
import { calculateEmi, formatINR, loanSchedule } from "@/lib/emi";
import { calculateGst } from "@/lib/gst";
import { percentChange, percentOf, trim, whatPercent } from "@/lib/percentage";
import { calculateAge, checkEligibility } from "@/lib/date-math";

export interface HinglishItem {
  question: string;
  answer: string;
}

/** 38250 → "38,250", 6018 → "6,018", 7200 → "7,200"; keeps decimals if there are any. */
const num = (n: number) => Number(n.toFixed(2)).toLocaleString("en-IN");

export function percentageHinglish(): HinglishItem[] {
  const a = { value: 20000, percent: 36 };
  const b = { value: 51000, percent: 75 };
  const marks = { got: 435, total: 500 };
  const change = { from: 200, to: 250 };
  return [
    {
      question: `${b.value} ka ${b.percent} percent kitna hoga?`,
      answer: `${b.value} ka ${b.percent}% = ${b.value} × ${b.percent} ÷ 100 = ${num(percentOf(b.percent, b.value))}. Yahi tareeka har sankhya par lagta hai: sankhya × percent ÷ 100. Upar ke calculator mein percent aur sankhya daalkar seedha jawab dekh sakte hain.`,
    },
    {
      question: `${a.value} ka ${a.percent} percent kitna hoga?`,
      answer: `${a.value} ka ${a.percent}% = ${a.value} × ${a.percent} ÷ 100 = ${num(percentOf(a.percent, a.value))}. Koi bhi sankhya ka percent nikalne ke liye: sankhya × percent ÷ 100.`,
    },
    {
      question: "Marks ka percentage kaise nikale?",
      answer: `Mile hue marks ko kul marks se bhaag dein aur 100 se guna karein. ${marks.total} mein se ${marks.got} marks = ${marks.got} ÷ ${marks.total} × 100 = ${trim(whatPercent(marks.got, marks.total)!)}%.`,
    },
    {
      question: "Percent badhat ya kami kaise nikale?",
      answer: `(naya − purana) ÷ purana × 100. ${change.from} se ${change.to} hone par badhat = ${trim(percentChange(change.from, change.to)!)}%. Jawab minus mein aaye to wo kami hai.`,
    },
  ];
}

export function gstHinglish(): HinglishItem[] {
  const q = { amount: 5100, rate: 18 };
  const added = calculateGst({ amount: q.amount, ratePercent: q.rate, mode: "add" });
  const simple = { amount: 1000, rate: 18 };
  const s = calculateGst({ amount: simple.amount, ratePercent: simple.rate, mode: "add" });
  const removed = calculateGst({ amount: 1180, ratePercent: 18, mode: "remove" });
  return [
    {
      question: `${q.amount} ka ${q.rate} GST kitna hoga?`,
      answer: `${q.amount} par ${q.rate}% GST = ${q.amount} × ${q.rate} ÷ 100 = ₹${num(added.gst)}. GST jodkar kul price ₹${num(added.total)} hogi.`,
    },
    {
      question: "GST kaise jode (price mein GST add kare)?",
      answer: `GST = price × rate ÷ 100. ${simple.amount} par ${simple.rate}% GST = ₹${num(s.gst)}, yaani kul ₹${num(s.total)}. Isme ₹${num(s.cgst)} CGST aur ₹${num(s.sgst)} SGST hota hai.`,
    },
    {
      question: "GST kaise ghataye (GST waali price se asli price nikale)?",
      answer: `Kul price ko (1 + rate ÷ 100) se bhaag dein. 1180 mein 18% GST shamil ho to asli price = 1180 ÷ 1.18 = ₹${num(removed.base)} aur GST = ₹${num(removed.gst)}. Kul price ka seedha 18% ghatana galat hai.`,
    },
    {
      question: "IGST kab lagta hai, CGST SGST kab?",
      answer: `Usi state mein sale par GST aadha CGST aur aadha SGST banta hai: ${simple.amount} par ${simple.rate}% GST = ₹${num(s.gst)}, yaani ₹${num(s.cgst)} CGST + ₹${num(s.sgst)} SGST. Dusre state mein sale par pura ₹${num(s.gst)} IGST lagta hai. Kul GST dono mein barabar rehta hai, sirf invoice ki line badalti hai. Upar "dusre state" wala option chunein.`,
    },
    {
      question: "Abhi GST ke rate kya hain?",
      answer:
        "22 September 2025 se zyadatar cheezon par 5% ya 18% GST hai, tambaku, pan masala, meethe aur gas waale pey jaisi cheezon aur luxury saamaan par 40%, zaruri cheezon par 0%, aur sone par 3%. Purane 12% aur 28% slab khatam ho gaye.",
    },
  ];
}

export function emiHinglish(): HinglishItem[] {
  const loan = { principal: 1000000, rate: 8.5 };
  const ten = calculateEmi({ principal: loan.principal, annualRatePercent: loan.rate, months: 120 });
  const twenty = calculateEmi({ principal: loan.principal, annualRatePercent: loan.rate, months: 240 });
  const prepaid = loanSchedule({
    principal: loan.principal,
    annualRatePercent: loan.rate,
    months: 120,
    prepayment: { lumpSum: 100000, lumpSumMonth: 12 },
  });
  return [
    {
      question: "10 lakh ke loan ki EMI kitni hogi?",
      answer: `${loan.rate}% saalana byaj par 10 saal ke liye EMI lagbhag ${formatINR(ten.emi)} hogi, aur kul byaj lagbhag ${formatINR(ten.totalInterest)}. Wahi loan 20 saal ka lein to EMI ghatkar lagbhag ${formatINR(twenty.emi)} ho jaati hai, par kul byaj badhkar lagbhag ${formatINR(twenty.totalInterest)} ho jaata hai.`,
    },
    {
      question: "EMI kaise nikale?",
      answer:
        "EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1). Yahan P loan ki rakam hai, r maasik byaj dar hai (saalana dar ÷ 12 ÷ 100) aur n mahino ki sankhya hai (saal × 12). Upar ke calculator mein bas rakam, byaj dar aur saal daalein.",
    },
    {
      question: "Home loan, car loan aur personal loan ki EMI alag kaise nikalti hai?",
      answer:
        "Sab loan mein EMI ka formula ek hi hai. Farq sirf rakam, byaj dar aur avadhi ka hota hai. Processing fee upar alag se daal sakte hain; insurance isme shamil nahi hai, wo apne bank se pakka karein.",
    },
    {
      question: "Loan prepayment karne se kitna byaj bachega?",
      answer: `Example: 10 lakh ka loan, ${loan.rate}% byaj, 10 saal. 12ve mahine mein 1 lakh prepayment karke EMI wahi rakhein to loan ${prepaid.monthsSaved} mahine pehle khatam hoga aur lagbhag ${formatINR(prepaid.interestSaved)} byaj bachega. Upar prepayment wale hisse mein apni rakam daalkar dekhein; pehle bank ke prepayment charges zaroor check karein.`,
    },
  ];
}


export function ageHinglish(): HinglishItem[] {
  const birth = { year: 2001, month: 8, day: 15 };
  const cutoff = { year: 2027, month: 1, day: 1 };
  const age = calculateAge(birth, cutoff);
  const elig = checkEligibility(birth, cutoff, { minYears: 18, maxYears: 27 });
  return [
    {
      question: "Meri umar kitni hai, date of birth se kaise nikale?",
      answer: `Upar janm tithi DD/MM/YYYY mein daalein, jaise 15/08/2001. Agar aaj ki jagah kisi tay tareekh ki umar chahiye to "is tareekh ko umar" badal dein. Example: 15/08/2001 ko janme vyakti ki umar 1 January 2027 ko ${age.years} saal, ${age.months} mahine aur ${age.days} din hogi.`,
    },
    {
      question: "Sarkari form mein age cut-off date par kaise ginni jaati hai?",
      answer: `Notice mein likhi "age as on" tareekh par poore hue saal (completed years) ginne jaate hain. Upar eligibility wale hisse mein wahi tareekh aur notice ki umar seema daalein. Example: 15/08/2001 janm, 1 January 2027 cut-off, seema 18–27 saal — poore hue saal ${elig.completedYears} hain, isliye seema ke andar ${elig.eligible ? "hai" : "nahi hai"}.`,
    },
    {
      question: "18 saal kab poore honge, ye kaise pata kare?",
      answer:
        "Janm tithi mein 18 saal jodein — neeche wale add/subtract hisse mein janm tithi daalkar saal mein 18 likhein. Agar janm 29 February ko hua hai aur us saal 29 February nahi aati, to ye calculator 28 February ko saal poora maanta hai; apne notice ka niyam bhi dekh lein.",
    },
  ];
}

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
import { calculateInvoice } from "@/lib/gst-invoice";
import { discountFromPercent, marksNeeded, percentChange, percentOf, trim, whatPercent } from "@/lib/percentage";
import { cgpaToPercentage, getFormula, neededSgpa } from "@/lib/cgpa";
import { convert } from "@/lib/unit-convert";
import { calculateAge, checkEligibility } from "@/lib/date-math";
import { calculateReverseSip, calculateSip, estimateEquityTax } from "@/lib/sip";
import { compareRegimes, hraExemption } from "@/lib/income-tax";
import { calculateHra, calculateSalary } from "@/lib/salary";
import { fdMaturity, rdMaturity } from "@/lib/interest";
import { passphraseEntropyBits, passwordEntropyBits } from "@/lib/password";
import { analyzeText } from "@/lib/text-stats";
import { calculateSmallSavings } from "@/lib/small-savings";
import { annuityMonthlyPension, npsExitSplit, projectNps } from "@/lib/nps";
import { calculateGratuity } from "@/lib/gratuity";
import { calculateEpf } from "@/lib/epf";
import { calculateLoanEligibility } from "@/lib/loan-eligibility";
import { bmi, bmrMifflin, healthyWeightRange, tdee } from "@/lib/health";
import { buildReceipts } from "@/lib/rent-receipt";
import { numberToWords } from "@/lib/number-to-words";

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
    {
      question: "Discount ke baad price kaise nikale?",
      answer: (() => { const d = discountFromPercent(1999, 40); return d.ok ? `MRP 1999 par 40% discount = ${num(d.discountAmount)} ki chhoot, yaani aapko ${num(d.sellingPrice)} dene honge. Formula: MRP − (MRP × percent ÷ 100). Upar discount wale hisse mein MRP aur percent daalein.` : ""; })(),
    },
    {
      question: "500 mein se 90 percent ke liye kitne marks chahiye?",
      answer: `500 ka 90% = ${num(marksNeeded(500, 90)!)} marks. Formula: kul marks × target percent ÷ 100. Upar marks wale hisse mein apna kul aur target daalkar dekhein.`,
    },
  ];
}

export function cgpaHinglish(): HinglishItem[] {
  const cbse = getFormula("cbse")!;
  const vtu = getFormula("vtu-2022")!;
  const pct = (f: typeof cbse, cgpa: number) => {
    const r = cgpaToPercentage(cgpa, f.offset, f.multiplier);
    return r.ok ? trim(r.percentage) : "";
  };
  const need = neededSgpa({ currentCgpa: 8, creditsDone: 60, targetCgpa: 8.2, nextCredits: 20 });
  return [
    {
      question: "8.5 CGPA ka percentage kitna hoga?",
      answer: `Board par nirbhar hai: CBSE mein 8.5 × 9.5 = ${pct(cbse, 8.5)}%, VTU 2022 scheme mein 8.5 × 10 = ${pct(vtu, 8.5)}%. Upar apna board chunein — galat formula se form mein galat percentage ja sakta hai.`,
    },
    {
      question: "CGPA ko percentage mein kaise badle?",
      answer: "Apne board ya university ka official formula lagayein: CBSE mein CGPA × 9.5, GTU mein (CGPA − 0.5) × 10, VTU 2022 mein CGPA × 10. Ek hi formula sab par nahi lagta.",
    },
    {
      question: "Target CGPA ke liye agle semester mein kitna SGPA chahiye?",
      answer: `Example: abhi CGPA 8.0, 60 credits poore, target 8.2 aur agle semester 20 credits — to SGPA ${need.ok ? trim(need.needed) : ""} chahiye. Upar target wale hisse mein apne number daalein.`,
    },
  ];
}

export function unitHinglish(): HinglishItem[] {
  const guntha = convert("area", "guntha", "sqft", 5)!;
  const bighaWb = convert("area", "bigha-wb", "sqft", 1)!;
  const bighaRj = convert("area", "bigha-rj-shahjahani", "sqft", 1)!;
  return [
    {
      question: "1 guntha mein kitne square feet hote hain?",
      answer: `Maharashtra/Karnataka mein 1 guntha = 1,089 square feet (40 guntha = 1 acre). Isliye 5 guntha = ${num(guntha)} square feet. Upar Area category mein Guntha chunein.`,
    },
    {
      question: "1 bigha mein kitne square feet hote hain?",
      answer: `Bigha ka ek size poore India mein nahi hota: West Bengal mein 1 bigha = ${num(bighaWb)} square feet, Rajasthan ke Shahjahani jarib mein ${num(bighaRj)} square feet. Apne rajya wala option chunein aur zameen ke kagaz se pakka karein.`,
    },
    {
      question: "Square feet ko square metre mein kaise badle?",
      answer: "Square feet ko 0.092903 se guna karein, ya upar Area category mein square foot se square metre chunein — jawab turant milega.",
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
      answer: `GST = price × rate ÷ 100. ${simple.amount} par ${simple.rate}% GST = ₹${num(s.gst)}, yaani kul ₹${num(s.total)}. Agar supplier aur place of supply ek hi state mein hon to isme ₹${num(s.cgst)} CGST aur ₹${num(s.sgst)} SGST hota hai; place of supply dusre state mein ho ya import ho to pura ₹${num(s.gst)} IGST hoga.`,
    },
    {
      question: "GST kaise ghataye (GST waali price se asli price nikale)?",
      answer: `Kul price ko (1 + rate ÷ 100) se bhaag dein. 1180 mein 18% GST shamil ho to asli price = 1180 ÷ 1.18 = ₹${num(removed.base)} aur GST = ₹${num(removed.gst)}. Kul price ka seedha 18% ghatana galat hai.`,
    },
    {
      question: "IGST kab lagta hai, CGST SGST kab?",
      answer: `Supplier aur place of supply (aapoorti ka sthan) ek hi state mein hon to GST aadha CGST aur aadha SGST banta hai: ${simple.amount} par ${simple.rate}% GST = ₹${num(s.gst)}, yaani ₹${num(s.cgst)} CGST + ₹${num(s.sgst)} SGST. Place of supply dusre state mein ho, ya import ho, to pura ₹${num(s.gst)} IGST lagta hai. Place of supply GST niyamon se tay hota hai — sirf supplier ka state dekhkar tay na karein, aur yeh calculator place of supply tay nahi karta. Kul GST dono mein barabar rehta hai, sirf invoice ki line badalti hai. Upar supply ka prakaar (place of supply ke hisaab se) wala sahi option chunein.`,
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

export function sipHinglish(): HinglishItem[] {
  const sip = calculateSip({ monthlyInvestment: 5000, annualRatePercent: 12, years: 10 });
  const target = calculateReverseSip({ targetAmount: 10000000, annualRatePercent: 12, years: 15 });
  const tax = estimateEquityTax(sip.futureValue, sip.estimatedReturns, "long-term");
  return [
    {
      question: "5000 ki SIP 10 saal mein kitni hogi?",
      answer: `12% saalana return maanein to 5000 rupaye mahina, 10 saal mein kul ${formatINR(sip.investedAmount)} lagega aur value lagbhag ${formatINR(sip.futureValue)} hogi. Return pakka nahi hota, ye sirf andaaza hai. Upar apni rakam aur saal badal kar dekhein.`,
    },
    {
      question: "1 crore ke liye kitni SIP karni hogi?",
      answer: `12% return par 15 saal mein 1 crore ke liye lagbhag ${formatINR(target.requiredMonthlyInvestment)} mahina ki SIP lagegi. Samay zyada dein to mahina rakam kam ho jaati hai. Upar "Target amount" wala hissa istemal karein.`,
    },
    {
      question: "SIP par tax kitna lagega?",
      answer: `Equity mutual fund mein 1 saal se zyada rakhi units ke gains par LTCG lagta hai: saal mein 1.25 lakh se upar ke gains par 12.5% tax aur 4% cess. 1 saal ya kam rakhi units ke gains par STCG 20% (aur cess) lagta hai. Upar wale example mein gains ${formatINR(sip.estimatedReturns)} hain, to andaazan LTCG tax lagbhag ${formatINR(tax.totalTax)} hoga. Ye sirf andaaza hai — asal SIP mein har kist ki units alag samay se rakhi hoti hain, isliye kuch LTCG aur kuch STCG mein aa sakti hain. Ye tax salah nahi.`,
    },
  ];
}

export function incomeTaxHinglish(): HinglishItem[] {
  const cmp = compareRegimes({ grossIncome: 1500000, salaried: true, ageGroup: "below60", oldRegimeDeductions: 150000 });
  const hra = hraExemption({ basicPlusDa: 600000, hraReceived: 300000, rentPaid: 240000, metro: true });
  return [
    {
      question: "15 lakh salary par kitna tax lagega?",
      answer: `Naye regime mein 75000 standard deduction ke baad taxable income ${formatINR(cmp.newRegime.taxableIncome)} hogi aur tax lagbhag ${formatINR(cmp.newRegime.totalTax)}. Purane regime mein 1.5 lakh 80C ke baad bhi tax lagbhag ${formatINR(cmp.oldRegime.totalTax)} hoga, isliye naya regime lagbhag ${formatINR(cmp.savings)} sasta padega. Ye AY 2026-27 ke hisaab se andaaza hai, tax salah nahi.`,
    },
    {
      question: "12 lakh tak tax free hai kya?",
      answer:
        "Naye regime mein taxable income 12 lakh tak ho to 60000 tak ki 87A rebate se tax zero ho jaata hai. Salary walo ko 75000 standard deduction bhi milta hai, isliye 12.75 lakh tak ki salary par tax nahi lagta.",
    },
    {
      question: "HRA exemption kaise nikale?",
      answer: `Teen rakam mein se sabse kam wali exemption milti hai: asal HRA, kiraya minus (basic + DA) ka 10%, aur metro mein (basic + DA) ka 50% (non-metro 40%). Example: basic + DA 6 lakh, HRA 3 lakh, kiraya 2.4 lakh, metro — exemption ${formatINR(hra.exemption)} hogi. HRA sirf purane regime mein milta hai.`,
    },
  ];
}

export function interestHinglish(): HinglishItem[] {
  const fd = fdMaturity(100000, 7, 5);
  const rd = rdMaturity(5000, 7, 60);
  return [
    {
      question: "1 lakh ki FD 5 saal mein kitni hogi?",
      answer: `7% byaj par quarterly compounding se 1 lakh ki FD 5 saal mein lagbhag ${formatINR(fd.total)} hogi, yaani byaj lagbhag ${formatINR(fd.interest)}. Apne bank ki dar upar daalein; byaj par tax lagta hai aur TDS bhi kat sakta hai.`,
    },
    {
      question: "5000 ki RD 5 saal mein kitni hogi?",
      answer: `7% byaj par 5000 rupaye mahina, 5 saal mein kul ${formatINR(rd.deposited)} jama hoga aur maturity lagbhag ${formatINR(rd.maturity)} hogi, yaani byaj lagbhag ${formatINR(rd.interest)}.`,
    },
    {
      question: "Simple interest aur compound interest mein kya farak hai?",
      answer:
        "Simple interest sirf asal rakam par lagta hai, compound interest mein byaj par bhi byaj milta hai. Isliye FD aur RD mein samay ke saath compound zyada deta hai. Upar dono ka hisaab saath-saath dekh sakte hain.",
    },
  ];
}

export function qrHinglish(): HinglishItem[] {
  return [
    {
      question: "UPI QR code kaise banaye?",
      answer:
        "Upar UPI payment chunein, apni UPI ID (jaise dukaan@okhdfcbank) aur naam daalein. Rakam khaali chhodenge to paisa dene wala khud rakam daalega; rakam daalenge to code mein wahi fix ho jaayegi. PNG download karke counter par lagayein aur pehle 1 rupaye se test karein.",
    },
    {
      question: "QR code scan karne par naam galat aaye to?",
      answer:
        "Payment bilkul na karein. UPI app mein dikhne wala naam hi asal payee hai — apni UPI ID dobara check karke naya code banayein. Ye tool sirf code banata hai, payment aapke UPI app se hota hai.",
    },
    {
      question: "Wi-Fi ka QR code kaise banaye?",
      answer:
        "Wi-Fi wala option chunein, network ka naam (SSID) aur password daalein. Jo bhi code scan karega wo Wi-Fi se jud jaayega, kyunki password code ke andar hi hota hai — isliye code sirf bharosemand logo ke saath share karein.",
    },
  ];
}

export function passwordHinglish(): HinglishItem[] {
  const random16 = passwordEntropyBits({ length: 16, uppercase: true, lowercase: true, numbers: true, symbols: true });
  const phrase8 = passphraseEntropyBits({ words: 8, separator: "-", capitalise: true, addNumber: false, addSymbol: false });
  return [
    {
      question: "Strong password kitne character ka hona chahiye?",
      answer: `Kam se kam 16 character, sab type ke akshar mila kar. Upar ka default 16-character password ${random16.toFixed(0)} bits entropy ka hota hai — ye guess karna practically namumkin hai. Har account ka password alag rakhein.`,
    },
    {
      question: "Passphrase kya hota hai, password se behtar hai kya?",
      answer: `Passphrase kuch random shabdon ko jod kar banta hai, yaad rakhna aasaan hota hai. Yahan har shabd 8 bits deta hai, isliye 8 shabdon ka passphrase ${phrase8.toFixed(0)} bits ka hota hai. Zaroori account ke liye 7-8 shabd chunein.`,
    },
    {
      question: "Kya ye password kahin save hota hai?",
      answer:
        "Nahi. Password aapke phone/computer ke browser mein hi banta hai aur kahin bheja ya save nahi hota. Banane ke baad use password manager mein rakh lein.",
    },
  ];
}

export function wordCounterHinglish(): HinglishItem[] {
  const sample = analyzeText("मेरा नाम विकास है। मैं भारत में रहता हूँ।");
  return [
    {
      question: "Hindi text ke shabd kaise gine?",
      answer: `Upar Hindi text paste karein — shabd, akshar aur vaakya (danda se) sahi gine jaate hain. Example ke taur par do chhote Hindi vaakyon (kul ${sample.words} shabd) mein counter ${sample.words} shabd aur ${sample.sentences} vaakya ginata hai. Sanyukt akshar ek dikhne wala akshar gina jaata hai.`,
    },
    {
      question: "Keyword density kya hoti hai?",
      answer:
        "Koi shabd kul shabdon ke kitne percent baar aaya hai, wahi uski density hai. Blog ya SEO article mein mukhya keyword ki density dekhne ke kaam aati hai — upar table mein sabse zyada dohraaye gaye shabd dikhte hain.",
    },
    {
      question: "SMS mein kitne character aate hain?",
      answer:
        "Ek SMS segment mein English ke 160 character aate hain, lekin Hindi (Unicode) text mein sirf 70. Upar character limits wale hisse mein SMS, X post aur meta description ki seema live dikhti hai.",
    },
  ];
}

import { dimensionsFromPhysical, scaleDimensions } from "@/lib/image-compression";
import { parsePageRanges } from "@/lib/pdf-pages";

export function imageCompressorHinglish(): HinglishItem[] {
  const passport = dimensionsFromPhysical(3.5, 4.5, "cm", 300);
  const half = scaleDimensions({ width: 4000, height: 3000 }, 50);
  return [
    {
      question: "Photo ka size kaise kam kare?",
      answer:
        "Upar photo chunein, quality 60–80% rakhein aur chaudaai (max width) kam karein, phir Compress dabayein. Photo upload nahi hoti — sab browser mein hota hai. Agar form mein seedha 50 KB ya 100 KB ki limit hai, to KB wala tool khud sahi setting dhoondh leta hai.",
    },
    {
      question: "Passport photo 3.5 x 4.5 cm kitne pixel hota hai?",
      answer: `300 DPI par 3.5 × 4.5 cm = ${passport.width} × ${passport.height} pixel. Upar "Centimetres / millimetres" wala tareeka chun kar yahi size daalein; photo khinchi nahi jaayegi, beech ka hissa ya aapka frame istemal hoga.`,
    },
    {
      question: "Photo ko aadha size (50 percent) kaise kare?",
      answer: `Percentage wala tareeka chun kar 50 daalein. Misaal ke taur par 4000 × 3000 pixel ki photo ${half.width} × ${half.height} pixel ho jaayegi — chaudaai aur unchaai dono aadhi.`,
    },
  ];
}

export function formatConverterHinglish(): HinglishItem[] {
  return [
    {
      question: "PNG ko JPG me kaise badle?",
      answer:
        "Upar PNG photo chunein, \"JPG\" format chunein aur Convert dabayein. Pixel size wahi rahega, sirf format badlega. Dhyaan dein: JPG mein transparent hissa safed ho jaata hai.",
    },
    {
      question: "JPG ko PNG me kaise kare?",
      answer:
        "Photo chun kar format mein PNG chunein. PNG lossless hai, isliye file aksar JPG se badi ho jaati hai — ye normal hai. File chhoti chahiye to WebP aazmayein.",
    },
    {
      question: "HEIC photo JPG me kaise badle?",
      answer:
        "HEIC/HEIF photo yahin khul jaati hai: upar HEIC photo chunein, JPG format chunein aur Convert dabayein. Photo aapke device par hi decode hoti hai, upload nahi hoti. Agar koi file na khule to tool wajah bata deta hai.",
    },
  ];
}

export function pdfToolsHinglish(): HinglishItem[] {
  const pages = parsePageRanges("1-3, 5", 10);
  return [
    {
      question: "PDF ko jode (merge) kaise kare?",
      answer:
        "Upar Merge chunein, do ya zyada PDF jodein, ↑ ↓ se kram badlein, jo page nahi chahiye use tap karke hatayein, phir ek mili hui PDF download karein. File upload nahi hoti.",
    },
    {
      question: "PDF ke kuch page alag kaise nikale?",
      answer: `Split chunein aur page likhein, jaise 1-3, 5 — isse ${pages.length} page (${pages.join(", ")}) niklenge. Page chip tap karke bhi chun sakte hain, ya har N page par alag file bana sakte hain.`,
    },
    {
      question: "PDF ka size 100 KB se kam kaise kare?",
      answer:
        "Compress to KB chunein aur 100 KB limit lagayein. Scan wali PDF ki tasveerein chhoti ki jaati hain; text selectable rehta hai. Agar limit tak na pahunche to tool saaf bata deta hai — phir kam resolution par dobara scan karein ya bekaar page Split se hatayein.",
    },
  ];
}

export function passportPhotoHinglish(): HinglishItem[] {
  const passport = dimensionsFromPhysical(3.5, 4.5, "cm", 300);
  return [
    {
      question: "Passport size photo kaise banaye?",
      answer: `Upar apni photo chunein ya camera se lein, chehra oval guide ke andar frame karein, phir "फ़ोटो + प्रिंट शीट बनाएँ" dabayein. Ek photo ${passport.width} × ${passport.height} pixel (300 DPI) ki JPG milegi aur saath mein print sheet bhi. Photo upload nahi hoti — sab browser mein hota hai.`,
    },
    {
      question: "Passport size photo ka size kitna hota hai?",
      answer: `India mein aam passport-size print 3.5 × 4.5 cm (35 × 45 mm) hota hai, jo 300 DPI par ${passport.width} × ${passport.height} pixel banta hai. Dhyaan dein: ye print size hai, passport upload ka size nahi — Passport Seva Kendra par photo live li jaati hai, online upload nahi hoti.`,
    },
    {
      question: "Ek 4x6 sheet par kitni passport photo aayegi?",
      answer:
        "4 × 6 inch photo paper par 35 × 45 mm ki 8 photo aati hain (sheet aadi rakhi jaati hai). A4 sheet par isse zyada copies aati hain. Upar sheet chunein, copies ki sankhya khud dikh jaayegi, aur cut line ke saath download karke 100% size par print karein.",
    },
    {
      question: "Photo ka background safed kaise kare?",
      answer:
        "Sabse achha tareeka hai saadi halki deewar ke saamne photo lena. Agar background pehle se halka hai to upar \"लगभग सफ़ेद पृष्ठभूमि को सफ़ेद करें\" wala option use safed ki taraf kar deta hai. Ye AI background removal nahi hai — rangeen ya bhara hua background isse nahi hatega.",
    },
  ];
}


export function ppfHinglish(): HinglishItem[] {
  const yearly = calculateSmallSavings({
    scheme: "ppf", amount: 150000, frequency: "yearly",
    annualRatePercent: 7.1, totalYears: 15, depositYears: 15, timing: "by-5th",
  });
  const monthly = calculateSmallSavings({
    scheme: "ppf", amount: 12500, frequency: "monthly",
    annualRatePercent: 7.1, totalYears: 15, depositYears: 15, timing: "by-5th",
  });
  return [
    {
      question: "PPF mein 150000 har saal daalein to 15 saal mein kitna milega?",
      answer: `Oct–Dec 2026 ke notified rate 7.1% par, har saal 5 April tak 150000 daalne se 15 saal mein kul jama ₹${num(yearly.totalInvested)} aur maturity lagbhag ₹${num(Math.round(yearly.maturityValue))} hogi, yaani byaaj lagbhag ₹${num(Math.round(yearly.interestEarned))}. Rate har quarter badal sakta hai, isliye ye anumaan hai.`,
    },
    {
      question: "PPF mein 12500 mahina daalein to kitna hoga?",
      answer: `Har mahine 5 taarikh tak 12500 daalne par 7.1% rate se 15 saal mein lagbhag ₹${num(Math.round(monthly.maturityValue))} hoga. 5 taarikh ke baad daalne par us mahine ka byaaj nahi milta, isliye 5 taarikh tak daalna behtar hai.`,
    },
    {
      question: "PPF mein ek saal mein zyada se zyada kitna daal sakte hain?",
      answer: "Ek financial year mein kam se kam 500 aur zyada se zyada 150000 rupaye. Isse zyada daali gayi rakam par byaaj nahi milta. PPF 15 saal ke liye hota hai aur 5-5 saal badhaya ja sakta hai.",
    },
  ];
}

export function ssyHinglish(): HinglishItem[] {
  const yearly = calculateSmallSavings({
    scheme: "ssy", amount: 150000, frequency: "yearly",
    annualRatePercent: 8.2, totalYears: 21, depositYears: 15, timing: "by-5th",
  });
  const monthly = calculateSmallSavings({
    scheme: "ssy", amount: 1000, frequency: "monthly",
    annualRatePercent: 8.2, totalYears: 21, depositYears: 15, timing: "by-5th",
  });
  return [
    {
      question: "Sukanya Samriddhi mein 150000 har saal daalein to kitna milega?",
      answer: `Oct–Dec 2026 ke notified rate 8.2% par, 15 saal tak har saal 150000 daalne se kul jama ₹${num(yearly.totalInvested)} aur 21 saal par maturity lagbhag ₹${num(Math.round(yearly.maturityValue))} hogi. Rate har quarter review hota hai, isliye ye anumaan hai.`,
    },
    {
      question: "Sukanya Samriddhi mein 1000 mahina daalein to kitna hoga?",
      answer: `Har mahine 5 taarikh tak 1000 daalne par 8.2% rate se kul jama ₹${num(monthly.totalInvested)} aur 21 saal par lagbhag ₹${num(Math.round(monthly.maturityValue))} milega. Jama sirf 15 saal tak karna hota hai, uske baad byaaj judta rehta hai.`,
    },
    {
      question: "Sukanya Samriddhi khata kab khulta hai aur paisa kab milta hai?",
      answer: "Beti ke 10 saal ke hone se pehle khata khulta hai. Ek saal mein 250 se 150000 rupaye tak daal sakte hain, jama 15 saal tak hota hai aur maturity khata khulne ke 21 saal baad hoti hai. 21 saal se pehle khata sirf beti ke prastaavit vivaah ke liye band ho sakta hai, agar vivaah ki taarikh par uski umar kam se kam 18 saal ho; aavedan vivaah se 1 mahine se pehle nahi aur 3 mahine baad tak, ghoshna aur umar ke pramaan ke saath.",
    },
  ];
}

import { pagePixels } from "@/lib/pdf-to-jpg";

export function pdfToJpgHinglish(): HinglishItem[] {
  const a4at150 = pagePixels(595.28, 841.89, 150);
  return [
    {
      question: "PDF ko JPG me kaise badle?",
      answer:
        "Upar PDF chunein ya khinch kar chhodein, jo page chahiye unki jhalak tap karein (ya 1-3, 5 jaise page likhein), phir 'बदलें' dabayein. Har page alag JPG banega; ek-ek karke ya saare ZIP mein download karein. PDF upload nahi hoti — sab browser mein hota hai.",
    },
    {
      question: "PDF ka ek page photo kaise banaye?",
      answer: `Sirf wahi page tap karke chunein aur 150 DPI par convert karein — A4 page ${a4at150.width} × ${a4at150.height} pixel ki JPG banega, jo form upload aur WhatsApp dono ke liye saaf rehta hai. Print karna ho to 300 DPI chunein, lekin file bahut badi banegi.`,
    },
    {
      question: "Password wali PDF JPG me kaise badle?",
      answer:
        "Ye tool password nahi hatata. PDF ko apne reader mein password daal kar kholein, bina password wali copy save karein (ya Print to PDF karein), phir us copy ko yahan badlein.",
    },
    {
      question: "JPG ka size KB me kaise kam kare?",
      answer:
        "150 DPI aur 70–85% quality par convert karein, phir Compress Image to KB tool mein apne form ki sahi limit (jaise 100 KB) daal dein — woh khud sahi setting dhoondh lega.",
    },
  ];
}

export function salaryHinglish(): HinglishItem[] {
  const base = {
    basicPercentOfCtc: 50, hraPercentOfBasic: 50, pfCeiling: true,
    gratuityInCtc: true, professionalTaxMonthly: 200, rentMonthly: 25000,
    city: "Bengaluru", other80C: 0, otherDeductions: 0,
  };
  const lakh12 = calculateSalary({ ...base, ctc: 1200000 });
  const lakh6 = calculateSalary({ ...base, ctc: 600000, rentMonthly: 0, city: "Other", professionalTaxMonthly: 0 });
  return [
    {
      question: "12 lakh CTC par in-hand salary kitni hogi?",
      answer: `Aam structure par (basic CTC ka 50%, HRA basic ka 50%, PF 25000 wage ceiling par (17 Sep 2026 se; purane articles mein 15000 hai), gratuity CTC mein, professional tax 200 rupaye mahina) 12 lakh CTC par gross cash salary lagbhag ${formatINR(lakh12.grossCash)} saal hogi aur naye regime mein in-hand lagbhag ${formatINR(lakh12.newRegime.takeHomeMonthly)} mahina (${formatINR(lakh12.newRegime.takeHomeAnnual)} saal) hoga. Tax nil hoga kyunki 75000 standard deduction ke baad taxable income 12 lakh se kam hai aur 87A rebate milti hai. Apne offer letter ka breakup upar daalein — asal rakam usi par nirbhar hai.`,
    },
    {
      question: "CTC aur in-hand salary mein kya farak hai?",
      answer:
        "CTC company ka kul kharch hai — usmein employer PF aur gratuity provision bhi hota hai, jo har mahine haath mein nahi milta. Gross salary basic + HRA + special allowance hai. Usmein se employee PF, professional tax aur income tax katne ke baad jo bachta hai wahi in-hand ya take-home salary hai, jo bank account mein aati hai.",
    },
    {
      question: "6 lakh CTC par mahina kitna milega?",
      answer: `Upar wale structure par, bina kiraye aur bina professional tax ke, 6 lakh CTC par in-hand lagbhag ${formatINR(lakh6.newRegime.takeHomeMonthly)} mahina hoga aur dono regime mein tax nil hoga. Professional tax lagta ho to apni payslip wali rakam upar daalein.`,
    },
    {
      question: "PF kitna katta hai salary se?",
      answer:
        "Kanoonan employee aur employer PF basic + DA ka 12% hota hai; ye calculator DA alag se nahi leta, PF basic par hi nikaalta hai — DA ho to use basic mein jodkar percent milayein. Agar company 25000 rupaye mahina wage ceiling par PF kaatti hai (17 Sep 2026 se nayi ceiling; purani 15000 thi) to basic 25000 ya usse zyada hone par har taraf 3000 rupaye mahina (saal ke 36000) katega; basic 25000 se kam ho to har taraf basic ka 12% katega (employer ke hisse mein se EPS pension wala hissa alag jata hai, kul employer PF wahi rehta hai). Poore basic par PF ho to 50000 basic par 6000 rupaye mahina katega. Upar toggle se dono hisaab dekh sakte hain.",
    },
  ];
}

export function hraHinglish(): HinglishItem[] {
  const blr = calculateHra({
    basicPlusDaMonthly: 50000, hraMonthly: 25000, rentMonthly: 25000,
    months: 12, city: "Bengaluru", period: "ty2026-27",
  });
  const blrBefore = calculateHra({
    basicPlusDaMonthly: 50000, hraMonthly: 25000, rentMonthly: 30000,
    months: 12, city: "Bengaluru", period: "fy2025-26",
  });
  const blrAfter = calculateHra({
    basicPlusDaMonthly: 50000, hraMonthly: 25000, rentMonthly: 30000,
    months: 12, city: "Bengaluru", period: "ty2026-27",
  });
  return [
    {
      question: "HRA exemption kaise nikale?",
      answer: `Teen rakam mein se sabse kam wali tax-free hoti hai: asal HRA, kiraya minus (basic + DA) ka 10%, aur sheher ke hisaab se (basic + DA) ka 50% ya 40%. Example: basic + DA 50000 mahina, HRA 25000, kiraya 25000, Bengaluru — seemayein ${formatINR(blr.limits.actualHra)}, ${formatINR(blr.limits.rentMinus10PercentBasic)} aur ${formatINR(blr.limits.percentOfBasic)} hain, isliye exemption ${formatINR(blr.exemption)} hogi aur ${formatINR(blr.taxableHra)} HRA par tax lagega. HRA sirf purane regime mein milta hai.`,
    },
    {
      question: "Bengaluru metro hai kya HRA ke liye?",
      answer: `1 April 2026 se haan. Tax Year 2026-27 se aath sheheron mein 50% seema hai: Delhi, Mumbai, Kolkata, Chennai, Hyderabad, Pune, Ahmedabad aur Bengaluru. FY 2025-26 tak Bengaluru mein 40% seema thi. Example: basic + DA 50000, HRA 25000, kiraya 30000 par exemption pehle ${formatINR(blrBefore.exemption)} thi, ab ${formatINR(blrAfter.exemption)} hai. Upar period badalkar dono hisaab dekh sakte hain.`,
    },
    {
      question: "Kiraya na dein to HRA par tax lagega kya?",
      answer:
        "Haan. Agar aap kiraya nahi dete ya apne ghar mein rehte hain to poora HRA tax yogya hoga — exemption sirf tab milti hai jab aap sach mein kiraya dekar aise ghar mein rehte hon jo aapka apna na ho. Kiraya (basic + DA) ke 10% ya usse kam ho tab bhi exemption nil hoti hai.",
    },
  ];
}

export function gstInvoiceHinglish(): HinglishItem[] {
  const line = {
    description: "Service", hsn: "9983", qty: 1, unit: "NOS", rate: 10000,
    discountPercent: 0, taxRate: 18, cessRate: 0, taxInclusive: false,
  };
  const base = {
    documentType: "tax-invoice" as const, sellerStateCode: "29",
    roundToRupee: true, otherCharges: 0, otherChargesTaxRate: 18, advancePaid: 0,
  };
  const intra = calculateInvoice([line], { ...base, placeOfSupplyCode: "29" });
  const inter = calculateInvoice([line], { ...base, placeOfSupplyCode: "27" });
  return [
    {
      question: "GST invoice kaise banaye?",
      answer: `Upar seller aur buyer ki jaankari, GSTIN, aur har item HSN/SAC, quantity, rate aur GST slab ke saath daalein. Example: 10000 rupaye ki service par 18% GST, seller aur place of supply dono Karnataka (29) hon to CGST ${num(intra.cgst)} aur SGST ${num(intra.sgst)} lagega, kul ${num(intra.payable)} rupaye. Print / PDF save karke bhej dein — sign-up nahi, kuch upload nahi hota.`,
    },
    {
      question: "CGST SGST lagega ya IGST?",
      answer: `Seller ka state aur place of supply ek hi ho to CGST + SGST (aadha-aadha), alag state ho to poora IGST. Upar wale example mein place of supply Maharashtra (27) kar dein to IGST ${num(inter.igst)} rupaye lagega, kul phir bhi ${num(inter.payable)} rupaye hi rahega.`,
    },
    {
      question: "GST invoice mein kya kya hona chahiye?",
      answer:
        "Rule 46 ke hisaab se: seller ka naam, pata, GSTIN; 16 akshar tak ka invoice number jo saal bhar mein alag ho; tareekh; buyer ka naam, pata aur registered ho to GSTIN; HSN/SAC code; item ka vivaran, quantity, taxable rakam; har tax ki dar aur rakam; doosre state ki supply mein place of supply; reverse charge hai ya nahi; aur hastakshar. Upar ki checklist kami bata deti hai.",
    },
    {
      question: "Composition scheme mein bill kaise banaye?",
      answer:
        "Document type mein Bill of Supply (composition) chunein. Composition dealer buyer se GST nahi le sakta, isliye bill mein koi tax nahi judega aur 'composition taxable person, not eligible to collect tax on supplies' likha aayega. Tax invoice mat banayein.",
    },
    {
      question: "E-invoice IRN yahan banega kya?",
      answer:
        "Nahi. E-invoice sarkari Invoice Registration Portal (IRP) par report karke banta hai, wahi IRN deta hai. 2017-18 se kisi saal turnover 5 crore se zyada raha ho to B2B invoice ke liye ye zaroori hai. Ye tool IRN nahi banata; IRN pehle se mila ho to daal kar invoice par chhapwa sakte hain.",
    },
  ];
}

import { formatPageNumber, toRoman } from "@/lib/pdf-edit";

export function rotatePdfHinglish(): HinglishItem[] {
  return [
    {
      question: "PDF ko rotate kaise kare?",
      answer:
        "Upar PDF chunein, jo page ulta ya tedha (sideways) hai use tap karke chunein, phir 90 degree ghumayein — ya ek page par ↻ dabayein. Saare page ghumane hon to 'सभी पेज 90° घुमाएँ' dabayein. Phir rotated PDF download karein. PDF upload nahi hoti, sab browser mein hota hai.",
    },
    {
      question: "Scan ki hui PDF ulta aa gaya, seedha kaise kare?",
      answer:
        "Agar poora document ulta hai to saare page 180 degree ghumayein. Sirf kuch page tedhe hain to sirf unhi ko 90 degree ghumayein. Rotation se quality kharab nahi hoti kyunki page dobara banta nahi, sirf uski disha badalti hai.",
    },
    {
      question: "Password wali PDF rotate ho sakti hai kya?",
      answer:
        "Nahi, ye tool password nahi hatata. PDF ko apne reader mein password daal kar kholein, bina password wali copy save karein (ya Print to PDF karein), phir us copy ko yahan ghumayein.",
    },
  ];
}

export function pageNumbersHinglish(): HinglishItem[] {
  return [
    {
      question: "PDF me page number kaise lagaye?",
      answer: `Upar PDF chunein, number ki jagah (neeche beech mein sabse aam hai) aur format chunein — sirf ${formatPageNumber(1, 10, "plain")}, ${formatPageNumber(1, 10, "page")}, ya ${formatPageNumber(1, 10, "of-total")} — phir 'पेज नंबर लगाएँ' dabayein aur download karein. PDF upload nahi hoti.`,
    },
    {
      question: "Pehle page (cover) par number na lage to kya kare?",
      answer:
        "'पहला पेज छोड़ें' wala option chunein. Cover page par number nahi lagega aur numbering dusre page se shuru hogi — chahein to start number bhi badal sakte hain, jaise report ke beech se shuru karna ho.",
    },
    {
      question: "Roman number (i, ii, iii) me page number kaise lagaye?",
      answer: `Format mein roman chunein: pehle page par ${toRoman(1)}, dusre par ${toRoman(2)}, chauthe par ${toRoman(4)} lagega. Thesis aur report ke shuru ke page (preface, contents) mein yehi style chalta hai.`,
    },
  ];
}

export function watermarkPdfHinglish(): HinglishItem[] {
  return [
    {
      question: "PDF par watermark kaise lagaye?",
      answer:
        "Upar PDF chunein, watermark text likhein (jaise DRAFT ya COPY), size, halka-gehra (opacity) aur tedha angle set karein, phir 'वॉटरमार्क लगाएँ' dabakar download karein. Logo lagana ho to PNG logo chunein — transparent background wala sabse saaf lagta hai. PDF upload nahi hoti.",
    },
    {
      question: "Watermark lagane se PDF surakshit ho jayegi kya?",
      answer:
        "Nahi. Watermark sirf dikhne ke liye hota hai — ye PDF ko lock ya encrypt nahi karta, aur koi bhi doosre software se ise hata ya dhak sakta hai. Draft aur copy par nishan lagane ke liye theek hai, security ke liye is par bharosa na karein.",
    },
    {
      question: "Har page par watermark lagega ya sirf kuch page par?",
      answer:
        "Default mein har page par lagta hai. Sirf kuch page chahiye hon to page range likhein, jaise 1-3, 5. Poore page par baar-baar watermark chahiye to layout mein 'पूरे पेज पर दोहराया हुआ (Tile)' chunein.",
    },
  ];
}

export function npsHinglish(): HinglishItem[] {
  const r = projectNps({ monthlyContribution: 10000, currentAge: 30, retirementAge: 60, annualReturnPercent: 10 });
  const split = npsExitSplit(r.corpus, "non-government", 80);
  const pension = annuityMonthlyPension(split.annuityAmount, 7.5);
  return [
    {
      question: "NPS mein 10000 mahina daalein to 60 saal par kitna milega?",
      answer: `30 saal ki umar se 60 saal tak har mahine 10000 daalne par kul jama ${formatINR(r.totalInvested)} hoga. 10% saalana return maanein to corpus lagbhag ${formatINR(r.corpus)} hoga. NPS bazaar se juda hai, isliye return guarantee nahi hai — kam return daalkar bhi dekhein.`,
    },
    {
      question: "NPS se 80 percent lump sum milta hai kya? Tax kitna lagega?",
      answer: `16 December 2025 se gair-sarkari khaate mein 80% tak lump sum aur kam se kam 20% annuity hai. Upar wale example mein lump sum ${formatINR(split.lumpSum)} hoga, lekin tax-free sirf corpus ka 60% yaani ${formatINR(split.taxFreeLumpSum)} hai; baaki ${formatINR(split.taxableLumpSum)} par slab rate se tax lagega. Annuity ${formatINR(split.annuityAmount)} se 7.5% rate par lagbhag ${formatINR(pension)} mahina pension banegi, jo tax yogya hai.`,
    },
    {
      question: "NPS mein tax chhoot kitni milti hai?",
      answer: "Purani vyavastha mein apne yogdaan par 80CCD(1) mein 80C seema ke andar 150000 tak aur 80CCD(1B) mein atirikt 50000 — kul 200000 tak. Nayi vyavastha mein apne yogdaan par chhoot nahi hai. Employer ka yogdaan 80CCD(2) mein dono vyavastha mein chhoot yogya hai.",
    },
  ];
}

export function gratuityHinglish(): HinglishItem[] {
  const g = calculateGratuity({ monthlyBasicPlusDa: 50000, years: 10, months: 0, mode: "covered" });
  const g5 = calculateGratuity({ monthlyBasicPlusDa: 30000, years: 5, months: 0, mode: "covered" });
  return [
    {
      question: "Gratuity kaise nikale? Formula kya hai?",
      answer: `Covered sansthan mein gratuity = (aakhiri basic + DA) x 15/26 x seva ke saal. Example: basic + DA 50000 mahina aur 10 saal seva par gratuity ${formatINR(g.payable)} hogi. 6 mahine se zyada ka hissa poora saal gina jaata hai.`,
    },
    {
      question: "5 saal mein gratuity kitni milegi?",
      answer: `Basic + DA 30000 mahina aur 5 saal seva par gratuity ${formatINR(g5.payable)} hogi. Retirement ya istife par kam se kam 5 saal ki nirantar seva chahiye; mrityu ya apangta par ye shart nahi hai. Fixed-term karmchari 21 November 2025 se 1 saal baad anupaat mein paatra hain.`,
    },
    {
      question: "Gratuity par tax lagta hai kya?",
      answer: "Gair-sarkari karmchari ke liye tax chhoot teen rakam mein sabse kam tak hai: formula se bani rakam, 2000000 rupaye, aur mili hui gratuity (not-covered mein formula ki jagah aakhiri 10 mahine ki ausat salary ka aadha x poore saal). Chhoot se zyada hisse par salary aay ke roop mein tax lagta hai. Sarkari karmchari ki gratuity poori tax-mukt hai.",
    },
  ];
}

export function documentScannerHinglish(): HinglishItem[] {
  return [
    {
      question: "Mobile se document scan kaise kare bina app ke?",
      answer:
        "Upar camera se photo lein ya photo chunein. Document ke corner apne-aap milne ki koshish hoti hai; na milein to chaaron corner kagaz ke kinaron par khinch dein. Phir mode chunein (kala-safed sabse saaf aur chhota banta hai) aur PDF banayein dabayein. Koi app install nahi karna, aur photo upload bhi nahi hoti — sab browser mein hota hai.",
    },
    {
      question: "Scan PDF 100 KB se kam kaise banaye?",
      answer:
        "Output mein 100 KB target chunein aur black and white mode rakhein. Tool quality aur size khud ghata kar target ke neeche laane ki koshish karta hai, aur agar na ho sake to saaf bata deta hai ki sabse chhota size kitna bana. Zyada page hon to har file mein kam page rakhein.",
    },
    {
      question: "Photo tedhi aayi hai, scan seedha kaise hoga?",
      answer:
        "Corner kagaz ke asal kinaron par rakhein — tool perspective theek karke kagaz ko seedha page bana deta hai — output page size A4, Letter ya kagaz ka asli anupaat (original ratio), jo aap chunein. Kagaz ko gehre rang ki mez par rakhein to corner apne-aap milne ke chance badh jaate hain. Safed kagaz safed mez par ho to corner haath se khinchne pad sakte hain.",
    },
    {
      question: "Kya ye scanner text padhta hai (OCR)?",
      answer:
        "Nahi. Ye tool sirf photo ko seedha aur saaf karke PDF ya JPG banata hai; text nahi padhta aur Word file nahi banata. Form upload, certificate aur marksheet bhejne ke liye yehi chahiye hota hai.",
    },
  ];
}

export function whiteBackgroundHinglish(): HinglishItem[] {
  return [
    {
      question: "Photo ka background white kaise kare exam form ke liye?",
      answer:
        "Upar apni photo daalein, safed (white) background chuna rakhein, aur removal ki taakat itni rakhein ki purana background hat jaye par baal aur kapde salamat rahein. Kinare brush se theek karein, phir apni exam ka preset chunein (jaise IBPS 20-50 KB) aur JPG download karein. Photo upload nahi hoti — sab browser mein hota hai.",
    },
    {
      question: "Passport photo ka background change karna safe hai kya?",
      answer:
        "Sirf background badalna aam taur par theek hai, lekin chehra badalna, sundar banana ya reshape karna risky hai — edited photo reject ho sakti hai. Ye tool sirf background badalta hai, chehra nahi chhoota. Phir bhi apna notice zaroor padhein: kuch exam (SSC, RRB) upload ki jagah portal mein live photo lete hain aur ID se milaan karte hain, isliye puraani ya edited lagne wali photo wahan risky hai.",
    },
    {
      question: "Background hatane par baal kat rahe hain, kya karun?",
      answer:
        "Removal ki taakat thodi kam karein, kinare ki narmi (edge softness) badhayein, aur restore brush se kate hue baal wapas layein. Sabse achha result saadi, ek rang ki deewar ke saamne li gayi photo par milta hai — bheed-bhaad wala background, udte baal aur safed deewar par safed kapde mushkil hote hain.",
    },
    {
      question: "Kya photo kisi server par upload hoti hai?",
      answer:
        "Nahi. Mashhoor background remover photo apne server par bhejte hain, lekin ye tool background aapke phone par hi badalta hai. Aapke chehre ki photo device se bahar nahi jaati.",
    },
  ];
}

export function epfHinglish(): HinglishItem[] {
  const ceiling = calculateEpf({
    monthlyBasicDa: 40000, basis: "ceiling", epsMember: true, vpfMonthly: 0,
    currentBalance: 200000, currentAge: 30, retirementAge: 58,
    annualHikePercent: 5, annualRatePercent: 8.25,
  });
  const withVpf = calculateEpf({
    monthlyBasicDa: 40000, basis: "ceiling", epsMember: true, vpfMonthly: 5000,
    currentBalance: 200000, currentAge: 30, retirementAge: 58,
    annualHikePercent: 5, annualRatePercent: 8.25,
  });
  return [
    {
      question: "EPF mein retirement par kitna milega?",
      answer: `Udaharan: basic+DA 40000, PF 25000 ki wage ceiling par (17 Sep 2026 se ceiling 15000 se badhkar 25000 hui), abhi balance 200000, umar 30 se 58 tak, rate 8.25% (FY2025-26 ka declared rate) rahe to EPF balance lagbhag ₹${num(ceiling.finalBalance)} hoga. Har mahine aapke 3000 aur employer ke EPF hisse 917 milakar 3917 jama hota hai; employer ka 2083 EPS pension mein jata hai.`,
    },
    {
      question: "PF mein 12% kat-ta hai, employer ka paisa kahan jata hai?",
      answer: "Aapka 12% poora EPF mein jata hai. Employer bhi 12% deta hai, lekin usmein se 8.33% (25000 ceiling par zyada se zyada 2083) EPS pension mein jata hai aur bacha hua hissa (ceiling par 917) aapke EPF mein. EDLI beema aur admin charges employer alag se deta hai, aapki salary se nahi kat-te.",
    },
    {
      question: "VPF mein extra 5000 mahina daalein to kitna hoga?",
      answer: `Upar wale udaharan mein har mahine 5000 VPF extra daalne se 58 ki umar par balance lagbhag ₹${num(withVpf.finalBalance)} ho jayega. Dhyaan dein: ek saal mein aapka apna yogdan (12% + VPF) 250000 se zyada ho to usse upar ki rakam ke byaaj par tax lagta hai.`,
    },
  ];
}

export function loanEligibilityHinglish(): HinglishItem[] {
  const ex = calculateLoanEligibility({
    monthlyIncome: 100000, existingEmis: 10000, foirPercent: 50,
    annualRatePercent: 8.5, months: 240,
  });
  const noEmi = calculateLoanEligibility({
    monthlyIncome: 100000, existingEmis: 0, foirPercent: 50,
    annualRatePercent: 8.5, months: 240,
  });
  return [
    {
      question: "100000 salary par kitna home loan milega?",
      answer: `Bank FOIR dekhte hain — aam taur par net salary ka lagbhag 50% sab EMI milakar. 100000 net salary, 10000 ki maujooda EMI ho to nayi EMI ke liye 40000 bachta hai, aur 8.5% par 20 saal mein lagbhag ₹${num(Math.round(ex.maxLoan))} ka loan banta hai. Maujooda EMI na ho to lagbhag ₹${num(Math.round(noEmi.maxLoan))}. Ye andaza hai, bank ki apni FOIR seema aur credit score se rakam badal sakti hai.`,
    },
    {
      question: "FOIR kya hota hai, bank kitna FOIR lete hain?",
      answer:
        "FOIR matlab aapki net monthly income ka woh hissa jo bank sab EMI mein jaane deta hai. RBI ne koi FOIR tay nahi kiya — har bank ki apni seema hai: kam income par 40–50%, aam taur par lagbhag 50%, zyada income par 55–65% tak. Upar slider se apne bank ki seema rakhkar hisaab badal sakte hain.",
    },
    {
      question: "Co-applicant jodne se loan zyada milega kya?",
      answer:
        "Aam taur par haan. Kaamkaji jeevansathi ya mata-pita ko co-applicant banane se dono ki income jud jaati hai aur FOIR seema kul income par lagti hai. Unki maujooda EMI bhi gini jaati hai. Kaunsi income bank jodega, ye bank ki policy par hai — pehle bank se pakka karein.",
    },
  ];
}

export function jsonFormatterHinglish(): HinglishItem[] {
  return [
    {
      question: "JSON format kaise karein, galti kahan hai kaise pata chalega?",
      answer:
        "Upar apna JSON paste karein — sahi hoga to format hokar dikhega, galat hoga to exact line aur column number milega jahan galti hai. Aam galtiyan: aakhri item ke baad extra comma, single quote (' ') ki jagah double quote chahiye, aur key par quote na lagana. Paste kiya JSON kahin upload nahi hota, browser mein hi rehta hai.",
    },
    {
      question: "JSON minify karne se kya hota hai?",
      answer:
        "Minify saari extra jagah aur nayi line hata deta hai, file chhoti ho jati hai aur API mein bhejne ke liye sahi rehti hai. Data bilkul wahi rehta hai, sirf dikhne ka tareeka badalta hai. Sort keys wala option keys ko A–Z kram mein laga deta hai, jisse do JSON file ka farak (diff) dekhna aasan hota hai.",
    },
  ];
}

export function base64Hinglish(): HinglishItem[] {
  return [
    {
      question: "Base64 encode/decode kaise karein, Hindi text chalega kya?",
      answer:
        "Haan, chalega. Upar text likhkar Encode dabayein, Base64 mil jayega; Base64 paste karke Decode dabayein, asli text wapas. Hindi aur emoji ke liye ye UTF-8 tareeka use karta hai, isliye akshar bigadte nahi. File bhi Base64 mein badli ja sakti hai aur Base64 se file wapas ban sakti hai — sab browser mein, upload kuch nahi hota.",
    },
    {
      question: "Kya Base64 password chhupane ke liye safe hai?",
      answer:
        "Bilkul nahi. Base64 sirf ek encoding hai, encryption nahi — koi bhi use ek second mein wapas asli text mein badal sakta hai. Password ya token ko Base64 karke safe mat samjhein.",
    },
  ];
}

export function urlEncodeHinglish(): HinglishItem[] {
  return [
    {
      question: "URL encode kyun karna padta hai?",
      answer:
        "URL mein space, Hindi akshar aur & = ? jaise nishan seedhe nahi chal sakte, isliye unhe %20, %26 jaise code mein badla jata hai. Upar apna link ya text daalein, encoded roop mil jayega. Ek value ke liye Component mode aur pure link ke liye Full URL mode chunein.",
    },
    {
      question: "Query string ke parameter kaise badlein?",
      answer:
        "Apna pura link upar paste karke Query parameters wala button dabayein — saare parameter table mein khul jayenge. Value badlein, naya parameter jodein ya hatayein, aur neeche bana hua naya URL copy kar lein.",
    },
  ];
}

export function bmiHinglish(): HinglishItem[] {
  const ex = bmi(70, 170)!;
  const range = healthyWeightRange(170, "indian")!;
  return [
    {
      question: "BMI kaise nikale, 170 cm aur 70 kg ka BMI kitna hoga?",
      answer: `BMI = wazan (kg) ÷ (height metre mein × height metre mein). 70 kg aur 170 cm (1.70 m) ka BMI = 70 ÷ (1.70 × 1.70) = lagbhag ${num(Math.round(ex * 10) / 10)}. WHO ke hisaab se ye normal hai (18.5–24.9), lekin Bharatiya/Asian cut-off mein 23 ya usse upar overweight maana jata hai, isliye yahi number India mein overweight dikhega. 170 cm ke liye Bharatiya swasth wazan lagbhag ${num(Math.round(range.minKg * 10) / 10)}–${num(Math.round(range.maxKg * 10) / 10)} kg hai.`,
    },
    {
      question: "Bharat mein normal BMI kitna hota hai?",
      answer:
        "Bharatiya/Asian cut-off: 18.5 se kam kam wazan, 18.5–22.9 normal, 23–24.9 overweight, 25 ya zyada motapa (obesity). WHO ka vaishvik scale zyada hai: normal 24.9 tak, overweight 25 se, motapa 30 se. ICMR-NIN ki 2024 diet guidelines sehat ki seema 23 par rakhti hain lekin motapa 27.5 se upar batati hain. Ye sirf jaankari hai, ilaaj ya diet plan nahi — chinta ho to doctor se milein.",
    },
    {
      question: "Height feet-inch mein hai, BMI kaise nikale?",
      answer:
        "Upar ft/in wala button chunein aur feet-inch daalein, calculator khud cm mein badal lega (1 inch = 2.54 cm). Jaise 5 feet 7 inch = lagbhag 170 cm. Wazan kg mein daalein, BMI turant dikhega — kuch bhi upload nahi hota.",
    },
  ];
}

export function bmrHinglish(): HinglishItem[] {
  const b = bmrMifflin("male", 70, 170, 30);
  const daily = tdee(b, "moderate");
  return [
    {
      question: "BMR aur TDEE kya hota hai, roz kitni calorie chahiye?",
      answer: `BMR matlab pure aaram par sharir ka calorie kharch; TDEE matlab BMR × activity level, yani pure din ka kharch. Udaharan: 30 saal ke purush, 70 kg, 170 cm ka BMR (Mifflin–St Jeor formula) lagbhag ${num(Math.round(b))} kcal/day hai. Moderate activity (hafte mein 3–5 din exercise, ×1.55) par TDEE lagbhag ${num(Math.round(daily))} kcal/day — itna khane se wazan aam taur par bana rehta hai. Ye andaza hai, har insaan mein ±10% ya zyada farak ho sakta hai.`,
    },
    {
      question: "Wazan ghatane ke liye kitni calorie kam karein?",
      answer:
        "Dheere-dheere ghatana hi surakshit maana jata hai: hafte mein lagbhag 0.25–0.5 kg ke liye TDEE se roz lagbhag 275–550 kcal kam. Crash diet na karein — aam taur par mahilaon ke liye 1,200 aur purushon ke liye 1,500 kcal/day se neeche bina doctor/dietitian ki nigrani jaana theek nahi maana jata. Ye diet plan nahi hai; personal salah ke liye doctor ya dietitian se milein.",
    },
  ];
}

export function rentReceiptHinglish(): HinglishItem[] {
  const receipts = buildReceipts({
    tenantName: "", landlordName: "", landlordPan: "", propertyAddress: "",
    landlordAddress: "", monthlyRent: 15000, paymentMode: "bank-transfer",
    startMonth: "2026-04", months: 12, changeMonth: "", changedRent: 0, startNumber: 1,
  });
  const total = receipts.reduce((s, r) => s + r.amount, 0);
  return [
    {
      question: "HRA ke liye rent receipt kaise banaye?",
      answer: `Upar apna naam, makaan malik ka naam aur PAN, makaan ka pata, mahina kiraya aur payment ka tareeka daalein, pehla mahina aur raseedon ki sankhya (1–12) chunein, phir Print / PDF save karein. Example: 15000 mahina kiraya, April se March tak 12 raseedein, kul ${formatINR(total)} — ye 1,00,000 se zyada hai isliye employer makaan malik ka PAN maangega. Har raseed par makaan malik ke sign zaroor karwayein; bina sign raseed maanya nahi hoti.`,
    },
    {
      question: "Rent receipt par revenue stamp kab lagta hai?",
      answer:
        "5000 se zyada ki raseed par 1 rupaye ka revenue stamp lagta hai (Indian Stamp Act), jis par makaan malik sign karte hain. Cash kiraya 5000 se zyada ho to employer aam taur par stamp wali raseed hi maangta hai. Bank transfer ya UPI mein bank record bhi saboot hota hai, phir bhi kuch employer stamp maangte hain — generator har 5000 se zyada wali raseed par stamp ka box dikhata hai.",
    },
    {
      question: "Kiraya 50000 se zyada ho to TDS katna padega kya?",
      answer:
        "Haan, mahina kiraya 50000 se zyada ho to kirayedaar ko kiraye par 2% TDS kaatkar jama/report karna pad sakta hai. Aur yaad rakhein HRA ka tax-free hissa sirf purane regime mein milta hai — naye regime mein rent receipt se tax nahi ghatta. Bina diye kiraye ki raseed banana dhokha hai.",
    },
  ];
}

export function numberToWordsHinglish(): HinglishItem[] {
  const lakh = numberToWords("100000", "indian", "plain");
  const cheque = numberToWords("123456.78", "indian", "rupees");
  const crore = numberToWords("10000000", "indian", "plain");
  const million = numberToWords("10000000", "international", "plain");
  const w = (r: typeof lakh) => (r.ok ? r.words : "");
  return [
    {
      question: "100000 ko shabdon mein kaise likhe?",
      answer: `100000 shabdon mein: ${w(lakh)} (ek lakh). Bharatiya system mein 1,00,000 likha jata hai — pehle teen ank, phir do-do ank ke hisse. Upar number daalte hi shabdon mein jawab mil jayega.`,
    },
    {
      question: "Cheque par amount shabdon mein kaise likhe?",
      answer: `Example: 123456.78 cheque par aise likha jayega — "${w(cheque)}". Rupees pehle, paise baad mein, aur aakhir mein Only, taaki baad mein koi aur shabd na jod sake. Apni rakam upar daalkar copy kar lein.`,
    },
    {
      question: "1 crore mein kitne zero hote hain?",
      answer: `1 crore = 10000000, yaani 1 ke baad 7 zero, shabdon mein ${w(crore)}. International system mein yahi rakam ${w(million)} (ten million) kahlati hai — upar dono system badalkar dekh sakte hain.`,
    },
    {
      question: "Amount in words mein paise kaise likhe?",
      answer:
        "Paise decimal ke baad ke do ank hain: 500.50 ka matlab hai paanch sau rupees aur pachaas paise. Do se zyada decimal ank hon to pehle rakam ko najdeeki paise tak round karein — ye tool paise khud round nahi karta, taaki cheque par galat rakam na likhi jaye.",
    },
  ];
}

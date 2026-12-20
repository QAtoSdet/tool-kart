import { describe, it, expect } from "vitest";
import {
  daysInMonth,
  isLeapYear,
  parseISODate,
  daysBetween,
  diffYMD,
  calculateAge,
  addDays,
  toISO,
  parseDMYDate,
  toDMY,
  addToDate,
  signedDaysBetween,
  businessDaysBetween,
  turnsAgeOn,
  checkEligibility,
  weekdayName,
} from "./date-math";

describe("isLeapYear", () => {
  it("applies the Gregorian rules", () => {
    expect(isLeapYear(2000)).toBe(true); // divisible by 400
    expect(isLeapYear(1900)).toBe(false); // divisible by 100 not 400
    expect(isLeapYear(2024)).toBe(true); // divisible by 4
    expect(isLeapYear(2023)).toBe(false);
  });
});

describe("daysInMonth", () => {
  it("handles February in leap and non-leap years", () => {
    expect(daysInMonth(2024, 2)).toBe(29);
    expect(daysInMonth(2023, 2)).toBe(28);
  });
  it("handles 30/31-day months", () => {
    expect(daysInMonth(2023, 4)).toBe(30);
    expect(daysInMonth(2023, 12)).toBe(31);
  });
});

describe("parseISODate", () => {
  it("parses valid dates", () => {
    expect(parseISODate("2024-02-29")).toEqual({ year: 2024, month: 2, day: 29 });
  });
  it("rejects invalid dates", () => {
    expect(parseISODate("2023-02-29")).toBeNull(); // not a leap year
    expect(parseISODate("2023-13-01")).toBeNull();
    expect(parseISODate("not-a-date")).toBeNull();
    expect(parseISODate("2023-04-31")).toBeNull(); // April has 30 days
  });
});

describe("diffYMD", () => {
  it("computes a simple full-year difference", () => {
    expect(diffYMD({ year: 2000, month: 1, day: 1 }, { year: 2020, month: 1, day: 1 })).toEqual({
      years: 20,
      months: 0,
      days: 0,
    });
  });

  it("borrows days across a month boundary", () => {
    // From Jan 31 to Mar 1 (2023): 1 month 1 day? Count: Jan31->Feb28 = ~1 month minus, then +1 day
    const r = diffYMD({ year: 2023, month: 1, day: 31 }, { year: 2023, month: 3, day: 1 });
    expect(r).toEqual({ years: 0, months: 1, days: 1 });
  });

  it("borrows months across a year boundary", () => {
    const r = diffYMD({ year: 2000, month: 12, day: 15 }, { year: 2001, month: 1, day: 10 });
    // Dec 15 -> Jan 10: 0 years, 0 months, borrow: days = 10-15 = -5 -> +31 (Dec) = 26, months -1 -> +12... 
    expect(r.years).toBe(0);
    expect(r.months).toBe(0);
    expect(r.days).toBe(26);
  });

  it("handles a leap-day birth to a non-leap year", () => {
    // Convention: a Feb 29 birthday completes on the last day of February
    // (Feb 28) in non-leap years, so this is exactly 23 years.
    const r = diffYMD({ year: 2000, month: 2, day: 29 }, { year: 2023, month: 2, day: 28 });
    expect(r).toEqual({ years: 23, months: 0, days: 0 });
    // One day earlier it is not yet complete: 22 years and some months/days.
    const before = diffYMD({ year: 2000, month: 2, day: 29 }, { year: 2023, month: 2, day: 27 });
    expect(before.years).toBe(22);
  });
});

describe("daysBetween", () => {
  it("counts whole days including across a leap day", () => {
    expect(
      daysBetween({ year: 2024, month: 2, day: 28 }, { year: 2024, month: 3, day: 1 }),
    ).toBe(2); // Feb 28 -> Feb 29 -> Mar 1
    expect(
      daysBetween({ year: 2023, month: 2, day: 28 }, { year: 2023, month: 3, day: 1 }),
    ).toBe(1);
  });
});

describe("calculateAge", () => {
  it("computes age and days to next birthday", () => {
    const age = calculateAge(
      { year: 1990, month: 6, day: 15 },
      { year: 2024, month: 6, day: 15 },
    );
    expect(age.years).toBe(34);
    expect(age.months).toBe(0);
    expect(age.days).toBe(0);
    expect(age.daysToNextBirthday).toBe(0); // today is the birthday
  });

  it("computes days to the next birthday later in the year", () => {
    const age = calculateAge(
      { year: 1990, month: 12, day: 31 },
      { year: 2024, month: 12, day: 25 },
    );
    expect(age.daysToNextBirthday).toBe(6);
  });

  it("reports the correct birth weekday", () => {
    // 2000-01-01 was a Saturday.
    const age = calculateAge(
      { year: 2000, month: 1, day: 1 },
      { year: 2024, month: 1, day: 1 },
    );
    expect(age.bornOnWeekday).toBe("Saturday");
  });
});

describe("addDays", () => {
  it("adds across month/year boundaries", () => {
    expect(toISO(addDays({ year: 2023, month: 12, day: 31 }, 1))).toBe("2024-01-01");
    expect(toISO(addDays({ year: 2024, month: 2, day: 28 }, 1))).toBe("2024-02-29");
  });
  it("subtracts with negative values", () => {
    expect(toISO(addDays({ year: 2024, month: 1, day: 1 }, -1))).toBe("2023-12-31");
  });
});

describe("parseDMYDate (typed DD/MM/YYYY entry)", () => {
  it("parses Indian-format dates with / - . separators", () => {
    expect(parseDMYDate("15/08/2001")).toEqual({ year: 2001, month: 8, day: 15 });
    expect(parseDMYDate("5-1-2027")).toEqual({ year: 2027, month: 1, day: 5 });
    expect(parseDMYDate("29.02.2024")).toEqual({ year: 2024, month: 2, day: 29 });
  });
  it("rejects impossible dates instead of rolling over", () => {
    expect(parseDMYDate("29/02/2023")).toBeNull(); // not a leap year
    expect(parseDMYDate("31/04/2026")).toBeNull(); // April has 30 days
    expect(parseDMYDate("15/13/2001")).toBeNull();
    expect(parseDMYDate("2001-08-15")).toBeNull(); // ISO is not DD/MM/YYYY
    expect(parseDMYDate("")).toBeNull();
  });
  it("round-trips with toDMY", () => {
    expect(toDMY({ year: 2001, month: 8, day: 5 })).toBe("05/08/2001");
  });
});

describe("addToDate (add/subtract years, months, weeks, days)", () => {
  it("adds days and weeks across leap day", () => {
    expect(toISO(addToDate({ year: 2024, month: 2, day: 28 }, { days: 1 }))).toBe("2024-02-29");
    expect(toISO(addToDate({ year: 2026, month: 12, day: 20 }, { weeks: 2 }))).toBe("2027-01-03");
  });
  it("clamps month-end when adding months (31 Jan + 1 month)", () => {
    expect(toISO(addToDate({ year: 2023, month: 1, day: 31 }, { months: 1 }))).toBe("2023-02-28");
    expect(toISO(addToDate({ year: 2024, month: 1, day: 31 }, { months: 1 }))).toBe("2024-02-29");
  });
  it("clamps month-end when subtracting months (31 Mar - 1 month)", () => {
    expect(toISO(addToDate({ year: 2023, month: 3, day: 31 }, { months: -1 }))).toBe("2023-02-28");
    expect(toISO(addToDate({ year: 2023, month: 1, day: 31 }, { months: -1 }))).toBe("2022-12-31");
  });
  it("adds years to a leap-day date with the Feb 28 convention", () => {
    expect(toISO(addToDate({ year: 2024, month: 2, day: 29 }, { years: 1 }))).toBe("2025-02-28");
    expect(toISO(addToDate({ year: 2024, month: 2, day: 29 }, { years: 4 }))).toBe("2028-02-29");
  });
  it("applies months before days", () => {
    // 31 Jan + 1 month (clamped to 28 Feb) + 1 day = 1 Mar.
    expect(toISO(addToDate({ year: 2023, month: 1, day: 31 }, { months: 1, days: 1 }))).toBe("2023-03-01");
  });
  it("subtracts a combined offset", () => {
    expect(
      toISO(addToDate({ year: 2027, month: 1, day: 1 }, { years: -18 })),
    ).toBe("2009-01-01");
  });
});

describe("signedDaysBetween / businessDaysBetween", () => {
  it("signs the direction", () => {
    const a = { year: 2026, month: 12, day: 20 };
    const b = { year: 2027, month: 1, day: 1 };
    expect(signedDaysBetween(a, b)).toBe(12);
    expect(signedDaysBetween(b, a)).toBe(-12);
  });
  it("counts Mon-Fri days, start exclusive, end inclusive (weekends only)", () => {
    // Fri 2026-12-18 -> Mon 2026-12-21 passes Sat, Sun, Mon: 1 business day.
    expect(weekdayName({ year: 2026, month: 12, day: 18 })).toBe("Friday");
    expect(
      businessDaysBetween({ year: 2026, month: 12, day: 18 }, { year: 2026, month: 12, day: 21 }),
    ).toBe(1);
    // A full Mon->Mon week contains 5 business days.
    expect(
      businessDaysBetween({ year: 2026, month: 12, day: 21 }, { year: 2026, month: 12, day: 28 }),
    ).toBe(5);
    expect(
      businessDaysBetween({ year: 2026, month: 12, day: 21 }, { year: 2026, month: 12, day: 21 }),
    ).toBe(0);
  });
  it("is antisymmetric for reversed ranges", () => {
    const a = { year: 2026, month: 12, day: 18 };
    const b = { year: 2026, month: 12, day: 28 };
    expect(businessDaysBetween(b, a)).toBe(-businessDaysBetween(a, b));
  });
});

describe("checkEligibility (completed years on a cut-off date)", () => {
  const birth = { year: 2009, month: 1, day: 1 };
  it("counts turning the minimum age exactly on the cut-off as meeting it", () => {
    const r = checkEligibility(birth, { year: 2027, month: 1, day: 1 }, { minYears: 18 });
    expect(r.completedYears).toBe(18);
    expect(r.meetsMin).toBe(true);
    expect(r.eligible).toBe(true);
  });
  it("fails the minimum one day before the birthday", () => {
    const r = checkEligibility(birth, { year: 2026, month: 12, day: 31 }, { minYears: 18 });
    expect(r.completedYears).toBe(17);
    expect(r.meetsMin).toBe(false);
    expect(r.eligible).toBe(false);
  });
  it("maximum is completed years <= max, up to the day before turning max+1", () => {
    const older = { year: 1999, month: 1, day: 2 };
    // On 2027-01-01 they are 27 completed years (turn 28 tomorrow): within max 27.
    expect(checkEligibility(older, { year: 2027, month: 1, day: 1 }, { maxYears: 27 }).meetsMax).toBe(true);
    // On their 28th birthday completed years = 28: outside max 27.
    expect(checkEligibility(older, { year: 2027, month: 1, day: 2 }, { maxYears: 27 }).meetsMax).toBe(false);
  });
  it("checks min and max together and reports exact age", () => {
    const r = checkEligibility(
      { year: 2001, month: 8, day: 15 },
      { year: 2027, month: 1, day: 1 },
      { minYears: 18, maxYears: 27 },
    );
    expect(r.age).toEqual({ years: 25, months: 4, days: 17 });
    expect(r.eligible).toBe(true);
  });
  it("no limits given means no verdict", () => {
    const r = checkEligibility(birth, { year: 2027, month: 1, day: 1 }, {});
    expect(r.meetsMin).toBeNull();
    expect(r.meetsMax).toBeNull();
    expect(r.eligible).toBe(false);
  });
  it("turnsAgeOn uses the Feb 28 convention for leap-day births", () => {
    expect(toISO(turnsAgeOn({ year: 2008, month: 2, day: 29 }, 18))).toBe("2026-02-28");
    expect(toISO(turnsAgeOn({ year: 2009, month: 1, day: 1 }, 18))).toBe("2027-01-01");
  });
});

describe("calculateAge totals", () => {
  it("reports total weeks/months and the next birthday date", () => {
    const age = calculateAge({ year: 2001, month: 8, day: 15 }, { year: 2027, month: 1, day: 1 });
    expect(age.totalMonths).toBe(25 * 12 + 4);
    expect(age.totalWeeks * 7 + age.weekRemainderDays).toBe(age.totalDays);
    expect(toISO(age.nextBirthdayDate)).toBe("2027-08-15");
    expect(age.turningAge).toBe(26);
    expect(age.daysToNextBirthday).toBe(226);
  });
});

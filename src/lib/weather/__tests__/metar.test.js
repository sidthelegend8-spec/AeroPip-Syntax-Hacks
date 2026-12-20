import { describe, expect, it } from "vitest";
import { EXAMPLE_REPORTS, FLIGHT_CATEGORIES, STATIONS, decodeMetar, flightCategory } from "../metar";

const EM_DASH = /\u2014/;
const group = (raw, text) => decodeMetar(raw).groups.find((g) => g.text === text);

describe("EXAMPLE_REPORTS", () => {
  it("has exactly six reports with unique ids, short titles and raw text", () => {
    expect(EXAMPLE_REPORTS).toHaveLength(6);
    expect(new Set(EXAMPLE_REPORTS.map((r) => r.id)).size).toBe(6);
    for (const r of EXAMPLE_REPORTS) {
      expect(r.id).toMatch(/^[a-z0-9-]+$/);
      expect(r.title.length).toBeGreaterThan(3);
      expect(r.title.length).toBeLessThanOrEqual(20);
      expect(r.raw).toMatch(/^METAR K[A-Z]{3} \d{6}Z /);
    }
  });

  it("uses only the course's fictional airports, each labelled fictional", () => {
    for (const r of EXAMPLE_REPORTS) {
      expect(Object.keys(STATIONS)).toContain(r.station);
      expect(r.raw.split(" ")[1]).toBe(r.station);
      expect(r.stationName).toBe(STATIONS[r.station]);
      expect(r.fictional).toBe(true);
      expect(group(r.raw, r.station).meaning).toMatch(/fictional/i);
    }
    expect(STATIONS).toEqual({
      KALD: "Alder Field",
      KGRC: "Granite City",
      KLKZ: "Lakeport International",
      KFHV: "Fairhaven",
      KBCH: "Birch Point",
      KCDV: "Cedar Valley",
    });
  });

  it.each(EXAMPLE_REPORTS.map((r) => [r.id, r]))("%s decodes every group with no unknowns", (_, r) => {
    const d = decodeMetar(r.raw);
    expect(d.groups.filter((g) => g.kind === "unknown")).toEqual([]);
    expect(d.groups.map((g) => g.text).join(" ")).toBe(r.raw);
    for (const g of d.groups) {
      expect(g.label.length).toBeGreaterThan(2);
      expect(g.meaning.length).toBeGreaterThan(10);
      expect(g.meaning).not.toMatch(EM_DASH);
      expect(g.meaning).not.toMatch(/undefined|NaN|null/);
    }
    expect(d.visibilitySm).toBeGreaterThan(0);
    expect(Number.isFinite(d.temperatureC)).toBe(true);
    expect(Number.isFinite(d.dewpointC)).toBe(true);
    expect(d.altimeterInHg).toBeGreaterThan(29);
    expect(d.altimeterInHg).toBeLessThan(31);
  });

  it("runs from a clear VFR day to the worst category", () => {
    expect(EXAMPLE_REPORTS.map((r) => decodeMetar(r.raw).category)).toEqual(["VFR", "VFR", "MVFR", "IFR", "LIFR", "LIFR"]);
  });

  it("covers the codes a beginner meets first", () => {
    const all = EXAMPLE_REPORTS.map((r) => r.raw).join(" ");
    for (const code of [" -RA ", " +TSRA ", " BR ", " FG ", " VCSH ", " FEW", " SCT", " BKN", " OVC", " VV", "CB ", " CLR ", " AUTO ", " RMK AO2 SLP", "00000KT"]) {
      expect(all).toContain(code);
    }
    expect(all).toMatch(/ \d{5}G\d{2}KT /); // gusts
    expect(all).toMatch(/ \d{3}V\d{3} /); // variable direction
    expect(all).toMatch(/ \d \d\/\dSM /); // whole number and fraction
    expect(all).toMatch(/ \d\/\dSM /); // fraction only
    expect(all).toMatch(/ M\d{2}\/M\d{2} /); // below-zero temperature and dewpoint
    expect(all).not.toMatch(EM_DASH);
  });

  it("decodes the thunderstorm report into the right fields", () => {
    const d = decodeMetar(EXAMPLE_REPORTS[5].raw);
    expect(d.station).toBe("KALD");
    expect(d.wind).toEqual({ directionDeg: 240, variable: false, calm: false, speedKt: 18, gustKt: 32, rangeDeg: [200, 280] });
    expect(d.visibilitySm).toBe(0.75);
    expect(d.ceilingFt).toBe(700);
    expect(d.temperatureC).toBe(21);
    expect(d.dewpointC).toBe(19);
    expect(d.altimeterInHg).toBe(29.79);
  });
});

describe("report header", () => {
  const raw = "METAR KALD 041753Z AUTO 27008KT 10SM CLR 22/09 A3012";

  it("explains type, station, time and modifier", () => {
    expect(group(raw, "METAR")).toMatchObject({ kind: "type", label: "Report type" });
    expect(group(raw, "KALD").meaning).toContain("Alder Field");
    expect(group(raw, "041753Z")).toMatchObject({ kind: "time" });
    expect(group(raw, "041753Z").meaning).toContain("17:53 UTC");
    expect(group(raw, "041753Z").meaning).toContain("day 4");
    expect(group(raw, "AUTO")).toMatchObject({ kind: "modifier" });
    expect(decodeMetar(raw).time).toEqual({ day: 4, hour: 17, minute: 53 });
  });

  it("knows SPECI and COR", () => {
    const d = decodeMetar("SPECI KGRC 121805Z COR 31012KT 10SM SKC 17/04 A3005");
    expect(d.groups[0].meaning).toMatch(/special/i);
    expect(d.groups.find((g) => g.text === "COR").meaning).toMatch(/correct/i);
  });

  it("describes an unknown station without claiming it is fictional", () => {
    const m = group("METAR KXYZ 041753Z 27008KT 10SM CLR 22/09 A3012", "KXYZ");
    expect(m.kind).toBe("station");
    expect(m.meaning).not.toMatch(/fictional/i);
  });
});

describe("wind", () => {
  it("reads direction, speed and gusts in plain words", () => {
    const g = group("METAR KALD 041753Z 27012G20KT 10SM CLR 22/09 A3012", "27012G20KT");
    expect(g.kind).toBe("wind");
    expect(g.meaning.startsWith("Wind from 270 degrees (west) at 12 knots, gusting to 20 knots.")).toBe(true);
    expect(decodeMetar("METAR KALD 041753Z 27012G20KT 10SM CLR 22/09 A3012").wind).toEqual({
      directionDeg: 270,
      variable: false,
      calm: false,
      speedKt: 12,
      gustKt: 20,
      rangeDeg: null,
    });
  });

  it("handles VRB, calm, one knot, leading zeros and three-digit speeds", () => {
    const vrb = decodeMetar("METAR KALD 041753Z VRB03KT 10SM CLR 22/09 A3012");
    expect(vrb.wind).toMatchObject({ directionDeg: null, variable: true, speedKt: 3, gustKt: null });
    expect(vrb.groups[3].meaning).toMatch(/^Wind direction variable/);

    const calm = decodeMetar("METAR KALD 041753Z 00000KT 10SM CLR 22/09 A3012");
    expect(calm.wind).toMatchObject({ calm: true, speedKt: 0, directionDeg: null });
    expect(calm.groups[3].meaning).toMatch(/^Calm/);

    expect(group("METAR KALD 041753Z 09001KT 10SM CLR 22/09 A3012", "09001KT").meaning).toMatch(/^Wind from 90 degrees \(east\) at 1 knot\./);
    expect(decodeMetar("METAR KALD 041753Z 210103G130KT 10SM CLR 22/09 A3012").wind).toMatchObject({ speedKt: 103, gustKt: 130 });
  });

  it("explains a variable direction group", () => {
    const raw = "METAR KALD 041753Z 21010KT 180V240 10SM CLR 22/09 A3012";
    const g = group(raw, "180V240");
    expect(g.kind).toBe("wind-variation");
    expect(g.meaning).toContain("between 180 and 240 degrees");
    expect(decodeMetar(raw).wind.rangeDeg).toEqual([180, 240]);
  });

  it("treats impossible wind groups as unknown", () => {
    expect(group("METAR KALD 041753Z 99912KT 10SM CLR 22/09 A3012", "99912KT").kind).toBe("unknown");
    expect(group("METAR KALD 041753Z 21010KT 400V240 10SM CLR 22/09 A3012", "400V240").kind).toBe("unknown");
  });
});

describe("visibility", () => {
  const vis = (text) => decodeMetar(`METAR KALD 041753Z 27008KT ${text} CLR 22/09 A3012`);

  it("joins a whole number and a fraction into one group", () => {
    const d = vis("1 1/2SM");
    expect(d.visibilitySm).toBe(1.5);
    const g = d.groups.find((x) => x.kind === "visibility");
    expect(g.text).toBe("1 1/2SM");
    expect(g.meaning).toMatch(/^Visibility 1 1\/2 statute miles\./);
    expect(d.groups.filter((x) => x.kind === "unknown")).toEqual([]);
  });

  it.each([
    ["10SM", 10, null],
    ["3SM", 3, null],
    ["1SM", 1, null],
    ["3/4SM", 0.75, null],
    ["1/2SM", 0.5, null],
    ["2 1/4SM", 2.25, null],
    ["M1/4SM", 0.25, "less-than"],
    ["P6SM", 6, "more-than"],
  ])("%s is %s SM", (text, sm, qualifier) => {
    const d = vis(text);
    expect(d.visibilitySm).toBe(sm);
    expect(d.visibilityQualifier).toBe(qualifier);
  });

  it("words fractions and limits clearly", () => {
    expect(vis("3/4SM").groups[4].meaning).toMatch(/^Visibility 3\/4 of a statute mile\./);
    expect(vis("1SM").groups[4].meaning).toMatch(/^Visibility 1 statute mile\./);
    expect(vis("M1/4SM").groups[4].meaning).toMatch(/^Visibility less than 1\/4 of a statute mile\./);
    expect(vis("P6SM").groups[4].meaning).toMatch(/^Visibility more than 6 statute miles\./);
  });

  it("leaves a lone number or a zero denominator unknown", () => {
    expect(vis("1/0SM").visibilitySm).toBeNull();
    expect(vis("1/0SM").groups[4].kind).toBe("unknown");
    const lone = decodeMetar("METAR KALD 041753Z 27008KT 7 CLR 22/09 A3012");
    expect(lone.groups.find((g) => g.text === "7").kind).toBe("unknown");
  });
});

describe("runway visual range", () => {
  it("explains an RVR group", () => {
    const g = group("METAR KALD 041753Z 27008KT 1/2SM R28L/2600FT FG VV002 08/08 A3012", "R28L/2600FT");
    expect(g.kind).toBe("rvr");
    expect(g.meaning).toContain("runway 28L");
    expect(g.meaning).toContain("2,600 ft");
  });
});

describe("weather", () => {
  const wx = (code) => group(`METAR KALD 041753Z 27008KT 3SM ${code} OVC010 12/10 A3012`, code);

  it.each([
    ["-RA", /^Light rain\./],
    ["RA", /^Moderate rain\./],
    ["+TSRA", /^Thunderstorm with heavy rain\./],
    ["TS", /^Thunderstorm\./],
    ["-SHRA", /^Light rain showers\./],
    ["VCSH", /^Showers in the vicinity\./],
    ["VCTS", /^Thunderstorm in the vicinity\./],
    ["BR", /^Mist\./],
    ["FG", /^Fog\./],
    ["FZFG", /^Freezing fog\./],
    ["-FZDZ", /^Light freezing drizzle\./],
    ["BLSN", /^Blowing snow\./],
    ["-SN", /^Light snow\./],
    ["HZ", /^Haze\./],
    ["+FC", /^Tornado or waterspout\./],
    ["-RASN", /^Light rain and snow\./],
  ])("%s", (code, meaning) => {
    const g = wx(code);
    expect(g.kind).toBe("weather");
    expect(g.label).toBe("Weather");
    expect(g.meaning).toMatch(meaning);
  });

  it("explains the qualifiers and the mist and fog visibility rule", () => {
    expect(wx("-RA").meaning).toMatch(/- sign means light/);
    expect(wx("+TSRA").meaning).toMatch(/\+ sign means heavy/);
    expect(wx("RA").meaning).toMatch(/No sign/);
    expect(wx("VCSH").meaning).toContain("5 to 10 statute miles");
    expect(wx("BR").meaning).toContain("5/8");
    expect(wx("FG").meaning).toContain("less than 5/8");
  });

  it("does not treat a bare sign as weather", () => {
    expect(wx("-").kind).toBe("unknown");
    expect(wx("+").kind).toBe("unknown");
  });
});

describe("sky condition and ceiling", () => {
  const sky = (layers) => decodeMetar(`METAR KALD 041753Z 27008KT 10SM ${layers} 12/10 A3012`);

  it("uses the lowest broken or overcast layer as the ceiling, not few or scattered", () => {
    const d = sky("FEW008 SCT015 BKN040 OVC080");
    expect(d.ceilingFt).toBe(4000);
    expect(d.groups.find((g) => g.text === "BKN040").meaning).toMatch(/This is the ceiling/);
    expect(d.groups.find((g) => g.text === "OVC080").meaning).not.toMatch(/This is the ceiling/);
    expect(d.groups.find((g) => g.text === "FEW008").meaning).toMatch(/^A few clouds .* at 800 ft above the ground\./);
    expect(d.groups.find((g) => g.text === "SCT015").meaning).toContain("1,500 ft");
    expect(d.sky).toEqual([
      { cover: "FEW", heightFt: 800, type: null },
      { cover: "SCT", heightFt: 1500, type: null },
      { cover: "BKN", heightFt: 4000, type: null },
      { cover: "OVC", heightFt: 8000, type: null },
    ]);
  });

  it("has no ceiling with only few and scattered layers, or clear skies", () => {
    expect(sky("FEW030 SCT050").ceilingFt).toBeNull();
    expect(sky("CLR").ceilingFt).toBeNull();
    expect(sky("SKC").ceilingFt).toBeNull();
    expect(sky("CLR").groups.find((g) => g.text === "CLR").meaning).toContain("12,000 ft");
  });

  it("counts vertical visibility as the ceiling", () => {
    const d = sky("VV003");
    expect(d.ceilingFt).toBe(300);
    expect(d.groups.find((g) => g.text === "VV003").meaning).toMatch(/counts as the ceiling/);
    expect(sky("VV001").ceilingFt).toBe(100);
  });

  it("explains CB and TCU", () => {
    expect(sky("SCT025TCU BKN080").groups.find((g) => g.text === "SCT025TCU").meaning).toMatch(/towering cumulus/i);
    const d = sky("BKN007 OVC015CB");
    expect(d.groups.find((g) => g.text === "OVC015CB").meaning).toMatch(/cumulonimbus/i);
    expect(d.sky[1]).toEqual({ cover: "OVC", heightFt: 1500, type: "CB" });
    expect(d.ceilingFt).toBe(700);
  });

  it("does not count a partial obscuration or a layer with no height", () => {
    expect(sky("BKN000 OVC020").ceilingFt).toBe(2000);
    expect(sky("BKN/// OVC020").ceilingFt).toBe(2000);
    expect(sky("VV///").ceilingFt).toBeNull();
    for (const t of ["BKN000", "BKN///", "VV///"]) expect(sky(t).groups.find((g) => g.text === t).kind).toBe("sky");
  });

  it("gives no category when no sky condition was reported", () => {
    expect(decodeMetar("METAR KALD 041753Z 27008KT 10SM 12/10 A3012").category).toBeNull();
  });
});

describe("temperature and dewpoint", () => {
  const temp = (t) => decodeMetar(`METAR KALD 041753Z 27008KT 10SM CLR ${t} A3012`);

  it("reads M as minus", () => {
    const d = temp("M04/M07");
    expect(d.temperatureC).toBe(-4);
    expect(d.dewpointC).toBe(-7);
    const g = d.groups.find((x) => x.kind === "temperature");
    expect(g.meaning).toMatch(/^Temperature minus 4 °C, dewpoint minus 7 °C\./);
    expect(g.meaning).toMatch(/M means minus/);
  });

  it("handles zero, mixed signs and a missing dewpoint", () => {
    expect(temp("00/M02")).toMatchObject({ temperatureC: 0, dewpointC: -2 });
    expect(Object.is(temp("M00/M01").temperatureC, -0)).toBe(false);
    const missing = temp("M05/");
    expect(missing).toMatchObject({ temperatureC: -5, dewpointC: null });
    expect(missing.groups.find((x) => x.kind === "temperature").meaning).toMatch(/dewpoint is missing/);
  });

  it("points out a small temperature and dewpoint spread", () => {
    expect(temp("08/08").groups.find((x) => x.kind === "temperature").meaning).toMatch(/fog or low clouds/);
    expect(temp("22/09").groups.find((x) => x.kind === "temperature").meaning).not.toMatch(/fog or low clouds/);
  });
});

describe("altimeter and remarks", () => {
  const raw = "METAR KALD 041753Z AUTO 27008KT 10SM CLR 18/16 A2992 RMK AO2 SLP132 T01820159";

  it("reads the altimeter in inches of mercury", () => {
    expect(decodeMetar(raw).altimeterInHg).toBe(29.92);
    expect(group(raw, "A2992").meaning).toMatch(/^Altimeter setting 29\.92 inches of mercury\./);
  });

  it("explains RMK, AO2, SLP and the exact temperature group", () => {
    expect(group(raw, "RMK").kind).toBe("remarks");
    expect(group(raw, "AO2").meaning).toMatch(/rain from snow/);
    expect(group("METAR KALD 041753Z AUTO 27008KT 10SM CLR 18/16 A2992 RMK AO1", "AO1").meaning).toMatch(/cannot/);
    expect(group(raw, "SLP132").meaning).toMatch(/^Sea level pressure 1013\.2 hectopascals/);
    expect(group(raw, "T01820159").meaning).toMatch(/18\.2 °C and dewpoint 15\.9 °C/);
    expect(decodeMetar(raw).seaLevelPressureHpa).toBe(1013.2);
  });

  it("infers the dropped 9 or 10 in sea level pressure", () => {
    const slp = (code) => decodeMetar(`METAR KALD 041753Z 27008KT 10SM CLR 18/16 A2992 RMK ${code}`).seaLevelPressureHpa;
    expect(slp("SLP982")).toBe(998.2);
    expect(slp("SLP045")).toBe(1004.5);
    expect(slp("SLP500")).toBe(950);
    expect(slp("SLPNO")).toBeNull();
    expect(group("METAR KALD 041753Z 27008KT 10SM CLR 18/16 A2992 RMK SLPNO", "SLPNO").meaning).toMatch(/not available/);
  });

  it("reads a negative exact temperature", () => {
    expect(group("METAR KALD 041753Z 27008KT 10SM CLR M04/M07 A3021 RMK T10391072", "T10391072").meaning).toMatch(/minus 3\.9 °C and dewpoint minus 7\.2 °C/);
  });

  it("marks remarks it cannot explain as unknown, safely", () => {
    const d = decodeMetar("METAR KALD 041753Z 27008KT 10SM CLR 18/16 A2992 RMK AO2 TSB25 TS OHD MOV E SLP132");
    const unknown = d.groups.filter((g) => g.kind === "unknown").map((g) => g.text);
    expect(unknown).toEqual(["TSB25", "TS", "OHD", "MOV", "E"]);
    for (const g of d.groups.filter((x) => x.kind === "unknown")) expect(g.meaning).toMatch(/official/);
  });
});

describe("malformed input never throws", () => {
  it.each([[null], [undefined], [""], ["   "], [123], [{}], [[]]])("%j gives an empty decode", (input) => {
    const d = decodeMetar(input);
    expect(d.groups).toEqual([]);
    expect(d).toMatchObject({ wind: null, visibilitySm: null, ceilingFt: null, temperatureC: null, dewpointC: null, altimeterInHg: null, category: null });
  });

  it("gives every unrecognised token a generic meaning", () => {
    const d = decodeMetar("hello world 12345 ////// ZZZZZZZZ");
    expect(d.groups.length).toBe(5);
    for (const g of d.groups) {
      expect(g.kind).toBe("unknown");
      expect(g.label).toBe("Other group");
      expect(g.meaning).toMatch(/official/);
    }
  });

  it("normalizes case, extra spaces, line breaks and a trailing =", () => {
    const d = decodeMetar("  metar kald 041753z  27008kt\n10sm clr 22/09 a3012= ");
    expect(d.groups.map((g) => g.text).join(" ")).toBe("METAR KALD 041753Z 27008KT 10SM CLR 22/09 A3012");
    expect(d.groups.filter((g) => g.kind === "unknown")).toEqual([]);
    expect(d.raw).toBe("METAR KALD 041753Z 27008KT 10SM CLR 22/09 A3012");
  });

  it("rejects an impossible time and a malformed altimeter", () => {
    expect(group("METAR KALD 329961Z 27008KT 10SM CLR 22/09 A3012", "329961Z").kind).toBe("unknown");
    expect(group("METAR KALD 041753Z 27008KT 10SM CLR 22/09 A30121", "A30121").kind).toBe("unknown");
  });

  it("does not crash on a very long or hostile string", () => {
    const d = decodeMetar(`${"<script>alert(1)</script> ".repeat(200)}`);
    expect(d.groups.length).toBe(200);
    expect(d.groups.every((g) => g.kind === "unknown")).toBe(true);
  });
});

describe("flightCategory", () => {
  it.each([
    // [ceilingFt, visibilitySm, category]
    [null, 10, "VFR"],
    [3100, 6, "VFR"],
    [null, 5.5, "VFR"],
    [3000, 10, "MVFR"], // 3,000 ft is MVFR (inclusive)
    [null, 5, "MVFR"], // 5 SM is MVFR (inclusive)
    [1000, 10, "MVFR"],
    [null, 3, "MVFR"],
    [900, 10, "IFR"],
    [null, 2.75, "IFR"],
    [500, 10, "IFR"],
    [null, 1, "IFR"],
    [400, 10, "LIFR"],
    [null, 0.75, "LIFR"],
    [0, 10, "LIFR"],
    [700, 0.75, "LIFR"], // the worse of the two wins
    [2000, 1.5, "IFR"],
    [800, 4, "IFR"],
    [10000, 4, "MVFR"],
    [700, Infinity, "IFR"], // the ceiling on its own, with unlimited visibility
    [null, Infinity, "VFR"],
  ])("ceiling %s ft, visibility %s SM is %s", (ceilingFt, visibilitySm, category) => {
    expect(flightCategory({ ceilingFt, visibilitySm })).toBe(category);
  });

  it("returns null when visibility is unknown, and copes with bad input", () => {
    expect(flightCategory({ ceilingFt: 5000, visibilitySm: null })).toBeNull();
    expect(flightCategory({ ceilingFt: 5000, visibilitySm: NaN })).toBeNull();
    expect(flightCategory({})).toBeNull();
    expect(flightCategory()).toBeNull();
    expect(flightCategory({ ceilingFt: undefined, visibilitySm: 10 })).toBe("VFR");
  });

  it("describes all four categories with their limits", () => {
    expect(Object.keys(FLIGHT_CATEGORIES)).toEqual(["VFR", "MVFR", "IFR", "LIFR"]);
    expect(FLIGHT_CATEGORIES.VFR.rule).toMatch(/3,000 ft.*5 SM/);
    expect(FLIGHT_CATEGORIES.MVFR.rule).toMatch(/1,000 to 3,000 ft.*3 to 5 SM/);
    expect(FLIGHT_CATEGORIES.IFR.rule).toMatch(/500 ft to below 1,000 ft.*1 SM to less than 3 SM/);
    expect(FLIGHT_CATEGORIES.LIFR.rule).toMatch(/below 500 ft.*less than 1 SM/);
    for (const c of Object.values(FLIGHT_CATEGORIES)) expect(c.rule).not.toMatch(EM_DASH);
  });
});

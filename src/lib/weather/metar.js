// METAR decoder: six fictional example reports, a decoder that splits a US-style METAR into
// groups with plain-word meanings, and the flight category those groups add up to.
//
// Sources (checked December 2026):
//   AIM 7-1-28 and 7-1-29 (METAR key and element descriptions)
//     https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap7_section_1.html
//   Aviation Weather Handbook, FAA-H-8083-28B: 3.4.2.14-3.4.2.15 (flight categories), 24.4 (METAR/SPECI)
//     https://www.faa.gov/regulationspolicies/handbooksmanuals/aviation/faa-h-8083-28-aviation-weather-handbook
//   Aviation Weather Center, Graphical Forecasts for Aviation help (flight category table)
//     https://aviationweather.gov/gfa/help/
//
// Flight categories (worse of ceiling and visibility wins; ceiling = lowest BKN, OVC or VV layer):
//   LIFR  ceiling below 500 ft AGL                  and/or visibility less than 1 SM
//   IFR   ceiling 500 ft to below 1,000 ft AGL      and/or visibility 1 SM to less than 3 SM
//   MVFR  ceiling 1,000 to 3,000 ft AGL (inclusive) and/or visibility 3 to 5 SM (inclusive)
//   VFR   no ceiling or above 3,000 ft AGL          and    visibility greater than 5 SM
// These are a situational-awareness summary, not the 14 CFR 91.155 VFR weather minimums (AWH 3.4.2.14).

/** The course's fictional airports, as METAR station identifiers (K + the course's three-letter code). */
export const STATIONS = {
  KALD: "Alder Field",
  KGRC: "Granite City",
  KLKZ: "Lakeport International",
  KFHV: "Fairhaven",
  KBCH: "Birch Point",
  KCDV: "Cedar Valley",
};

const example = (id, title, station, raw) => ({ id, title, station, stationName: STATIONS[station], fictional: true, raw });

/** Six fictional reports, from a clear VFR day to a tricky one. Not real weather. */
export const EXAMPLE_REPORTS = [
  example("clear-skies", "Clear skies", "KBCH", "METAR KBCH 041753Z AUTO 27008KT 10SM CLR 22/09 A3012 RMK AO2 SLP199"),
  example("showers-nearby", "Showers nearby", "KGRC", "METAR KGRC 121751Z 31012G20KT 10SM VCSH FEW035 SCT060 BKN110 17/04 A3005 RMK AO2 SLP176"),
  example("light-snow", "Light snow", "KLKZ", "METAR KLKZ 220056Z 34009KT 4SM -SN BKN018 OVC030 M04/M07 A3021 RMK AO2 SLP236"),
  example("rain-and-mist", "Rain and mist", "KFHV", "METAR KFHV 091454Z 09014KT 1 1/2SM -RA BR SCT006 OVC009 11/10 A2968 RMK AO2 SLP051"),
  example("morning-fog", "Morning fog", "KCDV", "METAR KCDV 271150Z AUTO 00000KT 1/4SM FG VV002 08/08 A3018 RMK AO2 SLP221"),
  example("thunderstorm", "Thunderstorm", "KALD", "METAR KALD 172253Z 24018G32KT 200V280 3/4SM +TSRA BR BKN007 OVC015CB 21/19 A2979 RMK AO2 SLP088"),
];

export const FLIGHT_CATEGORIES = {
  VFR: { id: "VFR", name: "Visual flight rules", rule: "Ceiling above 3,000 ft (or none) and visibility above 5 SM" },
  MVFR: { id: "MVFR", name: "Marginal VFR", rule: "Ceiling 1,000 to 3,000 ft and/or visibility 3 to 5 SM" },
  IFR: { id: "IFR", name: "Instrument flight rules", rule: "Ceiling 500 ft to below 1,000 ft and/or visibility 1 SM to less than 3 SM" },
  LIFR: { id: "LIFR", name: "Low IFR", rule: "Ceiling below 500 ft and/or visibility less than 1 SM" },
};

/**
 * VFR, MVFR, IFR or LIFR from a ceiling (feet AGL; null or undefined means no ceiling) and a
 * visibility (statute miles). The worse of the two sets the category. Null when visibility is unknown.
 */
export function flightCategory({ ceilingFt, visibilitySm } = {}) {
  // Infinity is allowed: it means "visibility unlimited", used to rate the ceiling on its own.
  if (typeof visibilitySm !== "number" || Number.isNaN(visibilitySm)) return null;
  const ceiling = typeof ceilingFt === "number" && Number.isFinite(ceilingFt) ? ceilingFt : Infinity;
  if (ceiling < 500 || visibilitySm < 1) return "LIFR";
  if (ceiling < 1000 || visibilitySm < 3) return "IFR";
  if (ceiling <= 3000 || visibilitySm <= 5) return "MVFR";
  return "VFR";
}

// ---------------------------------------------------------------------------------------------
// Wording helpers

const fmt = (n) => n.toLocaleString("en-US");
const ft = (n) => `${fmt(n)} ft`;
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const listWords = (arr) => (arr.length <= 1 ? arr.join("") : `${arr.slice(0, -1).join(", ")} and ${arr[arr.length - 1]}`);
const celsius = (n) => (n < 0 ? `minus ${Math.abs(n)} °C` : `${n} °C`);

const COMPASS = ["north", "north-northeast", "northeast", "east-northeast", "east", "east-southeast", "southeast", "south-southeast", "south", "south-southwest", "southwest", "west-southwest", "west", "west-northwest", "northwest", "north-northwest"];
const compass = (deg) => COMPASS[Math.round((deg % 360) / 22.5) % 16];

const UNKNOWN_MEANING = "This decoder does not explain this group. Check an official source, such as the METAR key in the Aeronautical Information Manual, to decode it.";
const unknown = (text) => ({ text, kind: "unknown", label: "Other group", meaning: UNKNOWN_MEANING });

// ---------------------------------------------------------------------------------------------
// Group parsers. Each returns null when the text is not that kind of group.

function parseTime(text) {
  const m = /^(\d{2})(\d{2})(\d{2})Z$/.exec(text);
  if (!m) return null;
  const [day, hour, minute] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (day < 1 || day > 31 || hour > 23 || minute > 59) return null;
  return { day, hour, minute };
}

function parseWind(text) {
  const m = /^(\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?KT$/.exec(text);
  if (!m) return null;
  const speedKt = Number(m[2]);
  const gustKt = m[3] ? Number(m[3]) : null;
  if (m[1] === "VRB") return { directionDeg: null, variable: true, calm: false, speedKt, gustKt, rangeDeg: null };
  const dir = Number(m[1]);
  if (dir > 360) return null;
  if (dir === 0 && speedKt === 0 && gustKt === null) return { directionDeg: null, variable: false, calm: true, speedKt: 0, gustKt: null, rangeDeg: null };
  return { directionDeg: dir, variable: false, calm: false, speedKt, gustKt, rangeDeg: null };
}

function windMeaning(w) {
  if (w.calm) return "Calm: there is no wind.";
  const gust = w.gustKt !== null ? `, gusting to ${plural(w.gustKt, "knot")}` : "";
  const knot = " A knot is one nautical mile per hour.";
  if (w.variable) return `Wind direction variable (it keeps changing) at ${plural(w.speedKt, "knot")}${gust}.${knot}`;
  return `Wind from ${w.directionDeg} degrees (${compass(w.directionDeg)}) at ${plural(w.speedKt, "knot")}${gust}. The direction is where the wind blows from, measured from true north.${knot}`;
}

function parseWindRange(text) {
  const m = /^(\d{3})V(\d{3})$/.exec(text);
  if (!m) return null;
  const range = [Number(m[1]), Number(m[2])];
  return range.every((d) => d <= 360) ? range : null;
}

function parseVisibility(text) {
  const m = /^([MP])?(?:(\d{1,2}) (\d{1,2})\/(\d{1,2})|(\d{1,2})\/(\d{1,2})|(\d{1,3}))SM$/.exec(text);
  if (!m) return null;
  let value;
  let spoken;
  if (m[2]) {
    value = Number(m[2]) + Number(m[3]) / Number(m[4]);
    spoken = `${m[2]} ${m[3]}/${m[4]}`;
  } else if (m[5]) {
    value = Number(m[5]) / Number(m[6]);
    spoken = `${m[5]}/${m[6]}`;
  } else {
    value = Number(m[7]);
    spoken = m[7];
  }
  if (!Number.isFinite(value)) return null;
  return { value, spoken, qualifier: m[1] === "M" ? "less-than" : m[1] === "P" ? "more-than" : null };
}

function visibilityMeaning(v) {
  const unit = v.value < 1 ? "of a statute mile" : v.value === 1 && !v.qualifier ? "statute mile" : "statute miles";
  const prefix = v.qualifier === "less-than" ? "less than " : v.qualifier === "more-than" ? "more than " : "";
  return `Visibility ${prefix}${v.spoken} ${unit}. This is how far you can see along the ground. SM means statute miles, the ordinary miles used on land.`;
}

function parseRvr(text) {
  const m = /^R(\d{2}[LCR]?)\/([MP])?(\d{4})(?:V([MP])?(\d{4}))?FT(?:\/?[UDN])?$/.exec(text);
  if (!m) return null;
  const val = (q, n) => `${q === "M" ? "less than " : q === "P" ? "more than " : ""}${ft(Number(n))}`;
  const range = m[5] ? `varying from ${val(m[2], m[3])} to ${val(m[4], m[5])}` : val(m[2], m[3]);
  return `Runway visual range on runway ${m[1]}: ${range}. This is how far a pilot on that runway can see down it.`;
}

const DESCRIPTORS = { MI: "shallow", PR: "partial", BC: "patches of", DR: "low drifting", BL: "blowing", SH: "showers", TS: "thunderstorm", FZ: "freezing" };
const PHENOMENA = {
  DZ: "drizzle",
  RA: "rain",
  SN: "snow",
  SG: "snow grains",
  IC: "ice crystals",
  PL: "ice pellets",
  GR: "hail",
  GS: "small hail or snow pellets",
  UP: "unknown precipitation",
  BR: "mist",
  FG: "fog",
  FU: "smoke",
  VA: "volcanic ash",
  DU: "widespread dust",
  SA: "sand",
  HZ: "haze",
  PY: "spray",
  PO: "dust or sand whirls",
  SQ: "squalls",
  FC: "funnel cloud",
  SS: "sandstorm",
  DS: "duststorm",
};
const PRECIPITATION = new Set(["DZ", "RA", "SN", "SG", "IC", "PL", "GR", "GS", "UP"]);
const WEATHER = new RegExp(`^(-|\\+|VC)?(${Object.keys(DESCRIPTORS).join("|")})?((?:${Object.keys(PHENOMENA).join("|")})*)$`);

function weatherMeaning(text) {
  const m = WEATHER.exec(text);
  if (!m || (!m[2] && !m[3])) return null;
  const [, qualifier, descriptor] = m;
  const codes = m[3].match(/../g) ?? [];
  const words = codes.map((c) => PHENOMENA[c]);
  const precip = codes.some((c) => PRECIPITATION.has(c));

  const tornado = qualifier === "+" && codes.length === 1 && codes[0] === "FC";
  // Intensity describes precipitation (and sandstorms or duststorms); it is not used with MI, PR, BC, DR or BL.
  const graded = !tornado && qualifier !== "VC" && (precip || codes[0] === "SS" || codes[0] === "DS") && (!descriptor || ["TS", "SH", "FZ"].includes(descriptor));
  const strength = !graded ? null : qualifier === "-" ? "light" : qualifier === "+" ? "heavy" : "moderate";
  const what = [strength, listWords(words)].filter(Boolean).join(" ");

  let main;
  if (tornado) main = "tornado or waterspout";
  else if (descriptor === "TS") main = words.length ? `thunderstorm with ${what}` : "thunderstorm";
  else if (descriptor === "SH") main = words.length ? `${what} showers` : "showers";
  else if (descriptor === "FZ") main = `${strength ? `${strength} ` : ""}freezing ${listWords(words)}`;
  else if (descriptor) main = `${DESCRIPTORS[descriptor]} ${listWords(words)}`;
  else main = what;
  if (qualifier === "VC") main += " in the vicinity";

  const notes = [];
  if (graded && qualifier === "-") notes.push("The - sign means light.");
  if (graded && qualifier === "+") notes.push("The + sign means heavy.");
  if (graded && !qualifier) notes.push("No sign in front means moderate; - would mean light and + heavy.");
  if (qualifier === "VC") notes.push("VC means in the vicinity: 5 to 10 statute miles from the airport, not at it.");
  if (codes.includes("BR")) notes.push("Mist cuts visibility, but you can still see 5/8 of a mile or more.");
  if (codes.includes("FG")) notes.push("Fog means visibility is less than 5/8 of a mile.");
  if (descriptor === "TS") notes.push("Thunderstorms bring lightning, turbulence and sudden strong gusts, so pilots stay well away from them.");
  return [`${cap(main)}.`, ...notes].join(" ");
}

const COVER = {
  FEW: "A few clouds (up to 2/8 of the sky)",
  SCT: "Scattered clouds (3/8 to 4/8 of the sky)",
  BKN: "Broken clouds (5/8 to 7/8 of the sky)",
  OVC: "Overcast: clouds cover the whole sky (8/8)",
};
const CLOUD_TYPE = {
  CB: "CB means cumulonimbus: a thunderstorm cloud.",
  TCU: "TCU means towering cumulus: a tall, growing cloud that can become a thunderstorm.",
};

/** A sky layer, or null. `heightFt` is null when the height is not given ("///"). */
function parseSky(text) {
  let m = /^(FEW|SCT|BKN|OVC)(\d{3}|\/{3})(CB|TCU)?$/.exec(text);
  if (m) return { cover: m[1], heightFt: m[2] === "///" ? null : Number(m[2]) * 100, type: m[3] ?? null };
  m = /^VV(\d{3}|\/{3})$/.exec(text);
  if (m) return { cover: "VV", heightFt: m[1] === "///" ? null : Number(m[1]) * 100, type: null };
  if (text === "CLR" || text === "SKC") return { cover: text, heightFt: null, type: null };
  return null;
}

/** Can this layer be the ceiling? BKN, OVC or VV with a height; a partial obscuration (FEW/SCT/BKN000) is not. */
const ceilingCandidate = (l) => l.heightFt !== null && (l.cover === "OVC" || l.cover === "VV" || (l.cover === "BKN" && l.heightFt > 0));

function skyMeaning(layer, isCeiling) {
  if (layer.cover === "CLR") return "Clear below 12,000 ft: the automated station found no clouds at or below 12,000 ft above the ground.";
  if (layer.cover === "SKC") return "Sky clear: the weather observer saw no clouds at all.";
  if (layer.cover === "VV") {
    if (layer.heightFt === null) return "The sky is hidden (obscured), for example by fog, and the vertical visibility was not given.";
    return `The sky is hidden (obscured), for example by fog. Vertical visibility is ${ft(layer.heightFt)}: how far up you can see into it. This counts as the ceiling.`;
  }
  if (layer.heightFt === null) return `${COVER[layer.cover]}, below the station's own level, so no height is given. This happens at mountain stations.`;
  if (layer.heightFt === 0 && layer.cover !== "OVC") return "Part of the sky is hidden by something at ground level, such as fog or smoke. This is a partial obscuration, not a ceiling.";
  const parts = [`${COVER[layer.cover]} at ${ft(layer.heightFt)} above the ground.`];
  if (isCeiling) parts.push("This is the ceiling: the lowest broken or overcast layer.");
  if (layer.type) parts.push(CLOUD_TYPE[layer.type]);
  return parts.join(" ");
}

const tempValue = (t) => (t.startsWith("M") ? -Number(t.slice(1)) : Number(t)) || 0; // || 0 turns -0 into 0

function parseTemperature(text) {
  const m = /^(M?\d{2})\/(M?\d{2})?$/.exec(text);
  if (!m) return null;
  return { temperatureC: tempValue(m[1]), dewpointC: m[2] ? tempValue(m[2]) : null, hasMinus: text.includes("M") };
}

function temperatureMeaning(t) {
  const parts = [];
  if (t.dewpointC === null) {
    parts.push(`Temperature ${celsius(t.temperatureC)}. The dewpoint is missing.`);
  } else {
    parts.push(`Temperature ${celsius(t.temperatureC)}, dewpoint ${celsius(t.dewpointC)}.`);
  }
  if (t.hasMinus) parts.push("M means minus: below zero.");
  if (t.dewpointC !== null) {
    parts.push("The dewpoint is the temperature the air would have to cool to before its moisture forms cloud or fog.");
    if (t.temperatureC - t.dewpointC <= 2) parts.push("Here the two are very close, so the air is nearly saturated and fog or low clouds can form easily.");
  }
  return parts.join(" ");
}

function parseRemark(text) {
  if (text === "AO2") return { label: "Station type", meaning: "AO2: an automated weather station that can tell rain from snow (its precipitation discriminator tells liquid from frozen precipitation)." };
  if (text === "AO1") return { label: "Station type", meaning: "AO1: an automated weather station that cannot tell rain from snow (it has no precipitation discriminator)." };
  if (text === "SLPNO") return { label: "Sea level pressure", meaning: "Sea level pressure is not available in this report.", slp: null };
  let m = /^SLP(\d{3})$/.exec(text);
  if (m) {
    const n = Number(m[1]) / 10;
    const hpa = Math.round((n < 50 ? 1000 + n : 900 + n) * 10) / 10;
    return {
      label: "Sea level pressure",
      meaning: `Sea level pressure ${hpa.toFixed(1)} hectopascals (also called millibars). Only the last three digits are sent, so the 9 or 10 in front is left off and the decimal point is dropped.`,
      slp: hpa,
    };
  }
  m = /^T([01])(\d{3})([01])(\d{3})$/.exec(text);
  if (m) {
    const val = (s, n) => (s === "1" ? -1 : 1) * (Number(n) / 10);
    const show = (v) => (v < 0 ? `minus ${Math.abs(v).toFixed(1)} °C` : `${v.toFixed(1)} °C`);
    return { label: "Exact temperature", meaning: `Exact temperature ${show(val(m[1], m[2]))} and dewpoint ${show(val(m[3], m[4]))}, to a tenth of a degree.` };
  }
  return null;
}

// ---------------------------------------------------------------------------------------------

const empty = (raw) => ({
  raw,
  groups: [],
  type: null,
  station: null,
  time: null,
  wind: null,
  visibilitySm: null,
  visibilityQualifier: null,
  weather: [],
  sky: [],
  ceilingFt: null,
  temperatureC: null,
  dewpointC: null,
  altimeterInHg: null,
  seaLevelPressureHpa: null,
  category: null,
});

/**
 * Decode a US-style METAR or SPECI. Returns `groups` in report order, one per group of the report,
 * each `{ text, kind, label, meaning }` (kind "unknown" when this decoder cannot explain it), plus the
 * parsed fields. Never throws: anything that is not a non-empty string gives an empty result.
 */
export function decodeMetar(input) {
  if (typeof input !== "string") return empty("");
  const tokens = input.toUpperCase().replace(/=+\s*$/, "").trim().split(/\s+/).filter(Boolean);
  const out = empty(tokens.join(" "));
  if (tokens.length === 0) return out;

  const layers = []; // [{ index into groups, layer }]
  let skyReported = false;
  let phase = "body";
  let bodyStarted = false;
  const add = (g) => out.groups.push(g);
  const body = (g) => {
    bodyStarted = true;
    add(g);
  };

  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];

    if (phase === "remarks") {
      const r = parseRemark(t);
      if (!r) {
        add(unknown(t));
        continue;
      }
      if ("slp" in r) out.seaLevelPressureHpa = r.slp;
      add({ text: t, kind: "remark", label: r.label, meaning: r.meaning });
      continue;
    }

    if (t === "RMK") {
      phase = "remarks";
      add({ text: t, kind: "remarks", label: "Remarks", meaning: "RMK marks the start of the remarks: extra details added after the main report." });
      continue;
    }

    if (i === 0 && (t === "METAR" || t === "SPECI")) {
      out.type = t;
      add({
        text: t,
        kind: "type",
        label: "Report type",
        meaning:
          t === "METAR"
            ? "METAR: a routine weather report from an airport, usually sent once an hour."
            : "SPECI: a special weather report, sent between routine ones when the weather changes in an important way.",
      });
      continue;
    }

    if (t === "AUTO" || t === "COR") {
      add({
        text: t,
        kind: "modifier",
        label: "Report modifier",
        meaning: t === "AUTO" ? "AUTO: made by an automated weather station, with no person checking it." : "COR: a corrected report that replaces an earlier one that had a mistake.",
      });
      continue;
    }

    if (!out.station && !bodyStarted && !out.time && /^[A-Z][A-Z0-9]{3}$/.test(t)) {
      out.station = t;
      const name = STATIONS[t];
      add({
        text: t,
        kind: "station",
        label: "Station",
        meaning: name
          ? `${t} is the station: ${name}, a fictional airport used in this course. In the 48 contiguous US states, station codes start with K.`
          : `${t} is the station: the airport's four-letter ICAO code. In the 48 contiguous US states, station codes start with K.`,
      });
      continue;
    }

    const time = !bodyStarted && !out.time ? parseTime(t) : null;
    if (time) {
      out.time = time;
      const hh = String(time.hour).padStart(2, "0");
      const mm = String(time.minute).padStart(2, "0");
      add({
        text: t,
        kind: "time",
        label: "Date and time",
        meaning: `Observed on day ${time.day} of the month at ${hh}:${mm} UTC. Z stands for Zulu, another name for UTC, the time zone every weather report uses.`,
      });
      continue;
    }

    const wind = parseWind(t);
    if (wind) {
      out.wind = wind;
      body({ text: t, kind: "wind", label: "Wind", meaning: windMeaning(wind) });
      continue;
    }

    const range = parseWindRange(t);
    if (range) {
      if (out.wind) out.wind.rangeDeg = range;
      body({
        text: t,
        kind: "wind-variation",
        label: "Wind direction range",
        meaning: `The wind direction is swinging between ${range[0]} and ${range[1]} degrees (${compass(range[0])} to ${compass(range[1])}).`,
      });
      continue;
    }

    // A whole number and a fraction ("1 1/2SM") are two tokens but one group.
    const visText = /^\d{1,2}$/.test(t) && /^\d{1,2}\/\d{1,2}SM$/.test(tokens[i + 1] ?? "") ? `${t} ${tokens[++i]}` : t;
    const vis = parseVisibility(visText);
    if (vis) {
      out.visibilitySm = vis.value;
      out.visibilityQualifier = vis.qualifier;
      body({ text: visText, kind: "visibility", label: "Visibility", meaning: visibilityMeaning(vis) });
      continue;
    }
    if (visText !== t) {
      body(unknown(visText));
      continue;
    }

    const rvr = parseRvr(t);
    if (rvr) {
      body({ text: t, kind: "rvr", label: "Runway visual range", meaning: rvr });
      continue;
    }

    const wx = weatherMeaning(t);
    if (wx) {
      out.weather.push(t);
      body({ text: t, kind: "weather", label: "Weather", meaning: wx });
      continue;
    }

    const layer = parseSky(t);
    if (layer) {
      if (layer.cover !== "CLR" && layer.cover !== "SKC") out.sky.push(layer);
      skyReported = true;
      layers.push({ index: out.groups.length, layer });
      body({ text: t, kind: "sky", label: "Sky condition", meaning: "" });
      continue;
    }

    const temp = parseTemperature(t);
    if (temp) {
      out.temperatureC = temp.temperatureC;
      out.dewpointC = temp.dewpointC;
      body({ text: t, kind: "temperature", label: "Temperature and dewpoint", meaning: temperatureMeaning(temp) });
      continue;
    }

    const alt = /^A(\d{4})$/.exec(t);
    if (alt) {
      out.altimeterInHg = Number(alt[1]) / 100;
      body({
        text: t,
        kind: "altimeter",
        label: "Altimeter setting",
        meaning: `Altimeter setting ${out.altimeterInHg.toFixed(2)} inches of mercury. Pilots set this in the altimeter so it shows the right height above sea level. Standard pressure is 29.92.`,
      });
      continue;
    }

    body(unknown(t));
  }

  // The ceiling is the lowest BKN, OVC or VV layer; layers are reported lowest first, but take the minimum anyway.
  const ceiling = layers.filter((l) => ceilingCandidate(l.layer)).reduce((lo, l) => (lo === null || l.layer.heightFt < lo.layer.heightFt ? l : lo), null);
  out.ceilingFt = ceiling ? ceiling.layer.heightFt : null;
  for (const l of layers) out.groups[l.index].meaning = skyMeaning(l.layer, l === ceiling);

  out.category = skyReported ? flightCategory(out) : null;
  return out;
}

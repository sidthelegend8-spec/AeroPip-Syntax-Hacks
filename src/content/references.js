// Shared reference entries for FAA and regulatory sources cited in lessons.
// Spread one into a lesson's `references` array and add a `section`.

export const PHAK = {
  title: "Pilot's Handbook of Aeronautical Knowledge",
  docId: "FAA-H-8083-25C",
  url: "https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/phak",
};

export const AFH = {
  title: "Airplane Flying Handbook",
  docId: "FAA-H-8083-3C",
  url: "https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/airplane_handbook",
};

export const CHART_GUIDE = {
  title: "Aeronautical Chart Users' Guide",
  docId: "FAA Aeronautical Information Services",
  url: "https://www.faa.gov/air_traffic/flight_info/aeronav/digital_products/aero_guide/",
};

export const ACS_PRIVATE = {
  title: "Private Pilot for Airplane Category Airman Certification Standards",
  docId: "FAA-S-ACS-6C",
  url: "https://www.faa.gov/training_testing/testing/acs",
};

export const CFR_91_151 = {
  title: "14 CFR 91.151, Fuel requirements for flight in VFR conditions",
  docId: "14 CFR 91.151",
  url: "https://www.ecfr.gov/current/title-14/section-91.151",
};

export const AIM = {
  title: "Aeronautical Information Manual",
  docId: "AIM",
  url: "https://www.faa.gov/air_traffic/publications/atpubs/aim_html/",
};

export const AWH = {
  title: "Aviation Weather Handbook",
  docId: "FAA-H-8083-28B",
  url: "https://www.faa.gov/regulationspolicies/handbooksmanuals/aviation/faa-h-8083-28-aviation-weather-handbook",
};

export const WBH = {
  title: "Aircraft Weight and Balance Handbook",
  docId: "FAA-H-8083-1B",
  url: "https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/FAA-H-8083-1.pdf",
};

export const AC_90_66 = {
  title: "Advisory Circular 90-66C, Non-Towered Airport Flight Operations",
  docId: "AC 90-66C",
  url: "https://www.faa.gov/regulations_policies/advisory_circulars/index.cfm/go/document.information/documentID/1041885",
};

/** A section of 14 CFR (the Federal Aviation Regulations), e.g. cfr14("91.155", "Basic VFR weather minimums"). */
export function cfr14(section, title) {
  return {
    title: `14 CFR ${section}, ${title}`,
    docId: `14 CFR ${section}`,
    url: `https://www.ecfr.gov/current/title-14/section-${section}`,
  };
}

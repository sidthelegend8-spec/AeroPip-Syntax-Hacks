// The official sources our lessons are based on. A lesson adds the section it used.
const faa = (title, docId, path) => ({ title, docId, url: `https://www.faa.gov/${path}` });
const handbook = (name) => `regulations_policies/handbooks_manuals/aviation/${name}`;

export const PHAK = faa("Pilot's Handbook of Aeronautical Knowledge", "FAA-H-8083-25C", handbook("phak"));
export const AFH = faa("Airplane Flying Handbook", "FAA-H-8083-3C", handbook("airplane_handbook"));
export const WBH = faa("Aircraft Weight and Balance Handbook", "FAA-H-8083-1B", handbook("aircraft_weight_balance_handbook"));
export const AIM = faa("Aeronautical Information Manual", "AIM", "air_traffic/publications/atpubs/aim_html/");
export const ACS_PRIVATE = faa("Private Pilot for Airplane Category Airman Certification Standards", "FAA-S-ACS-6C", "training_testing/testing/acs");

/** One section of the federal rules for flying, like cfr14("91.103", "Preflight action"). */
export const cfr14 = (section, name) => ({ title: name, docId: `14 CFR ${section}`, url: `https://www.ecfr.gov/current/title-14/section-${section}` });

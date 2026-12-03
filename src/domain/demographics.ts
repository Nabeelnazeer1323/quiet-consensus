import type { DemographicKey, DemographicProfile, DemographicRelation, DemographicValue } from "@/types/domain";

export interface DemographicValueDef {
  value: DemographicValue;
  label: string;
  /** Plural noun phrase for people in this group: "people who rent". */
  group: string;
  /** For "opposite" keys: everyone else. */
  notGroup?: string;
  /** Share of the crowd, used to size seeded slices. */
  share: number;
}

export interface DemographicDef {
  key: DemographicKey;
  label: string;
  relation: DemographicRelation;
  values: DemographicValueDef[];
  /** Ladder keys: people above / below you on the ladder. */
  more?: string;
  less?: string;
}

const v = (value: DemographicValue, label: string, group: string, share: number, notGroup?: string): DemographicValueDef =>
  notGroup ? { value, label, group, share, notGroup } : { value, label, group, share };

export const DEMOGRAPHICS: Record<DemographicKey, DemographicDef> = {
  age_bracket: {
    key: "age_bracket", label: "Age", relation: "ladder",
    more: "people older than you", less: "people younger than you",
    values: [v(1, "18–24", "people aged 18–24", 0.2), v(2, "25–31", "people aged 25–31", 0.34), v(3, "32–40", "people aged 32–40", 0.25), v(4, "41–55", "people aged 41–55", 0.15), v(5, "56+", "people 56 and over", 0.06)],
  },
  living_situation: {
    key: "living_situation", label: "Living situation", relation: "bucket",
    values: [v("alone", "Alone", "people who live alone", 0.27), v("partner", "Partner", "people living with a partner", 0.33), v("roommates", "Roommates", "people with roommates", 0.24), v("family", "Family", "people living with family", 0.16)],
  },
  relationship_status: {
    key: "relationship_status", label: "Relationship", relation: "opposite",
    values: [
      v("single", "Single", "single people", 0.36, "people who aren't single"),
      v("dating", "Dating", "people who are dating", 0.17, "people who aren't dating"),
      v("partnered", "Long-term", "people in long-term relationships", 0.41, "people not in a long-term relationship"),
      v("complicated", "Complicated", "people whose status is complicated", 0.06, "people with a clearer status"),
    ],
  },
  parental_status: {
    key: "parental_status", label: "Children", relation: "opposite",
    values: [
      v("yes", "Raising kids", "parents raising kids", 0.24, "people who aren't raising kids"),
      v("not_yet", "Not yet", "people who want kids later", 0.38, "people who don't plan on kids later"),
      v("no_plan", "No plans", "people who don't plan to have kids", 0.3, "people open to kids"),
      v("grown", "Kids grown", "parents of grown kids", 0.08, "people without grown kids"),
    ],
  },
  housing_status: {
    key: "housing_status", label: "Housing", relation: "opposite",
    values: [
      v("renting", "Renting", "renters", 0.48, "people who don't rent"),
      v("mortgage", "Mortgage", "people paying a mortgage", 0.27, "people without a mortgage"),
      v("own", "Own outright", "people who own outright", 0.08, "people who don't own outright"),
      v("family", "With family", "people living with family", 0.17, "people not living with family"),
    ],
  },
  work_arrangement: {
    key: "work_arrangement", label: "Work setup", relation: "opposite",
    values: [
      v("remote", "Remote", "remote workers", 0.28, "people who don't work remotely"),
      v("hybrid", "Hybrid", "hybrid workers", 0.36, "people who aren't hybrid"),
      v("onsite", "On-site", "on-site workers", 0.36, "people who don't work on-site"),
    ],
  },
  employment_type: {
    key: "employment_type", label: "Income source", relation: "bucket",
    values: [v("salaried", "Salaried", "salaried employees", 0.55), v("freelance", "Freelance", "freelancers", 0.16), v("founder", "Founder", "founders and owners", 0.09), v("student", "Student", "students", 0.12), v("between", "Between jobs", "people between jobs or retired", 0.08)],
  },
  income_relative: {
    key: "income_relative", label: "Income", relation: "ladder",
    more: "people earning more than you", less: "people earning less than you",
    values: [v(1, "Well below", "people earning well below average", 0.14), v(2, "Slightly below", "people earning slightly below average", 0.22), v(3, "Average", "people on an average income", 0.3), v(4, "Above", "people earning above average", 0.25), v(5, "Top tier", "top earners", 0.09)],
  },
  area_type: {
    key: "area_type", label: "Area", relation: "ladder",
    more: "people in smaller places than yours", less: "people in bigger cities than yours",
    values: [v(1, "Major city", "people in major cities", 0.42), v(2, "Mid-size city", "people in mid-size cities", 0.26), v(3, "Suburb", "people in the suburbs", 0.22), v(4, "Small town / rural", "people in small towns", 0.1)],
  },
  social_energy: {
    key: "social_energy", label: "Recharge", relation: "bucket",
    values: [v("alone", "Alone time", "people who recharge alone", 0.38), v("mix", "A mix", "people who like a mix", 0.46), v("people", "More people", "people who recharge around others", 0.16)],
  },
};

/** Breakdowns seeded for every question and shown in X-Ray. */
export const XRAY_KEYS: DemographicKey[] = ["age_bracket", "income_relative", "area_type", "living_situation", "relationship_status", "work_arrangement"];

export function valueDef(key: DemographicKey, value: DemographicValue | undefined): DemographicValueDef | undefined {
  return DEMOGRAPHICS[key].values.find((x) => x.value === value);
}

/** Human label of a stored profile value, e.g. age_bracket 2 → "25–31". */
export function demographicLabel(key: DemographicKey, profile: DemographicProfile | undefined): string | undefined {
  return valueDef(key, profile?.[key])?.label;
}

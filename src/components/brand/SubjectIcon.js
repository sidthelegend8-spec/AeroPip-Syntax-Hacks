import { CloudSun, Compass, Layers, Plane, Scale } from "@/components/icons";

// One icon per course. The names are the `icon` values allowed by the subject schema
// (src/content/schema.js), so a new course adds its icon here and there.
export const SUBJECT_ICONS = {
  plane: Plane,
  compass: Compass,
  layers: Layers,
  "cloud-sun": CloudSun,
  scale: Scale,
};

export function subjectIconFor(icon) {
  return SUBJECT_ICONS[icon] ?? Plane;
}

export function SubjectIcon({ icon, ...props }) {
  if (icon === "compass") return <Compass aria-hidden="true" {...props} />;
  if (icon === "layers") return <Layers aria-hidden="true" {...props} />;
  if (icon === "cloud-sun") return <CloudSun aria-hidden="true" {...props} />;
  if (icon === "scale") return <Scale aria-hidden="true" {...props} />;
  return <Plane aria-hidden="true" {...props} />;
}

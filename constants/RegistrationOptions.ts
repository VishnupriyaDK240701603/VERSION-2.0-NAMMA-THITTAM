/**
 * Constants — Registration Options
 *
 * Dropdown and select-card option arrays for all registration fields.
 */

type BiStr = { en: string; ta: string };

export const RELIGIONS: BiStr[] = [
  { en: "Hindu", ta: "இந்து" },
  { en: "Muslim", ta: "இசுலாம்" },
  { en: "Christian", ta: "கிறிஸ்தவம்" },
  { en: "Sikh", ta: "சீக்கியம்" },
  { en: "Buddhist", ta: "புத்தம்" },
  { en: "Jain", ta: "சமணம்" },
  { en: "Other", ta: "மற்றவை" },
];

export const EDUCATION_LEVELS: BiStr[] = [
  { en: "No formal education", ta: "முறையான கல்வி இல்லை" },
  { en: "Primary (1-5)", ta: "ஆரம்பம் (1-5)" },
  { en: "Middle (6-8)", ta: "நடுநிலை (6-8)" },
  { en: "Secondary (9-10)", ta: "உயர்நிலை (9-10)" },
  { en: "Higher Secondary (11-12)", ta: "மேல்நிலை (11-12)" },
  { en: "Diploma / ITI", ta: "டிப்ளோமா / ITI" },
  { en: "Undergraduate", ta: "இளங்கலை" },
  { en: "Postgraduate", ta: "முதுகலை" },
  { en: "Doctorate", ta: "முனைவர்" },
  { en: "Professional", ta: "தொழில்முறை" },
];

export const STUDENT_CLASSES: BiStr[] = [
  { en: "Class 1", ta: "1ஆம் வகுப்பு" },
  { en: "Class 2", ta: "2ஆம் வகுப்பு" },
  { en: "Class 3", ta: "3ஆம் வகுப்பு" },
  { en: "Class 4", ta: "4ஆம் வகுப்பு" },
  { en: "Class 5", ta: "5ஆம் வகுப்பு" },
  { en: "Class 6", ta: "6ஆம் வகுப்பு" },
  { en: "Class 7", ta: "7ஆம் வகுப்பு" },
  { en: "Class 8", ta: "8ஆம் வகுப்பு" },
  { en: "Class 9", ta: "9ஆம் வகுப்பு" },
  { en: "Class 10", ta: "10ஆம் வகுப்பு" },
  { en: "Class 11", ta: "11ஆம் வகுப்பு" },
  { en: "Class 12", ta: "12ஆம் வகுப்பு" },
  { en: "UG Year 1", ta: "இளங்கலை ஆண்டு 1" },
  { en: "UG Year 2", ta: "இளங்கலை ஆண்டு 2" },
  { en: "UG Year 3", ta: "இளங்கலை ஆண்டு 3" },
  { en: "UG Year 4", ta: "இளங்கலை ஆண்டு 4" },
  { en: "PG Year 1", ta: "முதுகலை ஆண்டு 1" },
  { en: "PG Year 2", ta: "முதுகலை ஆண்டு 2" },
];

export const QUALIFICATION_MAP = {
  isHigherSecondaryOrAbove: (level: string) => {
    const idx = EDUCATION_LEVELS.findIndex((l) => l.en === level);
    return idx >= 4; // Higher Secondary and above
  },
  isCollegeLevel: (level: string) => {
    const idx = EDUCATION_LEVELS.findIndex((l) => l.en === level);
    return idx >= 6; // UG and above
  },
  completed10th: (level: string) => {
    const idx = EDUCATION_LEVELS.findIndex((l) => l.en === level);
    return idx >= 3; // Secondary and above
  },
  completed12th: (level: string) => {
    const idx = EDUCATION_LEVELS.findIndex((l) => l.en === level);
    return idx >= 4; // Higher Secondary and above
  },
  completedUG: (level: string) => {
    const idx = EDUCATION_LEVELS.findIndex((l) => l.en === level);
    return idx >= 7; // PG and above
  },
  isStudent: (classStr: string) => {
    const higherClasses = STUDENT_CLASSES.filter(
      (_, i) => i >= 10
    ).map((c) => c.en);
    return higherClasses.includes(classStr);
  },
};

export default {
  RELIGIONS,
  EDUCATION_LEVELS,
  STUDENT_CLASSES,
  QUALIFICATION_MAP,
};

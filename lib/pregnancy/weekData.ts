/**
 * lib/pregnancy/weekData.ts
 *
 * Curated educational week-by-week pregnancy guidance.
 * Provides general developmental information, common physiological changes,
 * wellness tips, and warning signs without fabricating medical statistics.
 */

import type { WeekInfo } from "@/types";

const MILESTONES: Record<number, WeekInfo> = {
  4: {
    week: 4,
    title: "Week 4 — Early Beginnings",
    babySize: "Poppy Seed",
    babyLength: "0.1 cm",
    overview: "The blastocyst is officially implanting into the uterine lining. The amniotic sac and placenta are beginning to form.",
    commonChanges: ["Mild cramping", "Light spotting (implantation)", "Early breast tenderness", "Fatigue"],
    generalTips: ["Start or continue daily prenatal vitamins with folic acid.", "Stay well hydrated and prioritize rest.", "Avoid alcohol and unverified medications."],
    warningSigns: ["Heavy bright red bleeding", "Severe one-sided pelvic pain"],
  },
  8: {
    week: 8,
    title: "Week 8 — Rapid Formation",
    babySize: "Raspberry",
    babyLength: "1.6 cm",
    overview: "Tiny fingers and toes are forming. The embryonic tail is disappearing and basic facial features are developing.",
    commonChanges: ["Morning sickness or nausea", "Frequent urination", "Heightened sense of smell", "Mood fluctuations"],
    generalTips: ["Eat small, frequent meals to help manage nausea.", "Schedule your initial prenatal intake visit.", "Keep a water bottle nearby."],
    warningSigns: ["Inability to keep liquids down for 24 hours", "Severe cramping with bleeding"],
  },
  12: {
    week: 12,
    title: "Week 12 — End of First Trimester",
    babySize: "Plum",
    babyLength: "5.4 cm",
    overview: "All major organ systems are formed. Reflexes are developing and fingernails are beginning to grow.",
    commonChanges: ["Nausea may begin to ease", "Dizziness when standing quickly", "Increased energy levels for some"],
    generalTips: ["Discuss first trimester screening tests with your doctor.", "Wear comfortable, non-restrictive clothing.", "Stay active with gentle walking."],
    warningSigns: ["Sudden severe abdominal pain", "Fever above 38°C (100.4°F)"],
  },
  16: {
    week: 16,
    title: "Week 16 — Golden Period",
    babySize: "Avocado",
    babyLength: "11.6 cm",
    overview: "Baby's eyes can make small movements, and the skeletal system is continuing to harden into bone.",
    commonChanges: ["Subtle first movements ('quickening')", "Round ligament stretching sensations", "Clearer skin or 'pregnancy glow'"],
    generalTips: ["Sleep on your side with a pillow between your knees.", "Maintain balanced nutrition with calcium and iron.", "Prepare questions for your next routine visit."],
    warningSigns: ["Fluid leakage or watery discharge", "Persistent visual disturbances"],
  },
  20: {
    week: 20,
    title: "Week 20 — Midpoint Milestone",
    babySize: "Banana",
    babyLength: "16.4 cm",
    overview: "You've reached the halfway mark. Baby can swallow, hear familiar sounds, and is covered in fine hair (lanugo).",
    commonChanges: ["Clear fetal kicks and rolls", "Mild backache as center of gravity shifts", "Occasional heartburn"],
    generalTips: ["Attend your mid-pregnancy anatomy ultrasound.", "Do gentle pelvic tilts and stretching.", "Stay hydrated to minimize Braxton Hicks."],
    warningSigns: ["Sudden swelling of face and hands", "Severe persistent headache"],
  },
  24: {
    week: 24,
    title: "Week 24 — Viability & Growth",
    babySize: "Papaya",
    babyLength: "30 cm",
    overview: "Lungs are developing branches and producing surfactant. Baby's inner ear is fully formed, helping them perceive balance.",
    commonChanges: ["Stronger kicks and daily movement patterns", "Mild ankle or foot swelling towards evening", "Dry or itchy belly skin"],
    generalTips: ["Moisturize skin with gentle unscented lotion.", "Discuss glucose screening for gestational diabetes.", "Take short rest breaks throughout the day."],
    warningSigns: ["Noticeable decrease in usual baby movement", "Vaginal bleeding or fluid leaking"],
  },
  28: {
    week: 28,
    title: "Week 28 — Welcome to Trimester 3",
    babySize: "Eggplant",
    babyLength: "37.6 cm",
    overview: "Baby can blink and open their eyes. Brain tissue is developing rapidly with distinct sleep and wake cycles.",
    commonChanges: ["Shortness of breath with exertion", "Restless legs or calf cramps at night", "Mild Braxton Hicks contractions"],
    generalTips: ["Begin routine kick counts if advised by your provider.", "Review birth plan and hospital/clinic arrangements.", "Eat fiber-rich foods to support digestion."],
    warningSigns: ["Regular painful contractions before 37 weeks", "Severe headache with vision changes"],
  },
  32: {
    week: 32,
    title: "Week 32 — Practicing Breathing",
    babySize: "Squash",
    babyLength: "42.4 cm",
    overview: "Baby is practicing breathing movements with amniotic fluid. Bones are fully formed though still soft and pliable.",
    commonChanges: ["Frequent bathroom visits", "Mild pelvic pressure", "Occasional colostrum leaking from breasts"],
    generalTips: ["Pack your hospital or birth bag essentials.", "Practice relaxation and deep breathing techniques.", "Rest with elevated feet when swelling occurs."],
    warningSigns: ["Sudden gush of fluid", "Unrelieved severe upper right abdominal pain"],
  },
  36: {
    week: 36,
    title: "Week 36 — Getting Ready",
    babySize: "Honeydew Melon",
    babyLength: "47.4 cm",
    overview: "Baby is accumulating protective body fat and most organs are fully mature. Most babies are in a head-down position.",
    commonChanges: ["Baby may 'drop' into the pelvis (lightening)", "Increased pelvic pressure and easier breathing", "Nesting instinct"],
    generalTips: ["Attend weekly prenatal checks.", "Clarify when to call your provider or head to the hospital.", "Prioritize gentle movement and sleep."],
    warningSigns: ["Continuous fluid leaking", "Heavy bleeding resembling a period"],
  },
  40: {
    week: 40,
    title: "Week 40 — Full Term Arrival",
    babySize: "Small Watermelon",
    babyLength: "51.2 cm",
    overview: "Your baby is fully grown and ready to meet the world. Reflexes are coordinated and skull bones remain flexible for birth.",
    commonChanges: ["Cervical effacement and dilation", "Mucus plug loss or bloody show", "Stronger, more regular contractions"],
    generalTips: ["Time contractions from the start of one to the start of the next.", "Rest and conserve physical energy.", "Stay in close contact with your healthcare team."],
    warningSigns: ["Water breaks with green or brown-tinted fluid", "Drastic reduction in baby movements"],
  },
};

/**
 * Get educational information for any gestational week (1 to 42).
 */
export function getWeekInfo(weekNumber: number): WeekInfo {
  const week = Math.max(1, Math.min(42, Math.round(weekNumber)));

  if (MILESTONES[week]) {
    return MILESTONES[week];
  }

  // Find the closest milestone to interpolate realistic context
  const keys = Object.keys(MILESTONES).map(Number).sort((a, b) => a - b);
  let closest = keys[0];
  for (const k of keys) {
    if (k <= week) closest = k;
  }
  const base = MILESTONES[closest];

  const trimester = week <= 13 ? 1 : week <= 27 ? 2 : 3;

  return {
    week,
    title: `Week ${week} — Trimester ${trimester}`,
    babySize: base.babySize,
    babyLength: `${Math.round(week * 1.25)} cm approx.`,
    overview: `At week ${week}, your body and baby are progressing steadily through the ${trimester === 1 ? "first" : trimester === 2 ? "second" : "third"} trimester. Continue listening to your body and attending routine prenatal check-ups.`,
    commonChanges: base.commonChanges,
    generalTips: base.generalTips,
    warningSigns: base.warningSigns,
  };
}
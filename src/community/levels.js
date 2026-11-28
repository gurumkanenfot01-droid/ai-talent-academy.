// Member levels (1-9) from points. Points: 1 per passed lesson task, 1 per correct
// practice task, 1 per passed live Pathway task, 2 per like on your posts. Same rule as the "members" view in community.sql.
export const LEVELS = [
  [0, "Newcomer"], [5, "Explorer"], [20, "Learner"], [50, "Builder"], [100, "Practitioner"],
  [180, "Specialist"], [300, "Expert"], [500, "Mentor"], [800, "Master"],
];

export function levelOf(points = 0) {
  let i = 0;
  while (i < LEVELS.length - 1 && points >= LEVELS[i + 1][0]) i++;
  const next = LEVELS[i + 1];
  return {
    level: i + 1, name: LEVELS[i][1], points,
    next: next ? next[0] : null,
    toNext: next ? next[0] - points : 0,
    pct: next ? (points - LEVELS[i][0]) / (next[0] - LEVELS[i][0]) : 1,
  };
}

export function learningPoints(st) {
  const tasks = Object.values(st.tasks || {}).filter((t) => typeof t.score === "number" && t.score >= 0.7).length;
  const practice = Object.values(st.practice?.answers || {}).filter((a) => a.ok).length;
  const live = Object.entries(st.path || {}).filter(([k, v]) => !k.includes(":") && (v?.best ?? 0) >= 0.7).length;
  return tasks + practice + live;
}

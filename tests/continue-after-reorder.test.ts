import { expect, it } from "vitest";
import { modulesOrdered } from "../src/content";
import { moduleProgress } from "../src/lib/gating";
import { moduleToContinue } from "../src/lib/today";

// BAD-855: a v5 learner with old M1 finished and old M2 lesson 1 done (44 known
// words) upgrades past the opening reorder. Old M1's 고마워요 and 나 now live in
// M19, so M19 counts as "started" — but the learner is really in Numbers 1.
// Word lists are old M1 and the first lesson of old M2 as shipped in 2c0d322.
const oldM1 = ["w_jeo", "w_na", "w_chingu", "w_saram", "w_ireum", "w_mul", "w_bap", "w_eumsik",
  "w_keopi", "w_jip", "w_hakgyo", "w_gage", "w_chaek", "w_sigan", "w_hanguk", "w_hangugeo",
  "w_meokda", "w_masida", "w_gada", "w_oda", "w_boda", "w_hada", "w_gongbuhada", "w_joahada",
  "w_itda", "w_eopda", "w_jada", "w_jota", "w_masitda", "w_yeppeuda", "w_keuda", "w_jakda",
  "w_annyeonghaseyo", "w_gamsahamnida", "w_gomawoyo", "w_ne", "w_aniyo"];
const oldM2Lesson1 = ["w_n_il", "w_n_i", "w_n_sam", "w_n_sa", "w_n_o", "w_n_yuk", "w_n_chil"];

it("points a migrated learner at Numbers 1, not the far module holding carried-over words", () => {
  const known = new Set([...oldM1, ...oldM2Lesson1]);
  expect(known.size).toBe(44);
  const m19 = modulesOrdered.find(m => m.id === "m19")!;
  expect(moduleProgress(m19, known).done).toBe(2); // the carry-overs that caused the bug

  expect(moduleToContinue(modulesOrdered, known)?.id).toBe("n1");
});

import { HIGH_WEIGHT_SLOT_INDICES, PERSONNEL_PER_SLOT } from "./constants";

export interface PersonnelRecord {
  id: string;
  name: string;
  rank: string;
}

export interface SlotAssignment {
  date: string;
  slotIndex: number;
  isHighWeight: boolean;
  personnelIds: string[];
}

export interface SchedulerInput {
  personnel: PersonnelRecord[];
  daysInMonth: number;
  month: number; // 1-12
  year: number;
}

/**
 * Auto-schedule algorithm:
 * 1. For each day and each slot, pick 2 personnel with the lowest duty count.
 * 2. High-weight slots (02-04, 04-06) apply a penalty to personnel who have
 *    already served in those slots — prefer soldiers who haven't done them yet.
 * 3. Avoid assigning the same person twice on the same slot in a day.
 */
export function generateSchedule(input: SchedulerInput): SlotAssignment[] {
  const { personnel, daysInMonth, month, year } = input;
  if (personnel.length < PERSONNEL_PER_SLOT) return [];

  const assignments: SlotAssignment[] = [];

  // Track duty counts per person
  const dutyCount: Record<string, number> = {};
  const highWeightCount: Record<string, number> = {};
  personnel.forEach((p) => {
    dutyCount[p.id] = 0;
    highWeightCount[p.id] = 0;
  });

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    for (let slotIdx = 0; slotIdx < 12; slotIdx++) {
      const isHighWeight = HIGH_WEIGHT_SLOT_INDICES.includes(slotIdx);

      // Score each person — lower score = preferred
      const scored = personnel.map((p) => {
        let score = dutyCount[p.id] * 10;
        if (isHighWeight) {
          // Add heavy penalty for people who've already done high-weight
          score += highWeightCount[p.id] * 50;
        }
        // Small random tiebreaker to shuffle evenly
        score += Math.random() * 0.5;
        return { id: p.id, score };
      });

      scored.sort((a, b) => a.score - b.score);

      const chosen = scored.slice(0, PERSONNEL_PER_SLOT).map((s) => s.id);

      chosen.forEach((id) => {
        dutyCount[id]++;
        if (isHighWeight) highWeightCount[id]++;
      });

      assignments.push({
        date: dateStr,
        slotIndex: slotIdx,
        isHighWeight,
        personnelIds: chosen,
      });
    }
  }

  return assignments;
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

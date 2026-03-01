export const TIME_SLOTS = [
  { index: 0, label: "00:00–02:00", start: "00:00", end: "02:00" },
  { index: 1, label: "02:00–04:00", start: "02:00", end: "04:00" },
  { index: 2, label: "04:00–06:00", start: "04:00", end: "06:00" },
  { index: 3, label: "06:00–08:00", start: "06:00", end: "08:00" },
  { index: 4, label: "08:00–10:00", start: "08:00", end: "10:00" },
  { index: 5, label: "10:00–12:00", start: "10:00", end: "12:00" },
  { index: 6, label: "12:00–14:00", start: "12:00", end: "14:00" },
  { index: 7, label: "14:00–16:00", start: "14:00", end: "16:00" },
  { index: 8, label: "16:00–18:00", start: "16:00", end: "18:00" },
  { index: 9, label: "18:00–20:00", start: "18:00", end: "20:00" },
  { index: 10, label: "20:00–22:00", start: "20:00", end: "22:00" },
  { index: 11, label: "22:00–24:00", start: "22:00", end: "24:00" },
];

// High-weight slots: 02-04 (index 1) and 04-06 (index 2)
export const HIGH_WEIGHT_SLOT_INDICES = [1, 2];

export const SLOTS_PER_DAY = 12;
export const PERSONNEL_PER_SLOT = 2;

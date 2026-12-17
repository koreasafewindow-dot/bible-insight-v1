import { InsightEntry } from '../types/study';
import { ENTRIES_PART_1 } from './entriesPart1';
import { ENTRIES_PART_2 } from './entriesPart2';

export const INITIAL_ENTRIES: InsightEntry[] = [
  ...ENTRIES_PART_1,
  ...ENTRIES_PART_2
];

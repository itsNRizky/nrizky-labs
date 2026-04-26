import type { Scenario } from './types';
import { threeThirtyDayGap } from './330-day-gap';
import { adminReset } from './admin-reset';
import { phantomRefund } from './phantom-refund';

export const scenarios: Scenario[] = [
  threeThirtyDayGap,
  adminReset,
  phantomRefund,
];

export const defaultScenario = scenarios[0];

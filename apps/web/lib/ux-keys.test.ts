import { describe, expect, it } from 'vitest';
import { UX_I3 } from './ux-keys';

// Product epics/menu-cost-ratio-calculator-i3/ux/keys.md 2절 표의 Key 를 글자 그대로 옮겼다.
const REGISTRY = [
  'uxkey:ux.menu_cost_ratio_calculator_i3.02.locked_group',
  'uxkey:ux.menu_cost_ratio_calculator_i3.02.locked_history',
  'uxkey:ux.menu_cost_ratio_calculator_i3.02.locked_print',
  'uxkey:ux.menu_cost_ratio_calculator_i3.02.locked_label',
  'uxkey:ux.menu_cost_ratio_calculator_i3.02.locked_badge',
  'uxkey:ux.menu_cost_ratio_calculator_i3.02.locked_note',
  'uxkey:ux.menu_cost_ratio_calculator_i3.02.operator_link',
  'uxkey:ux.menu_cost_ratio_calculator_i3.03.locked_notice',
  'uxkey:ux.menu_cost_ratio_calculator_i3.03.operator_link',
];

describe('UX_I3', () => {
  it('키 아홉 개의 값이 레지스트리 Key 에서 uxkey: 를 뗀 값과 같다', () => {
    expect(UX_I3).toEqual({
      lockedGroup: 'ux.menu_cost_ratio_calculator_i3.02.locked_group',
      lockedHistory: 'ux.menu_cost_ratio_calculator_i3.02.locked_history',
      lockedPrint: 'ux.menu_cost_ratio_calculator_i3.02.locked_print',
      lockedLabel: 'ux.menu_cost_ratio_calculator_i3.02.locked_label',
      lockedBadge: 'ux.menu_cost_ratio_calculator_i3.02.locked_badge',
      lockedNote: 'ux.menu_cost_ratio_calculator_i3.02.locked_note',
      appOperatorLink: 'ux.menu_cost_ratio_calculator_i3.02.operator_link',
      pricingLockedNotice: 'ux.menu_cost_ratio_calculator_i3.03.locked_notice',
      pricingOperatorLink: 'ux.menu_cost_ratio_calculator_i3.03.operator_link',
    });
  });

  it('값 집합이 레지스트리와 빠짐없이 겹친다', () => {
    const values = Object.values(UX_I3).sort();
    const registry = REGISTRY.map((key) => key.replace(/^uxkey:/, '')).sort();
    expect(values).toEqual(registry);
  });
});

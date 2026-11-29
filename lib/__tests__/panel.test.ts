import { describe, expect, it } from 'vitest';
import { SWITCH_GRACE_MS, shouldForgetClosedTab } from '../panel';

describe('shouldForgetClosedTab', () => {
  it('ignores close events right after a tab switch', () => {
    expect(shouldForgetClosedTab(7, [7], SWITCH_GRACE_MS - 1)).toBe(false);
  });

  it('forgets the tab when the user closed the panel on it', () => {
    expect(shouldForgetClosedTab(7, [7], SWITCH_GRACE_MS + 1)).toBe(true);
  });

  it('keeps the tab when a tab switch hid the panel', () => {
    expect(shouldForgetClosedTab(7, [8], SWITCH_GRACE_MS + 1)).toBe(false);
  });

  it('keeps the tab when no active tab is reported', () => {
    expect(shouldForgetClosedTab(7, [], SWITCH_GRACE_MS + 1)).toBe(false);
  });
});

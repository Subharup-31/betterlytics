import { describe, it, expect } from 'vitest';
import { toEventPropertyAnalyticsFromGlobalEvent } from './toEventPropertyAnalyticsFromGlobalEvent';

describe('toEventPropertyAnalyticsFromGlobalEvent', () => {
  it('returns an empty array when there are no keys', () => {
    expect(toEventPropertyAnalyticsFromGlobalEvent([])).toEqual([]);
  });

  it('maps a single key with its values to EventPropertyAnalytics shape', () => {
    const result = toEventPropertyAnalyticsFromGlobalEvent([
      {
        property_key: 'plan',
        event_count: 1000,
        unique_value_count: 3,
        values: [
          { value: 'pro', event_count: 600 },
          { value: 'enterprise', event_count: 300 },
          { value: 'free', event_count: 100 },
        ],
      },
    ]);

    expect(result).toEqual([
      {
        propertyName: 'plan',
        uniqueValueCount: 3,
        totalOccurrences: 1000,
        topValues: [
          { value: 'pro', count: 600, percentage: 60, relativePercentage: 60 },
          { value: 'enterprise', count: 300, percentage: 30, relativePercentage: 30 },
          { value: 'free', count: 100, percentage: 10, relativePercentage: 10 },
        ],
      },
    ]);
  });

  it('keeps key order and uses the per-key event_count as the denominator', () => {
    const result = toEventPropertyAnalyticsFromGlobalEvent([
      { property_key: 'a', event_count: 200, unique_value_count: 1, values: [{ value: 'x', event_count: 200 }] },
      { property_key: 'b', event_count: 50, unique_value_count: 1, values: [{ value: 'y', event_count: 50 }] },
    ]);
    expect(result.map((r) => r.propertyName)).toEqual(['a', 'b']);
    expect(result[0].totalOccurrences).toBe(200);
    expect(result[1].totalOccurrences).toBe(50);
  });

  it('preserves topValues even when uniqueValueCount > topValues.length (truncation case)', () => {
    const result = toEventPropertyAnalyticsFromGlobalEvent([
      {
        property_key: 'utm_campaign',
        event_count: 1000,
        unique_value_count: 47,
        values: [
          { value: 'spring', event_count: 200 },
          { value: 'fall', event_count: 100 },
        ],
      },
    ]);

    expect(result[0].uniqueValueCount).toBe(47);
    expect(result[0].topValues).toHaveLength(2);
    expect(result[0].totalOccurrences).toBe(1000);
  });

  it('returns an empty topValues array when a key has no value rows', () => {
    const result = toEventPropertyAnalyticsFromGlobalEvent([
      { property_key: 'plan', event_count: 10, unique_value_count: 0, values: [] },
    ]);
    expect(result[0].topValues).toEqual([]);
  });

  it('returns 0 percent (not NaN) when event_count is 0', () => {
    const result = toEventPropertyAnalyticsFromGlobalEvent([
      {
        property_key: 'plan',
        event_count: 0,
        unique_value_count: 0,
        values: [{ value: 'pro', event_count: 0 }],
      },
    ]);
    expect(result[0].topValues[0].percentage).toBe(0);
    expect(result[0].topValues[0].relativePercentage).toBe(0);
  });
});

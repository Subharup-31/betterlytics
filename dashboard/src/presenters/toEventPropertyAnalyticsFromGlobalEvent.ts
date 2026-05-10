import { EventPropertyAnalytics } from '@/entities/analytics/events.entities';
import { calculatePercentage } from '@/utils/mathUtils';

export type GlobalPropertyForEventAggregate = {
  property_key: string;
  event_count: number;
  unique_value_count: number;
  values: { value: string; event_count: number }[];
};

export function toEventPropertyAnalyticsFromGlobalEvent(
  aggregate: GlobalPropertyForEventAggregate[],
): EventPropertyAnalytics[] {
  return aggregate.map((entry) => ({
    propertyName: entry.property_key,
    uniqueValueCount: entry.unique_value_count,
    totalOccurrences: entry.event_count,
    topValues: entry.values.map((v) => ({
      value: v.value,
      count: v.event_count,
      percentage: calculatePercentage(v.event_count, entry.event_count),
      relativePercentage: calculatePercentage(v.event_count, entry.event_count),
    })),
  }));
}

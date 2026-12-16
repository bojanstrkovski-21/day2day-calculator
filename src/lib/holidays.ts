import Holidays from 'date-holidays';

/** Officially non-working for all MK citizens, beyond the public list. */
const EXTRA_NON_WORKING = new Set([
  'Велики Петок',
  'Успение на Пресвета Богородица',
  'Бадник',
  'Богојавление',
  'петок пред Духовден',
]);

export function buildHolidayMap(fromYear: number, toYear: number): Record<string, string> {
  const hd = new Holidays('MK');
  const holidayMap: Record<string, string> = {};
  for (let y = fromYear; y <= toYear; y++) {
    const list = hd.getHolidays(y);
    for (const h of list) {
      if (h.type === 'public' || EXTRA_NON_WORKING.has(h.name)) {
        holidayMap[h.date.slice(0, 10)] = h.name;
      }
    }
  }
  return holidayMap;
}

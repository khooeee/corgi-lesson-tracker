import { openDatabase } from '../main/db/openDatabase.ts';
import { Stores } from '../main/db/Stores.ts';
import { exampleClasses } from './exampleClasses.ts';

/** A database in memory with the example timetable and nothing saved. */
export function exampleStores(): Stores {
  const stores = new Stores(openDatabase(':memory:'));
  for (const weeklyClass of Object.values(exampleClasses)) stores.classes.add(weeklyClass);
  return stores;
}

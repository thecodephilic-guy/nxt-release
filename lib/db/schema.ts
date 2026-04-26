import { pgTable, uuid, text, timestamp, jsonb } from "drizzle-orm/pg-core";

export const releases = pgTable("releases", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  date: timestamp("date").notNull(),
  info: text("info"),
  stepStates: jsonb("step_states").$type<Record<string, boolean>>().default({}).notNull(),
});

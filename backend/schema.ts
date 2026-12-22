import {integer,sqliteTable,text} from "drizzle-orm/sqlite-core"
export const picks=sqliteTable("picks",{
 id:integer("id").primaryKey({autoIncrement:true}),
 city:text("city").notNull(),place:text("place").notNull(),dish:text("dish").notNull(),
 key:text("dedupe").notNull().unique()
})

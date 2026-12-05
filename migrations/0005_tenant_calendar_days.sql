PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_tenants` (
	`id` text PRIMARY KEY NOT NULL,
	`groupId` text NOT NULL,
	`name` text NOT NULL,
	`contact` text,
	`rentCents` integer NOT NULL,
	`dueDay` integer NOT NULL,
	`depositCents` integer NOT NULL,
	`firstDay` text NOT NULL,
	`lastDay` text,
	`createdAt` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`groupId`) REFERENCES `groups`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "tenants_rent_cents_check" CHECK("__new_tenants"."rentCents" >= 0),
	CONSTRAINT "tenants_deposit_cents_check" CHECK("__new_tenants"."depositCents" >= 0),
	CONSTRAINT "tenants_due_day_check" CHECK("__new_tenants"."dueDay" BETWEEN 1 AND 31),
	CONSTRAINT "tenants_first_day_check" CHECK("__new_tenants"."firstDay" GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date("__new_tenants"."firstDay") IS "__new_tenants"."firstDay"),
	CONSTRAINT "tenants_last_day_check" CHECK("__new_tenants"."lastDay" IS NULL OR ("__new_tenants"."lastDay" GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date("__new_tenants"."lastDay") IS "__new_tenants"."lastDay" AND "__new_tenants"."lastDay" >= "__new_tenants"."firstDay"))
);
--> statement-breakpoint
INSERT INTO `__new_tenants`("id", "groupId", "name", "contact", "rentCents", "dueDay", "depositCents", "firstDay", "lastDay", "createdAt") SELECT "id", "groupId", "name", "contact", "rentCents", "dueDay", "depositCents", "firstDayAt", "lastDayAt", "createdAt" FROM `tenants`;--> statement-breakpoint
DROP TABLE `tenants`;--> statement-breakpoint
ALTER TABLE `__new_tenants` RENAME TO `tenants`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `tenants_group_id_idx` ON `tenants` (`groupId`);
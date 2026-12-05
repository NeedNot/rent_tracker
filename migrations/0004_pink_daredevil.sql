PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_tenants` (
	`id` text PRIMARY KEY NOT NULL,
	`groupId` text NOT NULL,
	`name` text NOT NULL,
	`contact` text,
	`rentCents` integer NOT NULL,
	`dueDay` integer NOT NULL,
	`depositCents` integer NOT NULL,
	`firstDayAt` text NOT NULL,
	`lastDayAt` text,
	`createdAt` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`groupId`) REFERENCES `groups`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
INSERT INTO `__new_tenants`("id", "groupId", "name", "contact", "rentCents", "dueDay", "depositCents", "firstDayAt", "lastDayAt", "createdAt") SELECT "id", "groupId", "name", "contact", "rentCents", "dueDay", "depositCents", "firstDayAt", "lastDayAt", "createdAt" FROM `tenants`;--> statement-breakpoint
DROP TABLE `tenants`;--> statement-breakpoint
ALTER TABLE `__new_tenants` RENAME TO `tenants`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `tenants_group_id_idx` ON `tenants` (`groupId`);
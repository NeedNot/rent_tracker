PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_tenants` (
	`id` text PRIMARY KEY NOT NULL,
	`groupId` text NOT NULL,
	`name` text NOT NULL,
	`contact` text,
	`rules` text NOT NULL,
	`createdAt` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`groupId`) REFERENCES `groups`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
INSERT INTO `__new_tenants`("id", "groupId", "name", "contact", "rules", "createdAt") SELECT "id", "groupId", "name", "contact", "rules", "createdAt" FROM `tenants`;--> statement-breakpoint
DROP TABLE `tenants`;--> statement-breakpoint
ALTER TABLE `__new_tenants` RENAME TO `tenants`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `tenants_group_id_idx` ON `tenants` (`groupId`);--> statement-breakpoint
UPDATE `groups` SET `defaultRules` = json_remove(json_set(`defaultRules`, '$.paymentOrder', CASE WHEN json_extract(`defaultRules`, '$.rentFirstPayments') = 0 THEN 'oldestFirst' ELSE 'rentFirst' END), '$.rentFirstPayments');--> statement-breakpoint
UPDATE `tenants` SET `rules` = json_remove(json_set(`rules`, '$.paymentOrder', CASE WHEN json_extract(`rules`, '$.rentFirstPayments') = 0 THEN 'oldestFirst' ELSE 'rentFirst' END), '$.rentFirstPayments');

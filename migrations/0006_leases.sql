CREATE TABLE `__lease_terms` AS SELECT "id" AS "tenantId", "rentCents", "dueDay", "depositCents", "firstDay", "lastDay" FROM `tenants`;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_tenants` (
	`id` text PRIMARY KEY NOT NULL,
	`groupId` text NOT NULL,
	`name` text NOT NULL,
	`contact` text,
	`createdAt` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`groupId`) REFERENCES `groups`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
INSERT INTO `__new_tenants`("id", "groupId", "name", "contact", "createdAt") SELECT "id", "groupId", "name", "contact", "createdAt" FROM `tenants`;--> statement-breakpoint
DROP TABLE `tenants`;--> statement-breakpoint
ALTER TABLE `__new_tenants` RENAME TO `tenants`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `tenants_group_id_idx` ON `tenants` (`groupId`);--> statement-breakpoint
CREATE TABLE `leases` (
	`id` text PRIMARY KEY NOT NULL,
	`tenantId` text NOT NULL,
	`rentCents` integer NOT NULL,
	`dueDay` integer NOT NULL,
	`depositCents` integer NOT NULL,
	`firstDay` text NOT NULL,
	`lastDay` text,
	`createdAt` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`tenantId`) REFERENCES `tenants`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "leases_rent_cents_check" CHECK("leases"."rentCents" >= 0),
	CONSTRAINT "leases_deposit_cents_check" CHECK("leases"."depositCents" >= 0),
	CONSTRAINT "leases_due_day_check" CHECK("leases"."dueDay" BETWEEN 1 AND 31),
	CONSTRAINT "leases_first_day_check" CHECK("leases"."firstDay" GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date("leases"."firstDay") IS "leases"."firstDay"),
	CONSTRAINT "leases_last_day_check" CHECK("leases"."lastDay" IS NULL OR ("leases"."lastDay" GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date("leases"."lastDay") IS "leases"."lastDay" AND "leases"."lastDay" >= "leases"."firstDay"))
);
--> statement-breakpoint
CREATE INDEX `leases_tenant_id_first_day_idx` ON `leases` (`tenantId`,`firstDay`);--> statement-breakpoint
INSERT INTO `leases`("id", "tenantId", "rentCents", "dueDay", "depositCents", "firstDay", "lastDay") SELECT 'lse_' || lower(hex(randomblob(6))), "tenantId", "rentCents", "dueDay", "depositCents", "firstDay", "lastDay" FROM `__lease_terms`;--> statement-breakpoint
DROP TABLE `__lease_terms`;--> statement-breakpoint
CREATE TRIGGER `leases_no_overlap_insert` BEFORE INSERT ON `leases`
WHEN EXISTS (
	SELECT 1 FROM `leases` AS other
	WHERE other."tenantId" = NEW."tenantId"
		AND other."firstDay" <= COALESCE(NEW."lastDay", '9999-12-31')
		AND NEW."firstDay" <= COALESCE(other."lastDay", '9999-12-31')
)
BEGIN
	SELECT RAISE(ABORT, 'leases_no_overlap');
END;--> statement-breakpoint
CREATE TRIGGER `leases_no_overlap_update` BEFORE UPDATE OF "tenantId", "firstDay", "lastDay" ON `leases`
WHEN EXISTS (
	SELECT 1 FROM `leases` AS other
	WHERE other."tenantId" = NEW."tenantId"
		AND other."id" <> OLD."id"
		AND other."firstDay" <= COALESCE(NEW."lastDay", '9999-12-31')
		AND NEW."firstDay" <= COALESCE(other."lastDay", '9999-12-31')
)
BEGIN
	SELECT RAISE(ABORT, 'leases_no_overlap');
END;

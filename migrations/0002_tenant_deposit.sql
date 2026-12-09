PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_leases` (
	`id` text PRIMARY KEY NOT NULL,
	`tenantId` text NOT NULL,
	`rentCents` integer NOT NULL,
	`dueDay` integer NOT NULL,
	`firstDay` text NOT NULL,
	`lastDay` text,
	`closedByLeaseId` text,
	`createdAt` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`tenantId`) REFERENCES `tenants`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "leases_rent_cents_check" CHECK("__new_leases"."rentCents" >= 0),
	CONSTRAINT "leases_due_day_check" CHECK("__new_leases"."dueDay" BETWEEN 1 AND 31),
	CONSTRAINT "leases_first_day_check" CHECK("__new_leases"."firstDay" GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date("__new_leases"."firstDay") IS "__new_leases"."firstDay"),
	CONSTRAINT "leases_last_day_check" CHECK("__new_leases"."lastDay" IS NULL OR ("__new_leases"."lastDay" GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date("__new_leases"."lastDay") IS "__new_leases"."lastDay" AND "__new_leases"."lastDay" >= "__new_leases"."firstDay"))
);
--> statement-breakpoint
INSERT INTO `__new_leases`("id", "tenantId", "rentCents", "dueDay", "firstDay", "lastDay", "closedByLeaseId", "createdAt") SELECT "id", "tenantId", "rentCents", "dueDay", "firstDay", "lastDay", "closedByLeaseId", "createdAt" FROM `leases`;--> statement-breakpoint
DROP TABLE `leases`;--> statement-breakpoint
ALTER TABLE `__new_leases` RENAME TO `leases`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `leases_closed_by_lease_id_idx` ON `leases` (`closedByLeaseId`);--> statement-breakpoint
CREATE INDEX `leases_tenant_id_first_day_idx` ON `leases` (`tenantId`,`firstDay`);--> statement-breakpoint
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
END;--> statement-breakpoint
CREATE TABLE `__new_tenants` (
	`id` text PRIMARY KEY NOT NULL,
	`groupId` text NOT NULL,
	`name` text NOT NULL,
	`contact` text,
	`rules` text NOT NULL,
	`notes` text,
	`depositCents` integer,
	`createdAt` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`groupId`) REFERENCES `groups`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "tenants_deposit_cents_check" CHECK("__new_tenants"."depositCents" >= 0)
);
--> statement-breakpoint
INSERT INTO `__new_tenants`("id", "groupId", "name", "contact", "rules", "notes", "createdAt") SELECT "id", "groupId", "name", "contact", "rules", "notes", "createdAt" FROM `tenants`;--> statement-breakpoint
DROP TABLE `tenants`;--> statement-breakpoint
ALTER TABLE `__new_tenants` RENAME TO `tenants`;--> statement-breakpoint
CREATE INDEX `tenants_group_id_idx` ON `tenants` (`groupId`);
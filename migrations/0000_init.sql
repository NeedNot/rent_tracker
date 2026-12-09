CREATE TABLE `groups` (
	`id` text PRIMARY KEY NOT NULL,
	`ownerId` text NOT NULL,
	`name` text NOT NULL,
	`settings` text NOT NULL,
	`defaultRules` text NOT NULL,
	`createdAt` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `groups_owner_id_idx` ON `groups` (`ownerId`);--> statement-breakpoint
CREATE TABLE `leases` (
	`id` text PRIMARY KEY NOT NULL,
	`tenantId` text NOT NULL,
	`rentCents` integer NOT NULL,
	`dueDay` integer NOT NULL,
	`depositCents` integer NOT NULL,
	`firstDay` text NOT NULL,
	`lastDay` text,
	`closedByLeaseId` text,
	`createdAt` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`tenantId`) REFERENCES `tenants`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "leases_rent_cents_check" CHECK("leases"."rentCents" >= 0),
	CONSTRAINT "leases_deposit_cents_check" CHECK("leases"."depositCents" >= 0),
	CONSTRAINT "leases_due_day_check" CHECK("leases"."dueDay" BETWEEN 1 AND 31),
	CONSTRAINT "leases_first_day_check" CHECK("leases"."firstDay" GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date("leases"."firstDay") IS "leases"."firstDay"),
	CONSTRAINT "leases_last_day_check" CHECK("leases"."lastDay" IS NULL OR ("leases"."lastDay" GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date("leases"."lastDay") IS "leases"."lastDay" AND "leases"."lastDay" >= "leases"."firstDay"))
);
--> statement-breakpoint
CREATE INDEX `leases_closed_by_lease_id_idx` ON `leases` (`closedByLeaseId`);--> statement-breakpoint
CREATE INDEX `leases_tenant_id_first_day_idx` ON `leases` (`tenantId`,`firstDay`);--> statement-breakpoint
CREATE TABLE `tenants` (
	`id` text PRIMARY KEY NOT NULL,
	`groupId` text NOT NULL,
	`name` text NOT NULL,
	`contact` text,
	`rules` text NOT NULL,
	`createdAt` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`groupId`) REFERENCES `groups`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE INDEX `tenants_group_id_idx` ON `tenants` (`groupId`);--> statement-breakpoint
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

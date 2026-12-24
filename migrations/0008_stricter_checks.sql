PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_charges` (
	`id` text PRIMARY KEY NOT NULL,
	`tenantId` text NOT NULL,
	`type` text NOT NULL,
	`amountCents` integer NOT NULL,
	`chargedOn` text NOT NULL,
	`forMonth` text,
	`note` text,
	`cancelled` integer DEFAULT false NOT NULL,
	`createdAt` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`tenantId`) REFERENCES `tenants`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "charges_amount_cents_check" CHECK(typeof("__new_charges"."amountCents") = 'integer' AND "__new_charges"."amountCents" > 0),
	CONSTRAINT "charges_charged_on_check" CHECK("__new_charges"."chargedOn" GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date("__new_charges"."chargedOn") IS "__new_charges"."chargedOn"),
	CONSTRAINT "charges_type_check" CHECK("__new_charges"."type" IN ('charge', 'lateFee')),
	CONSTRAINT "charges_for_month_check" CHECK(CASE WHEN "__new_charges"."type" = 'lateFee' THEN "__new_charges"."forMonth" IS NOT NULL AND "__new_charges"."forMonth" GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]' AND date("__new_charges"."forMonth" || '-01') IS "__new_charges"."forMonth" || '-01' ELSE "__new_charges"."forMonth" IS NULL END),
	CONSTRAINT "charges_cancelled_check" CHECK("__new_charges"."cancelled" IN (0, 1))
);
--> statement-breakpoint
INSERT INTO `__new_charges`("id", "tenantId", "type", "amountCents", "chargedOn", "forMonth", "note", "cancelled", "createdAt") SELECT "id", "tenantId", "type", "amountCents", "chargedOn", "forMonth", "note", "cancelled", "createdAt" FROM `charges`;--> statement-breakpoint
DROP TABLE `charges`;--> statement-breakpoint
ALTER TABLE `__new_charges` RENAME TO `charges`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `charges_tenant_id_charged_on_idx` ON `charges` (`tenantId`,`chargedOn`);--> statement-breakpoint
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
	CONSTRAINT "leases_rent_cents_check" CHECK(typeof("__new_leases"."rentCents") = 'integer' AND "__new_leases"."rentCents" >= 0),
	CONSTRAINT "leases_due_day_check" CHECK(typeof("__new_leases"."dueDay") = 'integer' AND "__new_leases"."dueDay" BETWEEN 1 AND 31),
	CONSTRAINT "leases_first_day_check" CHECK("__new_leases"."firstDay" GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date("__new_leases"."firstDay") IS "__new_leases"."firstDay" AND "__new_leases"."firstDay" >= '2000-01-01'),
	CONSTRAINT "leases_last_day_check" CHECK("__new_leases"."lastDay" IS NULL OR ("__new_leases"."lastDay" GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date("__new_leases"."lastDay") IS "__new_leases"."lastDay" AND "__new_leases"."lastDay" >= "__new_leases"."firstDay")),
	CONSTRAINT "leases_closed_by_lease_id_check" CHECK("__new_leases"."closedByLeaseId" IS NULL OR ("__new_leases"."lastDay" IS NOT NULL AND "__new_leases"."closedByLeaseId" <> "__new_leases"."id"))
);
--> statement-breakpoint
INSERT INTO `__new_leases`("id", "tenantId", "rentCents", "dueDay", "firstDay", "lastDay", "closedByLeaseId", "createdAt") SELECT "id", "tenantId", "rentCents", "dueDay", "firstDay", "lastDay", "closedByLeaseId", "createdAt" FROM `leases`;--> statement-breakpoint
DROP TABLE `leases`;--> statement-breakpoint
ALTER TABLE `__new_leases` RENAME TO `leases`;--> statement-breakpoint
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
CREATE TABLE `__new_payments` (
	`id` text PRIMARY KEY NOT NULL,
	`tenantId` text NOT NULL,
	`amountCents` integer NOT NULL,
	`paidOn` text NOT NULL,
	`method` text NOT NULL,
	`note` text,
	`status` text DEFAULT 'active' NOT NULL,
	`createdAt` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`tenantId`) REFERENCES `tenants`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "payments_amount_cents_check" CHECK(typeof("__new_payments"."amountCents") = 'integer' AND "__new_payments"."amountCents" > 0),
	CONSTRAINT "payments_paid_on_check" CHECK("__new_payments"."paidOn" GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date("__new_payments"."paidOn") IS "__new_payments"."paidOn"),
	CONSTRAINT "payments_method_check" CHECK("__new_payments"."method" IN ('zelle', 'check', 'cash', 'bankTransfer', 'other')),
	CONSTRAINT "payments_status_check" CHECK("__new_payments"."status" IN ('active', 'cancelled', 'bounced'))
);
--> statement-breakpoint
INSERT INTO `__new_payments`("id", "tenantId", "amountCents", "paidOn", "method", "note", "status", "createdAt") SELECT "id", "tenantId", "amountCents", "paidOn", "method", "note", "status", "createdAt" FROM `payments`;--> statement-breakpoint
DROP TABLE `payments`;--> statement-breakpoint
ALTER TABLE `__new_payments` RENAME TO `payments`;--> statement-breakpoint
CREATE INDEX `payments_tenant_id_paid_on_idx` ON `payments` (`tenantId`,`paidOn`);--> statement-breakpoint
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
	CONSTRAINT "tenants_contact_check" CHECK("__new_tenants"."contact" IS NULL OR (json_valid("__new_tenants"."contact") AND json_type("__new_tenants"."contact") = 'object')),
	CONSTRAINT "tenants_rules_check" CHECK(json_valid("__new_tenants"."rules") AND json_type("__new_tenants"."rules") = 'object'),
	CONSTRAINT "tenants_deposit_cents_check" CHECK("__new_tenants"."depositCents" IS NULL OR (typeof("__new_tenants"."depositCents") = 'integer' AND "__new_tenants"."depositCents" >= 0))
);
--> statement-breakpoint
INSERT INTO `__new_tenants`("id", "groupId", "name", "contact", "rules", "notes", "depositCents", "createdAt") SELECT "id", "groupId", "name", "contact", "rules", "notes", "depositCents", "createdAt" FROM `tenants`;--> statement-breakpoint
DROP TABLE `tenants`;--> statement-breakpoint
ALTER TABLE `__new_tenants` RENAME TO `tenants`;--> statement-breakpoint
CREATE INDEX `tenants_group_id_idx` ON `tenants` (`groupId`);--> statement-breakpoint
CREATE TABLE `__new_groups` (
	`id` text PRIMARY KEY NOT NULL,
	`ownerId` text NOT NULL,
	`name` text NOT NULL,
	`settings` text NOT NULL,
	`defaultRules` text NOT NULL,
	`createdAt` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	CONSTRAINT "groups_settings_check" CHECK(json_valid("__new_groups"."settings") AND json_type("__new_groups"."settings") = 'object' AND json_type("__new_groups"."settings", '$.timeZone') IS 'text'),
	CONSTRAINT "groups_default_rules_check" CHECK(json_valid("__new_groups"."defaultRules") AND json_type("__new_groups"."defaultRules") = 'object')
);
--> statement-breakpoint
INSERT INTO `__new_groups`("id", "ownerId", "name", "settings", "defaultRules", "createdAt") SELECT "id", "ownerId", "name", "settings", "defaultRules", "createdAt" FROM `groups`;--> statement-breakpoint
DROP TABLE `groups`;--> statement-breakpoint
ALTER TABLE `__new_groups` RENAME TO `groups`;--> statement-breakpoint
CREATE INDEX `groups_owner_id_idx` ON `groups` (`ownerId`);
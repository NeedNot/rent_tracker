CREATE TABLE `accounts` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`createdAt` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `accounts_email_unique` ON `accounts` (`email`);--> statement-breakpoint
CREATE TABLE `charges` (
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
	CONSTRAINT "charges_amount_cents_check" CHECK(typeof("charges"."amountCents") = 'integer' AND "charges"."amountCents" > 0),
	CONSTRAINT "charges_charged_on_check" CHECK("charges"."chargedOn" GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date("charges"."chargedOn") IS "charges"."chargedOn"),
	CONSTRAINT "charges_type_check" CHECK("charges"."type" IN ('charge', 'lateFee')),
	CONSTRAINT "charges_for_month_check" CHECK(CASE WHEN "charges"."type" = 'lateFee' THEN "charges"."forMonth" IS NOT NULL AND "charges"."forMonth" GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]' AND date("charges"."forMonth" || '-01') IS "charges"."forMonth" || '-01' ELSE "charges"."forMonth" IS NULL END),
	CONSTRAINT "charges_cancelled_check" CHECK("charges"."cancelled" IN (0, 1))
);
--> statement-breakpoint
CREATE INDEX `charges_tenant_id_charged_on_idx` ON `charges` (`tenantId`,`chargedOn`);--> statement-breakpoint
CREATE TABLE `groups` (
	`id` text PRIMARY KEY NOT NULL,
	`ownerId` text NOT NULL,
	`name` text NOT NULL,
	`settings` text NOT NULL,
	`defaultRules` text NOT NULL,
	`createdAt` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`ownerId`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "groups_settings_check" CHECK(json_valid("groups"."settings") AND json_type("groups"."settings") = 'object' AND json_type("groups"."settings", '$.timeZone') IS 'text'),
	CONSTRAINT "groups_default_rules_check" CHECK(json_valid("groups"."defaultRules") AND json_type("groups"."defaultRules") = 'object')
);
--> statement-breakpoint
CREATE INDEX `groups_owner_id_idx` ON `groups` (`ownerId`);--> statement-breakpoint
CREATE TABLE `leases` (
	`id` text PRIMARY KEY NOT NULL,
	`tenantId` text NOT NULL,
	`rentCents` integer NOT NULL,
	`dueDay` integer NOT NULL,
	`firstDay` text NOT NULL,
	`lastDay` text,
	`closedByLeaseId` text,
	`createdAt` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`tenantId`) REFERENCES `tenants`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "leases_rent_cents_check" CHECK(typeof("leases"."rentCents") = 'integer' AND "leases"."rentCents" >= 0),
	CONSTRAINT "leases_due_day_check" CHECK(typeof("leases"."dueDay") = 'integer' AND "leases"."dueDay" BETWEEN 1 AND 31),
	CONSTRAINT "leases_first_day_check" CHECK("leases"."firstDay" GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date("leases"."firstDay") IS "leases"."firstDay" AND "leases"."firstDay" >= '2000-01-01'),
	CONSTRAINT "leases_last_day_check" CHECK("leases"."lastDay" IS NULL OR ("leases"."lastDay" GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date("leases"."lastDay") IS "leases"."lastDay" AND "leases"."lastDay" >= "leases"."firstDay")),
	CONSTRAINT "leases_closed_by_lease_id_check" CHECK("leases"."closedByLeaseId" IS NULL OR ("leases"."lastDay" IS NOT NULL AND "leases"."closedByLeaseId" <> "leases"."id"))
);
--> statement-breakpoint
CREATE INDEX `leases_closed_by_lease_id_idx` ON `leases` (`closedByLeaseId`);--> statement-breakpoint
CREATE INDEX `leases_tenant_id_first_day_idx` ON `leases` (`tenantId`,`firstDay`);--> statement-breakpoint
CREATE TABLE `members` (
	`groupId` text NOT NULL,
	`accountId` text NOT NULL,
	`joinedAt` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	`removedAt` text,
	PRIMARY KEY(`groupId`, `accountId`),
	FOREIGN KEY (`groupId`) REFERENCES `groups`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`accountId`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE INDEX `members_account_id_idx` ON `members` (`accountId`);--> statement-breakpoint
CREATE TABLE `payments` (
	`id` text PRIMARY KEY NOT NULL,
	`tenantId` text NOT NULL,
	`amountCents` integer NOT NULL,
	`paidOn` text NOT NULL,
	`method` text NOT NULL,
	`note` text,
	`status` text DEFAULT 'active' NOT NULL,
	`createdAt` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`tenantId`) REFERENCES `tenants`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "payments_amount_cents_check" CHECK(typeof("payments"."amountCents") = 'integer' AND "payments"."amountCents" > 0),
	CONSTRAINT "payments_paid_on_check" CHECK("payments"."paidOn" GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date("payments"."paidOn") IS "payments"."paidOn"),
	CONSTRAINT "payments_method_check" CHECK("payments"."method" IN ('zelle', 'check', 'cash', 'bankTransfer', 'other')),
	CONSTRAINT "payments_status_check" CHECK("payments"."status" IN ('active', 'cancelled', 'bounced'))
);
--> statement-breakpoint
CREATE INDEX `payments_tenant_id_paid_on_idx` ON `payments` (`tenantId`,`paidOn`);--> statement-breakpoint
CREATE TABLE `tenants` (
	`id` text PRIMARY KEY NOT NULL,
	`groupId` text NOT NULL,
	`name` text NOT NULL,
	`contact` text,
	`rules` text NOT NULL,
	`notes` text,
	`depositCents` integer,
	`createdAt` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`groupId`) REFERENCES `groups`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "tenants_contact_check" CHECK("tenants"."contact" IS NULL OR (json_valid("tenants"."contact") AND json_type("tenants"."contact") = 'object')),
	CONSTRAINT "tenants_rules_check" CHECK(json_valid("tenants"."rules") AND json_type("tenants"."rules") = 'object'),
	CONSTRAINT "tenants_deposit_cents_check" CHECK("tenants"."depositCents" IS NULL OR (typeof("tenants"."depositCents") = 'integer' AND "tenants"."depositCents" >= 0))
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

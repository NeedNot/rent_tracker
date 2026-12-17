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
	CONSTRAINT "charges_amount_cents_check" CHECK("__new_charges"."amountCents" > 0),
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
CREATE INDEX `charges_tenant_id_charged_on_idx` ON `charges` (`tenantId`,`chargedOn`);
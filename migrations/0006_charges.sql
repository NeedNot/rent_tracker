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
	CONSTRAINT "charges_amount_cents_check" CHECK("charges"."amountCents" > 0),
	CONSTRAINT "charges_charged_on_check" CHECK("charges"."chargedOn" GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date("charges"."chargedOn") IS "charges"."chargedOn"),
	CONSTRAINT "charges_type_check" CHECK("charges"."type" IN ('charge', 'lateFee', 'refund')),
	CONSTRAINT "charges_for_month_check" CHECK(CASE WHEN "charges"."type" = 'lateFee' THEN "charges"."forMonth" IS NOT NULL AND "charges"."forMonth" GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]' AND date("charges"."forMonth" || '-01') IS "charges"."forMonth" || '-01' ELSE "charges"."forMonth" IS NULL END),
	CONSTRAINT "charges_cancelled_check" CHECK("charges"."cancelled" IN (0, 1))
);
--> statement-breakpoint
CREATE INDEX `charges_tenant_id_charged_on_idx` ON `charges` (`tenantId`,`chargedOn`);
CREATE TABLE `payments` (
	`id` text PRIMARY KEY NOT NULL,
	`tenantId` text NOT NULL,
	`amountCents` integer NOT NULL,
	`paidOn` text NOT NULL,
	`note` text,
	`createdAt` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`tenantId`) REFERENCES `tenants`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "payments_amount_cents_check" CHECK("payments"."amountCents" > 0),
	CONSTRAINT "payments_paid_on_check" CHECK("payments"."paidOn" GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date("payments"."paidOn") IS "payments"."paidOn")
);
--> statement-breakpoint
CREATE INDEX `payments_tenant_id_paid_on_idx` ON `payments` (`tenantId`,`paidOn`);
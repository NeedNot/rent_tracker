PRAGMA foreign_keys=OFF;--> statement-breakpoint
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
	CONSTRAINT "payments_amount_cents_check" CHECK("__new_payments"."amountCents" > 0),
	CONSTRAINT "payments_paid_on_check" CHECK("__new_payments"."paidOn" GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date("__new_payments"."paidOn") IS "__new_payments"."paidOn"),
	CONSTRAINT "payments_method_check" CHECK("__new_payments"."method" IN ('zelle', 'check', 'cash', 'bankTransfer', 'other')),
	CONSTRAINT "payments_status_check" CHECK("__new_payments"."status" IN ('active', 'cancelled', 'bounced'))
);
--> statement-breakpoint
INSERT INTO `__new_payments`("id", "tenantId", "amountCents", "paidOn", "method", "note", "status", "createdAt") SELECT "id", "tenantId", "amountCents", "paidOn", "method", "note", "status", "createdAt" FROM `payments`;--> statement-breakpoint
DROP TABLE `payments`;--> statement-breakpoint
ALTER TABLE `__new_payments` RENAME TO `payments`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `payments_tenant_id_paid_on_idx` ON `payments` (`tenantId`,`paidOn`);
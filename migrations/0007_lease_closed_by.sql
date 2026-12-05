ALTER TABLE `leases` ADD `closedByLeaseId` text;--> statement-breakpoint
CREATE INDEX `leases_closed_by_lease_id_idx` ON `leases` (`closedByLeaseId`);
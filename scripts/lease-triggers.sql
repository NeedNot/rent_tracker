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

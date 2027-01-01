import { query } from "../lib/db";
import { AppError } from "../utils/appError";
import { ListOrganizationsQuery } from "../validators/admin.validator";

type OrganizationStatus = "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";

interface DashboardCountsRow {
  total: number;
  approved: number;
  pending: number;
  rejected: number;
  suspended: number;
}

interface RetailerListRow {
  id: string;
  name: string;
  business_type: string | null;
  email: string;
  phone: string | null;
  city: string | null;
  state: string | null;
  status: OrganizationStatus;
  rejection_reason: string | null;
  approved_at: string | null;
  created_at: string;
  owner_id: string | null;
  owner_name: string | null;
  owner_email: string | null;
  owner_phone: string | null;
}

interface RetailerDetailRow extends RetailerListRow {
  address: string | null;
  postal_code: string | null;
  logo_url: string | null;
  updated_at: string;
  approved_by_id: string | null;
  approved_by_name: string | null;
}

const mapRetailerListItem = (row: RetailerListRow) => ({
  id: row.id,
  name: row.name,
  businessType: row.business_type,
  email: row.email,
  phone: row.phone,
  city: row.city,
  state: row.state,
  status: row.status,
  rejectionReason: row.rejection_reason,
  approvedAt: row.approved_at,
  createdAt: row.created_at,
  owner: row.owner_id
    ? {
        id: row.owner_id,
        fullName: row.owner_name,
        email: row.owner_email,
        phone: row.owner_phone,
      }
    : null,
});

const mapRetailerDetail = (row: RetailerDetailRow) => ({
  ...mapRetailerListItem(row),
  address: row.address,
  postalCode: row.postal_code,
  logoUrl: row.logo_url,
  updatedAt: row.updated_at,
  approvedBy: row.approved_by_id
    ? {
        id: row.approved_by_id,
        fullName: row.approved_by_name,
      }
    : null,
});

const RETAILER_LIST_SELECT = `
  SELECT
    o.id,
    o.name,
    o.business_type,
    o.email,
    o.phone,
    o.city,
    o.state,
    o.status,
    o.rejection_reason,
    o.approved_at,
    o.created_at,
    u.id AS owner_id,
    u.full_name AS owner_name,
    u.email AS owner_email,
    u.phone AS owner_phone
  FROM organizations o
  LEFT JOIN organization_members om
    ON om.organization_id = o.id AND om.role = 'OWNER'
  LEFT JOIN users u
    ON u.id = om.user_id
`;

export const getDashboard = async () => {
  const [countsResult, recentResult] = await Promise.all([
    query<DashboardCountsRow>(`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE status = 'APPROVED')::int AS approved,
        COUNT(*) FILTER (WHERE status = 'PENDING')::int AS pending,
        COUNT(*) FILTER (WHERE status = 'REJECTED')::int AS rejected,
        COUNT(*) FILTER (WHERE status = 'SUSPENDED')::int AS suspended
      FROM organizations
    `),
    query<RetailerListRow>(`
      ${RETAILER_LIST_SELECT}
      ORDER BY o.created_at DESC
      LIMIT 5
    `),
  ]);

  return {
    stats: countsResult.rows[0] ?? {
      total: 0,
      approved: 0,
      pending: 0,
      rejected: 0,
      suspended: 0,
    },
    recentRegistrations: recentResult.rows.map(mapRetailerListItem),
  };
};

export const listOrganizations = async ({
  status,
  search,
  page,
  limit,
}: ListOrganizationsQuery) => {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (status) {
    params.push(status);
    conditions.push(`o.status = $${params.length}`);
  }

  if (search && search.length > 0) {
    params.push(`%${search}%`);
    const idx = params.length;
    conditions.push(
      `(o.name ILIKE $${idx} OR o.email ILIKE $${idx} OR u.full_name ILIKE $${idx} OR u.email ILIKE $${idx})`
    );
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const countQuery = `
    SELECT COUNT(*)::int AS total
    FROM organizations o
    LEFT JOIN organization_members om
      ON om.organization_id = o.id AND om.role = 'OWNER'
    LEFT JOIN users u
      ON u.id = om.user_id
    ${whereClause}
  `;

  const offset = (page - 1) * limit;
  const listParams = [...params, limit, offset];
  const limitIdx = params.length + 1;
  const offsetIdx = params.length + 2;

  const listQuery = `
    ${RETAILER_LIST_SELECT}
    ${whereClause}
    ORDER BY o.created_at DESC
    LIMIT $${limitIdx} OFFSET $${offsetIdx}
  `;

  const [countResult, listResult] = await Promise.all([
    query<{ total: number }>(countQuery, params),
    query<RetailerListRow>(listQuery, listParams),
  ]);

  const total = countResult.rows[0]?.total ?? 0;

  return {
    items: listResult.rows.map(mapRetailerListItem),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

export const getOrganizationById = async (organizationId: string) => {
  const { rows } = await query<RetailerDetailRow>(
    `SELECT
       o.id,
       o.name,
       o.business_type,
       o.email,
       o.phone,
       o.address,
       o.city,
       o.state,
       o.postal_code,
       o.logo_url,
       o.status,
       o.rejection_reason,
       o.approved_at,
       o.created_at,
       o.updated_at,
       u.id AS owner_id,
       u.full_name AS owner_name,
       u.email AS owner_email,
       u.phone AS owner_phone,
       approver.id AS approved_by_id,
       approver.full_name AS approved_by_name
     FROM organizations o
     LEFT JOIN organization_members om
       ON om.organization_id = o.id AND om.role = 'OWNER'
     LEFT JOIN users u
       ON u.id = om.user_id
     LEFT JOIN users approver
       ON approver.id = o.approved_by
     WHERE o.id = $1`,
    [organizationId]
  );

  const org = rows[0];
  if (!org) {
    throw new AppError(
      404,
      "ORGANIZATION_NOT_FOUND",
      "Retailer organization not found"
    );
  }

  return mapRetailerDetail(org);
};

const assertTransitionFailureReason = async (
  organizationId: string,
  expectedStatus: OrganizationStatus,
  actionLabel: string
): Promise<never> => {
  const { rows } = await query<{ status: OrganizationStatus }>(
    `SELECT status FROM organizations WHERE id = $1`,
    [organizationId]
  );

  if (rows.length === 0) {
    throw new AppError(
      404,
      "ORGANIZATION_NOT_FOUND",
      "Retailer organization not found"
    );
  }

  throw new AppError(
    409,
    "INVALID_STATUS_TRANSITION",
    `Cannot ${actionLabel} an organization with status ${rows[0].status}. Expected status: ${expectedStatus}.`
  );
};

export const approveOrganization = async (
  organizationId: string,
  adminUserId: string
) => {
  const result = await query<{ id: string }>(
    `UPDATE organizations
     SET status = 'APPROVED',
         approved_by = $2,
         approved_at = NOW(),
         rejection_reason = NULL,
         updated_at = NOW()
     WHERE id = $1 AND status = 'PENDING'
     RETURNING id`,
    [organizationId, adminUserId]
  );

  if (result.rowCount === 0) {
    await assertTransitionFailureReason(organizationId, "PENDING", "approve");
  }

  return getOrganizationById(organizationId);
};

export const rejectOrganization = async (
  organizationId: string,
  adminUserId: string,
  rejectionReason: string
) => {
  const result = await query<{ id: string }>(
    `UPDATE organizations
     SET status = 'REJECTED',
         approved_by = $2,
         approved_at = NOW(),
         rejection_reason = $3,
         updated_at = NOW()
     WHERE id = $1 AND status = 'PENDING'
     RETURNING id`,
    [organizationId, adminUserId, rejectionReason]
  );

  if (result.rowCount === 0) {
    await assertTransitionFailureReason(organizationId, "PENDING", "reject");
  }

  return getOrganizationById(organizationId);
};

export const suspendOrganization = async (organizationId: string) => {
  const result = await query<{ id: string }>(
    `UPDATE organizations
     SET status = 'SUSPENDED',
         updated_at = NOW()
     WHERE id = $1 AND status = 'APPROVED'
     RETURNING id`,
    [organizationId]
  );

  if (result.rowCount === 0) {
    await assertTransitionFailureReason(organizationId, "APPROVED", "suspend");
  }

  return getOrganizationById(organizationId);
};

export const reactivateOrganization = async (organizationId: string) => {
  const result = await query<{ id: string }>(
    `UPDATE organizations
     SET status = 'APPROVED',
         updated_at = NOW()
     WHERE id = $1 AND status = 'SUSPENDED'
     RETURNING id`,
    [organizationId]
  );

  if (result.rowCount === 0) {
    await assertTransitionFailureReason(
      organizationId,
      "SUSPENDED",
      "reactivate"
    );
  }

  return getOrganizationById(organizationId);
};

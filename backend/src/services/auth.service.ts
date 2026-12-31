import bcrypt from "bcrypt";
import { query, withTransaction } from "../lib/db";
import { AppError } from "../utils/appError";
import { signAccessToken } from "../utils/jwt";
import { LoginInput, RegisterInput } from "../validators/auth.validator";

const BCRYPT_ROUNDS = 10;

interface UserRow {
  id: string;
  full_name: string;
  email: string;
  password_hash: string;
  phone: string | null;
  platform_role: "ADMIN" | "USER";
  status: "ACTIVE" | "INACTIVE" | "SUSPENDED";
  created_at: string;
}

interface OrganizationSummaryRow {
  id: string;
  name: string;
  email: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
  rejection_reason: string | null;
  member_role: "OWNER" | "MANAGER" | "EMPLOYEE";
}

const mapUserDto = (user: Omit<UserRow, "password_hash">) => ({
  id: user.id,
  fullName: user.full_name,
  email: user.email,
  phone: user.phone,
  platformRole: user.platform_role,
  status: user.status,
  createdAt: user.created_at,
});

const mapOrganizationDto = (org: OrganizationSummaryRow | null) => {
  if (!org) return null;
  return {
    id: org.id,
    name: org.name,
    email: org.email,
    status: org.status,
    rejectionReason: org.rejection_reason,
    role: org.member_role,
  };
};

const findUserOrganization = async (
  userId: string
): Promise<OrganizationSummaryRow | null> => {
  const { rows } = await query<OrganizationSummaryRow>(
    `SELECT
       o.id,
       o.name,
       o.email,
       o.status,
       o.rejection_reason,
       om.role AS member_role
     FROM organization_members om
     INNER JOIN organizations o ON o.id = om.organization_id
     WHERE om.user_id = $1 AND om.status = 'ACTIVE'
     ORDER BY om.joined_at ASC
     LIMIT 1`,
    [userId]
  );

  return rows[0] ?? null;
};

export const register = async (input: RegisterInput) => {
  const existingUser = await query<{ id: string }>(
    `SELECT id FROM users WHERE LOWER(email) = LOWER($1)`,
    [input.email]
  );

  if (existingUser.rows.length > 0) {
    throw new AppError(
      409,
      "EMAIL_ALREADY_EXISTS",
      "An account with this email already exists"
    );
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);

  const { user, organization } = await withTransaction(async (client) => {
    const userResult = await client.query<Omit<UserRow, "password_hash">>(
      `INSERT INTO users (
         full_name,
         email,
         password_hash,
         phone,
         platform_role,
         status,
         terms_accepted_at
       )
       VALUES ($1, $2, $3, $4, 'USER', 'ACTIVE', NOW())
       RETURNING id, full_name, email, phone, platform_role, status, created_at`,
      [input.fullName, input.email, passwordHash, input.phone ?? null]
    );

    const createdUser = userResult.rows[0];

    const orgResult = await client.query<
      Omit<OrganizationSummaryRow, "member_role">
    >(
      `INSERT INTO organizations (
         name,
         business_type,
         email,
         phone,
         address,
         city,
         state,
         postal_code,
         status
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'PENDING')
       RETURNING id, name, email, status, rejection_reason`,
      [
        input.businessName,
        input.businessType ?? null,
        input.businessEmail ?? input.email,
        input.businessPhone ?? input.phone ?? null,
        input.address ?? null,
        input.city ?? null,
        input.state ?? null,
        input.postalCode ?? null,
      ]
    );

    const createdOrg = orgResult.rows[0];

    await client.query(
      `INSERT INTO organization_members (organization_id, user_id, role, status)
       VALUES ($1, $2, 'OWNER', 'ACTIVE')`,
      [createdOrg.id, createdUser.id]
    );

    return {
      user: createdUser,
      organization: { ...createdOrg, member_role: "OWNER" as const },
    };
  });

  const accessToken = signAccessToken({
    sub: user.id,
    email: user.email,
    platformRole: user.platform_role,
  });

  return {
    user: mapUserDto(user),
    organization: mapOrganizationDto(organization),
    accessToken,
  };
};

export const login = async ({ email, password }: LoginInput) => {
  const { rows } = await query<UserRow>(
    `SELECT id, full_name, email, password_hash, phone, platform_role, status, created_at
     FROM users
     WHERE LOWER(email) = LOWER($1)`,
    [email]
  );

  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw new AppError(
      401,
      "INVALID_CREDENTIALS",
      "Invalid email or password"
    );
  }

  if (user.status !== "ACTIVE") {
    throw new AppError(
      403,
      "ACCOUNT_NOT_ACTIVE",
      "Your user account is not active"
    );
  }

  const organization =
    user.platform_role === "USER" ? await findUserOrganization(user.id) : null;

  const accessToken = signAccessToken({
    sub: user.id,
    email: user.email,
    platformRole: user.platform_role,
  });

  return {
    user: mapUserDto(user),
    organization: mapOrganizationDto(organization),
    accessToken,
  };
};

export const getMe = async (userId: string) => {
  const { rows } = await query<Omit<UserRow, "password_hash">>(
    `SELECT id, full_name, email, phone, platform_role, status, created_at
     FROM users
     WHERE id = $1`,
    [userId]
  );

  const user = rows[0];
  if (!user) {
    throw new AppError(404, "USER_NOT_FOUND", "User not found");
  }

  const organization =
    user.platform_role === "USER" ? await findUserOrganization(user.id) : null;

  return {
    user: mapUserDto(user),
    organization: mapOrganizationDto(organization),
  };
};

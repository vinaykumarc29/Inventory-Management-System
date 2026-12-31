import "dotenv/config";
import bcrypt from "bcrypt";
import { pool } from "../lib/db";

const BCRYPT_ROUNDS = 10;

async function seedAdmin() {
  const fullName = process.env.ADMIN_FULL_NAME?.trim() || "Platform Admin";
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error(
      "ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env before running db:seed"
    );
  }

  if (password.length < 8) {
    throw new Error("ADMIN_PASSWORD must be at least 8 characters long");
  }

  try {
    const existing = await pool.query<{ id: string; platform_role: string }>(
      `SELECT id, platform_role FROM users WHERE LOWER(email) = LOWER($1)`,
      [email]
    );

    if (existing.rows.length > 0) {
      console.log(`Admin user (${email}) already exists. Skipping.`);
      return;
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

    const { rows } = await pool.query<{
      id: string;
      full_name: string;
      email: string;
      platform_role: string;
    }>(
      `INSERT INTO users (
         full_name,
         email,
         password_hash,
         platform_role,
         status,
         terms_accepted_at
       )
       VALUES ($1, $2, $3, 'ADMIN', 'ACTIVE', NOW())
       RETURNING id, full_name, email, platform_role`,
      [fullName, email, passwordHash]
    );

    console.log("Created platform admin:", rows[0]);
  } finally {
    await pool.end();
  }
}

seedAdmin().catch((err) => {
  console.error("Admin seed failed:", err);
  process.exit(1);
});

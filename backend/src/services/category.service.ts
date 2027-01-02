import { query } from "../lib/db";
import { AppError } from "../utils/appError";
import {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "../validators/inventory.validator";

interface CategoryRow {
  id: string;
  name: string;
  description: string | null;
  product_count: number;
  total_product_count: number;
  created_at: string;
  updated_at: string;
}

const mapCategoryDto = (row: CategoryRow) => ({
  id: row.id,
  name: row.name,
  description: row.description,
  productCount: Number(row.product_count ?? 0),
  totalProductCount: Number(row.total_product_count ?? 0),
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export const listCategories = async (organizationId: string) => {
  const { rows } = await query<CategoryRow>(
    `SELECT
       c.id,
       c.name,
       c.description,
       COUNT(p.id) FILTER (WHERE p.status = 'ACTIVE')::int AS product_count,
       COUNT(p.id)::int AS total_product_count,
       c.created_at,
       c.updated_at
     FROM categories c
     LEFT JOIN products p
       ON p.category_id = c.id AND p.organization_id = c.organization_id
     WHERE c.organization_id = $1
     GROUP BY c.id
     ORDER BY c.name ASC`,
    [organizationId]
  );

  return rows.map(mapCategoryDto);
};

export const createCategory = async (
  organizationId: string,
  input: CreateCategoryInput
) => {
  const existing = await query<{ id: string }>(
    `SELECT id FROM categories
     WHERE organization_id = $1 AND LOWER(name) = LOWER($2)`,
    [organizationId, input.name]
  );

  if (existing.rows.length > 0) {
    throw new AppError(
      409,
      "CATEGORY_ALREADY_EXISTS",
      "A category with this name already exists"
    );
  }

  const { rows } = await query<
    Omit<CategoryRow, "product_count" | "total_product_count">
  >(
    `INSERT INTO categories (organization_id, name, description)
     VALUES ($1, $2, $3)
     RETURNING id, name, description, created_at, updated_at`,
    [organizationId, input.name, input.description ?? null]
  );

  return mapCategoryDto({
    ...rows[0],
    product_count: 0,
    total_product_count: 0,
  });
};

export const updateCategory = async (
  organizationId: string,
  categoryId: string,
  input: UpdateCategoryInput
) => {
  const current = await query<{ id: string }>(
    `SELECT id FROM categories WHERE id = $1 AND organization_id = $2`,
    [categoryId, organizationId]
  );

  if (current.rows.length === 0) {
    throw new AppError(404, "CATEGORY_NOT_FOUND", "Category not found");
  }

  if (input.name !== undefined) {
    const duplicate = await query<{ id: string }>(
      `SELECT id FROM categories
       WHERE organization_id = $1 AND LOWER(name) = LOWER($2) AND id <> $3`,
      [organizationId, input.name, categoryId]
    );
    
    if (duplicate.rows.length > 0) {
      throw new AppError(
        409,
        "CATEGORY_ALREADY_EXISTS",
        "Another category with this name already exists"
      );
    }
  }

  const sets: string[] = [];
  const params: unknown[] = [categoryId, organizationId];

  if (input.name !== undefined) {
    params.push(input.name);
    sets.push(`name = $${params.length}`);
  }
  if (input.description !== undefined) {
    params.push(input.description);
    sets.push(`description = $${params.length}`);
  }

  sets.push("updated_at = NOW()");

  await query(
    `UPDATE categories
     SET ${sets.join(", ")}
     WHERE id = $1 AND organization_id = $2`,
    params
  );

  const { rows } = await query<CategoryRow>(
    `SELECT
       c.id,
       c.name,
       c.description,
       COUNT(p.id) FILTER (WHERE p.status = 'ACTIVE')::int AS product_count,
       COUNT(p.id)::int AS total_product_count,
       c.created_at,
       c.updated_at
     FROM categories c
     LEFT JOIN products p
       ON p.category_id = c.id AND p.organization_id = c.organization_id
     WHERE c.id = $1 AND c.organization_id = $2
     GROUP BY c.id`,
    [categoryId, organizationId]
  );

  return mapCategoryDto(rows[0]);
};

export const deleteCategory = async (
  organizationId: string,
  categoryId: string
) => {
  const usage = await query<{ count: number }>(
    `SELECT COUNT(*)::int AS count
     FROM products
     WHERE organization_id = $1 AND category_id = $2`,
    [organizationId, categoryId]
  );

  if ((usage.rows[0]?.count ?? 0) > 0) {
    throw new AppError(
      409,
      "CATEGORY_IN_USE",
      "Cannot delete a category that still has products assigned to it"
    );
  }

  const result = await query<{ id: string }>(
    `DELETE FROM categories
     WHERE id = $1 AND organization_id = $2
     RETURNING id`,
    [categoryId, organizationId]
  );

  if (result.rowCount === 0) {
    throw new AppError(404, "CATEGORY_NOT_FOUND", "Category not found");
  }
};

import crypto from "crypto";
import { query, withTransaction } from "../lib/db";
import { AppError } from "../utils/appError";
import {
  AdjustStockInput,
  CreateProductInput,
  ListMovementsQuery,
  ListProductsQuery,
  RestockProductInput,
  UpdateProductInput,
} from "../validators/inventory.validator";

type StockStatus = "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";

interface ProductRow {
  id: string;
  category_id: string;
  category_name: string;
  name: string;
  brand: string | null;
  sku: string;
  description: string | null;
  purchase_price: string;
  selling_price: string;
  quantity: string;
  unit: string;
  low_stock_threshold: string;
  image_url: string | null;
  status: "ACTIVE" | "ARCHIVED";
  created_at: string;
  updated_at: string;
}

interface InventorySummaryRow {
  total_products: number;
  total_stock_units: string;
  total_inventory_value: string;
  low_stock_count: number;
  out_of_stock_count: number;
}

interface MovementRow {
  id: string;
  product_id: string;
  movement_type: string;
  quantity_change: string;
  previous_quantity: string;
  new_quantity: string;
  unit_cost: string | null;
  reason: string | null;
  occurred_at: string;
  created_at: string;
  performed_by_id: string;
  performed_by_name: string;
}

const roundQty = (value: number): number => Number(value.toFixed(3));

const computeStockStatus = (
  quantity: number,
  lowStockThreshold: number
): StockStatus => {
  if (quantity <= 0) return "OUT_OF_STOCK";
  if (quantity <= lowStockThreshold) return "LOW_STOCK";
  return "IN_STOCK";
};

const mapProductDto = (row: ProductRow) => {
  const quantity = Number(row.quantity);
  const lowStockThreshold = Number(row.low_stock_threshold);

  return {
    id: row.id,
    categoryId: row.category_id,
    categoryName: row.category_name,
    name: row.name,
    brand: row.brand,
    sku: row.sku,
    description: row.description,
    purchasePrice: Number(row.purchase_price),
    sellingPrice: Number(row.selling_price),
    quantity,
    unit: row.unit,
    lowStockThreshold,
    stockStatus: computeStockStatus(quantity, lowStockThreshold),
    imageUrl: row.image_url,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

const mapMovementDto = (row: MovementRow) => ({
  id: row.id,
  productId: row.product_id,
  movementType: row.movement_type,
  quantityChange: Number(row.quantity_change),
  previousQuantity: Number(row.previous_quantity),
  newQuantity: Number(row.new_quantity),
  unitCost: row.unit_cost !== null ? Number(row.unit_cost) : null,
  reason: row.reason,
  occurredAt: row.occurred_at,
  createdAt: row.created_at,
  performedBy: {
    id: row.performed_by_id,
    fullName: row.performed_by_name,
  },
});

const PRODUCT_SELECT = `
  SELECT
    p.id,
    p.category_id,
    c.name AS category_name,
    p.name,
    p.brand,
    p.sku,
    p.description,
    p.purchase_price,
    p.selling_price,
    p.quantity,
    p.unit,
    p.low_stock_threshold,
    p.image_url,
    p.status,
    p.created_at,
    p.updated_at
  FROM products p
  INNER JOIN categories c
    ON c.id = p.category_id AND c.organization_id = p.organization_id
`;

const assertCategoryOwnedByOrg = async (
  organizationId: string,
  categoryId: string
) => {
  const { rows } = await query<{ id: string }>(
    `SELECT id FROM categories WHERE id = $1 AND organization_id = $2`,
    [categoryId, organizationId]
  );

  if (rows.length === 0) {
    throw new AppError(
      404,
      "CATEGORY_NOT_FOUND",
      "Selected category does not exist in your organization"
    );
  }
};

export const listProducts = async (
  organizationId: string,
  filters: ListProductsQuery
) => {
  const conditions: string[] = ["p.organization_id = $1", "p.status = $2"];
  const params: unknown[] = [organizationId, filters.status];

  if (filters.categoryId) {
    params.push(filters.categoryId);
    conditions.push(`p.category_id = $${params.length}`);
  }

  if (filters.search && filters.search.length > 0) {
    params.push(`%${filters.search}%`);
    const idx = params.length;
    conditions.push(
      `(p.name ILIKE $${idx} OR p.sku ILIKE $${idx} OR COALESCE(p.brand, '') ILIKE $${idx})`
    );
  }

  if (filters.stockStatus === "OUT_OF_STOCK") {
    conditions.push("p.quantity <= 0");
  } else if (filters.stockStatus === "LOW_STOCK") {
    conditions.push("p.quantity > 0 AND p.quantity <= p.low_stock_threshold");
  } else if (filters.stockStatus === "IN_STOCK") {
    conditions.push("p.quantity > p.low_stock_threshold");
  }

  const whereClause = `WHERE ${conditions.join(" AND ")}`;
  const offset = (filters.page - 1) * filters.limit;
  const listParams = [...params, filters.limit, offset];
  const limitIdx = params.length + 1;
  const offsetIdx = params.length + 2;

  const [summaryResult, countResult, listResult] = await Promise.all([
    query<InventorySummaryRow>(
      `SELECT
         COUNT(*)::int AS total_products,
         COALESCE(SUM(quantity), 0)::text AS total_stock_units,
         COALESCE(SUM(quantity * purchase_price), 0)::numeric(14, 2)::text AS total_inventory_value,
         COUNT(*) FILTER (WHERE quantity > 0 AND quantity <= low_stock_threshold)::int AS low_stock_count,
         COUNT(*) FILTER (WHERE quantity <= 0)::int AS out_of_stock_count
       FROM products
       WHERE organization_id = $1 AND status = 'ACTIVE'`,
      [organizationId]
    ),
    query<{ total: number }>(
      `SELECT COUNT(*)::int AS total
       FROM products p
       ${whereClause}`,
      params
    ),
    query<ProductRow>(
      `${PRODUCT_SELECT}
       ${whereClause}
       ORDER BY p.created_at DESC
       LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
      listParams
    ),
  ]);

  const summary = summaryResult.rows[0];
  const total = countResult.rows[0]?.total ?? 0;

  return {
    summary: {
      totalProducts: summary?.total_products ?? 0,
      totalStockUnits: Number(summary?.total_stock_units ?? 0),
      totalInventoryValue: Number(summary?.total_inventory_value ?? 0),
      lowStockCount: summary?.low_stock_count ?? 0,
      outOfStockCount: summary?.out_of_stock_count ?? 0,
    },
    items: listResult.rows.map(mapProductDto),
    pagination: {
      page: filters.page,
      limit: filters.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / filters.limit)),
    },
  };
};

export const getProductById = async (
  organizationId: string,
  productId: string
) => {
  const { rows } = await query<ProductRow>(
    `${PRODUCT_SELECT}
     WHERE p.id = $1 AND p.organization_id = $2`,
    [productId, organizationId]
  );

  if (rows.length === 0) {
    throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found");
  }

  return mapProductDto(rows[0]);
};

const SKU_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

const randomSkuSuffix = (length = 4): string => {
  const bytes = crypto.randomBytes(length);
  let result = "";
  for (let i = 0; i < length; i += 1) {
    result += SKU_ALPHABET[bytes[i] % SKU_ALPHABET.length];
  }
  return result;
};

const generateUniqueSku = async (
  organizationId: string,
  productName: string
): Promise<string> => {
  const lettersOnly = productName.replace(/[^a-zA-Z]/g, "").toUpperCase();
  const prefix = lettersOnly.length >= 3 ? lettersOnly.slice(0, 3) : "SKU";

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const candidate = `${prefix}-${randomSkuSuffix(4)}`;
    const existing = await query<{ id: string }>(
      `SELECT id FROM products
       WHERE organization_id = $1 AND LOWER(sku) = LOWER($2)`,
      [organizationId, candidate]
    );
    if (existing.rows.length === 0) {
      return candidate;
    }
  }

  return `${prefix}-${randomSkuSuffix(6)}`;
};

export const createProduct = async (
  organizationId: string,
  userId: string,
  input: CreateProductInput
) => {
  await assertCategoryOwnedByOrg(organizationId, input.categoryId);

  let resolvedSku: string;
  if (input.sku) {
    resolvedSku = input.sku.trim().toUpperCase();
    const duplicateSku = await query<{ id: string }>(
      `SELECT id FROM products
       WHERE organization_id = $1 AND LOWER(sku) = LOWER($2)`,
      [organizationId, resolvedSku]
    );

    if (duplicateSku.rows.length > 0) {
      throw new AppError(
        409,
        "SKU_ALREADY_EXISTS",
        "A product with this SKU already exists in your inventory"
      );
    }
  } else {
    resolvedSku = await generateUniqueSku(organizationId, input.name);
  }

  const initialQty = roundQty(input.quantity);

  const productId = await withTransaction(async (client) => {
    const productRes = await client.query<{ id: string }>(
      `INSERT INTO products (
         organization_id,
         category_id,
         name,
         brand,
         sku,
         description,
         purchase_price,
         selling_price,
         quantity,
         unit,
         low_stock_threshold,
         image_url,
         status
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'ACTIVE')
       RETURNING id`,
      [
        organizationId,
        input.categoryId,
        input.name,
        input.brand ?? null,
        resolvedSku,
        input.description ?? null,
        input.purchasePrice,
        input.sellingPrice,
        initialQty,
        input.unit,
        input.lowStockThreshold,
        input.imageUrl ?? null,
      ]
    );

    const createdId = productRes.rows[0].id;

    if (initialQty > 0) {
      await client.query(
        `INSERT INTO stock_movements (
           organization_id,
           product_id,
           movement_type,
           quantity_change,
           previous_quantity,
           new_quantity,
           unit_cost,
           performed_by,
           reason
         )
         VALUES ($1, $2, 'OPENING_STOCK', $3, 0, $3, $4, $5, 'Opening stock')`,
        [
          organizationId,
          createdId,
          initialQty,
          input.purchasePrice,
          userId,
        ]
      );
    }

    return createdId;
  });

  return getProductById(organizationId, productId);
};

export const updateProduct = async (
  organizationId: string,
  productId: string,
  input: UpdateProductInput
) => {
  await getProductById(organizationId, productId);

  if (input.categoryId !== undefined) {
    await assertCategoryOwnedByOrg(organizationId, input.categoryId);
  }

  if (input.sku !== undefined) {
    const duplicateSku = await query<{ id: string }>(
      `SELECT id FROM products
       WHERE organization_id = $1 AND LOWER(sku) = LOWER($2) AND id <> $3`,
      [organizationId, input.sku, productId]
    );
    if (duplicateSku.rows.length > 0) {
      throw new AppError(
        409,
        "SKU_ALREADY_EXISTS",
        "Another product with this SKU already exists"
      );
    }
  }

  const fieldMap: Array<[keyof UpdateProductInput, string]> = [
    ["categoryId", "category_id"],
    ["name", "name"],
    ["brand", "brand"],
    ["sku", "sku"],
    ["description", "description"],
    ["purchasePrice", "purchase_price"],
    ["sellingPrice", "selling_price"],
    ["unit", "unit"],
    ["lowStockThreshold", "low_stock_threshold"],
    ["imageUrl", "image_url"],
    ["status", "status"],
  ];

  const sets: string[] = [];
  const params: unknown[] = [productId, organizationId];

  for (const [key, column] of fieldMap) {
    if (input[key] !== undefined) {
      params.push(input[key]);
      sets.push(`${column} = $${params.length}`);
    }
  }

  sets.push("updated_at = NOW()");

  await query(
    `UPDATE products
     SET ${sets.join(", ")}
     WHERE id = $1 AND organization_id = $2`,
    params
  );

  return getProductById(organizationId, productId);
};

export const restockProduct = async (
  organizationId: string,
  productId: string,
  userId: string,
  input: RestockProductInput
) => {
  const restockQty = roundQty(input.quantity);
  if (restockQty <= 0) {
    throw new AppError(
      400,
      "INVALID_QUANTITY",
      "Restock quantity must be greater than 0"
    );
  }

  await withTransaction(async (client) => {
    const { rows } = await client.query<{
      id: string;
      quantity: string;
      purchase_price: string;
      status: string;
    }>(
      `SELECT id, quantity, purchase_price, status
       FROM products
       WHERE id = $1 AND organization_id = $2
       FOR UPDATE`,
      [productId, organizationId]
    );

    const product = rows[0];
    if (!product) {
      throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found");
    }
    if (product.status !== "ACTIVE") {
      throw new AppError(
        409,
        "PRODUCT_ARCHIVED",
        "Cannot restock an archived product"
      );
    }

    const previousQty = roundQty(Number(product.quantity));
    const newQty = roundQty(previousQty + restockQty);
    const unitCost =
      input.purchasePrice !== undefined
        ? input.purchasePrice
        : Number(product.purchase_price);

    await client.query(
      `UPDATE products
       SET quantity = $3,
           purchase_price = $4,
           updated_at = NOW()
       WHERE id = $1 AND organization_id = $2`,
      [productId, organizationId, newQty, unitCost]
    );

    await client.query(
      `INSERT INTO stock_movements (
         organization_id,
         product_id,
         movement_type,
         quantity_change,
         previous_quantity,
         new_quantity,
         unit_cost,
         performed_by,
         reason
       )
       VALUES ($1, $2, 'RESTOCK', $3, $4, $5, $6, $7, $8)`,
      [
        organizationId,
        productId,
        restockQty,
        previousQty,
        newQty,
        unitCost,
        userId,
        input.reason ?? "Stock restock",
      ]
    );
  });

  return getProductById(organizationId, productId);
};

export const adjustProductStock = async (
  organizationId: string,
  productId: string,
  userId: string,
  input: AdjustStockInput
) => {
  const adjustQty = roundQty(input.quantity);
  if (adjustQty <= 0) {
    throw new AppError(
      400,
      "INVALID_QUANTITY",
      "Adjustment quantity must be greater than 0"
    );
  }

  const signedDelta =
    input.movementType === "ADJUSTMENT_IN" ? adjustQty : -adjustQty;

  await withTransaction(async (client) => {
    const { rows } = await client.query<{
      id: string;
      quantity: string;
      purchase_price: string;
      status: string;
    }>(
      `SELECT id, quantity, purchase_price, status
       FROM products
       WHERE id = $1 AND organization_id = $2
       FOR UPDATE`,
      [productId, organizationId]
    );

    const product = rows[0];
    if (!product) {
      throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found");
    }
    if (product.status !== "ACTIVE") {
      throw new AppError(
        409,
        "PRODUCT_ARCHIVED",
        "Cannot adjust stock on an archived product"
      );
    }

    const previousQty = roundQty(Number(product.quantity));
    const newQty = roundQty(previousQty + signedDelta);

    if (newQty < 0) {
      throw new AppError(
        409,
        "INSUFFICIENT_STOCK",
        `Cannot deduct ${adjustQty}; only ${previousQty} available in stock`
      );
    }

    await client.query(
      `UPDATE products
       SET quantity = $3,
           updated_at = NOW()
       WHERE id = $1 AND organization_id = $2`,
      [productId, organizationId, newQty]
    );

    await client.query(
      `INSERT INTO stock_movements (
         organization_id,
         product_id,
         movement_type,
         quantity_change,
         previous_quantity,
         new_quantity,
         unit_cost,
         performed_by,
         reason
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        organizationId,
        productId,
        input.movementType,
        signedDelta,
        previousQty,
        newQty,
        Number(product.purchase_price),
        userId,
        input.reason,
      ]
    );
  });

  return getProductById(organizationId, productId);
};

export const listProductMovements = async (
  organizationId: string,
  productId: string,
  { page, limit }: ListMovementsQuery
) => {
  await getProductById(organizationId, productId);

  const offset = (page - 1) * limit;

  const [countResult, rowsResult] = await Promise.all([
    query<{ total: number }>(
      `SELECT COUNT(*)::int AS total
       FROM stock_movements
       WHERE organization_id = $1 AND product_id = $2`,
      [organizationId, productId]
    ),
    query<MovementRow>(
      `SELECT
         sm.id,
         sm.product_id,
         sm.movement_type,
         sm.quantity_change,
         sm.previous_quantity,
         sm.new_quantity,
         sm.unit_cost,
         sm.reason,
         sm.occurred_at,
         sm.created_at,
         u.id AS performed_by_id,
         u.full_name AS performed_by_name
       FROM stock_movements sm
       INNER JOIN users u ON u.id = sm.performed_by
       WHERE sm.organization_id = $1 AND sm.product_id = $2
       ORDER BY sm.created_at DESC
       LIMIT $3 OFFSET $4`,
      [organizationId, productId, limit, offset]
    ),
  ]);

  const total = countResult.rows[0]?.total ?? 0;

  return {
    items: rowsResult.rows.map(mapMovementDto),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

export const deleteProduct = async (
  organizationId: string,
  productId: string
) => {
  await withTransaction(async (client) => {
    const productRes = await client.query<{ id: string }>(
      `SELECT id
       FROM products
       WHERE id = $1 AND organization_id = $2
       FOR UPDATE`,
      [productId, organizationId]
    );

    if (productRes.rows.length === 0) {
      throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found");
    }

    const salesHistory = await client.query<{ count: number }>(
      `SELECT COUNT(*)::int AS count
       FROM stock_movements
       WHERE organization_id = $1
         AND product_id = $2
         AND movement_type IN ('SALE', 'SALE_CANCELLATION')`,
      [organizationId, productId]
    );

    if ((salesHistory.rows[0]?.count ?? 0) > 0) {
      throw new AppError(
        409,
        "PRODUCT_HAS_SALES",
        "Cannot permanently delete a product that has sales history. Archive it instead."
      );
    }

    await client.query(
      `DELETE FROM stock_movements
       WHERE organization_id = $1 AND product_id = $2`,
      [organizationId, productId]
    );

    await client.query(
      `DELETE FROM products
       WHERE id = $1 AND organization_id = $2`,
      [productId, organizationId]
    );
  });
};

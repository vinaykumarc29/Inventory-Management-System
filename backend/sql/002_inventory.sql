-- 1. Product Categories (scoped per organization)
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_categories_org_id_id UNIQUE (organization_id, id)
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_categories_org_name_lower
  ON categories (organization_id, LOWER(name));

-- 2. Products (scoped per organization, tenant-aware FK to categories)
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  category_id UUID NOT NULL,
  name TEXT NOT NULL,
  brand TEXT,
  sku TEXT NOT NULL,
  description TEXT,
  purchase_price NUMERIC(12, 2) NOT NULL CHECK (purchase_price >= 0),
  selling_price NUMERIC(12, 2) NOT NULL CHECK (selling_price >= 0),
  quantity NUMERIC(12, 3) NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  unit TEXT NOT NULL DEFAULT 'pcs',
  low_stock_threshold NUMERIC(12, 3) NOT NULL DEFAULT 10 CHECK (low_stock_threshold >= 0),
  image_url TEXT,
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'ARCHIVED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_products_org_id_id UNIQUE (organization_id, id),
  CONSTRAINT fk_products_org_category
    FOREIGN KEY (organization_id, category_id)
    REFERENCES categories(organization_id, id)
    ON DELETE RESTRICT
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_products_org_sku_lower
  ON products (organization_id, LOWER(sku));

CREATE INDEX IF NOT EXISTS idx_products_org_category
  ON products (organization_id, category_id);

CREATE INDEX IF NOT EXISTS idx_products_org_status
  ON products (organization_id, status);

-- 3. Stock Movements (append-only inventory audit ledger)
CREATE TABLE IF NOT EXISTS stock_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  product_id UUID NOT NULL,
  movement_type TEXT NOT NULL CHECK (
    movement_type IN (
      'OPENING_STOCK',
      'RESTOCK',
      'SALE',
      'SALE_CANCELLATION',
      'ADJUSTMENT_IN',
      'ADJUSTMENT_OUT',
      'DAMAGED',
      'EXPIRED'
    )
  ),
  quantity_change NUMERIC(12, 3) NOT NULL CHECK (quantity_change <> 0),
  previous_quantity NUMERIC(12, 3) NOT NULL CHECK (previous_quantity >= 0),
  new_quantity NUMERIC(12, 3) NOT NULL CHECK (new_quantity >= 0),
  unit_cost NUMERIC(12, 2) CHECK (unit_cost IS NULL OR unit_cost >= 0),
  performed_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  reason TEXT,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_stock_movements_math
    CHECK (previous_quantity + quantity_change = new_quantity),
  CONSTRAINT fk_stock_movements_org_product
    FOREIGN KEY (organization_id, product_id)
    REFERENCES products(organization_id, id)
    ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_stock_movements_org_product_created
  ON stock_movements (organization_id, product_id, created_at DESC);

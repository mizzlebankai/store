const { neon } = require('@neondatabase/serverless');

let client;
let schemaPromise;

function getClient() {
  if (!process.env.DATABASE_URL) {
    const error = new Error('DATABASE_URL is not configured.');
    error.code = 'DATABASE_NOT_CONFIGURED';
    throw error;
  }
  if (!client) client = neon(process.env.DATABASE_URL);
  return client;
}

async function ensureSchema(sql) {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS karat_orders (
          reference TEXT PRIMARY KEY,
          status TEXT NOT NULL CHECK (status IN ('pending', 'initialization_failed', 'failed', 'paid')),
          amount_minor_units BIGINT NOT NULL,
          currency CHAR(3) NOT NULL,
          customer_email TEXT NOT NULL,
          customer_details JSONB NOT NULL,
          items JSONB NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          paid_at TIMESTAMPTZ
        )
      `;
      await sql`ALTER TABLE karat_orders ADD COLUMN IF NOT EXISTS amount_minor_units BIGINT`;

      const legacyAmountColumn = await sql`
        SELECT column_name
        FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'karat_orders'
          AND column_name = 'amount_pesewas'
        LIMIT 1
      `;
      if (legacyAmountColumn.length > 0) {
        await sql`
          UPDATE karat_orders
          SET amount_minor_units = amount_pesewas
          WHERE amount_minor_units IS NULL
        `;
        await sql`ALTER TABLE karat_orders ALTER COLUMN amount_pesewas DROP NOT NULL`;
      }

      await sql`
        DO $migration$
        BEGIN
          ALTER TABLE karat_orders ALTER COLUMN amount_minor_units SET NOT NULL;
          ALTER TABLE karat_orders DROP CONSTRAINT IF EXISTS karat_orders_amount_minor_units_check;
          ALTER TABLE karat_orders
            ADD CONSTRAINT karat_orders_amount_minor_units_check CHECK (amount_minor_units > 0);
          ALTER TABLE karat_orders DROP CONSTRAINT IF EXISTS karat_orders_currency_check;
          ALTER TABLE karat_orders
            ADD CONSTRAINT karat_orders_currency_check CHECK (currency IN ('GHS', 'USD'));
        END;
        $migration$
      `;
    })().catch((error) => {
      schemaPromise = null;
      throw error;
    });
  }
  await schemaPromise;
}

async function createOrder(order) {
  const sql = getClient();
  await ensureSchema(sql);
  await sql`
    INSERT INTO karat_orders (
      reference, status, amount_minor_units, currency, customer_email, customer_details, items
    )
    VALUES (
      ${order.reference},
      'pending',
      ${order.amountMinorUnits},
      ${order.currency},
      ${order.customer.email},
      ${JSON.stringify(order.customer)}::jsonb,
      ${JSON.stringify(order.items)}::jsonb
    )
  `;
}

async function findOrder(reference) {
  const sql = getClient();
  await ensureSchema(sql);
  const rows = await sql`
    SELECT reference, status, amount_minor_units, currency, customer_email
    FROM karat_orders
    WHERE reference = ${reference}
    LIMIT 1
  `;
  return rows[0] || null;
}

async function markOrderPaid(reference) {
  const sql = getClient();
  await ensureSchema(sql);
  await sql`
    UPDATE karat_orders
    SET status = 'paid', paid_at = COALESCE(paid_at, NOW())
    WHERE reference = ${reference} AND status <> 'paid'
  `;
}

async function markOrderFailed(reference) {
  const sql = getClient();
  await ensureSchema(sql);
  await sql`
    UPDATE karat_orders
    SET status = 'failed'
    WHERE reference = ${reference} AND status = 'pending'
  `;
}

async function markInitializationFailed(reference) {
  const sql = getClient();
  await ensureSchema(sql);
  await sql`
    UPDATE karat_orders
    SET status = 'initialization_failed'
    WHERE reference = ${reference} AND status = 'pending'
  `;
}

module.exports = {
  createOrder,
  findOrder,
  markOrderPaid,
  markOrderFailed,
  markInitializationFailed,
};

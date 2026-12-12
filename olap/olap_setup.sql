-- =============================================================================
-- OLAP Cube Explorer (ROLAP) Setup for JACOH HAIR / Strand & Co.
-- Read-only Star Schema Views, Non-Destructive Indexes, and Parameterized RPCs
-- Target: Supabase PostgreSQL (public schema)
-- =============================================================================

-- 1. Non-destructive indexes on existing tables to keep OLAP queries fast
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders (created_at);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders (status);
CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON public.orders (customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_payment_method ON public.orders (payment_method);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products (category);

-- 2. Dimension Views (Star Schema)

CREATE OR REPLACE VIEW public.olap_dim_time AS
SELECT DISTINCT
  (o.created_at AT TIME ZONE 'Asia/Manila')::date AS time_key,
  EXTRACT(YEAR FROM (o.created_at AT TIME ZONE 'Asia/Manila'))::int AS year,
  TO_CHAR(o.created_at AT TIME ZONE 'Asia/Manila', 'YYYY') || '-Q' || EXTRACT(QUARTER FROM (o.created_at AT TIME ZONE 'Asia/Manila'))::int::text AS quarter,
  EXTRACT(QUARTER FROM (o.created_at AT TIME ZONE 'Asia/Manila'))::int AS quarter_num,
  TO_CHAR(o.created_at AT TIME ZONE 'Asia/Manila', 'YYYY-MM') AS month,
  TO_CHAR(o.created_at AT TIME ZONE 'Asia/Manila', 'Mon YYYY') AS month_name,
  EXTRACT(MONTH FROM (o.created_at AT TIME ZONE 'Asia/Manila'))::int AS month_num,
  TO_CHAR(o.created_at AT TIME ZONE 'Asia/Manila', 'YYYY-MM-DD') AS day
FROM public.orders o;

CREATE OR REPLACE VIEW public.olap_dim_product AS
SELECT
  p.id AS product_id,
  COALESCE(NULLIF(TRIM(p.category), ''), 'Uncategorized') AS category,
  CASE
    WHEN p.name ILIKE 'American Crew%' THEN 'American Crew'
    WHEN p.name ILIKE 'Argila Amazonia%' THEN 'Argila Amazonia'
    WHEN p.name ILIKE 'BaByliss%' THEN 'BaByliss'
    WHEN p.name ILIKE 'Brazilian Blowout%' THEN 'Brazilian Blowout'
    WHEN p.name ILIKE 'Denman%' THEN 'Denman'
    WHEN p.name ILIKE 'Dyson%' THEN 'Dyson'
    WHEN p.name ILIKE 'Kerafill%' THEN 'Kerafill (Formerly Kerasilk)'
    WHEN p.name ILIKE 'PLAY by TUFT%' OR p.name ILIKE 'TUFT%' THEN 'TUFT'
    WHEN p.name ILIKE 'TYMO%' THEN 'TYMO'
    WHEN p.name ILIKE 'Olaplex%' THEN 'Olaplex'
    WHEN p.name ILIKE 'Kérastase%' OR p.name ILIKE 'Kerastase%' THEN 'Kérastase'
    WHEN p.name ILIKE 'Color Wow%' THEN 'Color Wow'
    ELSE 'Strand & Co. House'
  END AS brand,
  p.name AS product_name,
  p.sku,
  p.price AS unit_price
FROM public.products p;

CREATE OR REPLACE VIEW public.olap_dim_customer AS
SELECT
  c.id AS customer_id,
  COALESCE(NULLIF(TRIM(c.city), ''), 'Unspecified') AS city,
  COALESCE(NULLIF(TRIM(c.name), ''), c.id) AS customer_name,
  c.email AS customer_email
FROM public.customers c;

CREATE OR REPLACE VIEW public.olap_dim_channel AS
SELECT DISTINCT
  CASE
    WHEN COALESCE(NULLIF(TRIM(o.courier), ''), 'Unspecified') = 'Walk-in (In-store)' THEN 'Walk-in'
    ELSE 'Online'
  END AS channel,
  COALESCE(NULLIF(TRIM(o.courier), ''), 'Unspecified') AS courier
FROM public.orders o;

CREATE OR REPLACE VIEW public.olap_dim_payment AS
SELECT DISTINCT
  COALESCE(NULLIF(TRIM(o.payment_method), ''), 'Unspecified') AS payment_method
FROM public.orders o;

CREATE OR REPLACE VIEW public.olap_dim_status AS
SELECT DISTINCT
  CASE LOWER(COALESCE(o.status, 'pending'))
    WHEN 'placed' THEN 'Pending'
    WHEN 'pending' THEN 'Pending'
    WHEN 'packed' THEN 'Processing'
    WHEN 'shipped' THEN 'Processing'
    WHEN 'processing' THEN 'Processing'
    WHEN 'delivered' THEN 'Completed'
    WHEN 'completed' THEN 'Completed'
    WHEN 'cancelled' THEN 'Cancelled'
    WHEN 'refunded' THEN 'Refunded'
    ELSE 'Pending'
  END AS canonical_status,
  LOWER(COALESCE(o.status, 'pending')) AS order_status
FROM public.orders o;

-- 3. Fact View (Line-Item Grain)
CREATE OR REPLACE VIEW public.olap_fact_order_items AS
SELECT
  o.id AS order_id,
  o.customer_id,
  COALESCE(el->>'productId', 'unknown') AS product_id,
  (o.created_at AT TIME ZONE 'Asia/Manila')::date AS order_date,
  EXTRACT(YEAR FROM (o.created_at AT TIME ZONE 'Asia/Manila'))::int::text AS year,
  TO_CHAR(o.created_at AT TIME ZONE 'Asia/Manila', 'YYYY') || '-Q' || EXTRACT(QUARTER FROM (o.created_at AT TIME ZONE 'Asia/Manila'))::int::text AS quarter,
  TO_CHAR(o.created_at AT TIME ZONE 'Asia/Manila', 'YYYY-MM') AS month,
  TO_CHAR(o.created_at AT TIME ZONE 'Asia/Manila', 'YYYY-MM-DD') AS day,
  COALESCE(dp.category, 'Uncategorized') AS category,
  COALESCE(dp.brand, 'Strand & Co. House') AS brand,
  COALESCE(dp.product_name, el->>'productName', 'Unknown Product') AS product_name,
  COALESCE(NULLIF(TRIM(el->>'variant'), ''), 'Standard') AS variant_label,
  COALESCE(dc.city, 'Unspecified') AS city,
  COALESCE(dc.customer_name, NULLIF(TRIM(o.customer_name), ''), o.customer_id) AS customer_name,
  CASE
    WHEN COALESCE(NULLIF(TRIM(o.courier), ''), 'Unspecified') = 'Walk-in (In-store)' THEN 'Walk-in'
    ELSE 'Online'
  END AS channel,
  COALESCE(NULLIF(TRIM(o.courier), ''), 'Unspecified') AS courier,
  COALESCE(NULLIF(TRIM(o.payment_method), ''), 'Unspecified') AS payment_method,
  CASE LOWER(COALESCE(o.status, 'pending'))
    WHEN 'placed' THEN 'Pending'
    WHEN 'pending' THEN 'Pending'
    WHEN 'packed' THEN 'Processing'
    WHEN 'shipped' THEN 'Processing'
    WHEN 'processing' THEN 'Processing'
    WHEN 'delivered' THEN 'Completed'
    WHEN 'completed' THEN 'Completed'
    WHEN 'cancelled' THEN 'Cancelled'
    WHEN 'refunded' THEN 'Refunded'
    ELSE 'Pending'
  END AS canonical_status,
  LOWER(COALESCE(o.status, 'pending')) AS order_status,
  COALESCE((el->>'qty')::numeric, 0) AS qty,
  COALESCE((el->>'price')::numeric, 0) AS unit_price,
  ROUND(COALESCE((el->>'qty')::numeric, 0) * COALESCE((el->>'price')::numeric, 0), 2) AS line_revenue,
  CASE
    WHEN LOWER(COALESCE(o.status, '')) IN ('delivered', 'completed')
    THEN ROUND(COALESCE((el->>'qty')::numeric, 0) * COALESCE((el->>'price')::numeric, 0), 2)
    ELSE 0::numeric
  END AS net_revenue,
  CASE
    WHEN LOWER(COALESCE(o.status, '')) IN ('delivered', 'completed', 'refunded')
    THEN ROUND(COALESCE((el->>'qty')::numeric, 0) * COALESCE((el->>'price')::numeric, 0), 2)
    ELSE 0::numeric
  END AS gross_revenue,
  CASE
    WHEN LOWER(COALESCE(o.status, '')) = 'refunded'
    THEN ROUND(COALESCE((el->>'qty')::numeric, 0) * COALESCE((el->>'price')::numeric, 0), 2)
    ELSE 0::numeric
  END AS refunded_amount,
  CASE
    WHEN LOWER(COALESCE(o.status, '')) IN ('delivered', 'completed')
    THEN COALESCE((el->>'qty')::numeric, 0)
    ELSE 0::numeric
  END AS delivered_qty
FROM public.orders o
CROSS JOIN LATERAL jsonb_array_elements(o.items) AS el
LEFT JOIN public.olap_dim_product dp ON dp.product_id = (el->>'productId')
LEFT JOIN public.olap_dim_customer dc ON dc.customer_id = o.customer_id;

-- 4. Read-only ROLAP Metadata RPC (SECURITY DEFINER so anon/authenticated can read cube metadata safely)
CREATE OR REPLACE FUNCTION public.olap_cube_metadata()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_min_date text;
  v_max_date text;
  v_years jsonb;
  v_dims jsonb;
BEGIN
  SELECT
    MIN(day),
    MAX(day)
  INTO v_min_date, v_max_date
  FROM public.olap_fact_order_items;

  SELECT COALESCE(jsonb_agg(row_to_json(t) ORDER BY t.year), '[]'::jsonb)
  INTO v_years
  FROM (
    SELECT
      year,
      COUNT(DISTINCT order_id) AS order_count,
      ROUND(SUM(net_revenue), 2) AS net_revenue
    FROM public.olap_fact_order_items
    GROUP BY year
    ORDER BY year
  ) t;

  SELECT jsonb_build_object(
    'year', COALESCE((SELECT jsonb_agg(DISTINCT year ORDER BY year) FROM public.olap_fact_order_items), '[]'::jsonb),
    'quarter', COALESCE((SELECT jsonb_agg(DISTINCT quarter ORDER BY quarter) FROM public.olap_fact_order_items), '[]'::jsonb),
    'month', COALESCE((SELECT jsonb_agg(DISTINCT month ORDER BY month) FROM public.olap_fact_order_items), '[]'::jsonb),
    'category', COALESCE((SELECT jsonb_agg(DISTINCT category ORDER BY category) FROM public.olap_fact_order_items), '[]'::jsonb),
    'brand', COALESCE((SELECT jsonb_agg(DISTINCT brand ORDER BY brand) FROM public.olap_fact_order_items), '[]'::jsonb),
    'channel', COALESCE((SELECT jsonb_agg(DISTINCT channel ORDER BY channel) FROM public.olap_fact_order_items), '[]'::jsonb),
    'courier', COALESCE((SELECT jsonb_agg(DISTINCT courier ORDER BY courier) FROM public.olap_fact_order_items), '[]'::jsonb),
    'payment_method', COALESCE((SELECT jsonb_agg(DISTINCT payment_method ORDER BY payment_method) FROM public.olap_fact_order_items), '[]'::jsonb),
    'canonical_status', COALESCE((SELECT jsonb_agg(DISTINCT canonical_status ORDER BY canonical_status) FROM public.olap_fact_order_items), '[]'::jsonb),
    'order_status', COALESCE((SELECT jsonb_agg(DISTINCT order_status ORDER BY order_status) FROM public.olap_fact_order_items), '[]'::jsonb),
    'city', COALESCE((SELECT jsonb_agg(DISTINCT city ORDER BY city) FROM public.olap_fact_order_items), '[]'::jsonb)
  ) INTO v_dims;

  RETURN jsonb_build_object(
    'min_date', v_min_date,
    'max_date', v_max_date,
    'years', v_years,
    'dimension_values', v_dims
  );
END;
$$;

-- 5. Read-only ROLAP Query RPC (All GROUP BY aggregation in SQL, strict whitelist, parameterized)
CREATE OR REPLACE FUNCTION public.olap_cube_query(
  p_row_dim text DEFAULT 'year',
  p_col_dim text DEFAULT 'category',
  p_measure text DEFAULT 'net_revenue',
  p_slice jsonb DEFAULT '{}'::jsonb,
  p_dice jsonb DEFAULT '{}'::jsonb,
  p_limit int DEFAULT 200
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row_col text;
  v_col_col text;
  v_measure_expr text;
  v_trend_col text;
  v_slice_dim text;
  v_slice_val text;
  v_slice_col text;
  v_where text := ' WHERE 1=1 ';
  v_params_idx int := 0;
  v_safe_limit int := GREATEST(1, LEAST(COALESCE(p_limit, 200), 500));

  -- Dice arrays
  v_years text[];
  v_quarters text[];
  v_months text[];
  v_days text[];
  v_categories text[];
  v_brands text[];
  v_products text[];
  v_channels text[];
  v_couriers text[];
  v_payments text[];
  v_canonical_statuses text[];
  v_order_statuses text[];
  v_cities text[];
  v_customers text[];

  v_kpis jsonb;
  v_pivot_cells jsonb;
  v_row_totals jsonb;
  v_col_totals jsonb;
  v_grand_total numeric;
  v_time_trend jsonb;
  v_dim_breakdown jsonb;
  v_heatmap jsonb;
  v_sql text;
BEGIN
  -- Whitelist row dimension
  v_row_col := CASE p_row_dim
    WHEN 'year' THEN 'year'
    WHEN 'quarter' THEN 'quarter'
    WHEN 'month' THEN 'month'
    WHEN 'day' THEN 'day'
    WHEN 'category' THEN 'category'
    WHEN 'brand' THEN 'brand'
    WHEN 'product_name' THEN 'product_name'
    WHEN 'channel' THEN 'channel'
    WHEN 'courier' THEN 'courier'
    WHEN 'payment_method' THEN 'payment_method'
    WHEN 'canonical_status' THEN 'canonical_status'
    WHEN 'order_status' THEN 'order_status'
    WHEN 'city' THEN 'city'
    WHEN 'customer_name' THEN 'customer_name'
    ELSE 'year'
  END;

  -- Whitelist col dimension
  v_col_col := CASE p_col_dim
    WHEN 'year' THEN 'year'
    WHEN 'quarter' THEN 'quarter'
    WHEN 'month' THEN 'month'
    WHEN 'day' THEN 'day'
    WHEN 'category' THEN 'category'
    WHEN 'brand' THEN 'brand'
    WHEN 'product_name' THEN 'product_name'
    WHEN 'channel' THEN 'channel'
    WHEN 'courier' THEN 'courier'
    WHEN 'payment_method' THEN 'payment_method'
    WHEN 'canonical_status' THEN 'canonical_status'
    WHEN 'order_status' THEN 'order_status'
    WHEN 'city' THEN 'city'
    WHEN 'customer_name' THEN 'customer_name'
    ELSE 'category'
  END;

  -- Whitelist measure expression
  v_measure_expr := CASE p_measure
    WHEN 'net_revenue' THEN 'ROUND(COALESCE(SUM(net_revenue), 0), 2)'
    WHEN 'gross_revenue' THEN 'ROUND(COALESCE(SUM(gross_revenue), 0), 2)'
    WHEN 'refunded_amount' THEN 'ROUND(COALESCE(SUM(refunded_amount), 0), 2)'
    WHEN 'all_order_amount' THEN 'ROUND(COALESCE(SUM(line_revenue), 0), 2)'
    WHEN 'units_sold' THEN 'COALESCE(SUM(delivered_qty), 0)::bigint'
    WHEN 'order_count' THEN 'COUNT(DISTINCT order_id)::bigint'
    ELSE 'ROUND(COALESCE(SUM(net_revenue), 0), 2)'
  END;

  -- Determine Time trend granularity from active Time axis or filter
  v_trend_col := CASE
    WHEN p_row_dim = 'day' OR p_col_dim = 'day' THEN 'day'
    WHEN p_row_dim = 'month' OR p_col_dim = 'month' THEN 'month'
    WHEN p_row_dim = 'quarter' OR p_col_dim = 'quarter' THEN 'quarter'
    WHEN jsonb_array_length(COALESCE(p_dice->'month', '[]'::jsonb)) > 0 THEN 'day'
    WHEN jsonb_array_length(COALESCE(p_dice->'quarter', '[]'::jsonb)) > 0 THEN 'month'
    WHEN jsonb_array_length(COALESCE(p_dice->'year', '[]'::jsonb)) = 1 THEN 'month'
    ELSE 'year'
  END;

  -- Extract slice (single dimension = single value)
  v_slice_dim := NULLIF(TRIM(COALESCE(p_slice->>'dimension', '')), '');
  v_slice_val := NULLIF(TRIM(COALESCE(p_slice->>'value', '')), '');
  v_slice_col := CASE v_slice_dim
    WHEN 'year' THEN 'year'
    WHEN 'quarter' THEN 'quarter'
    WHEN 'month' THEN 'month'
    WHEN 'day' THEN 'day'
    WHEN 'category' THEN 'category'
    WHEN 'brand' THEN 'brand'
    WHEN 'product_name' THEN 'product_name'
    WHEN 'channel' THEN 'channel'
    WHEN 'courier' THEN 'courier'
    WHEN 'payment_method' THEN 'payment_method'
    WHEN 'canonical_status' THEN 'canonical_status'
    WHEN 'order_status' THEN 'order_status'
    WHEN 'city' THEN 'city'
    WHEN 'customer_name' THEN 'customer_name'
    ELSE NULL
  END;

  -- Extract dice arrays safely
  SELECT ARRAY(SELECT jsonb_array_elements_text(COALESCE(p_dice->'year', '[]'::jsonb))) INTO v_years;
  SELECT ARRAY(SELECT jsonb_array_elements_text(COALESCE(p_dice->'quarter', '[]'::jsonb))) INTO v_quarters;
  SELECT ARRAY(SELECT jsonb_array_elements_text(COALESCE(p_dice->'month', '[]'::jsonb))) INTO v_months;
  SELECT ARRAY(SELECT jsonb_array_elements_text(COALESCE(p_dice->'day', '[]'::jsonb))) INTO v_days;
  SELECT ARRAY(SELECT jsonb_array_elements_text(COALESCE(p_dice->'category', '[]'::jsonb))) INTO v_categories;
  SELECT ARRAY(SELECT jsonb_array_elements_text(COALESCE(p_dice->'brand', '[]'::jsonb))) INTO v_brands;
  SELECT ARRAY(SELECT jsonb_array_elements_text(COALESCE(p_dice->'product_name', '[]'::jsonb))) INTO v_products;
  SELECT ARRAY(SELECT jsonb_array_elements_text(COALESCE(p_dice->'channel', '[]'::jsonb))) INTO v_channels;
  SELECT ARRAY(SELECT jsonb_array_elements_text(COALESCE(p_dice->'courier', '[]'::jsonb))) INTO v_couriers;
  SELECT ARRAY(SELECT jsonb_array_elements_text(COALESCE(p_dice->'payment_method', '[]'::jsonb))) INTO v_payments;
  SELECT ARRAY(SELECT jsonb_array_elements_text(COALESCE(p_dice->'canonical_status', '[]'::jsonb))) INTO v_canonical_statuses;
  SELECT ARRAY(SELECT jsonb_array_elements_text(COALESCE(p_dice->'order_status', '[]'::jsonb))) INTO v_order_statuses;
  SELECT ARRAY(SELECT jsonb_array_elements_text(COALESCE(p_dice->'city', '[]'::jsonb))) INTO v_cities;
  SELECT ARRAY(SELECT jsonb_array_elements_text(COALESCE(p_dice->'customer_name', '[]'::jsonb))) INTO v_customers;

  IF v_slice_col IS NOT NULL AND v_slice_val IS NOT NULL THEN
    v_where := v_where || format(' AND %I = $1 ', v_slice_col);
  ELSE
    v_where := v_where || ' AND ($1::text IS NULL OR TRUE) ';
  END IF;

  v_where := v_where || '
    AND (cardinality($2::text[]) = 0 OR year = ANY($2::text[]))
    AND (cardinality($3::text[]) = 0 OR quarter = ANY($3::text[]))
    AND (cardinality($4::text[]) = 0 OR month = ANY($4::text[]))
    AND (cardinality($5::text[]) = 0 OR day = ANY($5::text[]))
    AND (cardinality($6::text[]) = 0 OR category = ANY($6::text[]))
    AND (cardinality($7::text[]) = 0 OR brand = ANY($7::text[]))
    AND (cardinality($8::text[]) = 0 OR product_name = ANY($8::text[]))
    AND (cardinality($9::text[]) = 0 OR channel = ANY($9::text[]))
    AND (cardinality($10::text[]) = 0 OR courier = ANY($10::text[]))
    AND (cardinality($11::text[]) = 0 OR payment_method = ANY($11::text[]))
    AND (cardinality($12::text[]) = 0 OR canonical_status = ANY($12::text[]))
    AND (cardinality($13::text[]) = 0 OR order_status = ANY($13::text[]))
    AND (cardinality($14::text[]) = 0 OR city = ANY($14::text[]))
    AND (cardinality($15::text[]) = 0 OR customer_name = ANY($15::text[]))
  ';

  -- KPIs & Grand Total
  v_sql := '
    SELECT
      jsonb_build_object(
        ''net_revenue'', ROUND(COALESCE(SUM(net_revenue), 0), 2),
        ''gross_revenue'', ROUND(COALESCE(SUM(gross_revenue), 0), 2),
        ''refunded_amount'', ROUND(COALESCE(SUM(refunded_amount), 0), 2),
        ''all_order_amount'', ROUND(COALESCE(SUM(line_revenue), 0), 2),
        ''order_count'', COUNT(DISTINCT order_id)::bigint,
        ''completed_orders'', COUNT(DISTINCT CASE WHEN order_status IN (''delivered'', ''completed'') THEN order_id END)::bigint,
        ''units_sold'', COALESCE(SUM(delivered_qty), 0)::bigint,
        ''avg_order_value'', CASE
          WHEN COUNT(DISTINCT CASE WHEN order_status IN (''delivered'', ''completed'') THEN order_id END) > 0
          THEN ROUND(SUM(net_revenue) / COUNT(DISTINCT CASE WHEN order_status IN (''delivered'', ''completed'') THEN order_id END), 2)
          ELSE 0
        END
      ),
      ' || v_measure_expr || '
    FROM public.olap_fact_order_items
  ' || v_where;

  EXECUTE v_sql
  INTO v_kpis, v_grand_total
  USING v_slice_val, v_years, v_quarters, v_months, v_days, v_categories, v_brands, v_products, v_channels, v_couriers, v_payments, v_canonical_statuses, v_order_statuses, v_cities, v_customers;

  v_grand_total := COALESCE(v_grand_total, 0);

  -- Row totals (capped)
  v_sql := format('
    SELECT COALESCE(jsonb_agg(row_to_json(t)), ''[]''::jsonb)
    FROM (
      SELECT
        %I AS row_key,
        %s AS value,
        CASE WHEN $16 > 0 THEN ROUND((%s::numeric / $16) * 100, 2) ELSE 0 END AS share_pct
      FROM public.olap_fact_order_items
      %s
      GROUP BY %I
      ORDER BY value DESC, row_key ASC
      LIMIT %s
    ) t
  ', v_row_col, v_measure_expr, v_measure_expr, v_where, v_row_col, v_safe_limit);

  EXECUTE v_sql
  INTO v_row_totals
  USING v_slice_val, v_years, v_quarters, v_months, v_days, v_categories, v_brands, v_products, v_channels, v_couriers, v_payments, v_canonical_statuses, v_order_statuses, v_cities, v_customers, v_grand_total;

  -- Column totals
  v_sql := format('
    SELECT COALESCE(jsonb_agg(row_to_json(t)), ''[]''::jsonb)
    FROM (
      SELECT
        %I AS col_key,
        %s AS value,
        CASE WHEN $16 > 0 THEN ROUND((%s::numeric / $16) * 100, 2) ELSE 0 END AS share_pct
      FROM public.olap_fact_order_items
      %s
      GROUP BY %I
      ORDER BY value DESC, col_key ASC
      LIMIT 50
    ) t
  ', v_col_col, v_measure_expr, v_measure_expr, v_where, v_col_col);

  EXECUTE v_sql
  INTO v_col_totals
  USING v_slice_val, v_years, v_quarters, v_months, v_days, v_categories, v_brands, v_products, v_channels, v_couriers, v_payments, v_canonical_statuses, v_order_statuses, v_cities, v_customers, v_grand_total;

  -- Pivot cells (filtered to top row_totals & col_totals)
  v_sql := format('
    SELECT COALESCE(jsonb_agg(row_to_json(t)), ''[]''::jsonb)
    FROM (
      SELECT
        %I AS row_key,
        %I AS col_key,
        %s AS value,
        CASE WHEN $16 > 0 THEN ROUND((%s::numeric / $16) * 100, 2) ELSE 0 END AS share_pct
      FROM public.olap_fact_order_items
      %s
      GROUP BY %I, %I
    ) t
  ', v_row_col, v_col_col, v_measure_expr, v_measure_expr, v_where, v_row_col, v_col_col);

  EXECUTE v_sql
  INTO v_pivot_cells
  USING v_slice_val, v_years, v_quarters, v_months, v_days, v_categories, v_brands, v_products, v_channels, v_couriers, v_payments, v_canonical_statuses, v_order_statuses, v_cities, v_customers, v_grand_total;

  -- Time trend (granularity follows active time level)
  v_sql := format('
    SELECT COALESCE(jsonb_agg(row_to_json(t) ORDER BY t.period ASC), ''[]''::jsonb)
    FROM (
      SELECT
        %I AS period,
        %s AS value,
        COUNT(DISTINCT order_id)::bigint AS orders
      FROM public.olap_fact_order_items
      %s
      GROUP BY %I
      ORDER BY period ASC
      LIMIT 120
    ) t
  ', v_trend_col, v_measure_expr, v_where, v_trend_col);

  EXECUTE v_sql
  INTO v_time_trend
  USING v_slice_val, v_years, v_quarters, v_months, v_days, v_categories, v_brands, v_products, v_channels, v_couriers, v_payments, v_canonical_statuses, v_order_statuses, v_cities, v_customers;

  -- Breakdown by row dimension (top 12)
  v_sql := format('
    SELECT COALESCE(jsonb_agg(row_to_json(t)), ''[]''::jsonb)
    FROM (
      SELECT
        %I AS label,
        %s AS value,
        CASE WHEN $16 > 0 THEN ROUND((%s::numeric / $16) * 100, 2) ELSE 0 END AS share_pct
      FROM public.olap_fact_order_items
      %s
      GROUP BY %I
      ORDER BY value DESC, label ASC
      LIMIT 12
    ) t
  ', v_row_col, v_measure_expr, v_measure_expr, v_where, v_row_col);

  EXECUTE v_sql
  INTO v_dim_breakdown
  USING v_slice_val, v_years, v_quarters, v_months, v_days, v_categories, v_brands, v_products, v_channels, v_couriers, v_payments, v_canonical_statuses, v_order_statuses, v_cities, v_customers, v_grand_total;

  RETURN jsonb_build_object(
    'row_dim', v_row_col,
    'col_dim', v_col_col,
    'measure', p_measure,
    'trend_level', v_trend_col,
    'grand_total', v_grand_total,
    'kpis', v_kpis,
    'pivot_cells', v_pivot_cells,
    'row_totals', v_row_totals,
    'col_totals', v_col_totals,
    'time_trend', v_time_trend,
    'dim_breakdown', v_dim_breakdown
  );
END;
$$;

-- 6. Grants for read-only OLAP views & RPCs
GRANT SELECT ON
  public.olap_dim_time,
  public.olap_dim_product,
  public.olap_dim_customer,
  public.olap_dim_channel,
  public.olap_dim_payment,
  public.olap_dim_status,
  public.olap_fact_order_items
TO anon, authenticated;

GRANT EXECUTE ON FUNCTION public.olap_cube_metadata() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.olap_cube_query(text, text, text, jsonb, jsonb, int) TO anon, authenticated;

-- =============================================================================
-- ROLLBACK SQL (Run only if you want to completely remove OLAP views/RPCs/indexes)
-- =============================================================================
-- DROP FUNCTION IF EXISTS public.olap_cube_query(text, text, text, jsonb, jsonb, int);
-- DROP FUNCTION IF EXISTS public.olap_cube_metadata();
-- DROP VIEW IF EXISTS public.olap_fact_order_items;
-- DROP VIEW IF EXISTS public.olap_dim_status;
-- DROP VIEW IF EXISTS public.olap_dim_payment;
-- DROP VIEW IF EXISTS public.olap_dim_channel;
-- DROP VIEW IF EXISTS public.olap_dim_customer;
-- DROP VIEW IF EXISTS public.olap_dim_product;
-- DROP VIEW IF EXISTS public.olap_dim_time;
-- DROP INDEX IF EXISTS idx_orders_created_at;
-- DROP INDEX IF EXISTS idx_orders_status;
-- DROP INDEX IF EXISTS idx_orders_customer_id;
-- DROP INDEX IF EXISTS idx_orders_payment_method;
-- DROP INDEX IF EXISTS idx_products_category;

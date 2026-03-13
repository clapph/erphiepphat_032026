-- ENUMS
CREATE TYPE public.account_type AS ENUM ('Bank', 'Cash');
CREATE TYPE public.transaction_type AS ENUM ('IN', 'OUT');
CREATE TYPE public.record_status AS ENUM ('Draft', 'Confirmed');

-- 1. PAYMENT ACCOUNTS (Tài khoản thanh toán)
CREATE TABLE public.payment_accounts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL,
    name TEXT NOT NULL, -- MBB, ACB, Tiền mặt...
    type public.account_type NOT NULL,
    balance NUMERIC(15,2) DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- BẢNG DANH MỤC THU CHI (Expense/Revenue Categories)
CREATE TABLE public.expense_categories (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL,
    name TEXT NOT NULL,
    type public.transaction_type NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. BANK RAW IMPORTS (Dữ liệu sao kê thô)
CREATE TABLE public.bank_raw_imports (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL,
    account_id UUID NOT NULL REFERENCES public.payment_accounts(id) ON DELETE CASCADE,
    stt TEXT,
    ngay_gd DATE NOT NULL,
    ngay_ht DATE,
    no NUMERIC(15,2) DEFAULT 0, -- Tiền ra
    co NUMERIC(15,2) DEFAULT 0, -- Tiền vào
    du NUMERIC(15,2) DEFAULT 0, -- Số dư
    thu_huong TEXT,
    noi_dung TEXT,
    but_toan TEXT,
    is_processed BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. FINANCIAL RECORDS (Sổ quỹ / Giao dịch tài chính)
CREATE TABLE public.financial_records (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL,
    account_id UUID NOT NULL REFERENCES public.payment_accounts(id) ON DELETE CASCADE,
    category_id UUID REFERENCES public.expense_categories(id) ON DELETE SET NULL,
    truck_id UUID REFERENCES public.trucks(id) ON DELETE SET NULL,
    trailer_id UUID REFERENCES public.trailers(id) ON DELETE SET NULL,
    driver_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    customer_id UUID, -- Nullable
    amount NUMERIC(15,2) NOT NULL,
    type public.transaction_type NOT NULL,
    is_internal_transfer BOOLEAN DEFAULT false,
    transfer_link_id UUID,
    status public.record_status DEFAULT 'Confirmed',
    transaction_date DATE NOT NULL,
    description TEXT,
    raw_import_id UUID REFERENCES public.bank_raw_imports(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ==========================================
-- THIẾT LẬP ROW LEVEL SECURITY (RLS)
-- ==========================================
ALTER TABLE public.payment_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expense_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bank_raw_imports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_records ENABLE ROW LEVEL SECURITY;

-- Policies (View & Manage own company)
CREATE POLICY "View own company payment_accounts" ON public.payment_accounts FOR SELECT USING (company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Manage own company payment_accounts" ON public.payment_accounts FOR ALL USING (company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid()) AND (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('ADMIN', 'STAFF'));

CREATE POLICY "View own company expense_categories" ON public.expense_categories FOR SELECT USING (company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Manage own company expense_categories" ON public.expense_categories FOR ALL USING (company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid()) AND (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('ADMIN', 'STAFF'));

CREATE POLICY "View own company bank_raw_imports" ON public.bank_raw_imports FOR SELECT USING (company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Manage own company bank_raw_imports" ON public.bank_raw_imports FOR ALL USING (company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid()) AND (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('ADMIN', 'STAFF'));

CREATE POLICY "View own company financial_records" ON public.financial_records FOR SELECT USING (company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Manage own company financial_records" ON public.financial_records FOR ALL USING (company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid()) AND (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('ADMIN', 'STAFF'));

-- ==========================================
-- THIẾT LẬP INDEXES (Tối ưu cho 1M+ dòng)
-- ==========================================
CREATE INDEX idx_fin_records_account ON public.financial_records(account_id);
CREATE INDEX idx_fin_records_date ON public.financial_records(transaction_date DESC);
CREATE INDEX idx_fin_records_truck ON public.financial_records(truck_id);
CREATE INDEX idx_bank_raw_unprocessed ON public.bank_raw_imports(company_id, account_id) WHERE is_processed = false;

-- ==========================================
-- RPC FUNCTIONS (Đảm bảo tính toàn vẹn dữ liệu - ACID)
-- ==========================================

-- 1. Xử lý đối soát 1 dòng sao kê (Process Transaction)
CREATE OR REPLACE FUNCTION process_bank_transaction(
    p_company_id UUID,
    p_raw_id UUID,
    p_account_id UUID,
    p_category_id UUID,
    p_truck_id UUID,
    p_driver_id UUID,
    p_amount NUMERIC,
    p_type public.transaction_type,
    p_transaction_date DATE,
    p_description TEXT,
    p_is_internal BOOLEAN,
    p_dest_account_id UUID
) RETURNS BOOLEAN AS $$
DECLARE
    v_transfer_link_id UUID;
BEGIN
    -- Đánh dấu dòng raw đã xử lý
    UPDATE public.bank_raw_imports SET is_processed = true WHERE id = p_raw_id;

    IF p_is_internal THEN
        -- Xử lý chuyển tiền nội bộ
        v_transfer_link_id := gen_random_uuid();
        
        -- Tạo dòng OUT từ tài khoản nguồn
        INSERT INTO public.financial_records (company_id, account_id, amount, type, is_internal_transfer, transfer_link_id, transaction_date, description, raw_import_id)
        VALUES (p_company_id, p_account_id, p_amount, 'OUT', true, v_transfer_link_id, p_transaction_date, p_description, p_raw_id);
        
        -- Trừ tiền tài khoản nguồn
        UPDATE public.payment_accounts SET balance = balance - p_amount WHERE id = p_account_id;

        -- Tạo dòng IN vào tài khoản đích
        INSERT INTO public.financial_records (company_id, account_id, amount, type, is_internal_transfer, transfer_link_id, transaction_date, description, raw_import_id)
        VALUES (p_company_id, p_dest_account_id, p_amount, 'IN', true, v_transfer_link_id, p_transaction_date, p_description, p_raw_id);
        
        -- Cộng tiền tài khoản đích
        UPDATE public.payment_accounts SET balance = balance + p_amount WHERE id = p_dest_account_id;
    ELSE
        -- Xử lý Thu/Chi bình thường
        INSERT INTO public.financial_records (company_id, account_id, category_id, truck_id, driver_id, amount, type, transaction_date, description, raw_import_id)
        VALUES (p_company_id, p_account_id, p_category_id, p_truck_id, p_driver_id, p_amount, p_type, p_transaction_date, p_description, p_raw_id);
        
        -- Cập nhật số dư
        IF p_type = 'IN' THEN
            UPDATE public.payment_accounts SET balance = balance + p_amount WHERE id = p_account_id;
        ELSE
            UPDATE public.payment_accounts SET balance = balance - p_amount WHERE id = p_account_id;
        END IF;
    END IF;

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- 2. Tạo giao dịch chuyển nội bộ thủ công (Không qua sao kê)
CREATE OR REPLACE FUNCTION create_internal_transfer(
    p_company_id UUID,
    p_source_account_id UUID,
    p_dest_account_id UUID,
    p_amount NUMERIC,
    p_transaction_date DATE,
    p_description TEXT
) RETURNS BOOLEAN AS $$
DECLARE
    v_transfer_link_id UUID := gen_random_uuid();
BEGIN
    -- OUT từ nguồn
    INSERT INTO public.financial_records (company_id, account_id, amount, type, is_internal_transfer, transfer_link_id, transaction_date, description)
    VALUES (p_company_id, p_source_account_id, p_amount, 'OUT', true, v_transfer_link_id, p_transaction_date, p_description);
    
    UPDATE public.payment_accounts SET balance = balance - p_amount WHERE id = p_source_account_id;

    -- IN vào đích
    INSERT INTO public.financial_records (company_id, account_id, amount, type, is_internal_transfer, transfer_link_id, transaction_date, description)
    VALUES (p_company_id, p_dest_account_id, p_amount, 'IN', true, v_transfer_link_id, p_transaction_date, p_description);
    
    UPDATE public.payment_accounts SET balance = balance + p_amount WHERE id = p_dest_account_id;

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

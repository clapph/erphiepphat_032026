-- 1. Khắc phục lỗi Transaction cho Thanh toán Công nợ (Tạo RPC trong SQL)
CREATE OR REPLACE FUNCTION record_customer_payment(
    p_company_id UUID,
    p_invoice_id UUID,
    p_amount NUMERIC,
    p_account_id UUID,
    p_category_id UUID,
    p_type_id UUID,
    p_transaction_date DATE,
    p_description TEXT
) RETURNS BOOLEAN AS $$
DECLARE
    v_customer_id UUID;
    v_total_amount NUMERIC;
    v_current_paid NUMERIC;
    v_new_paid NUMERIC;
    v_new_status TEXT;
BEGIN
    -- Lấy thông tin hóa đơn và lock row (FOR UPDATE) để tránh race condition
    SELECT customer_id, total_amount, paid_amount 
    INTO v_customer_id, v_total_amount, v_current_paid
    FROM public.invoices 
    WHERE id = p_invoice_id AND company_id = p_company_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Invoice not found or access denied';
    END IF;

    v_new_paid := v_current_paid + p_amount;
    IF v_new_paid >= v_total_amount THEN
        v_new_status := 'PAID';
    ELSE
        v_new_status := 'PARTIAL';
    END IF;

    -- 1. Cập nhật hóa đơn
    UPDATE public.invoices
    SET paid_amount = v_new_paid, status = v_new_status
    WHERE id = p_invoice_id;

    -- 2. Ghi nhận dòng tiền (Cash flow)
    INSERT INTO public.financial_records (
        company_id, account_id, category_id, type_id, amount, type, 
        transaction_date, description, invoice_id, customer_id
    ) VALUES (
        p_company_id, p_account_id, p_category_id, p_type_id, p_amount, 'IN', 
        p_transaction_date, p_description, p_invoice_id, v_customer_id
    );

    -- 3. Cập nhật số dư tài khoản
    UPDATE public.payment_accounts 
    SET balance = balance + p_amount 
    WHERE id = p_account_id;

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- 2. Khắc phục lỗi Ràng buộc Khóa ngoại & Bổ sung Index
-- Chuyển ON DELETE SET NULL thành ON DELETE RESTRICT
ALTER TABLE public.financial_records
DROP CONSTRAINT IF EXISTS financial_records_category_id_fkey,
ADD CONSTRAINT financial_records_category_id_fkey 
FOREIGN KEY (category_id) REFERENCES public.expense_categories(id) ON DELETE RESTRICT;

-- Bổ sung Index tối ưu hiệu suất
CREATE INDEX IF NOT EXISTS idx_adv_clearing_company ON public.advance_clearing(company_id);
CREATE INDEX IF NOT EXISTS idx_adv_clearing_driver ON public.advance_clearing(driver_id);
CREATE INDEX IF NOT EXISTS idx_invoices_company_customer ON public.invoices(company_id, customer_id);
CREATE INDEX IF NOT EXISTS idx_fin_records_company_cat ON public.financial_records(company_id, category_id);

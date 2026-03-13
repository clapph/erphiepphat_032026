-- 1. CUSTOMERS (Khách hàng)
CREATE TABLE public.customers (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL,
    name TEXT NOT NULL,
    tax_code TEXT,
    address TEXT,
    phone TEXT,
    credit_limit NUMERIC DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. INVOICES (Hóa đơn công nợ)
CREATE TABLE public.invoices (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL,
    customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE,
    invoice_number TEXT NOT NULL,
    total_amount NUMERIC NOT NULL DEFAULT 0,
    paid_amount NUMERIC NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'UNPAID', -- UNPAID, PARTIAL, PAID
    due_date DATE,
    created_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. CẬP NHẬT BẢNG FINANCIAL_RECORDS (Sổ quỹ / Cash flow)
-- Giả sử bảng financial_records đã tồn tại từ trước
ALTER TABLE public.financial_records
ADD COLUMN invoice_id UUID REFERENCES public.invoices(id) ON DELETE SET NULL,
ADD COLUMN customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL;

-- 4. ROW LEVEL SECURITY (RLS)
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "View own company customers" ON public.customers 
FOR SELECT USING (company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Manage own company customers" ON public.customers 
FOR ALL USING (
    company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid()) 
    AND (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('ADMIN', 'STAFF')
);

ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "View own company invoices" ON public.invoices 
FOR SELECT USING (company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Manage own company invoices" ON public.invoices 
FOR ALL USING (
    company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid()) 
    AND (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('ADMIN', 'STAFF')
);

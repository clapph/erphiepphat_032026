-- 1. BẢNG ĐỐI SOÁT TẠM ỨNG (advance_clearing)
CREATE TABLE public.advance_clearing (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL,
    driver_id UUID NOT NULL,
    advance_id UUID REFERENCES public.financial_records(id) ON DELETE CASCADE,
    expense_id UUID REFERENCES public.financial_records(id) ON DELETE CASCADE,
    amount_cleared NUMERIC NOT NULL DEFAULT 0,
    created_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. CẬP NHẬT BẢNG FINANCIAL_RECORDS (Sổ quỹ)
-- Thêm các trường để theo dõi trạng thái hoàn ứng và liên kết tài xế
ALTER TABLE public.financial_records
ADD COLUMN IF NOT EXISTS driver_id UUID,
ADD COLUMN IF NOT EXISTS clearing_status TEXT DEFAULT 'OPEN', -- OPEN, PARTIAL, CLOSED
ADD COLUMN IF NOT EXISTS cleared_amount NUMERIC DEFAULT 0;

-- 3. ROW LEVEL SECURITY (RLS)
ALTER TABLE public.advance_clearing ENABLE ROW LEVEL SECURITY;
CREATE POLICY "View own company advance clearing" ON public.advance_clearing 
FOR SELECT USING (company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Manage own company advance clearing" ON public.advance_clearing 
FOR ALL USING (
    company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid()) 
    AND (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('ADMIN', 'STAFF')
);

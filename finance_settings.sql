-- 1. TRANSACTION TYPES
CREATE TABLE public.transaction_types (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL,
    name TEXT NOT NULL,
    is_system BOOLEAN DEFAULT false,
    flow TEXT NOT NULL, -- 'IN', 'OUT', 'INTERNAL'
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. CẬP NHẬT BẢNG EXPENSE CATEGORIES
ALTER TABLE public.expense_categories
ADD COLUMN type_id UUID REFERENCES public.transaction_types(id) ON DELETE CASCADE,
ADD COLUMN description TEXT;

-- 3. RLS CHO TRANSACTION TYPES
ALTER TABLE public.transaction_types ENABLE ROW LEVEL SECURITY;

CREATE POLICY "View own company transaction_types" 
ON public.transaction_types FOR SELECT 
USING (company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid()));

CREATE POLICY "Manage own company transaction_types" 
ON public.transaction_types FOR ALL 
USING (
    company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid()) 
    AND (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('ADMIN', 'STAFF')
);

-- 1. BỔ SUNG CỘT CHO TRUCKS
ALTER TABLE public.trucks 
ADD COLUMN registration_number TEXT,
ADD COLUMN registration_date DATE,
ADD COLUMN registration_expire_date DATE,
ADD COLUMN maintenance_km_norm INT DEFAULT 10000,
ADD COLUMN maintenance_day_norm INT DEFAULT 180,
ADD COLUMN last_maintenance_date DATE,
ADD COLUMN last_maintenance_km INT DEFAULT 0,
ADD COLUMN current_km INT DEFAULT 0;

-- 2. BỔ SUNG CỘT CHO TRAILERS
ALTER TABLE public.trailers 
ADD COLUMN registration_number TEXT,
ADD COLUMN registration_date DATE,
ADD COLUMN registration_expire_date DATE,
ADD COLUMN maintenance_km_norm INT DEFAULT 50000,
ADD COLUMN maintenance_day_norm INT DEFAULT 365,
ADD COLUMN last_maintenance_date DATE,
ADD COLUMN last_maintenance_km INT DEFAULT 0,
ADD COLUMN current_km INT DEFAULT 0;

-- 3. BỔ SUNG CỘT CHO PROFILES
ALTER TABLE public.profiles
ADD COLUMN license_expire_date DATE;

-- 4. BẢNG DOCUMENT_TYPES (Loại giấy tờ)
CREATE TABLE public.document_types (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. BẢNG DRIVER_DOCUMENTS (Giấy tờ của tài xế)
CREATE TABLE public.driver_documents (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL,
    driver_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    type_id UUID NOT NULL REFERENCES public.document_types(id) ON DELETE RESTRICT,
    issue_date DATE,
    expire_date DATE,
    image_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ==========================================
-- THIẾT LẬP ROW LEVEL SECURITY (RLS)
-- ==========================================
ALTER TABLE public.document_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.driver_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "View own company document_types" ON public.document_types FOR SELECT USING (company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Manage own company document_types" ON public.document_types FOR ALL USING (company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid()) AND (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('ADMIN', 'STAFF'));

CREATE POLICY "View own company driver_documents" ON public.driver_documents FOR SELECT USING (company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Manage own company driver_documents" ON public.driver_documents FOR ALL USING (company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid()) AND (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('ADMIN', 'STAFF'));

-- ==========================================
-- THIẾT LẬP INDEXES
-- ==========================================
CREATE INDEX idx_trucks_reg_expire ON public.trucks(company_id, registration_expire_date);
CREATE INDEX idx_trailers_reg_expire ON public.trailers(company_id, registration_expire_date);
CREATE INDEX idx_profiles_lic_expire ON public.profiles(company_id, license_expire_date);
CREATE INDEX idx_driver_docs_expire ON public.driver_documents(company_id, expire_date);

-- ==========================================
-- VIEW CẢNH BÁO (v_asset_warnings)
-- ==========================================
CREATE OR REPLACE VIEW public.v_asset_warnings AS
SELECT 
    'truck' AS asset_type,
    id,
    company_id,
    license_plate AS asset_name,
    registration_expire_date,
    -- Tính số ngày còn lại đến hạn đăng kiểm
    (registration_expire_date - CURRENT_DATE) AS days_to_reg_expire,
    -- Cảnh báo đăng kiểm: <= 7 ngày
    CASE WHEN (registration_expire_date - CURRENT_DATE) <= 7 THEN true ELSE false END AS is_reg_warning,
    
    -- Tính toán bảo dưỡng
    last_maintenance_date,
    (CURRENT_DATE - last_maintenance_date) AS days_since_maintenance,
    maintenance_day_norm,
    
    current_km,
    last_maintenance_km,
    (current_km - last_maintenance_km) AS km_since_maintenance,
    maintenance_km_norm,
    
    -- Cảnh báo bảo dưỡng: Nếu số ngày vượt định mức HOẶC số Km vượt định mức
    CASE 
        WHEN (CURRENT_DATE - last_maintenance_date) >= maintenance_day_norm THEN true
        WHEN (current_km - last_maintenance_km) >= maintenance_km_norm THEN true
        ELSE false
    END AS is_maintenance_warning
FROM public.trucks

UNION ALL

SELECT 
    'trailer' AS asset_type,
    id,
    company_id,
    trailer_number AS asset_name,
    registration_expire_date,
    (registration_expire_date - CURRENT_DATE) AS days_to_reg_expire,
    CASE WHEN (registration_expire_date - CURRENT_DATE) <= 7 THEN true ELSE false END AS is_reg_warning,
    
    last_maintenance_date,
    (CURRENT_DATE - last_maintenance_date) AS days_since_maintenance,
    maintenance_day_norm,
    
    current_km,
    last_maintenance_km,
    (current_km - last_maintenance_km) AS km_since_maintenance,
    maintenance_km_norm,
    
    CASE 
        WHEN (CURRENT_DATE - last_maintenance_date) >= maintenance_day_norm THEN true
        WHEN (current_km - last_maintenance_km) >= maintenance_km_norm THEN true
        ELSE false
    END AS is_maintenance_warning
FROM public.trailers;

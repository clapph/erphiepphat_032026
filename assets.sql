-- KÍCH HOẠT EXTENSION CHO TÌM KIẾM TEXT (Tùy chọn nhưng khuyên dùng cho 1M+ dòng)
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- ENUMS
CREATE TYPE public.user_role AS ENUM ('ADMIN', 'STAFF', 'DRIVER');
CREATE TYPE public.asset_status AS ENUM ('active', 'maintenance', 'inactive');

-- 1. BẢNG PROFILES (Mở rộng từ auth.users)
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY, -- Tham chiếu tới auth.users(id)
    company_id UUID NOT NULL,
    full_name TEXT NOT NULL,
    phone TEXT,
    role public.user_role NOT NULL DEFAULT 'DRIVER',
    license_number TEXT, -- Bằng lái (dành cho tài xế)
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. BẢNG TRUCKS (Đầu kéo)
CREATE TABLE public.trucks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL,
    license_plate TEXT NOT NULL,
    brand TEXT,
    model TEXT,
    manufacture_year INT,
    fuel_norm NUMERIC(10,2), -- Định mức nhiên liệu (lít/100km)
    status public.asset_status DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. BẢNG TRAILERS (Rơ-moóc)
CREATE TABLE public.trailers (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL,
    trailer_number TEXT NOT NULL,
    type TEXT, -- Sàn, Xương, Cổ cò...
    status public.asset_status DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ==========================================
-- THIẾT LẬP ROW LEVEL SECURITY (RLS)
-- ==========================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trucks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trailers ENABLE ROW LEVEL SECURITY;

-- Policy cho Profiles
CREATE POLICY "View own company profiles" ON public.profiles FOR SELECT 
USING (company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid()));

CREATE POLICY "Admin/Staff manage profiles" ON public.profiles FOR ALL 
USING (
    company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid())
    AND (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('ADMIN', 'STAFF')
);

-- Policy cho Trucks
CREATE POLICY "View own company trucks" ON public.trucks FOR SELECT 
USING (company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid()));

CREATE POLICY "Admin/Staff manage trucks" ON public.trucks FOR ALL 
USING (
    company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid())
    AND (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('ADMIN', 'STAFF')
);

-- Policy cho Trailers
CREATE POLICY "View own company trailers" ON public.trailers FOR SELECT 
USING (company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid()));

CREATE POLICY "Admin/Staff manage trailers" ON public.trailers FOR ALL 
USING (
    company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid())
    AND (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('ADMIN', 'STAFF')
);

-- ==========================================
-- THIẾT LẬP INDEXES (Tối ưu cho 1.000.000+ dòng)
-- ==========================================

-- Index cho Trucks
CREATE INDEX idx_trucks_company_status ON public.trucks(company_id, status);
-- Sử dụng GIN index với pg_trgm để search biển số (LIKE '%123%') cực nhanh
CREATE INDEX idx_trucks_license_plate_search ON public.trucks USING gin (license_plate gin_trgm_ops);

-- Index cho Trailers
CREATE INDEX idx_trailers_company_status ON public.trailers(company_id, status);
CREATE INDEX idx_trailers_trailer_number_search ON public.trailers USING gin (trailer_number gin_trgm_ops);

-- Index cho Profiles (Drivers)
CREATE INDEX idx_profiles_company_role ON public.profiles(company_id, role);
CREATE INDEX idx_profiles_name_search ON public.profiles USING gin (full_name gin_trgm_ops);

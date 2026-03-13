-- 1. TẠO BẢNG PHÂN CÔNG XE
CREATE TABLE public.phan_cong_xe (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL, -- Liên kết Multi-tenant
    driver_id UUID NOT NULL,  -- Tài xế thực thi (từ bảng profiles)
    truck_id UUID NOT NULL,   -- Đầu kéo
    trailer_id UUID,          -- Rơ-moóc (có thể null nếu xe tải thùng hoặc chạy đầu không)
    tu_ngay TIMESTAMPTZ NOT NULL DEFAULT now(),
    den_ngay TIMESTAMPTZ,     -- NULL = Đang cầm xe hiện tại
    ghi_chu TEXT,
    created_by UUID NOT NULL, -- Người thao tác (Admin/Staff)
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. THIẾT LẬP ROW LEVEL SECURITY (RLS)
ALTER TABLE public.phan_cong_xe ENABLE ROW LEVEL SECURITY;

-- Policy 1: Mọi user (Admin, Staff, Driver) chỉ được XEM dữ liệu của công ty mình
CREATE POLICY "View company assignments"
ON public.phan_cong_xe FOR SELECT
USING (
    company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid())
);

-- Policy 2: Chỉ ADMIN và STAFF mới được THÊM phân công mới
CREATE POLICY "Admin and Staff can insert"
ON public.phan_cong_xe FOR INSERT
WITH CHECK (
    company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid())
    AND (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('ADMIN', 'STAFF')
);

-- Policy 3: Chỉ ADMIN và STAFF mới được SỬA phân công
CREATE POLICY "Admin and Staff can update"
ON public.phan_cong_xe FOR UPDATE
USING (
    company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid())
    AND (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('ADMIN', 'STAFF')
);

-- 3. THIẾT LẬP INDEX (Tối ưu cho 1.000.000+ dòng)
-- Index 1: Tối ưu cho truy vấn Point-in-Time (Tìm ai đang cầm xe tại 1 thời điểm)
CREATE INDEX idx_phan_cong_xe_point_in_time 
ON public.phan_cong_xe (truck_id, tu_ngay DESC, den_ngay);

-- Index 2: Tối ưu cho Pagination ở Frontend (Lọc theo công ty và sắp xếp mới nhất)
CREATE INDEX idx_phan_cong_xe_pagination 
ON public.phan_cong_xe (company_id, tu_ngay DESC);

-- 4. DATABASE TRIGGER: TỰ ĐỘNG CHỐT CA (POINT-IN-TIME CORE LOGIC)
-- Khi tạo lệnh mới, tự động tìm lệnh cũ đang mở (den_ngay IS NULL) của cùng xe đó và đóng lại.
CREATE OR REPLACE FUNCTION public.fn_chot_ca_phan_cong_xe()
RETURNS TRIGGER AS $$
BEGIN
    -- Đóng ca cũ của xe này (nếu có) bằng thời điểm bắt đầu của ca mới
    UPDATE public.phan_cong_xe
    SET 
        den_ngay = NEW.tu_ngay,
        updated_at = now()
    WHERE 
        truck_id = NEW.truck_id 
        AND company_id = NEW.company_id
        AND den_ngay IS NULL
        AND id != NEW.id; -- Đảm bảo không tự update chính row đang insert

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_chot_ca_phan_cong_xe
BEFORE INSERT ON public.phan_cong_xe
FOR EACH ROW
EXECUTE FUNCTION public.fn_chot_ca_phan_cong_xe();

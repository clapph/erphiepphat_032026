-- 1. BỔ SUNG CỘT ODO CHO TRUCKS & TRAILERS
ALTER TABLE public.trucks 
ADD COLUMN IF NOT EXISTS last_odo FLOAT DEFAULT 0;

ALTER TABLE public.trailers 
ADD COLUMN IF NOT EXISTS last_odo FLOAT DEFAULT 0;

-- 2. TẠO BẢNG DAILY_FUEL_ODO_LOGS
CREATE TABLE public.daily_fuel_odo_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL,
    truck_id UUID NOT NULL REFERENCES public.trucks(id) ON DELETE CASCADE,
    trailer_id UUID REFERENCES public.trailers(id) ON DELETE SET NULL, -- Sẽ được Trigger tự động điền
    ngay_log DATE NOT NULL,
    lit_dau FLOAT NOT NULL DEFAULT 0,
    km_trong_ngay FLOAT NOT NULL DEFAULT 0,
    odo_tich_luy_xe FLOAT NOT NULL DEFAULT 0, -- ODO của đầu kéo sau khi cộng
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ==========================================
-- THIẾT LẬP ROW LEVEL SECURITY (RLS)
-- ==========================================
ALTER TABLE public.daily_fuel_odo_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "View own company fuel logs" 
ON public.daily_fuel_odo_logs FOR SELECT 
USING (company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid()));

CREATE POLICY "Manage own company fuel logs" 
ON public.daily_fuel_odo_logs FOR ALL 
USING (
    company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid())
    AND (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('ADMIN', 'STAFF')
);

-- ==========================================
-- THIẾT LẬP INDEXES (Tối ưu cho 1M+ dòng)
-- ==========================================
CREATE INDEX idx_fuel_logs_company_date ON public.daily_fuel_odo_logs(company_id, ngay_log DESC);
CREATE INDEX idx_fuel_logs_truck ON public.daily_fuel_odo_logs(truck_id, ngay_log DESC);
CREATE INDEX idx_fuel_logs_trailer ON public.daily_fuel_odo_logs(trailer_id, ngay_log DESC);

-- ==========================================
-- DATABASE TRIGGER: POINT-IN-TIME TRAILER LINKING & ODO ACCUMULATION
-- ==========================================
CREATE OR REPLACE FUNCTION public.fn_process_daily_fuel_log()
RETURNS TRIGGER AS $$
DECLARE
    v_trailer_id UUID;
    v_truck_last_odo FLOAT;
    v_trailer_last_odo FLOAT;
BEGIN
    -- 1. POINT-IN-TIME: Tự động tìm trailer_id đang gắn với truck_id vào ngay_log
    -- Lấy lệnh phân công có tu_ngay <= ngay_log và (den_ngay >= ngay_log HOẶC den_ngay IS NULL)
    SELECT trailer_id INTO v_trailer_id
    FROM public.phan_cong_xe
    WHERE company_id = NEW.company_id
      AND truck_id = NEW.truck_id
      AND tu_ngay::DATE <= NEW.ngay_log
      AND (den_ngay IS NULL OR den_ngay::DATE >= NEW.ngay_log)
    ORDER BY tu_ngay DESC
    LIMIT 1;

    -- Gán trailer_id tìm được vào log (có thể NULL nếu xe chạy đầu không)
    NEW.trailer_id := v_trailer_id;

    -- 2. LẤY ODO HIỆN TẠI VÀ CỘNG DỒN CHO ĐẦU KÉO
    SELECT COALESCE(last_odo, 0) INTO v_truck_last_odo
    FROM public.trucks
    WHERE id = NEW.truck_id;

    -- Nếu user không truyền odo_tich_luy_xe từ file import, tự động tính
    IF NEW.odo_tich_luy_xe IS NULL OR NEW.odo_tich_luy_xe = 0 THEN
        NEW.odo_tich_luy_xe := v_truck_last_odo + NEW.km_trong_ngay;
    END IF;

    -- Cập nhật lại last_odo và current_km cho bảng trucks
    UPDATE public.trucks
    SET 
        last_odo = NEW.odo_tich_luy_xe,
        current_km = current_km + NEW.km_trong_ngay, -- Cập nhật luôn current_km cho logic bảo dưỡng
        updated_at = now()
    WHERE id = NEW.truck_id;

    -- 3. CỘNG DỒN ODO CHO RƠ-MOÓC (Nếu có)
    IF v_trailer_id IS NOT NULL THEN
        -- Lấy ODO hiện tại của moóc
        SELECT COALESCE(last_odo, 0) INTO v_trailer_last_odo
        FROM public.trailers
        WHERE id = v_trailer_id;

        -- Cập nhật lại last_odo và current_km cho bảng trailers
        UPDATE public.trailers
        SET 
            last_odo = v_trailer_last_odo + NEW.km_trong_ngay,
            current_km = current_km + NEW.km_trong_ngay, -- Cập nhật luôn current_km cho logic bảo dưỡng
            updated_at = now()
        WHERE id = v_trailer_id;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_process_daily_fuel_log
BEFORE INSERT ON public.daily_fuel_odo_logs
FOR EACH ROW
EXECUTE FUNCTION public.fn_process_daily_fuel_log();

export const mockData = {
  profiles: [
    { id: 'mock-user-id', company_id: 'mock-company-id', full_name: 'Admin Logistics', role: 'ADMIN' },
    { id: 'mock-staff-id', company_id: 'mock-company-id', full_name: 'Nhân viên Điều phối', role: 'STAFF' },
    { id: 'mock-accountant-id', company_id: 'mock-company-id', full_name: 'Kế toán trưởng', role: 'ACCOUNTANT' }
  ],
  trucks: [
    { id: 'truck-1', license_plate: '51C-123.45', brand: 'Hino', model: '700 Series', year: 2020, status: 'AVAILABLE', company_id: 'mock-company-id', current_odo: 150000, next_maintenance_km: 160000, next_registry_date: '2026-12-01' },
    { id: 'truck-2', license_plate: '51C-678.90', brand: 'Isuzu', model: 'FVM', year: 2019, status: 'IN_USE', company_id: 'mock-company-id', current_odo: 200000, next_maintenance_km: 205000, next_registry_date: '2026-05-15' },
    { id: 'truck-3', license_plate: '29H-456.78', brand: 'Hyundai', model: 'HD320', year: 2021, status: 'MAINTENANCE', company_id: 'mock-company-id', current_odo: 80000, next_maintenance_km: 80000, next_registry_date: '2026-08-20' },
    { id: 'truck-4', license_plate: '60C-234.56', brand: 'Daewoo', model: 'Novus', year: 2018, status: 'AVAILABLE', company_id: 'mock-company-id', current_odo: 320000, next_maintenance_km: 330000, next_registry_date: '2026-04-10' },
    { id: 'truck-5', license_plate: '61C-345.67', brand: 'Hino', model: '500 Series', year: 2022, status: 'IN_USE', company_id: 'mock-company-id', current_odo: 50000, next_maintenance_km: 60000, next_registry_date: '2027-01-20' },
    { id: 'truck-6', license_plate: '51D-456.78', brand: 'Isuzu', model: 'NQR', year: 2020, status: 'AVAILABLE', company_id: 'mock-company-id', current_odo: 120000, next_maintenance_km: 125000, next_registry_date: '2026-03-25' }, // Sắp hết hạn đăng kiểm
    { id: 'truck-7', license_plate: '29C-567.89', brand: 'Thaco', model: 'Auman', year: 2017, status: 'INACTIVE', company_id: 'mock-company-id', current_odo: 450000, next_maintenance_km: 460000, next_registry_date: '2025-12-01' }, // Đã hết hạn đăng kiểm
    { id: 'truck-8', license_plate: '62C-678.90', brand: 'Hyundai', model: 'Mighty', year: 2023, status: 'AVAILABLE', company_id: 'mock-company-id', current_odo: 20000, next_maintenance_km: 30000, next_registry_date: '2027-06-15' },
    { id: 'truck-9', license_plate: '51C-789.01', brand: 'Hino', model: '300 Series', year: 2019, status: 'IN_USE', company_id: 'mock-company-id', current_odo: 180000, next_maintenance_km: 181000, next_registry_date: '2026-09-10' }, // Sắp đến hạn bảo dưỡng
    { id: 'truck-10', license_plate: '60C-890.12', brand: 'Isuzu', model: 'FVR', year: 2021, status: 'AVAILABLE', company_id: 'mock-company-id', current_odo: 95000, next_maintenance_km: 100000, next_registry_date: '2026-11-20' },
  ],
  trailers: [
    { id: 'trailer-1', license_plate: '51R-111.22', type: 'Sơ mi rơ moóc xương', load_capacity: 30000, status: 'AVAILABLE', company_id: 'mock-company-id', next_registry_date: '2026-10-10' },
    { id: 'trailer-2', license_plate: '51R-333.44', type: 'Sơ mi rơ moóc lồng', load_capacity: 32000, status: 'IN_USE', company_id: 'mock-company-id', next_registry_date: '2026-04-05' },
    { id: 'trailer-3', license_plate: '60R-555.66', type: 'Sơ mi rơ moóc sàn', load_capacity: 33000, status: 'AVAILABLE', company_id: 'mock-company-id', next_registry_date: '2026-03-20' }, // Sắp hết hạn
    { id: 'trailer-4', license_plate: '61R-777.88', type: 'Sơ mi rơ moóc bồn', load_capacity: 28000, status: 'IN_USE', company_id: 'mock-company-id', next_registry_date: '2026-08-15' },
    { id: 'trailer-5', license_plate: '29R-999.00', type: 'Sơ mi rơ moóc lùn', load_capacity: 40000, status: 'MAINTENANCE', company_id: 'mock-company-id', next_registry_date: '2026-12-05' },
    { id: 'trailer-6', license_plate: '51R-222.33', type: 'Sơ mi rơ moóc xương', load_capacity: 30000, status: 'AVAILABLE', company_id: 'mock-company-id', next_registry_date: '2027-01-10' },
    { id: 'trailer-7', license_plate: '62R-444.55', type: 'Sơ mi rơ moóc lồng', load_capacity: 32000, status: 'IN_USE', company_id: 'mock-company-id', next_registry_date: '2025-11-20' }, // Đã hết hạn
    { id: 'trailer-8', license_plate: '51R-666.77', type: 'Sơ mi rơ moóc ben', load_capacity: 25000, status: 'AVAILABLE', company_id: 'mock-company-id', next_registry_date: '2026-07-30' },
  ],
  drivers: [
    { id: 'driver-1', full_name: 'Nguyễn Văn A', phone: '0901234567', license_class: 'FC', license_expiry: '2028-01-01', status: 'AVAILABLE', company_id: 'mock-company-id' },
    { id: 'driver-2', full_name: 'Trần Thị B', phone: '0912345678', license_class: 'C', license_expiry: '2027-06-15', status: 'ON_TRIP', company_id: 'mock-company-id' },
    { id: 'driver-3', full_name: 'Lê Văn C', phone: '0923456789', license_class: 'FC', license_expiry: '2026-03-20', status: 'AVAILABLE', company_id: 'mock-company-id' }, // Sắp hết hạn bằng
    { id: 'driver-4', full_name: 'Phạm Thị D', phone: '0934567890', license_class: 'E', license_expiry: '2029-11-10', status: 'ON_TRIP', company_id: 'mock-company-id' },
    { id: 'driver-5', full_name: 'Hoàng Văn E', phone: '0945678901', license_class: 'FC', license_expiry: '2026-08-05', status: 'OFF_DUTY', company_id: 'mock-company-id' },
    { id: 'driver-6', full_name: 'Vũ Thị F', phone: '0956789012', license_class: 'C', license_expiry: '2025-12-30', status: 'AVAILABLE', company_id: 'mock-company-id' }, // Đã hết hạn bằng
    { id: 'driver-7', full_name: 'Đặng Văn G', phone: '0967890123', license_class: 'FC', license_expiry: '2028-04-25', status: 'ON_TRIP', company_id: 'mock-company-id' },
    { id: 'driver-8', full_name: 'Bùi Thị H', phone: '0978901234', license_class: 'D', license_expiry: '2027-09-12', status: 'AVAILABLE', company_id: 'mock-company-id' },
  ],
  assignments: [
    { id: 'assign-1', assignment_no: 'DO-2026-001', truck_id: 'truck-2', trailer_id: 'trailer-2', driver_id: 'driver-2', start_date: '2026-03-10T08:00:00Z', status: 'IN_PROGRESS', route_from: 'Hồ Chí Minh', route_to: 'Hà Nội', company_id: 'mock-company-id' },
    { id: 'assign-2', assignment_no: 'DO-2026-002', truck_id: 'truck-1', trailer_id: 'trailer-1', driver_id: 'driver-1', start_date: '2026-03-05T08:00:00Z', end_date: '2026-03-08T18:00:00Z', status: 'COMPLETED', route_from: 'Bình Dương', route_to: 'Đồng Nai', company_id: 'mock-company-id' },
    { id: 'assign-3', assignment_no: 'DO-2026-003', truck_id: 'truck-5', trailer_id: 'trailer-4', driver_id: 'driver-4', start_date: '2026-03-11T07:30:00Z', status: 'IN_PROGRESS', route_from: 'Đồng Nai', route_to: 'Vũng Tàu', company_id: 'mock-company-id' },
    { id: 'assign-4', assignment_no: 'DO-2026-004', truck_id: 'truck-9', trailer_id: 'trailer-7', driver_id: 'driver-7', start_date: '2026-03-12T06:00:00Z', status: 'IN_PROGRESS', route_from: 'Hồ Chí Minh', route_to: 'Cần Thơ', company_id: 'mock-company-id' },
    { id: 'assign-5', assignment_no: 'DO-2026-005', truck_id: 'truck-4', trailer_id: 'trailer-3', driver_id: 'driver-3', start_date: '2026-03-15T08:00:00Z', status: 'PENDING', route_from: 'Bình Dương', route_to: 'Tây Ninh', company_id: 'mock-company-id' },
    { id: 'assign-6', assignment_no: 'DO-2026-006', truck_id: 'truck-6', trailer_id: 'trailer-6', driver_id: 'driver-6', start_date: '2026-03-01T08:00:00Z', end_date: '2026-03-02T18:00:00Z', status: 'COMPLETED', route_from: 'Hồ Chí Minh', route_to: 'Bình Thuận', company_id: 'mock-company-id' },
    { id: 'assign-7', assignment_no: 'DO-2026-007', truck_id: 'truck-8', trailer_id: 'trailer-8', driver_id: 'driver-8', start_date: '2026-03-03T09:00:00Z', end_date: '2026-03-04T15:00:00Z', status: 'COMPLETED', route_from: 'Long An', route_to: 'Tiền Giang', company_id: 'mock-company-id' },
    { id: 'assign-8', assignment_no: 'DO-2026-008', truck_id: 'truck-10', trailer_id: null, driver_id: 'driver-1', start_date: '2026-02-28T08:00:00Z', end_date: '2026-02-28T20:00:00Z', status: 'CANCELLED', route_from: 'Hồ Chí Minh', route_to: 'Đồng Nai', company_id: 'mock-company-id' },
    { id: 'assign-9', assignment_no: 'DO-2026-009', truck_id: 'truck-1', trailer_id: 'trailer-1', driver_id: 'driver-1', start_date: '2026-02-25T08:00:00Z', end_date: '2026-02-27T18:00:00Z', status: 'COMPLETED', route_from: 'Hà Nội', route_to: 'Hải Phòng', company_id: 'mock-company-id' },
    { id: 'assign-10', assignment_no: 'DO-2026-010', truck_id: 'truck-2', trailer_id: 'trailer-2', driver_id: 'driver-2', start_date: '2026-02-20T08:00:00Z', end_date: '2026-02-22T18:00:00Z', status: 'COMPLETED', route_from: 'Đà Nẵng', route_to: 'Huế', company_id: 'mock-company-id' },
  ],
  fuel_records: [
    { id: 'fuel-1', truck_id: 'truck-1', fill_date: '2026-03-05T08:00:00Z', volume: 200, unit_price: 20000, total_cost: 4000000, odo_reading: 149800, company_id: 'mock-company-id' },
    { id: 'fuel-2', truck_id: 'truck-2', fill_date: '2026-03-10T08:00:00Z', volume: 300, unit_price: 20000, total_cost: 6000000, odo_reading: 199500, company_id: 'mock-company-id' },
    { id: 'fuel-3', truck_id: 'truck-5', fill_date: '2026-03-11T07:00:00Z', volume: 150, unit_price: 20500, total_cost: 3075000, odo_reading: 49850, company_id: 'mock-company-id' },
    { id: 'fuel-4', truck_id: 'truck-9', fill_date: '2026-03-12T05:30:00Z', volume: 250, unit_price: 20000, total_cost: 5000000, odo_reading: 179800, company_id: 'mock-company-id' },
    { id: 'fuel-5', truck_id: 'truck-6', fill_date: '2026-03-01T07:30:00Z', volume: 180, unit_price: 19800, total_cost: 3564000, odo_reading: 119500, company_id: 'mock-company-id' },
    { id: 'fuel-6', truck_id: 'truck-8', fill_date: '2026-03-03T08:30:00Z', volume: 120, unit_price: 20000, total_cost: 2400000, odo_reading: 19800, company_id: 'mock-company-id' },
    { id: 'fuel-7', truck_id: 'truck-1', fill_date: '2026-02-25T07:30:00Z', volume: 220, unit_price: 19500, total_cost: 4290000, odo_reading: 149000, company_id: 'mock-company-id' },
    { id: 'fuel-8', truck_id: 'truck-2', fill_date: '2026-02-20T07:30:00Z', volume: 280, unit_price: 19500, total_cost: 5460000, odo_reading: 198500, company_id: 'mock-company-id' },
  ],
  invoices: [
    { id: 'inv-1', invoice_number: 'INV-2026-001', invoice_date: '2026-03-01', total_amount: 15000000, paid_amount: 5000000, status: 'PARTIAL', company_id: 'mock-company-id', customer_name: 'Công ty TNHH ABC', due_date: '2026-03-15' },
    { id: 'inv-2', invoice_number: 'INV-2026-002', invoice_date: '2026-03-05', total_amount: 25000000, paid_amount: 25000000, status: 'PAID', company_id: 'mock-company-id', customer_name: 'Công ty CP XYZ', due_date: '2026-03-20' },
    { id: 'inv-3', invoice_number: 'INV-2026-003', invoice_date: '2026-03-10', total_amount: 8000000, paid_amount: 0, status: 'PENDING', company_id: 'mock-company-id', customer_name: 'Doanh nghiệp Tư nhân 123', due_date: '2026-03-25' },
    { id: 'inv-4', invoice_number: 'INV-2026-004', invoice_date: '2026-02-15', total_amount: 45000000, paid_amount: 0, status: 'OVERDUE', company_id: 'mock-company-id', customer_name: 'Tập đoàn Vận tải Toàn Cầu', due_date: '2026-03-01' },
    { id: 'inv-5', invoice_number: 'INV-2026-005', invoice_date: '2026-02-20', total_amount: 12000000, paid_amount: 12000000, status: 'PAID', company_id: 'mock-company-id', customer_name: 'Công ty TNHH ABC', due_date: '2026-03-05' },
    { id: 'inv-6', invoice_number: 'INV-2026-006', invoice_date: '2026-03-12', total_amount: 32000000, paid_amount: 10000000, status: 'PARTIAL', company_id: 'mock-company-id', customer_name: 'Công ty CP Logistics Miền Nam', due_date: '2026-03-27' },
    { id: 'inv-7', invoice_number: 'INV-2026-007', invoice_date: '2026-03-11', total_amount: 18500000, paid_amount: 0, status: 'PENDING', company_id: 'mock-company-id', customer_name: 'Công ty TNHH Xuất Nhập Khẩu', due_date: '2026-03-26' },
  ],
  advances: [
    { id: 'adv-1', driver_id: 'driver-2', amount: 2000000, request_date: '2026-03-10', status: 'APPROVED', reason: 'Tạm ứng phí cầu đường', company_id: 'mock-company-id' },
    { id: 'adv-2', driver_id: 'driver-1', amount: 1500000, request_date: '2026-03-05', status: 'CLEARED', reason: 'Tạm ứng dầu', company_id: 'mock-company-id' },
    { id: 'adv-3', driver_id: 'driver-4', amount: 3000000, request_date: '2026-03-11', status: 'PENDING', reason: 'Tạm ứng chi phí đi đường dài', company_id: 'mock-company-id' },
    { id: 'adv-4', driver_id: 'driver-7', amount: 1000000, request_date: '2026-03-12', status: 'APPROVED', reason: 'Sửa chữa lốp dọc đường', company_id: 'mock-company-id' },
    { id: 'adv-5', driver_id: 'driver-3', amount: 5000000, request_date: '2026-03-01', status: 'REJECTED', reason: 'Tạm ứng lương', company_id: 'mock-company-id' },
    { id: 'adv-6', driver_id: 'driver-6', amount: 800000, request_date: '2026-02-28', status: 'CLEARED', reason: 'Phí bốc xếp', company_id: 'mock-company-id' },
    { id: 'adv-7', driver_id: 'driver-8', amount: 1200000, request_date: '2026-03-03', status: 'CLEARED', reason: 'Phí neo xe', company_id: 'mock-company-id' },
  ],
  transaction_types: [
    { id: 'tt-1', name: 'Thu cước vận tải', type: 'INCOME', flow: 'IN', is_system: true, company_id: 'mock-company-id' },
    { id: 'tt-2', name: 'Chi phí nhiên liệu', type: 'EXPENSE', flow: 'OUT', is_system: true, company_id: 'mock-company-id' },
    { id: 'tt-3', name: 'Chi phí cầu đường', type: 'EXPENSE', flow: 'OUT', is_system: true, company_id: 'mock-company-id' },
    { id: 'tt-4', name: 'Chi phí sửa chữa', type: 'EXPENSE', flow: 'OUT', is_system: true, company_id: 'mock-company-id' },
    { id: 'tt-5', name: 'Lương tài xế', type: 'EXPENSE', flow: 'OUT', is_system: true, company_id: 'mock-company-id' },
    { id: 'tt-6', name: 'Thu thanh lý tài sản', type: 'INCOME', flow: 'IN', is_system: false, company_id: 'mock-company-id' },
    { id: 'tt-7', name: 'Chi phí bốc xếp', type: 'EXPENSE', flow: 'OUT', is_system: false, company_id: 'mock-company-id' },
    { id: 'tt-8', name: 'Chuyển nội bộ', type: 'INTERNAL', flow: 'INTERNAL', is_system: true, company_id: 'mock-company-id' },
    { id: 'tt-9', name: 'Chi phí khác', type: 'EXPENSE', flow: 'OUT', is_system: false, company_id: 'mock-company-id' },
  ],
  expense_categories: [
    { id: 'ec-1', name: 'Nhiên liệu', type_id: 'tt-2', company_id: 'mock-company-id' },
    { id: 'ec-2', name: 'Cầu đường', type_id: 'tt-3', company_id: 'mock-company-id' },
    { id: 'ec-3', name: 'Sửa chữa & Bảo dưỡng', type_id: 'tt-4', company_id: 'mock-company-id' },
    { id: 'ec-4', name: 'Lương & Thưởng', type_id: 'tt-5', company_id: 'mock-company-id' },
    { id: 'ec-5', name: 'Bảo hiểm', type_id: 'tt-9', company_id: 'mock-company-id' },
    { id: 'ec-6', name: 'Phạt giao thông', type_id: 'tt-9', company_id: 'mock-company-id' },
    { id: 'ec-7', name: 'Chi phí bốc xếp', type_id: 'tt-7', company_id: 'mock-company-id' },
    { id: 'ec-8', name: 'Văn phòng phẩm', type_id: 'tt-9', company_id: 'mock-company-id' },
    { id: 'ec-9', name: 'Doanh thu cước vận tải', type_id: 'tt-1', company_id: 'mock-company-id' },
  ],
  driver_documents: [
    { id: 'doc-1', driver_id: 'driver-1', document_type: 'GPLX', document_number: '123456789', issue_date: '2023-01-01', expiry_date: '2028-01-01', file_url: 'https://mock-url.com/gplx1.jpg', company_id: 'mock-company-id' },
    { id: 'doc-2', driver_id: 'driver-1', document_type: 'CCCD', document_number: '001090123456', issue_date: '2021-05-10', expiry_date: '2036-05-10', file_url: 'https://mock-url.com/cccd1.jpg', company_id: 'mock-company-id' },
    { id: 'doc-3', driver_id: 'driver-2', document_type: 'GPLX', document_number: '987654321', issue_date: '2022-06-15', expiry_date: '2027-06-15', file_url: 'https://mock-url.com/gplx2.jpg', company_id: 'mock-company-id' },
    { id: 'doc-4', driver_id: 'driver-3', document_type: 'GPLX', document_number: '456123789', issue_date: '2021-03-20', expiry_date: '2026-03-20', file_url: 'https://mock-url.com/gplx3.jpg', company_id: 'mock-company-id' }, // Sắp hết hạn
    { id: 'doc-5', driver_id: 'driver-6', document_type: 'GPLX', document_number: '321654987', issue_date: '2020-12-30', expiry_date: '2025-12-30', file_url: 'https://mock-url.com/gplx6.jpg', company_id: 'mock-company-id' }, // Đã hết hạn
  ],
  bank_accounts: [
    { id: 'acc-1', name: 'Tiền mặt', account_number: 'CASH', type: 'Cash', bank_name: 'Tiền mặt tại quỹ', balance: 50000000, company_id: 'mock-company-id' },
    { id: 'acc-2', name: 'TK Công ty - VCB', account_number: '0011001234567', type: 'Bank', bank_name: 'Vietcombank', balance: 250000000, company_id: 'mock-company-id' },
    { id: 'acc-3', name: 'TK Công ty - ACB', account_number: '123456789', type: 'Bank', bank_name: 'ACB', balance: 120000000, company_id: 'mock-company-id' },
  ],
  transactions: [
    { id: 'txn-1', account_id: 'acc-2', type_id: 'tt-1', amount: 25000000, transaction_date: '2026-03-05', description: 'Thanh toán hóa đơn INV-2026-002', reference_id: 'inv-2', reference_type: 'INVOICE', company_id: 'mock-company-id' },
    { id: 'txn-2', account_id: 'acc-2', type_id: 'tt-1', amount: 5000000, transaction_date: '2026-03-02', description: 'Thanh toán một phần hóa đơn INV-2026-001', reference_id: 'inv-1', reference_type: 'INVOICE', company_id: 'mock-company-id' },
    { id: 'txn-3', account_id: 'acc-1', type_id: 'tt-2', amount: 4000000, transaction_date: '2026-03-05', description: 'Đổ dầu xe 51C-123.45', reference_id: 'fuel-1', reference_type: 'FUEL', company_id: 'mock-company-id' },
    { id: 'txn-4', account_id: 'acc-2', type_id: 'tt-2', amount: 6000000, transaction_date: '2026-03-10', description: 'Đổ dầu xe 51C-678.90', reference_id: 'fuel-2', reference_type: 'FUEL', company_id: 'mock-company-id' },
    { id: 'txn-5', account_id: 'acc-1', type_id: 'tt-3', amount: 2000000, transaction_date: '2026-03-10', description: 'Tạm ứng phí cầu đường cho Trần Thị B', reference_id: 'adv-1', reference_type: 'ADVANCE', company_id: 'mock-company-id' },
    { id: 'txn-6', account_id: 'acc-2', type_id: 'tt-1', amount: 12000000, transaction_date: '2026-02-22', description: 'Thanh toán hóa đơn INV-2026-005', reference_id: 'inv-5', reference_type: 'INVOICE', company_id: 'mock-company-id' },
    { id: 'txn-7', account_id: 'acc-2', type_id: 'tt-1', amount: 10000000, transaction_date: '2026-03-13', description: 'Thanh toán một phần hóa đơn INV-2026-006', reference_id: 'inv-6', reference_type: 'INVOICE', company_id: 'mock-company-id' },
    { id: 'txn-8', account_id: 'acc-1', type_id: 'tt-8', amount: 1500000, transaction_date: '2026-03-05', description: 'Tạm ứng dầu cho Nguyễn Văn A', reference_id: 'adv-2', reference_type: 'ADVANCE', company_id: 'mock-company-id' },
  ]
};

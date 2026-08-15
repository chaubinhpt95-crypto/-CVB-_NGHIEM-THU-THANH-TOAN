export type ActiveNavMenu = 
  | 'DASHBOARD'
  | 'CONTRACTS'
  | 'PAYMENTS'
  | 'PROJECTS_OVERVIEW'
  | 'BCH_LOGS';

export type ContractStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'DELAYED';

export type PaymentStatus = 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'PAID' | 'REJECTED';

export interface Milestone {
  stage: number; // 1 to 8
  title: string;
  shortName: string;
  plannedPercent: number;
  actualPercent: number;
  startDate: string;
  targetDate: string;
  completedDate?: string;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'INSPECTED_QC' | 'APPROVED_QS' | 'COMPLETED' | 'DELAYED';
  qcPassed: boolean;
  qsVerified: boolean;
  assignedInspector: string;
  notes?: string;
  deliverables?: string[];
}

export interface Contract {
  id: string;
  contractCode: string;
  name: string;
  projectName: string;
  contractor: string;
  contractorTaxId?: string;
  packageType: 'Xây thô & Kết cấu' | 'Hoàn thiện kiến trúc' | 'Cơ điện MEP' | 'Hạ tầng cảnh quan' | 'Cung cấp thiết bị' | 'Cọc & Tường vây';
  signedDate: string;
  startDate: string;
  endDate: string;
  originalValue: number; // in VND
  adjustedValue: number; // in VND
  paidAmount: number; // in VND
  advanceAmount: number; // Tạm ứng
  advanceDeducted: number; // Đã khấu trừ tạm ứng
  retentionRate: number; // % giữ lại bảo hành (thường 5%)
  progressPercent: number;
  currentStage: number; // 1 - 8
  status: ContractStatus;
  milestones: Milestone[];
  manager: string;
  phone: string;
  notes: string;
}

export interface PaymentRecord {
  id: string;
  paymentCode: string;
  contractId: string;
  contractCode: string;
  contractName: string;
  projectName: string;
  batchNumber: number;
  requestDate: string;
  approvedDate?: string;
  paidDate?: string;
  requestedAmount: number; // Giá trị nghiệm thu đề nghị
  approvedAmount: number; // Giá trị được duyệt
  advanceDeduction: number; // Khấu trừ tạm ứng đợt này
  retentionAmount: number; // Giữ lại bảo hành (5%)
  taxWithholding: number; // Khấu trừ thuế/khác
  actualPaidAmount: number; // Thực thanh toán chuyển khoản
  status: PaymentStatus;
  approver: string;
  invoiceNumber?: string;
  bankRef?: string;
  notes: string;
  milestoneStageRelated?: number;
}

export interface BchLog {
  id: string;
  timestamp: string;
  actor: string;
  role: 'Chỉ Huy Trưởng' | 'Kỹ Sư Trưởng QC' | 'Kỹ Sư QS' | 'Giám Sát Trưởng TVGS' | 'Ban QLDA Chủ Đầu Tư';
  actionType: 'MILESTONE_UPDATE' | 'PAYMENT_APPROVED' | 'INSPECTION_PASSED' | 'ISSUE_LOGGED' | 'CONTRACT_AMENDMENT';
  contractCode: string;
  contractName?: string;
  projectName: string;
  title: string;
  details: string;
  statusTag: 'Thành công' | 'Cảnh báo' | 'Chờ xử lý' | 'Quan trọng';
  weather?: string;
  manpowerCount?: number;
  attachmentsCount: number;
}

export interface ProjectInfo {
  id: string;
  name: string;
  code: string;
  investor: string;
  location: string;
  totalBudget: number;
  totalDisbursed: number;
  overallProgress: number;
  startDate: string;
  expectedEndDate: string;
  projectManager: string;
  totalPackages: number;
  description: string;
  bannerGradient: string;
  status: 'Đang triển khai' | 'Chuẩn bị nghiệm thu' | 'Đúng tiến độ' | 'Cần đẩy nhanh';
}

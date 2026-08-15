import React from 'react';
import {
  TrendingUp,
  DollarSign,
  FileCheck2,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  ShieldAlert,
  Percent,
  Layers,
  ChevronRight,
  BarChart3,
  Calendar,
  Building,
  UserCheck,
  Zap,
} from 'lucide-react';
import { Contract, PaymentRecord, BchLog, ActiveNavMenu } from '../types';
import { STANDARD_MILESTONE_DEFINITIONS } from '../data/sampleData';
import { formatCurrency, formatNumber, formatDate } from '../utils/formatters';

interface DashboardViewProps {
  contracts: Contract[];
  payments: PaymentRecord[];
  bchLogs: BchLog[];
  selectedProject: string;
  onSelectMenu: (menu: ActiveNavMenu) => void;
  onSelectContract: (contract: Contract) => void;
  onOpenAddPaymentModal: () => void;
  onOpenAddContractModal: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  contracts,
  payments,
  bchLogs,
  selectedProject,
  onSelectMenu,
  onSelectContract,
  onOpenAddPaymentModal,
  onOpenAddContractModal,
}) => {
  // Calculations
  const totalContractValue = contracts.reduce((sum, c) => sum + c.adjustedValue, 0);
  const totalPaidAmount = contracts.reduce((sum, c) => sum + c.paidAmount, 0);
  const totalAdvance = contracts.reduce((sum, c) => sum + c.advanceAmount, 0);
  const totalAdvanceDeducted = contracts.reduce((sum, c) => sum + c.advanceDeducted, 0);
  const remainingAdvance = Math.max(0, totalAdvance - totalAdvanceDeducted);
  const totalRetention = contracts.reduce((sum, c) => sum + (c.paidAmount * (c.retentionRate / 100)), 0);
  const avgProgress = contracts.length > 0
    ? Math.round(contracts.reduce((sum, c) => sum + c.progressPercent, 0) / contracts.length)
    : 0;
  const disbursementRate = totalContractValue > 0
    ? Math.round((totalPaidAmount / totalContractValue) * 100)
    : 0;

  const delayedContracts = contracts.filter((c) => c.status === 'DELAYED');
  const pendingPayments = payments.filter((p) => p.status === 'PENDING_APPROVAL');
  const inProgressContracts = contracts.filter((c) => c.status === 'IN_PROGRESS');

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner / Project Headline */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-blue-500/30 text-blue-200 border border-blue-400/30 tracking-wide uppercase">
                {selectedProject === 'ALL' ? 'TỔNG HỢP 5 ĐẠI DỰ ÁN TRỌNG ĐIỂM' : selectedProject}
              </span>
              <span className="flex items-center gap-1 text-[11px] text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-500/40">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Hệ Thống Đang Trực Tuyến
              </span>
            </div>
            <h1 className="text-xl md:text-2xl font-black tracking-tight text-white">
              Bảng Điều Hành Kiểm Soát QCQS & Dòng Tiền Hợp Đồng
            </h1>
            <p className="text-xs md:text-sm text-slate-300 mt-1 max-w-2xl font-medium">
              Theo dõi ma trận 8 mốc nghiệm thu kỹ thuật, kiểm toán khối lượng QS, giải ngân thực tế và cảnh báo đường găng tiến độ.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={onOpenAddPaymentModal}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/30 transition cursor-pointer flex items-center gap-1.5"
            >
              <DollarSign className="w-4 h-4" />
              <span>Duyệt Thanh Toán</span>
            </button>
            <button
              onClick={() => onSelectMenu('CONTRACTS')}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 active:scale-95 text-white font-bold text-xs rounded-xl border border-white/20 transition cursor-pointer flex items-center gap-1.5"
            >
              <span>Xem {contracts.length} Gói Thầu</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {/* KPI 1: Tổng Giá Trị HĐ */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#111a2e] border border-slate-200/90 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider">Tổng Giá Trị HĐ</span>
            <div className="p-1 rounded-lg bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400">
              <Layers className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white truncate">
            {formatCurrency(totalContractValue, true)}
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1 font-medium">
            <span>{contracts.length} gói thầu đang quản lý</span>
          </div>
        </div>

        {/* KPI 2: Đã Giải Ngân */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#111a2e] border border-slate-200/90 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider">Đã Giải Ngân</span>
            <div className="p-1 rounded-lg bg-emerald-50 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-base sm:text-lg font-black text-emerald-600 dark:text-emerald-400 truncate">
            {formatCurrency(totalPaidAmount, true)}
          </div>
          <div className="text-[10px] text-emerald-700 dark:text-emerald-400 mt-1 font-bold">
            Đạt {disbursementRate}% kế hoạch vốn
          </div>
        </div>

        {/* KPI 3: Tạm Ứng Còn Lại */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#111a2e] border border-slate-200/90 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider">Tạm Ứng Thu Hồi</span>
            <div className="p-1 rounded-lg bg-amber-50 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400">
              <Clock className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-base sm:text-lg font-black text-amber-600 dark:text-amber-400 truncate">
            {formatCurrency(remainingAdvance, true)}
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
            Đã thu hồi: {formatCurrency(totalAdvanceDeducted, true)}
          </div>
        </div>

        {/* KPI 4: Giữ Lại Bảo Hành */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#111a2e] border border-slate-200/90 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider">Giữ Bảo Hành 5%</span>
            <div className="p-1 rounded-lg bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400">
              <FileCheck2 className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-base sm:text-lg font-black text-indigo-600 dark:text-indigo-400 truncate">
            {formatCurrency(totalRetention, true)}
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
            Duy trì bảo lãnh quyết toán
          </div>
        </div>

        {/* KPI 5: Tiến Độ Kỹ Thuật */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#111a2e] border border-slate-200/90 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider">Tiến Độ Trung Bình</span>
            <div className="p-1 rounded-lg bg-sky-50 dark:bg-sky-900/40 text-sky-600 dark:text-sky-400">
              <Percent className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-base sm:text-lg font-black text-sky-600 dark:text-sky-400 truncate">
            {avgProgress}%
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
            <div
              className="bg-sky-500 h-full rounded-full transition-all"
              style={{ width: `${avgProgress}%` }}
            />
          </div>
        </div>

        {/* KPI 6: Cảnh Báo Chậm */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#111a2e] border border-slate-200/90 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider">Cảnh Báo Chậm</span>
            <div className="p-1 rounded-lg bg-rose-50 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400">
              <ShieldAlert className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-base sm:text-lg font-black text-rose-600 dark:text-rose-400 truncate">
            {delayedContracts.length} Gói
          </div>
          <div className="text-[10px] text-rose-600 dark:text-rose-400 mt-1 font-bold">
            {pendingPayments.length} đợt thanh toán chờ duyệt
          </div>
        </div>
      </div>

      {/* Main Section 1: Ma Trận 8 Mốc Tiến Độ Chuẩn QCQS Toàn Diện */}
      <div className="rounded-3xl bg-white dark:bg-[#111a2e] border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-sm md:text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <span className="p-1.5 rounded-xl bg-blue-600 text-white">
                <Layers className="w-4 h-4" />
              </span>
              Ma Trận Kiểm Soát 8 Mốc Tiến Độ & Nghiệm Thu QCQS
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Chuỗi mốc nghiệm thu kỹ thuật chuẩn: Từ ký HĐ, Khảo sát, Móng hầm, Thân, MEP, Chạy thử, Bàn giao đến Quyết toán.
            </p>
          </div>
          <button
            onClick={() => onSelectMenu('CONTRACTS')}
            className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 flex items-center gap-1 shrink-0"
          >
            <span>Quản lý chi tiết từng mốc</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Milestone Table Matrix */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/80 dark:bg-[#0c1324] text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <th className="py-3 px-3 font-bold rounded-l-xl">Hợp đồng / Gói thầu</th>
                <th className="py-3 px-2 font-bold text-center">Tiến độ</th>
                {STANDARD_MILESTONE_DEFINITIONS.map((m) => (
                  <th key={m.stage} className="py-3 px-2 font-bold text-center whitespace-nowrap min-w-[90px]">
                    <div className="text-[10.5px] font-extrabold text-slate-800 dark:text-slate-200">
                      Mốc {m.stage}
                    </div>
                    <div className="text-[9px] text-slate-500 dark:text-slate-400 font-normal truncate max-w-[90px]">
                      {m.shortName.split('. ')[1]}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {contracts.slice(0, 5).map((contract) => (
                <tr
                  key={contract.id}
                  onClick={() => onSelectContract(contract)}
                  className="hover:bg-blue-50/40 dark:hover:bg-[#16223b]/60 transition cursor-pointer"
                >
                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-900 dark:text-slate-100 line-clamp-1 max-w-xs">
                      {contract.name}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="font-mono text-[10px] text-blue-600 dark:text-blue-400 font-bold">
                        {contract.contractCode}
                      </span>
                      <span className="text-[10px] text-slate-400">•</span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-[150px]">
                        {contract.contractor}
                      </span>
                    </div>
                  </td>

                  <td className="py-3 px-2 text-center">
                    <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                      {contract.progressPercent}%
                    </span>
                    <div className="w-14 bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mx-auto mt-1 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          contract.status === 'DELAYED'
                            ? 'bg-rose-500'
                            : contract.progressPercent === 100
                            ? 'bg-emerald-500'
                            : 'bg-blue-600'
                        }`}
                        style={{ width: `${contract.progressPercent}%` }}
                      />
                    </div>
                  </td>

                  {contract.milestones.map((ms) => {
                    let badgeClass = 'bg-slate-100 text-slate-400 dark:bg-slate-800/80 dark:text-slate-500';
                    let label = 'Chưa';
                    let icon = null;

                    if (ms.status === 'COMPLETED') {
                      badgeClass = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 font-bold border border-emerald-200 dark:border-emerald-800';
                      label = 'Xong';
                      icon = <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />;
                    } else if (ms.status === 'IN_PROGRESS' || ms.status === 'INSPECTED_QC' || ms.status === 'APPROVED_QS') {
                      badgeClass = 'bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300 font-extrabold border border-blue-300 dark:border-blue-700 animate-pulse';
                      label = `${ms.actualPercent}%`;
                      icon = <Clock className="w-3 h-3 text-blue-600 dark:text-blue-400" />;
                    } else if (ms.status === 'DELAYED') {
                      badgeClass = 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 font-bold border border-rose-300';
                      label = 'Chậm';
                      icon = <AlertTriangle className="w-3 h-3 text-rose-600" />;
                    }

                    return (
                      <td key={ms.stage} className="py-3 px-1 text-center">
                        <div
                          className={`inline-flex items-center justify-center gap-1 px-2 py-1 rounded-lg text-[10px] ${badgeClass}`}
                          title={`${ms.title} (${ms.actualPercent}%) - ${ms.notes || ''}`}
                        >
                          {icon}
                          <span>{label}</span>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Row 2: Biểu đồ dòng tiền giải ngân & Danh sách phê duyệt ưu tiên */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Column 1 & 2: Biểu Đồ So Sánh Kế Hoạch vs Thực Tế Giải Ngân */}
        <div className="lg:col-span-2 rounded-3xl bg-white dark:bg-[#111a2e] border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
            <div>
              <h2 className="text-sm md:text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-indigo-600" />
                Cơ Cấu Giải Ngân Theo Từng Hợp Đồng Trọng Điểm
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                So sánh giá trị hợp đồng, số tiền đã chi trả thực tế và tỷ lệ thu hồi tạm ứng.
              </p>
            </div>
            <span className="text-[11px] font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg">
              Đơn vị: Tỷ VND
            </span>
          </div>

          {/* Graphical Bars */}
          <div className="space-y-4">
            {contracts.map((c) => {
              const contractValBillion = c.adjustedValue / 1_000_000_000;
              const paidBillion = c.paidAmount / 1_000_000_000;
              const percentPaid = Math.round((c.paidAmount / c.adjustedValue) * 100);

              return (
                <div key={c.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="font-bold text-slate-800 dark:text-slate-200 truncate max-w-[280px]">
                      {c.name}
                    </div>
                    <div className="flex items-center gap-3 shrink-0 font-mono text-[11.5px]">
                      <span className="text-slate-500 dark:text-slate-400">
                        Đã chi: <strong className="text-emerald-600 dark:text-emerald-400">{paidBillion.toFixed(1)} Tỷ</strong> / {contractValBillion.toFixed(1)} Tỷ
                      </span>
                      <span className="font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-1.5 py-0.2 rounded border border-blue-200 dark:border-blue-800">
                        {percentPaid}%
                      </span>
                    </div>
                  </div>

                  {/* Dual Bar Progress */}
                  <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex relative">
                    <div
                      className="bg-emerald-500 h-full rounded-full transition-all"
                      style={{ width: `${percentPaid}%` }}
                      title={`Đã giải ngân: ${percentPaid}%`}
                    />
                    <div
                      className="absolute right-2 top-0 text-[9px] font-bold text-slate-400 leading-3"
                    >
                      Mốc hiện tại: {c.currentStage}/8
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-emerald-500" />
                <span>Đã thực thanh toán</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-slate-200 dark:bg-slate-700" />
                <span>Dự toán chưa giải ngân</span>
              </div>
            </div>
            <button
              onClick={() => onSelectMenu('PAYMENTS')}
              className="font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Xem sổ chi tiết thanh toán →
            </button>
          </div>
        </div>

        {/* Column 3: Việc Cần Phê Duyệt Ngay & Nhật Ký Mới */}
        <div className="space-y-6">
          {/* Box 1: Đợt thanh toán chờ duyệt */}
          <div className="rounded-3xl bg-white dark:bg-[#111a2e] border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-3">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-amber-500 text-white">
                  <Clock className="w-3.5 h-3.5" />
                </span>
                <h3 className="font-extrabold text-xs md:text-sm text-slate-900 dark:text-white">
                  Chờ Phê Duyệt Thanh Toán
                </h3>
              </div>
              <span className="text-[10px] font-extrabold bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300 px-2 py-0.5 rounded-full">
                {pendingPayments.length} Hồ sơ
              </span>
            </div>

            <div className="space-y-2.5">
              {pendingPayments.length === 0 ? (
                <div className="text-center py-6 text-slate-400 text-xs">
                  Không có hồ sơ nào chờ phê duyệt.
                </div>
              ) : (
                pendingPayments.map((p) => (
                  <div
                    key={p.id}
                    className="p-3 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/50 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-extrabold text-amber-800 dark:text-amber-300">
                        {p.paymentCode}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {formatDate(p.requestDate)}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100 line-clamp-1">
                      {p.contractName}
                    </div>
                    <div className="flex items-center justify-between text-xs pt-1 border-t border-amber-200/60 dark:border-amber-900/40">
                      <span className="text-slate-500 dark:text-slate-400 text-[11px]">Đề nghị:</span>
                      <span className="font-black text-amber-700 dark:text-amber-400">
                        {formatCurrency(p.requestedAmount)}
                      </span>
                    </div>
                    <button
                      onClick={() => onSelectMenu('PAYMENTS')}
                      className="w-full py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold text-[11px] mt-1 transition cursor-pointer"
                    >
                      Thẩm tra & Phê duyệt QS
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Box 2: Nhật Ký Hiện Trường Ban Chỉ Huy Mới Nhất */}
          <div className="rounded-3xl bg-white dark:bg-[#111a2e] border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-3">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-blue-600 text-white">
                  <UserCheck className="w-3.5 h-3.5" />
                </span>
                <h3 className="font-extrabold text-xs md:text-sm text-slate-900 dark:text-white">
                  Nhật Ký Ban Chỉ Huy Live
                </h3>
              </div>
              <button
                onClick={() => onSelectMenu('BCH_LOGS')}
                className="text-[10.5px] font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                Xem tất cả
              </button>
            </div>

            <div className="space-y-2.5">
              {bchLogs.slice(0, 3).map((log) => (
                <div
                  key={log.id}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0c1424] border border-slate-200/70 dark:border-slate-800 text-xs"
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="font-bold text-slate-800 dark:text-slate-200 text-[11px] truncate">
                      {log.actor} ({log.role})
                    </span>
                    <span className="text-[9.5px] text-slate-400 shrink-0 font-mono">
                      {log.timestamp.split(' ')[1]}
                    </span>
                  </div>
                  <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {log.title}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

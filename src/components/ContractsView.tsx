import React, { useState } from 'react';
import {
  FileText,
  Search,
  Filter,
  Plus,
  ChevronRight,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Layers,
  DollarSign,
  Building,
  HardHat,
  Phone,
  ArrowUpDown,
  Download,
  Eye,
  Edit,
  ShieldCheck,
  Award,
} from 'lucide-react';
import { Contract, ActiveNavMenu, Milestone } from '../types';
import { STANDARD_MILESTONE_DEFINITIONS } from '../data/sampleData';
import { formatCurrency, formatDate } from '../utils/formatters';

interface ContractsViewProps {
  contracts: Contract[];
  selectedProject: string;
  onSelectContract: (contract: Contract) => void;
  onOpenAddContractModal: () => void;
  onOpenAddPaymentForContract: (contract: Contract) => void;
  onUpdateMilestoneStatus: (contractId: string, stage: number, status: Milestone['status'], percent: number) => void;
}

export const ContractsView: React.FC<ContractsViewProps> = ({
  contracts,
  selectedProject,
  onSelectContract,
  onOpenAddContractModal,
  onOpenAddPaymentForContract,
  onUpdateMilestoneStatus,
}) => {
  const [filterType, setFilterType] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [activeStageFilter, setActiveStageFilter] = useState<number | 'ALL'>('ALL');

  // Filtered contracts
  const filteredContracts = contracts.filter((c) => {
    const matchesProject = selectedProject === 'ALL' || c.projectName === selectedProject;
    const matchesType = filterType === 'ALL' || c.packageType === filterType;
    const matchesStatus = filterStatus === 'ALL' || c.status === filterStatus;
    const matchesStage = activeStageFilter === 'ALL' || c.currentStage === activeStageFilter;
    const matchesSearch =
      searchTerm === '' ||
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.contractCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.contractor.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesProject && matchesType && matchesStatus && matchesStage && matchesSearch;
  });

  const exportToCSV = () => {
    const headers = [
      'Mã Hợp Đồng',
      'Tên Gói Thầu',
      'Dự Án',
      'Nhà Thầu',
      'Loại Gói',
      'Giá Trị HĐ (VND)',
      'Đã Thanh Toán (VND)',
      'Tạm Ứng (VND)',
      'Mốc Hiện Tại',
      'Tiến Độ %',
      'Trạng Thái',
    ];

    const rows = filteredContracts.map((c) => [
      `"${c.contractCode}"`,
      `"${c.name}"`,
      `"${c.projectName}"`,
      `"${c.contractor}"`,
      `"${c.packageType}"`,
      c.adjustedValue,
      c.paidAmount,
      c.advanceAmount,
      `Mốc ${c.currentStage}`,
      `${c.progressPercent}%`,
      c.status,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Bao_Cao_Hop_Dong_QCQS_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header & Summary Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-[#111a2e] p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-blue-600 text-white shadow-xs">
              <FileText className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-lg md:text-xl font-black text-slate-900 dark:text-white">
                Quản Lý Hợp Đồng & Tiến Độ 8 Mốc QCQS
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Kiểm soát từng mốc chất lượng kỹ thuật, nghiệm thu giai đoạn và giải ngân theo thực tế thi công.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={exportToCSV}
            className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
            title="Xuất bảng kê hợp đồng ra CSV/Excel"
          >
            <Download className="w-4 h-4" />
            <span>Xuất Excel</span>
          </button>
          <button
            onClick={onOpenAddContractModal}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-600/30 transition flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm Hợp Đồng Mới</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-[#111a2e] p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm mã gói, tên hợp đồng, nhà thầu..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-200 placeholder:text-slate-400"
            />
          </div>

          {/* Package Type Filter */}
          <div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-200 cursor-pointer font-medium"
            >
              <option value="ALL">Tất cả loại gói thầu</option>
              <option value="Xây thô & Kết cấu">Xây thô & Kết cấu</option>
              <option value="Hoàn thiện kiến trúc">Hoàn thiện kiến trúc</option>
              <option value="Cơ điện MEP">Cơ điện MEP</option>
              <option value="Cọc & Tường vây">Cọc & Tường vây</option>
              <option value="Cung cấp thiết bị">Cung cấp thiết bị</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-200 cursor-pointer font-medium"
            >
              <option value="ALL">Tất cả trạng thái tiến độ</option>
              <option value="IN_PROGRESS">Đang thi công (Bình thường)</option>
              <option value="COMPLETED">Đã hoàn thành & Nghiệm thu</option>
              <option value="DELAYED">Chậm tiến độ (Cần cảnh báo)</option>
              <option value="PENDING">Chuẩn bị khởi công</option>
            </select>
          </div>

          {/* Stage Filter */}
          <div>
            <select
              value={activeStageFilter}
              onChange={(e) => setActiveStageFilter(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))}
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-200 cursor-pointer font-medium"
            >
              <option value="ALL">Tất cả các mốc (1 - 8)</option>
              {STANDARD_MILESTONE_DEFINITIONS.map((m) => (
                <option key={m.stage} value={m.stage}>
                  Mốc {m.stage}: {m.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Filter Badges for 8 Milestones */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar text-[11px]">
          <span className="text-slate-400 font-bold shrink-0 mr-1">Lọc nhanh mốc:</span>
          <button
            onClick={() => setActiveStageFilter('ALL')}
            className={`px-2.5 py-1 rounded-lg font-bold shrink-0 transition cursor-pointer ${
              activeStageFilter === 'ALL'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
            }`}
          >
            Tất cả
          </button>
          {STANDARD_MILESTONE_DEFINITIONS.map((m) => (
            <button
              key={m.stage}
              onClick={() => setActiveStageFilter(m.stage)}
              className={`px-2.5 py-1 rounded-lg font-semibold shrink-0 transition cursor-pointer whitespace-nowrap ${
                activeStageFilter === m.stage
                  ? 'bg-blue-600 text-white font-bold'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {m.shortName}
            </button>
          ))}
        </div>
      </div>

      {/* Contracts List Cards */}
      <div className="space-y-4">
        {filteredContracts.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-[#111a2e] rounded-3xl border border-slate-200 dark:border-slate-800 p-8">
            <FileText className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
              Không tìm thấy hợp đồng nào phù hợp
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Thử thay đổi bộ lọc tìm kiếm hoặc thêm hợp đồng mới cho dự án.
            </p>
          </div>
        ) : (
          filteredContracts.map((contract) => {
            const currentMs = contract.milestones.find((m) => m.stage === contract.currentStage);
            const percentPaid = Math.round((contract.paidAmount / contract.adjustedValue) * 100);

            return (
              <div
                key={contract.id}
                className="bg-white dark:bg-[#111a2e] rounded-3xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs hover:border-blue-300 dark:hover:border-blue-700 transition duration-200 space-y-4"
              >
                {/* Contract Card Header */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-black px-2.5 py-0.5 rounded-lg bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-700/60">
                        {contract.contractCode}
                      </span>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {contract.packageType}
                      </span>
                      {contract.status === 'COMPLETED' ? (
                        <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300">
                          Đã Hoàn Thành
                        </span>
                      ) : contract.status === 'DELAYED' ? (
                        <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-lg bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-300 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          Chậm Tiến Độ
                        </span>
                      ) : (
                        <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 border border-blue-200">
                          Đang Thi Công
                        </span>
                      )}
                    </div>

                    <h2
                      onClick={() => onSelectContract(contract)}
                      className="text-sm sm:text-base font-black text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer"
                    >
                      {contract.name}
                    </h2>
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                        <Building className="w-3.5 h-3.5 text-slate-400" />
                        {contract.projectName}
                      </span>
                      <span>•</span>
                      <span className="text-blue-600 dark:text-blue-400 font-bold">
                        Nhà thầu: {contract.contractor}
                      </span>
                      <span>•</span>
                      <span className="text-slate-500 flex items-center gap-1">
                        <Phone className="w-3 h-3" /> {contract.phone} ({contract.manager})
                      </span>
                    </div>
                  </div>

                  {/* Financial Quick Metrics */}
                  <div className="flex items-center gap-4 bg-slate-50 dark:bg-[#0c1424] p-3 rounded-2xl border border-slate-200/70 dark:border-slate-800/80 shrink-0">
                    <div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase">Giá Trị Hợp Đồng</div>
                      <div className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                        {formatCurrency(contract.adjustedValue)}
                      </div>
                    </div>
                    <div className="h-8 w-px bg-slate-200 dark:bg-slate-700" />
                    <div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase">Đã Thanh Toán</div>
                      <div className="text-xs sm:text-sm font-black text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(contract.paidAmount)} ({percentPaid}%)
                      </div>
                    </div>
                  </div>
                </div>

                {/* Interactive 8-Milestone Progress Stepper */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <div className="font-extrabold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-blue-600" />
                      <span>Tiến độ 8 mốc kỹ thuật & nghiệm thu:</span>
                      <span className="text-blue-600 dark:text-blue-400 font-bold">
                        Đang ở Mốc {contract.currentStage}/8 ({currentMs?.title})
                      </span>
                    </div>
                    <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                      Tổng tiến độ: <strong>{contract.progressPercent}%</strong>
                    </span>
                  </div>

                  {/* 8-Step Timeline Buttons */}
                  <div className="grid grid-cols-4 lg:grid-cols-8 gap-1.5">
                    {contract.milestones.map((ms) => {
                      const isPast = ms.stage < contract.currentStage || ms.status === 'COMPLETED';
                      const isCurrent = ms.stage === contract.currentStage && ms.status !== 'COMPLETED';

                      let stepBg = 'bg-slate-50 dark:bg-[#0c1424] text-slate-400 border-slate-200 dark:border-slate-800';
                      if (isPast) {
                        stepBg = 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800 font-bold';
                      } else if (isCurrent) {
                        stepBg = 'bg-blue-600 text-white border-blue-500 font-black shadow-sm shadow-blue-500/30';
                      }

                      return (
                        <div
                          key={ms.stage}
                          className={`p-2 rounded-xl border text-[10.5px] transition flex flex-col justify-between ${stepBg}`}
                          title={`${ms.title} - ${ms.notes || ''}`}
                        >
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <span className="font-mono font-black">
                              0{ms.stage}
                            </span>
                            {isPast ? (
                              <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                            ) : isCurrent ? (
                              <Clock className="w-3 h-3 text-white animate-spin" />
                            ) : null}
                          </div>
                          <div className="font-semibold truncate text-[10px] leading-tight">
                            {ms.shortName.split('. ')[1]}
                          </div>
                          <div className="text-[9px] font-mono mt-1 opacity-90">
                            {isPast ? '100%' : isCurrent ? `${ms.actualPercent}%` : '0%'}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 text-xs">
                  <div className="text-slate-500 dark:text-slate-400 text-[11px]">
                    Kỳ hạn thi công: <span className="font-semibold text-slate-700 dark:text-slate-300">{formatDate(contract.startDate)} → {formatDate(contract.endDate)}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onOpenAddPaymentForContract(contract)}
                      className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900 text-emerald-700 dark:text-emerald-300 font-bold text-xs border border-emerald-200 dark:border-emerald-800 transition flex items-center gap-1 cursor-pointer"
                    >
                      <DollarSign className="w-3.5 h-3.5" />
                      <span>Lập Thanh Toán</span>
                    </button>

                    <button
                      onClick={() => onSelectContract(contract)}
                      className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Chi tiết 8 Mốc & QC</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

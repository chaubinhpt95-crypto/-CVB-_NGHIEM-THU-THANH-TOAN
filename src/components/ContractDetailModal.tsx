import React, { useState } from 'react';
import {
  X,
  Building,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileCheck2,
  Layers,
  DollarSign,
  Phone,
  ShieldCheck,
  UserCheck,
  Calendar,
  Save,
  Plus,
} from 'lucide-react';
import { Contract, Milestone, PaymentRecord } from '../types';
import { formatCurrency, formatDate } from '../utils/formatters';

interface ContractDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  contract: Contract | null;
  payments: PaymentRecord[];
  onUpdateContract: (updatedContract: Contract) => void;
  onOpenAddPaymentForContract: (contract: Contract) => void;
}

export const ContractDetailModal: React.FC<ContractDetailModalProps> = ({
  isOpen,
  onClose,
  contract,
  payments,
  onUpdateContract,
  onOpenAddPaymentForContract,
}) => {
  if (!isOpen || !contract) return null;

  const [activeTab, setActiveTab] = useState<'MILESTONES' | 'PAYMENTS' | 'INFO'>('MILESTONES');
  const [currentContract, setCurrentContract] = useState<Contract>(contract);

  const contractPayments = payments.filter((p) => p.contractId === contract.id || p.contractCode === contract.contractCode);

  const handleToggleMilestoneQC = (stage: number) => {
    const updatedMilestones = currentContract.milestones.map((m) => {
      if (m.stage === stage) {
        const nextQc = !m.qcPassed;
        return {
          ...m,
          qcPassed: nextQc,
          status: (nextQc && m.qsVerified ? 'COMPLETED' : nextQc ? 'INSPECTED_QC' : 'IN_PROGRESS') as Milestone['status'],
          actualPercent: nextQc ? (m.qsVerified ? 100 : Math.max(m.actualPercent, 80)) : 50,
        };
      }
      return m;
    });

    const newCurrentStage = updatedMilestones.reduce((curr, m) => {
      if (m.status === 'COMPLETED' && m.stage >= curr) return Math.min(8, m.stage + 1);
      return curr;
    }, currentContract.currentStage);

    const updated = {
      ...currentContract,
      milestones: updatedMilestones,
      currentStage: newCurrentStage,
    };
    setCurrentContract(updated);
    onUpdateContract(updated);
  };

  const handleToggleMilestoneQS = (stage: number) => {
    const updatedMilestones = currentContract.milestones.map((m) => {
      if (m.stage === stage) {
        const nextQs = !m.qsVerified;
        return {
          ...m,
          qsVerified: nextQs,
          status: (m.qcPassed && nextQs ? 'COMPLETED' : nextQs ? 'APPROVED_QS' : 'IN_PROGRESS') as Milestone['status'],
          actualPercent: nextQs ? (m.qcPassed ? 100 : Math.max(m.actualPercent, 90)) : 60,
        };
      }
      return m;
    });

    const newCurrentStage = updatedMilestones.reduce((curr, m) => {
      if (m.status === 'COMPLETED' && m.stage >= curr) return Math.min(8, m.stage + 1);
      return curr;
    }, currentContract.currentStage);

    const updated = {
      ...currentContract,
      milestones: updatedMilestones,
      currentStage: newCurrentStage,
    };
    setCurrentContract(updated);
    onUpdateContract(updated);
  };

  const handleSaveNotes = () => {
    onUpdateContract(currentContract);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#111a2e] w-full max-w-4xl rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-black px-2.5 py-0.5 rounded-lg bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-300">
                {currentContract.contractCode}
              </span>
              <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                {currentContract.packageType}
              </span>
              <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                Mốc {currentContract.currentStage}/8
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
              {currentContract.name}
            </h2>
            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
              <span>{currentContract.projectName}</span>
              <span>•</span>
              <span className="text-blue-600 dark:text-blue-400 font-bold">
                {currentContract.contractor}
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 flex items-center justify-center font-bold text-sm cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
          <button
            onClick={() => setActiveTab('MILESTONES')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'MILESTONES'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Tiến Độ 8 Mốc & Nghiệm Thu QC</span>
          </button>
          <button
            onClick={() => setActiveTab('PAYMENTS')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'PAYMENTS'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            <span>Lịch Sử Giải Ngân ({contractPayments.length} đợt)</span>
          </button>
          <button
            onClick={() => setActiveTab('INFO')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'INFO'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Building className="w-3.5 h-3.5" />
            <span>Thông Tin Hợp Đồng</span>
          </button>
        </div>

        {/* TAB 1: 8 MILESTONES MANAGEMENT */}
        {activeTab === 'MILESTONES' && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between bg-slate-50 dark:bg-[#0c1424] p-3 rounded-2xl border border-slate-200/80 dark:border-slate-800">
              <span className="text-slate-600 dark:text-slate-400 font-bold">
                Bấm nút ký duyệt để cập nhật tình trạng QC Passed / QS Verified cho từng mốc:
              </span>
              <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                Tiến độ: {currentContract.progressPercent}%
              </span>
            </div>

            <div className="space-y-3">
              {currentContract.milestones.map((ms) => {
                const isCurrent = ms.stage === currentContract.currentStage;
                return (
                  <div
                    key={ms.stage}
                    className={`p-3.5 rounded-2xl border transition ${
                      ms.status === 'COMPLETED'
                        ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800'
                        : isCurrent
                        ? 'bg-blue-50/50 dark:bg-blue-950/30 border-blue-400 dark:border-blue-700 shadow-xs'
                        : 'bg-slate-50/60 dark:bg-[#0c1424] border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-7 h-7 rounded-xl font-mono font-black text-xs flex items-center justify-center shrink-0 ${
                            ms.status === 'COMPLETED'
                              ? 'bg-emerald-600 text-white'
                              : isCurrent
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          0{ms.stage}
                        </span>
                        <div>
                          <div className="font-extrabold text-slate-900 dark:text-white text-xs">
                            {ms.title}
                          </div>
                          <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                            Người giám sát: {ms.assignedInspector}
                          </div>
                        </div>
                      </div>

                      {/* Approval Toggles */}
                      <div className="flex items-center gap-2 shrink-0">
                        {/* QC Passed Button */}
                        <button
                          type="button"
                          onClick={() => handleToggleMilestoneQC(ms.stage)}
                          className={`px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1 transition cursor-pointer border ${
                            ms.qcPassed
                              ? 'bg-emerald-600 text-white border-emerald-500 shadow-xs'
                              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:border-emerald-400'
                          }`}
                          title="Xác nhận kiểm tra kỹ thuật đạt tiêu chuẩn QC"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>{ms.qcPassed ? 'QC: ĐÃ ĐẠT' : 'Duyệt QC'}</span>
                        </button>

                        {/* QS Verified Button */}
                        <button
                          type="button"
                          onClick={() => handleToggleMilestoneQS(ms.stage)}
                          className={`px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1 transition cursor-pointer border ${
                            ms.qsVerified
                              ? 'bg-blue-600 text-white border-blue-500 shadow-xs'
                              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:border-blue-400'
                          }`}
                          title="Xác nhận thẩm tra khối lượng QS hoàn thành"
                        >
                          <FileCheck2 className="w-3.5 h-3.5" />
                          <span>{ms.qsVerified ? 'QS: ĐÃ XÁC NHẬN' : 'Xác nhận QS'}</span>
                        </button>
                      </div>
                    </div>

                    {ms.notes && (
                      <div className="mt-2 text-[11px] text-slate-600 dark:text-slate-300 bg-white/70 dark:bg-[#111a2e]/80 p-2 rounded-xl border border-slate-200/50 dark:border-slate-700/60">
                        {ms.notes}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: PAYMENTS LIST */}
        {activeTab === 'PAYMENTS' && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between pb-2">
              <div>
                <span className="font-bold text-slate-700 dark:text-slate-300">
                  Tổng giá trị đã giải ngân:{' '}
                  <strong className="text-emerald-600 dark:text-emerald-400">
                    {formatCurrency(currentContract.paidAmount)}
                  </strong>{' '}
                  / {formatCurrency(currentContract.adjustedValue)}
                </span>
              </div>
              <button
                onClick={() => {
                  onClose();
                  onOpenAddPaymentForContract(currentContract);
                }}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Lập Đề Nghị Đợt Mới</span>
              </button>
            </div>

            <div className="space-y-2">
              {contractPayments.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                  Chưa có đợt thanh toán nào được ghi nhận cho gói thầu này.
                </div>
              ) : (
                contractPayments.map((p) => (
                  <div
                    key={p.id}
                    className="p-3 rounded-2xl bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-blue-600 dark:text-blue-400">
                          {p.paymentCode}
                        </span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          Đợt {p.batchNumber}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          ({formatDate(p.requestDate)})
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Nghiệm thu: {formatCurrency(p.requestedAmount)} • Khấu trừ tạm ứng: -{formatCurrency(p.advanceDeduction)}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="font-mono font-black text-emerald-600 dark:text-emerald-400 text-sm">
                        {formatCurrency(p.actualPaidAmount)}
                      </div>
                      <span className="text-[10px] font-bold text-slate-500">
                        {p.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 3: CONTRACT INFORMATION */}
        {activeTab === 'INFO' && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-[#0c1424] p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-slate-400 font-bold block">Chỉ huy trưởng:</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {currentContract.manager}
                </span>
              </div>
              <div>
                <span className="text-slate-400 font-bold block">Hotline hiện trường:</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {currentContract.phone}
                </span>
              </div>
              <div>
                <span className="text-slate-400 font-bold block">Ngày ký & khởi công:</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {formatDate(currentContract.startDate)}
                </span>
              </div>
              <div>
                <span className="text-slate-400 font-bold block">Thời hạn hoàn thành:</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {formatDate(currentContract.endDate)}
                </span>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Ghi chú điều hành / Kiến nghị QCQS
              </label>
              <textarea
                rows={3}
                value={currentContract.notes}
                onChange={(e) => setCurrentContract({ ...currentContract, notes: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-200"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={handleSaveNotes}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Lưu Ghi Chú</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

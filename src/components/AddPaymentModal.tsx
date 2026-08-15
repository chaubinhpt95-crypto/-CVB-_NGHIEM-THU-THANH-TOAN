import React, { useState } from 'react';
import { Plus, X, DollarSign, CreditCard, Calculator, FileCheck } from 'lucide-react';
import { Contract, PaymentRecord } from '../types';
import { formatCurrency } from '../utils/formatters';

interface AddPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  contracts: Contract[];
  onAddPayment: (payment: PaymentRecord) => void;
  selectedContract?: Contract | null;
}

export const AddPaymentModal: React.FC<AddPaymentModalProps> = ({
  isOpen,
  onClose,
  contracts,
  onAddPayment,
  selectedContract,
}) => {
  const defaultContractId = selectedContract ? selectedContract.id : (contracts[0]?.id || '');
  const [contractId, setContractId] = useState<string>(defaultContractId);
  const activeContract = contracts.find((c) => c.id === contractId) || selectedContract || contracts[0];

  const [batchNumber, setBatchNumber] = useState<number>(5);
  const [requestedAmountBillion, setRequestedAmountBillion] = useState<number>(35); // 35 Tỷ VND
  const [advanceDeductionPercent, setAdvanceDeductionPercent] = useState<number>(20); // 20%
  const [retentionPercent, setRetentionPercent] = useState<number>(5); // 5%
  const [requestDate, setRequestDate] = useState(new Date().toISOString().split('T')[0]);
  const [invoiceNumber, setInvoiceNumber] = useState(`HD-${Math.floor(100000 + Math.random() * 900000)}`);
  const [notes, setNotes] = useState('');

  if (!isOpen || !activeContract) return null;

  const requestedAmount = requestedAmountBillion * 1_000_000_000;
  const advanceDeduction = requestedAmount * (advanceDeductionPercent / 100);
  const retentionAmount = requestedAmount * (retentionPercent / 100);
  const actualPaidAmount = Math.max(0, requestedAmount - advanceDeduction - retentionAmount);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const paymentCode = `TT-${activeContract.contractCode.split('/')[0].replace('HĐ-', '')}-D0${batchNumber}`;

    const newPayment: PaymentRecord = {
      id: `pay-${Date.now()}`,
      paymentCode,
      contractId: activeContract.id,
      contractCode: activeContract.contractCode,
      contractName: activeContract.name,
      projectName: activeContract.projectName,
      batchNumber,
      requestDate,
      requestedAmount,
      approvedAmount: requestedAmount,
      advanceDeduction,
      retentionAmount,
      taxWithholding: 0,
      actualPaidAmount,
      status: 'PENDING_APPROVAL',
      approver: 'Ban Giám Đốc QLDA & Kỹ Sư QS',
      invoiceNumber,
      notes: notes || `Đề nghị thanh toán Đợt ${batchNumber} cho khối lượng nghiệm thu hoàn thành.`,
      milestoneStageRelated: activeContract.currentStage,
    };

    onAddPayment(newPayment);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#111a2e] w-full max-w-2xl rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-600 text-white">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                Lập Đề Nghị Thanh Toán Đợt (IPC)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tự động tính toán khấu trừ tạm ứng, giữ bảo hành và số tiền thực thanh toán.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 flex items-center justify-center font-bold text-sm cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Select contract */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Chọn Hợp Đồng / Gói Thầu Áp Dụng *
            </label>
            <select
              value={activeContract.id}
              onChange={(e) => setContractId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl font-bold focus:ring-2 focus:ring-emerald-500 text-slate-800 dark:text-slate-200"
            >
              {contracts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.contractCode} - {c.name} ({c.projectName})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Thanh Toán Đợt Số *
              </label>
              <input
                type="number"
                min="1"
                required
                value={batchNumber}
                onChange={(e) => setBatchNumber(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold focus:ring-2 focus:ring-emerald-500 text-slate-800 dark:text-slate-200"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Ngày Lập Đề Nghị
              </label>
              <input
                type="date"
                value={requestDate}
                onChange={(e) => setRequestDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 text-slate-800 dark:text-slate-200 font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Số Hóa Đơn GTGT
              </label>
              <input
                type="text"
                placeholder="VD: HD-003891"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold focus:ring-2 focus:ring-emerald-500 text-slate-800 dark:text-slate-200"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Giá Trị Nghiệm Thu (Tỷ VND) *
              </label>
              <input
                type="number"
                min="0.1"
                step="0.1"
                required
                value={requestedAmountBillion}
                onChange={(e) => setRequestedAmountBillion(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold focus:ring-2 focus:ring-emerald-500 text-slate-800 dark:text-slate-200"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Khấu Trừ Tạm Ứng (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={advanceDeductionPercent}
                onChange={(e) => setAdvanceDeductionPercent(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold focus:ring-2 focus:ring-emerald-500 text-slate-800 dark:text-slate-200"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Giữ Bảo Hành (%)
              </label>
              <input
                type="number"
                min="0"
                max="10"
                value={retentionPercent}
                onChange={(e) => setRetentionPercent(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold focus:ring-2 focus:ring-emerald-500 text-slate-800 dark:text-slate-200"
              />
            </div>
          </div>

          {/* Auto Calculation Preview Box */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-bold">
              <Calculator className="w-4 h-4 text-emerald-600" />
              <span>Bảng Tính Quyết Toán Tạm Tính Đợt Này:</span>
            </div>

            <div className="space-y-1.5 pt-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Giá trị nghiệm thu đề nghị:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {formatCurrency(requestedAmount)}
                </span>
              </div>
              <div className="flex justify-between text-amber-600">
                <span>Khấu trừ hoàn trả tạm ứng ({advanceDeductionPercent}%):</span>
                <span className="font-mono font-bold">
                  -{formatCurrency(advanceDeduction)}
                </span>
              </div>
              <div className="flex justify-between text-indigo-600">
                <span>Giữ lại bảo hành chất lượng ({retentionPercent}%):</span>
                <span className="font-mono font-bold">
                  -{formatCurrency(retentionAmount)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700 font-black text-sm text-emerald-600 dark:text-emerald-400">
                <span>THỰC THANH TOÁN CHUYỂN KHOẢN (NET):</span>
                <span className="font-mono">
                  {formatCurrency(actualPaidAmount)}
                </span>
              </div>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Ghi Chú Khối Lượng Nghiệm Thu
            </label>
            <textarea
              rows={2}
              placeholder="VD: Nghiệm thu khối lượng bê tông dầm sàn tầng 32-35 và hoàn thiện xây thô..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 text-slate-800 dark:text-slate-200"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold rounded-xl transition cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md shadow-emerald-600/30 transition cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Tạo Hồ Sơ Thanh Toán</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import {
  CreditCard,
  Search,
  Plus,
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
  Download,
  FileCheck,
  Building,
  DollarSign,
  Printer,
  ChevronDown,
  ArrowUpRight,
  ShieldCheck,
} from 'lucide-react';
import { PaymentRecord, Contract } from '../types';
import { formatCurrency, formatDate } from '../utils/formatters';

interface PaymentsViewProps {
  payments: PaymentRecord[];
  contracts: Contract[];
  selectedProject: string;
  onOpenAddPaymentModal: () => void;
  onApprovePayment: (paymentId: string) => void;
  onMarkAsPaid: (paymentId: string) => void;
}

export const PaymentsView: React.FC<PaymentsViewProps> = ({
  payments,
  contracts,
  selectedProject,
  onOpenAddPaymentModal,
  onApprovePayment,
  onMarkAsPaid,
}) => {
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedPaymentForCert, setSelectedPaymentForCert] = useState<PaymentRecord | null>(null);

  const filteredPayments = payments.filter((p) => {
    const matchesProject = selectedProject === 'ALL' || p.projectName === selectedProject;
    const matchesStatus = filterStatus === 'ALL' || p.status === filterStatus;
    const matchesSearch =
      searchTerm === '' ||
      p.paymentCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.contractName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.contractCode.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesProject && matchesStatus && matchesSearch;
  });

  const totalPaid = payments
    .filter((p) => p.status === 'PAID')
    .reduce((sum, p) => sum + p.actualPaidAmount, 0);

  const totalPending = payments
    .filter((p) => p.status === 'PENDING_APPROVAL' || p.status === 'APPROVED')
    .reduce((sum, p) => sum + p.requestedAmount, 0);

  const totalAdvanceDeductions = payments.reduce((sum, p) => sum + p.advanceDeduction, 0);
  const totalRetentions = payments.reduce((sum, p) => sum + p.retentionAmount, 0);

  const exportPaymentsCSV = () => {
    const headers = [
      'Mã Đợt',
      'Mã Hợp Đồng',
      'Tên Gói Thầu',
      'Dự Án',
      'Đợt Số',
      'Ngày Đề Nghị',
      'Giá Trị Nghiệm Thu (VND)',
      'Giá Trị Được Duyệt (VND)',
      'Khấu Trừ Tạm Ứng (VND)',
      'Giữ Bảo Hành 5% (VND)',
      'Thực Thanh Toán (VND)',
      'Số Hóa Đơn',
      'Trạng Thái',
    ];

    const rows = filteredPayments.map((p) => [
      `"${p.paymentCode}"`,
      `"${p.contractCode}"`,
      `"${p.contractName}"`,
      `"${p.projectName}"`,
      p.batchNumber,
      p.requestDate,
      p.requestedAmount,
      p.approvedAmount,
      p.advanceDeduction,
      p.retentionAmount,
      p.actualPaidAmount,
      `"${p.invoiceNumber || '---'}"`,
      p.status,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `So_Theo_Doi_Thanh_Toan_QCQS_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-[#111a2e] p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-600 text-white shadow-xs">
              <CreditCard className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-lg md:text-xl font-black text-slate-900 dark:text-white">
                Quản Lý Hồ Sơ Thanh Toán & Giải Ngân Đợt
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Kiểm soát chứng từ đề nghị thanh toán A-B, khấu trừ tạm ứng, giữ bảo hành và giải ngân kho bạc/ngân hàng.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={exportPaymentsCSV}
            className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Xuất Báo Cáo</span>
          </button>
          <button
            onClick={onOpenAddPaymentModal}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/30 transition flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tạo Đề Nghị Thanh Toán</span>
          </button>
        </div>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-[#111a2e] border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Tổng Thực Chi Đã Chuyển Khoản
          </div>
          <div className="text-lg font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {formatCurrency(totalPaid)}
          </div>
          <div className="text-[10.5px] text-slate-400 mt-1">
            Đã có lệnh chi ngân hàng hợp lệ
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#111a2e] border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Đang Chờ Thẩm Tra & Phê Duyệt
          </div>
          <div className="text-lg font-black text-amber-600 dark:text-amber-400 mt-1">
            {formatCurrency(totalPending)}
          </div>
          <div className="text-[10.5px] text-amber-600 mt-1 font-semibold">
            {payments.filter((p) => p.status === 'PENDING_APPROVAL').length} đợt chờ ký duyệt
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#111a2e] border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Tổng Tạm Ứng Đã Khấu Trừ
          </div>
          <div className="text-lg font-black text-blue-600 dark:text-blue-400 mt-1">
            {formatCurrency(totalAdvanceDeductions)}
          </div>
          <div className="text-[10.5px] text-slate-400 mt-1">
            Thu hồi theo tỷ lệ hợp đồng
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#111a2e] border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Tổng Tiền Giữ Bảo Hành (5%)
          </div>
          <div className="text-lg font-black text-indigo-600 dark:text-indigo-400 mt-1">
            {formatCurrency(totalRetentions)}
          </div>
          <div className="text-[10.5px] text-slate-400 mt-1">
            Chờ nghiệm thu hết thời hạn bảo hành
          </div>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="bg-white dark:bg-[#111a2e] p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm theo mã đợt thanh toán, hợp đồng, dự án..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 dark:text-slate-200 placeholder:text-slate-400"
          />
        </div>

        <div className="w-full sm:w-60">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 dark:text-slate-200 cursor-pointer font-medium"
          >
            <option value="ALL">Tất cả trạng thái chứng từ</option>
            <option value="PENDING_APPROVAL">Chờ Phê Duyệt</option>
            <option value="APPROVED">Đã Duyệt (Chờ Chuyển Tiền)</option>
            <option value="PAID">Đã Thanh Toán (Có Ủy Nhiệm Chi)</option>
            <option value="DRAFT">Bản Thảo / Dự Thảo</option>
          </select>
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white dark:bg-[#111a2e] rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-[#0c1324] text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <th className="py-3.5 px-4 font-bold">Mã Đợt & Ngày</th>
                <th className="py-3.5 px-4 font-bold">Hợp Đồng / Gói Thầu</th>
                <th className="py-3.5 px-3 font-bold text-right">Giá Trị Nghiệm Thu</th>
                <th className="py-3.5 px-3 font-bold text-right">Khấu Trừ Tạm Ứng</th>
                <th className="py-3.5 px-3 font-bold text-right">Giữ Bảo Hành (5%)</th>
                <th className="py-3.5 px-4 font-bold text-right">Thực Thanh Toán</th>
                <th className="py-3.5 px-3 font-bold text-center">Trạng Thái</th>
                <th className="py-3.5 px-4 font-bold text-center">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    Không có hồ sơ thanh toán nào phù hợp.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((p) => {
                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-[#16223b]/50 transition"
                    >
                      <td className="py-3 px-4">
                        <div className="font-mono font-extrabold text-blue-600 dark:text-blue-400">
                          {p.paymentCode}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1">
                          <span>Đợt {p.batchNumber}</span>
                          <span>•</span>
                          <span>{formatDate(p.requestDate)}</span>
                        </div>
                      </td>

                      <td className="py-3 px-4 max-w-xs">
                        <div className="font-bold text-slate-900 dark:text-slate-100 truncate">
                          {p.contractName}
                        </div>
                        <div className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate">
                          {p.projectName}
                        </div>
                      </td>

                      <td className="py-3 px-3 text-right font-mono font-bold text-slate-800 dark:text-slate-200">
                        {formatCurrency(p.requestedAmount)}
                      </td>

                      <td className="py-3 px-3 text-right font-mono text-amber-600 dark:text-amber-400">
                        -{formatCurrency(p.advanceDeduction)}
                      </td>

                      <td className="py-3 px-3 text-right font-mono text-indigo-600 dark:text-indigo-400">
                        -{formatCurrency(p.retentionAmount)}
                      </td>

                      <td className="py-3 px-4 text-right font-mono font-black text-emerald-600 dark:text-emerald-400 text-sm">
                        {formatCurrency(p.actualPaidAmount)}
                      </td>

                      <td className="py-3 px-3 text-center">
                        {p.status === 'PAID' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-extrabold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            Đã Chuyển Tiền
                          </span>
                        ) : p.status === 'APPROVED' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-extrabold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border border-blue-300">
                            <Clock className="w-3 h-3 text-blue-600" />
                            Đã Duyệt (Chờ Chi)
                          </span>
                        ) : p.status === 'PENDING_APPROVAL' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-extrabold bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 animate-pulse">
                            <AlertCircle className="w-3 h-3 text-amber-600" />
                            Chờ Duyệt QS
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[10.5px] bg-slate-100 text-slate-600">
                            {p.status}
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {p.status === 'PENDING_APPROVAL' && (
                            <button
                              onClick={() => onApprovePayment(p.id)}
                              className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-[11px] transition cursor-pointer"
                              title="Ký duyệt chứng từ thanh toán"
                            >
                              Duyệt
                            </button>
                          )}

                          {p.status === 'APPROVED' && (
                            <button
                              onClick={() => onMarkAsPaid(p.id)}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px] transition cursor-pointer"
                              title="Xác nhận đã chuyển tiền ngân hàng"
                            >
                              Xác nhận chi
                            </button>
                          )}

                          <button
                            onClick={() => setSelectedPaymentForCert(p)}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition cursor-pointer"
                            title="Xem chứng chỉ thanh toán A-B"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Certificate Preview Modal */}
      {selectedPaymentForCert && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedPaymentForCert(null)}
        >
          <div
            className="bg-white dark:bg-[#111a2e] w-full max-w-2xl rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-emerald-600 text-white">
                  <FileCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    CHỨNG CHỈ THANH TOÁN GIAI ĐOẠN (IPC)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                    Số: {selectedPaymentForCert.paymentCode} - Đợt {selectedPaymentForCert.batchNumber}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedPaymentForCert(null)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 flex items-center justify-center font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Certificate Content */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-slate-400 font-bold block">Dự án:</span>
                  <span className="font-extrabold text-slate-900 dark:text-white">
                    {selectedPaymentForCert.projectName}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold block">Hợp đồng:</span>
                  <span className="font-extrabold text-slate-900 dark:text-white">
                    {selectedPaymentForCert.contractName} ({selectedPaymentForCert.contractCode})
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-700/80 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">1. Giá trị khối lượng nghiệm thu kỳ này:</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {formatCurrency(selectedPaymentForCert.requestedAmount)}
                  </span>
                </div>
                <div className="flex justify-between text-amber-600">
                  <span>2. Khấu trừ hoàn trả tạm ứng hợp đồng:</span>
                  <span className="font-mono font-bold">
                    -{formatCurrency(selectedPaymentForCert.advanceDeduction)}
                  </span>
                </div>
                <div className="flex justify-between text-indigo-600">
                  <span>3. Giữ lại bảo hành chất lượng công trình (5%):</span>
                  <span className="font-mono font-bold">
                    -{formatCurrency(selectedPaymentForCert.retentionAmount)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-300 dark:border-slate-700 font-black text-sm text-emerald-600 dark:text-emerald-400">
                  <span>TỔNG THỰC THANH TOÁN (A-B):</span>
                  <span className="font-mono">
                    {formatCurrency(selectedPaymentForCert.actualPaidAmount)}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-2 text-center text-[10px] text-slate-500">
                <div className="p-2 bg-white dark:bg-[#111a2e] rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="font-bold text-slate-800 dark:text-slate-200">Đại diện Nhà thầu</div>
                  <div className="mt-6 text-emerald-600 font-bold">✓ Đã ký & đóng dấu</div>
                </div>
                <div className="p-2 bg-white dark:bg-[#111a2e] rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="font-bold text-slate-800 dark:text-slate-200">Kỹ sư Tư Vấn Giám Sát</div>
                  <div className="mt-6 text-emerald-600 font-bold">✓ Đã thẩm tra hiện trường</div>
                </div>
                <div className="p-2 bg-white dark:bg-[#111a2e] rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="font-bold text-slate-800 dark:text-slate-200">Ban QLDA Chủ Đầu Tư</div>
                  <div className="mt-6 text-emerald-600 font-bold">
                    {selectedPaymentForCert.status === 'PAID' ? '✓ Đã giải ngân' : '✓ Phê duyệt'}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  window.print();
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>In Chứng Chỉ Thanh Toán</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

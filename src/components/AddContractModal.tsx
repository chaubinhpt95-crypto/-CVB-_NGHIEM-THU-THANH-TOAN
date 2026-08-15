import React, { useState } from 'react';
import { Plus, X, Building, FileText, DollarSign, Calendar, HardHat, Phone } from 'lucide-react';
import { Contract, Milestone } from '../types';
import { MAJOR_PROJECTS, STANDARD_MILESTONE_DEFINITIONS } from '../data/sampleData';

interface AddContractModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddContract: (contract: Contract) => void;
  defaultProject?: string;
}

export const AddContractModal: React.FC<AddContractModalProps> = ({
  isOpen,
  onClose,
  onAddContract,
  defaultProject,
}) => {
  const [contractCode, setContractCode] = useState(`HĐ-2025/XL-${Math.floor(100 + Math.random() * 900)}`);
  const [name, setName] = useState('');
  const [projectName, setProjectName] = useState(
    defaultProject && defaultProject !== 'ALL' ? defaultProject : MAJOR_PROJECTS[0]
  );
  const [contractor, setContractor] = useState('');
  const [contractorTaxId, setContractorTaxId] = useState('');
  const [packageType, setPackageType] = useState<Contract['packageType']>('Xây thô & Kết cấu');
  const [originalValueBillion, setOriginalValueBillion] = useState<number>(150); // 150 Tỷ
  const [advancePercent, setAdvancePercent] = useState<number>(20); // 20%
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState('2026-12-31');
  const [manager, setManager] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !contractor) return;

    const originalValue = originalValueBillion * 1_000_000_000;
    const advanceAmount = originalValue * (advancePercent / 100);

    const milestones: Milestone[] = STANDARD_MILESTONE_DEFINITIONS.map((def) => {
      return {
        stage: def.stage,
        title: def.title,
        shortName: def.shortName,
        plannedPercent: 100,
        actualPercent: def.stage === 1 ? 100 : 0,
        startDate,
        targetDate: endDate,
        status: def.stage === 1 ? 'COMPLETED' : def.stage === 2 ? 'IN_PROGRESS' : 'NOT_STARTED',
        qcPassed: def.stage === 1,
        qsVerified: def.stage === 1,
        assignedInspector: 'KS. Trưởng Ban QC',
        deliverables: [
          'Biên bản nghiệm thu công việc xây dựng (BBNT)',
          'Nhật ký giám sát thi công',
        ],
        notes: def.stage === 1 ? 'Đã hoàn tất ký hợp đồng và giải ngân tạm ứng.' : 'Chuẩn bị triển khai.',
      };
    });

    const newContract: Contract = {
      id: `ct-${Date.now()}`,
      contractCode,
      name,
      projectName,
      contractor,
      contractorTaxId,
      packageType,
      signedDate: startDate,
      startDate,
      endDate,
      originalValue,
      adjustedValue: originalValue,
      paidAmount: advanceAmount,
      advanceAmount,
      advanceDeducted: 0,
      retentionRate: 5,
      progressPercent: 15,
      currentStage: 2,
      status: 'IN_PROGRESS',
      milestones,
      manager: manager || 'Kỹ sư Chỉ huy trưởng',
      phone: phone || '0988.xxx.xxx',
      notes,
    };

    onAddContract(newContract);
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
            <div className="p-2 rounded-xl bg-blue-600 text-white">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                Thêm Mới Hợp Đồng / Gói Thầu QCQS
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tự động khởi tạo ma trận 8 mốc nghiệm thu kỹ thuật chuẩn.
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Dự Án Xây Dựng *
              </label>
              <select
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl font-medium focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-200"
              >
                {MAJOR_PROJECTS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Mã Hợp Đồng / Gói Thầu *
              </label>
              <input
                type="text"
                required
                value={contractCode}
                onChange={(e) => setContractCode(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-200"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Tên Gói Thầu Thi Công / Cung Cấp *
            </label>
            <input
              type="text"
              required
              placeholder="VD: Gói thầu XL02: Thi công Kết cấu Thân & Cất nóc..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl font-bold focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-200"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Nhà Thầu Thi Công / Đơn Vị Thực Hiện *
              </label>
              <input
                type="text"
                required
                placeholder="VD: Công ty Cổ phần Xây dựng Delta..."
                value={contractor}
                onChange={(e) => setContractor(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl font-medium focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-200"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Phân Loại Gói Thầu
              </label>
              <select
                value={packageType}
                onChange={(e) => setPackageType(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl font-medium focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-200"
              >
                <option value="Xây thô & Kết cấu">Xây thô & Kết cấu</option>
                <option value="Hoàn thiện kiến trúc">Hoàn thiện kiến trúc</option>
                <option value="Cơ điện MEP">Cơ điện MEP</option>
                <option value="Cọc & Tường vây">Cọc & Tường vây</option>
                <option value="Cung cấp thiết bị">Cung cấp thiết bị</option>
                <option value="Hạ tầng cảnh quan">Hạ tầng cảnh quan</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Giá Trị Hợp Đồng (Tỷ VND) *
              </label>
              <input
                type="number"
                min="0.1"
                step="0.1"
                required
                value={originalValueBillion}
                onChange={(e) => setOriginalValueBillion(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-200"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Tạm Ứng Ban Đầu (%)
              </label>
              <input
                type="number"
                min="0"
                max="50"
                value={advancePercent}
                onChange={(e) => setAdvancePercent(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-200"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Giữ Bảo Hành (Thường 5%)
              </label>
              <input
                type="text"
                disabled
                value="5% Hợp Đồng"
                className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-slate-500 cursor-not-allowed"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Ngày Bắt Đầu Thi Công
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-200 font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Ngày Dự Kiến Hoàn Thành
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-200 font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Chỉ Huy Trưởng / Đại Diện Nhà Thầu
              </label>
              <input
                type="text"
                placeholder="VD: KS. Trần Văn Nam"
                value={manager}
                onChange={(e) => setManager(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-200 font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Số Điện Thoại Liên Hệ
              </label>
              <input
                type="text"
                placeholder="VD: 0912.345.678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-200 font-medium"
              />
            </div>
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
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md shadow-blue-600/30 transition cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Tạo Hợp Đồng</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Plus, X, History, UserCheck, CloudSun, Users } from 'lucide-react';
import { Contract, BchLog } from '../types';

interface AddBchLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  contracts: Contract[];
  onAddLog: (log: BchLog) => void;
}

export const AddBchLogModal: React.FC<AddBchLogModalProps> = ({
  isOpen,
  onClose,
  contracts,
  onAddLog,
}) => {
  const [actor, setActor] = useState('KS. Nguyễn Hải Nam');
  const [role, setRole] = useState<BchLog['role']>('Kỹ Sư Trưởng QC');
  const [actionType, setActionType] = useState<BchLog['actionType']>('INSPECTION_PASSED');
  const [selectedContractId, setSelectedContractId] = useState<string>('');
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [statusTag, setStatusTag] = useState<BchLog['statusTag']>('Thành công');
  const [weather, setWeather] = useState('Nắng ráo, 32°C, độ ẩm 65%');
  const [manpowerCount, setManpowerCount] = useState<number>(65);
  const [attachmentsCount, setAttachmentsCount] = useState<number>(3);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const currentContract =
    contracts.find((c) => c.id === selectedContractId) ||
    contracts[0] || {
      id: 'ct-default',
      contractCode: 'HD-GEN-01',
      name: 'Gói thầu chung công trường',
      projectName: 'Khu Phức Hợp Grand Marina Saigon',
    };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !details.trim()) return;

    try {
      setIsSubmitting(true);
      const now = new Date();
      const timestamp = `${now.toISOString().split('T')[0]} ${now.toTimeString().split(' ')[0].substring(0, 5)}`;

      const newLog: BchLog = {
        id: `log-${Date.now()}`,
        timestamp,
        actor: actor.trim() || 'Cán Bộ Hiện Trường',
        role,
        actionType,
        contractCode: currentContract.contractCode,
        contractName: currentContract.name,
        projectName: currentContract.projectName,
        title: title.trim(),
        details: details.trim(),
        statusTag,
        weather,
        manpowerCount,
        attachmentsCount,
      };

      await onAddLog(newLog);
      setTitle('');
      setDetails('');
      onClose();
    } catch (err) {
      console.error('Error submitting log:', err);
    } finally {
      setIsSubmitting(false);
    }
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
            <div className="p-2 rounded-xl bg-amber-600 text-white">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                Ghi Nhật Ký Ban Chỉ Huy & Kiểm Định Hiện Trường
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ghi nhận công tác nghiệm thu chất lượng QC, thời tiết, quân số và khối lượng QS.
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
                Người Lập Nhật Ký *
              </label>
              <input
                type="text"
                required
                value={actor}
                onChange={(e) => setActor(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl font-bold focus:ring-2 focus:ring-amber-500 text-slate-800 dark:text-slate-200"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Chức Danh / Vai Trò *
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl font-medium focus:ring-2 focus:ring-amber-500 text-slate-800 dark:text-slate-200"
              >
                <option value="Kỹ Sư Trưởng QC">Kỹ Sư Trưởng QC</option>
                <option value="Kỹ Sư QS">Kỹ Sư QS</option>
                <option value="Chỉ Huy Trưởng">Chỉ Huy Trưởng</option>
                <option value="Giám Sát Trưởng TVGS">Giám Sát Trưởng TVGS</option>
                <option value="Ban QLDA Chủ Đầu Tư">Ban QLDA Chủ Đầu Tư</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Hợp Đồng / Gói Thầu Liên Quan *
              </label>
              <select
                value={selectedContractId || currentContract.id}
                onChange={(e) => setSelectedContractId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl font-medium focus:ring-2 focus:ring-amber-500 text-slate-800 dark:text-slate-200"
              >
                {contracts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.contractCode} - {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Loại Hoạt Động
              </label>
              <select
                value={actionType}
                onChange={(e) => setActionType(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl font-medium focus:ring-2 focus:ring-amber-500 text-slate-800 dark:text-slate-200"
              >
                <option value="INSPECTION_PASSED">Nghiệm Thu Kỹ Thuật Đạt (QC Passed)</option>
                <option value="PAYMENT_APPROVED">Thẩm Tra Khối Lượng QS</option>
                <option value="MILESTONE_UPDATE">Cập Nhật Mốc Tiến Độ</option>
                <option value="ISSUE_LOGGED">Cảnh Báo Sự Cố / Đường Găng Tiến Độ</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Tiêu Đề Nhật Ký / Biên Bản *
            </label>
            <input
              type="text"
              required
              placeholder="VD: Nghiệm thu cốt thép dầm sàn tầng 34 và kiểm tra độ sụt bê tông..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl font-bold focus:ring-2 focus:ring-amber-500 text-slate-800 dark:text-slate-200"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Chi Tiết Kết Quả Kiểm Tra & Ý Kiến Giám Sát *
            </label>
            <textarea
              rows={3}
              required
              placeholder="Ghi nhận kích thước hình học, kết quả thí nghiệm nén mẫu, công tác an toàn lao động, kiến nghị của BCH..."
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 text-slate-800 dark:text-slate-200 leading-relaxed"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Tình Trạng / Đánh Giá
              </label>
              <select
                value={statusTag}
                onChange={(e) => setStatusTag(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl font-medium focus:ring-2 focus:ring-amber-500 text-slate-800 dark:text-slate-200"
              >
                <option value="Thành công">Thành công / Đạt yêu cầu</option>
                <option value="Cảnh báo">Cảnh báo / Cần lưu ý</option>
                <option value="Quan trọng">Quan trọng / Cần phê duyệt</option>
                <option value="Chờ xử lý">Chờ xử lý</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Quân Số Hiện Trường (Người)
              </label>
              <input
                type="number"
                min="0"
                value={manpowerCount}
                onChange={(e) => setManpowerCount(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold focus:ring-2 focus:ring-amber-500 text-slate-800 dark:text-slate-200"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Số Biên Bản / Ảnh Đính Kèm
              </label>
              <input
                type="number"
                min="0"
                value={attachmentsCount}
                onChange={(e) => setAttachmentsCount(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold focus:ring-2 focus:ring-amber-500 text-slate-800 dark:text-slate-200"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold rounded-xl transition cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !title.trim() || !details.trim()}
              className="px-5 py-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl shadow-md shadow-amber-600/30 transition cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{isSubmitting ? 'Đang gửi...' : 'Gửi Nhật Ký Ban Chỉ Huy'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

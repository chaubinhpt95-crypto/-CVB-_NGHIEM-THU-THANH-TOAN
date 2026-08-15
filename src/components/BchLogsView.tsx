import React, { useState } from 'react';
import {
  History,
  Search,
  Plus,
  Filter,
  CheckCircle2,
  AlertTriangle,
  FileCheck2,
  UserCheck,
  Calendar,
  CloudSun,
  Users,
  Paperclip,
  Building,
  HardHat,
  Download,
  ShieldCheck,
} from 'lucide-react';
import { BchLog, Contract } from '../types';

interface BchLogsViewProps {
  logs: BchLog[];
  contracts: Contract[];
  selectedProject: string;
  onOpenAddLogModal: () => void;
}

export const BchLogsView: React.FC<BchLogsViewProps> = ({
  logs,
  contracts,
  selectedProject,
  onOpenAddLogModal,
}) => {
  const [filterRole, setFilterRole] = useState<string>('ALL');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const filteredLogs = logs.filter((log) => {
    const matchesProject = selectedProject === 'ALL' || log.projectName === selectedProject;
    const matchesRole = filterRole === 'ALL' || log.role === filterRole;
    const matchesType = filterType === 'ALL' || log.actionType === filterType;
    const matchesSearch =
      searchTerm === '' ||
      log.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.actor.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.contractCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesProject && matchesRole && matchesType && matchesSearch;
  });

  const exportLogsCSV = () => {
    const headers = [
      'Thời Gian',
      'Người Thực Hiện',
      'Chức Danh',
      'Loại Hoạt Động',
      'Mã Hợp Đồng',
      'Dự Án',
      'Tiêu Đề Nhật Ký',
      'Nội Dung Chi Tiết',
      'Trạng Thái',
      'Thời Tiết',
      'Nhân Lực',
    ];

    const rows = filteredLogs.map((l) => [
      `"${l.timestamp}"`,
      `"${l.actor}"`,
      `"${l.role}"`,
      `"${l.actionType}"`,
      `"${l.contractCode}"`,
      `"${l.projectName}"`,
      `"${l.title}"`,
      `"${l.details.replace(/"/g, '""')}"`,
      `"${l.statusTag}"`,
      `"${l.weather || '---'}"`,
      l.manpowerCount || 0,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Nhat_Ky_Ban_Chi_Huy_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-[#111a2e] p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-amber-600 text-white shadow-xs">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg md:text-xl font-black text-slate-900 dark:text-white">
              Nhật Ký Ban Chỉ Huy & Biên Bản Nghiệm Thu QCQS
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Hệ thống truy vết kiểm định hiện trường (Audit Trail), phê duyệt kỹ thuật và ghi nhận điều kiện thi công.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={exportLogsCSV}
            className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Xuất Nhật Ký</span>
          </button>
          <button
            onClick={onOpenAddLogModal}
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-md shadow-amber-600/30 transition flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Ghi Nhật Ký Mới</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-[#111a2e] p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm theo nội dung kiểm tra, người ký, mã hợp đồng..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 text-slate-800 dark:text-slate-200 placeholder:text-slate-400"
          />
        </div>

        <div className="w-full sm:w-56">
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 text-slate-800 dark:text-slate-200 cursor-pointer font-medium"
          >
            <option value="ALL">Tất cả chức danh</option>
            <option value="Kỹ Sư Trưởng QC">Kỹ Sư Trưởng QC</option>
            <option value="Kỹ Sư QS">Kỹ Sư QS</option>
            <option value="Chỉ Huy Trưởng">Chỉ Huy Trưởng</option>
            <option value="Giám Sát Trưởng TVGS">Giám Sát Trưởng TVGS</option>
            <option value="Ban QLDA Chủ Đầu Tư">Ban QLDA Chủ Đầu Tư</option>
          </select>
        </div>

        <div className="w-full sm:w-56">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 text-slate-800 dark:text-slate-200 cursor-pointer font-medium"
          >
            <option value="ALL">Tất cả loại hoạt động</option>
            <option value="INSPECTION_PASSED">Nghiệm Thu Đạt QC</option>
            <option value="PAYMENT_APPROVED">Thẩm Tra Khối Lượng QS</option>
            <option value="MILESTONE_UPDATE">Cập Nhật Mốc Tiến Độ</option>
            <option value="ISSUE_LOGGED">Cảnh Báo Sự Cố / Tiến Độ</option>
          </select>
        </div>
      </div>

      {/* Timeline Feed */}
      <div className="space-y-4">
        {filteredLogs.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-[#111a2e] rounded-3xl border border-slate-200 dark:border-slate-800 p-8">
            <History className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
              Chưa có bản ghi nhật ký nào
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Thực hiện ghi nhật ký kiểm định hiện trường để lưu hồ sơ hoàn công.
            </p>
          </div>
        ) : (
          filteredLogs.map((log) => {
            let badgeBg = 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300';
            let icon = <CheckCircle2 className="w-4 h-4 text-blue-600" />;

            if (log.statusTag === 'Thành công') {
              badgeBg = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300';
              icon = <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
            } else if (log.statusTag === 'Cảnh báo') {
              badgeBg = 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-300';
              icon = <AlertTriangle className="w-4 h-4 text-rose-600" />;
            } else if (log.statusTag === 'Quan trọng') {
              badgeBg = 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 border border-purple-300';
              icon = <FileCheck2 className="w-4 h-4 text-purple-600" />;
            }

            return (
              <div
                key={log.id}
                className="bg-white dark:bg-[#111a2e] rounded-3xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs hover:border-amber-300 dark:hover:border-amber-700 transition space-y-3"
              >
                {/* Header row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-[#0c1424] flex items-center justify-center">
                      {icon}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-xs text-slate-900 dark:text-white">
                          {log.actor}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.2 rounded-md bg-blue-50 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300">
                          {log.role}
                        </span>
                      </div>
                      <div className="text-[10.5px] text-slate-400 font-mono">
                        {log.timestamp} • {log.projectName}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-[10.5px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {log.contractCode}
                    </span>
                    <span className={`text-[10.5px] font-bold px-2.5 py-0.5 rounded-full ${badgeBg}`}>
                      {log.statusTag}
                    </span>
                  </div>
                </div>

                {/* Log title & details */}
                <div className="space-y-1">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
                    {log.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {log.details}
                  </p>
                </div>

                {/* Site Conditions & Attachments */}
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                  {log.weather && (
                    <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                      <CloudSun className="w-3.5 h-3.5 text-amber-500" />
                      <span>{log.weather}</span>
                    </div>
                  )}
                  {log.manpowerCount !== undefined && log.manpowerCount > 0 && (
                    <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                      <Users className="w-3.5 h-3.5 text-blue-500" />
                      <span>Quân số hiện trường: <strong>{log.manpowerCount} công nhân</strong></span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                    <Paperclip className="w-3.5 h-3.5 text-slate-400" />
                    <span>{log.attachmentsCount} ảnh/biên bản đính kèm</span>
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

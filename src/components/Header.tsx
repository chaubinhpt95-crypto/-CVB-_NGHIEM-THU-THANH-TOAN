import React, { useState } from 'react';
import {
  HardHat,
  Search,
  Plus,
  Bell,
  Sun,
  Moon,
  ShieldCheck,
  Download,
  Calendar,
  CheckCircle,
  Clock,
  Sparkles,
  Database,
  CloudCheck,
} from 'lucide-react';
import { ActiveNavMenu } from '../types';

interface HeaderProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  selectedProject: string;
  onOpenAddContractModal: () => void;
  onOpenAddPaymentModal: () => void;
  onOpenAddLogModal: () => void;
  globalSearch: string;
  onGlobalSearchChange: (q: string) => void;
  activeMenu: ActiveNavMenu;
  onSelectMenu: (menu: ActiveNavMenu) => void;
  totalAlertsCount: number;
  firebaseStatus?: 'CONNECTED' | 'SYNCING' | 'ERROR' | 'OFFLINE';
}

export const Header: React.FC<HeaderProps> = ({
  darkMode,
  onToggleDarkMode,
  selectedProject,
  onOpenAddContractModal,
  onOpenAddPaymentModal,
  onOpenAddLogModal,
  globalSearch,
  onGlobalSearchChange,
  activeMenu,
  onSelectMenu,
  totalAlertsCount,
  firebaseStatus = 'CONNECTED',
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showQuickMenu, setShowQuickMenu] = useState(false);

  const notifications = [
    {
      id: 1,
      title: 'Đề nghị thanh toán Đợt 5 - Tháp Rivera A',
      desc: 'Cần Ban Giám Đốc QLDA phê duyệt trước 17:00 hôm nay.',
      time: '15 phút trước',
      type: 'payment',
    },
    {
      id: 2,
      title: 'Biên bản nghiệm thu Cốp pha dầm sàn T32',
      desc: 'Kỹ sư QC đã ký duyệt, sẵn sàng đổ bê tông lúc 13h30.',
      time: '45 phút trước',
      type: 'qc',
    },
    {
      id: 3,
      title: 'Cảnh báo tiến độ: Gói XL-04 Vành Đai 3',
      desc: 'Chậm 4 ngày do vướng giải phóng mặt bằng mố M1.',
      time: '2 giờ trước',
      type: 'warning',
    },
  ];

  return (
    <header className="w-full bg-white dark:bg-[#0c1324] border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 shadow-2xs">
      <div className="px-4 py-2.5 flex items-center justify-between gap-3">
        {/* Brand & Project Context */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-700 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <HardHat className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm tracking-tight text-slate-900 dark:text-white">
                  QCQS PRO MANAGER
                </span>
                <span className="hidden sm:inline-block text-[10px] font-mono font-bold bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-300 px-1.5 py-0.5 rounded border border-blue-200 dark:border-blue-700/60">
                  ENTERPRISE
                </span>
                <div
                  className={`hidden md:flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                    firebaseStatus === 'CONNECTED'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                      : firebaseStatus === 'SYNCING'
                      ? 'bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
                      : 'bg-slate-100 text-slate-600 border-slate-300 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                  title="Firebase Firestore Cloud Database Connected"
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${firebaseStatus === 'CONNECTED' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                  <span>Firebase: cvb-nghiem-thu</span>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium truncate max-w-[200px] sm:max-w-xs md:max-w-md">
                {selectedProject === 'ALL' ? (
                  <span className="text-indigo-600 dark:text-indigo-400 font-bold">
                    Tất cả 5 Đại Dự Án Trọng Điểm
                  </span>
                ) : (
                  <span className="text-slate-800 dark:text-slate-200 font-semibold truncate">
                    {selectedProject}
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Global Search & Action Buttons */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Quick Search */}
          <div className="relative hidden md:block w-56 lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm hợp đồng, đợt thanh toán, nhà thầu..."
              value={globalSearch}
              onChange={(e) => onGlobalSearchChange(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-100 dark:bg-[#111a2e] border border-slate-200 dark:border-slate-700/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 transition"
            />
            {globalSearch && (
              <button
                onClick={() => onGlobalSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs px-1"
              >
                ✕
              </button>
            )}
          </div>

          {/* Quick Action Trigger Button */}
          <div className="relative">
            <button
              onClick={() => setShowQuickMenu(!showQuickMenu)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs font-bold shadow-sm shadow-blue-600/30 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Tạo mới</span>
            </button>

            {showQuickMenu && (
              <div
                className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#111a2e] rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 p-2 z-50 animate-in fade-in slide-in-from-top-2"
                onClick={() => setShowQuickMenu(false)}
              >
                <div className="text-[10.5px] font-bold text-slate-400 dark:text-slate-500 px-2.5 py-1 uppercase tracking-wider">
                  Thao tác nhanh QCQS
                </div>
                <button
                  onClick={onOpenAddContractModal}
                  className="w-full text-left px-2.5 py-2 rounded-xl text-xs font-semibold hover:bg-blue-50 dark:hover:bg-blue-900/30 text-slate-800 dark:text-slate-200 flex items-center gap-2 transition"
                >
                  <div className="p-1 rounded-lg bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300">
                    <Plus className="w-3.5 h-3.5" />
                  </div>
                  <span>Thêm Hợp Đồng / Gói Thầu</span>
                </button>
                <button
                  onClick={onOpenAddPaymentModal}
                  className="w-full text-left px-2.5 py-2 rounded-xl text-xs font-semibold hover:bg-emerald-50 dark:hover:bg-emerald-900/30 text-slate-800 dark:text-slate-200 flex items-center gap-2 transition"
                >
                  <div className="p-1 rounded-lg bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300">
                    <Plus className="w-3.5 h-3.5" />
                  </div>
                  <span>Lập Đề Nghị Thanh Toán Đợt</span>
                </button>
                <button
                  onClick={onOpenAddLogModal}
                  className="w-full text-left px-2.5 py-2 rounded-xl text-xs font-semibold hover:bg-amber-50 dark:hover:bg-amber-900/30 text-slate-800 dark:text-slate-200 flex items-center gap-2 transition"
                >
                  <div className="p-1 rounded-lg bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300">
                    <Plus className="w-3.5 h-3.5" />
                  </div>
                  <span>Ghi Nhật Ký Ban Chỉ Huy</span>
                </button>
              </div>
            )}
          </div>

          {/* Notifications Center */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-[#152038] text-slate-600 dark:text-slate-300 relative transition cursor-pointer"
              title="Thông báo hệ thống"
            >
              <Bell className="w-4 h-4" />
              {totalAlertsCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white rounded-full text-[9.5px] font-black flex items-center justify-center shadow-xs">
                  {totalAlertsCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div
                className="absolute right-0 mt-2 w-80 bg-white dark:bg-[#111a2e] rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 p-3 z-50 animate-in fade-in"
                onClick={() => setShowNotifications(false)}
              >
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800 mb-2">
                  <div className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span>Thông Báo Ban Điều Hành</span>
                    <span className="text-[10px] px-1.5 py-0.2 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full font-extrabold">
                      {notifications.length} mới
                    </span>
                  </div>
                  <span className="text-[10px] text-blue-600 dark:text-blue-400 font-semibold cursor-pointer">
                    Đã đọc tất cả
                  </span>
                </div>

                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0c1424] hover:bg-blue-50/60 dark:hover:bg-[#16223b] border border-slate-200/70 dark:border-slate-800/80 transition cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="font-bold text-[11px] text-slate-900 dark:text-slate-100 truncate">
                          {n.title}
                        </span>
                        <span className="text-[9px] text-slate-400 shrink-0">
                          {n.time}
                        </span>
                      </div>
                      <p className="text-[10.5px] text-slate-600 dark:text-slate-300 leading-snug line-clamp-2">
                        {n.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Dark Mode Toggle */}
          <button
            onClick={onToggleDarkMode}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-[#152038] text-slate-600 dark:text-slate-300 transition cursor-pointer"
            title={darkMode ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
          </button>

          {/* User Profile Pill */}
          <div className="hidden lg:flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white font-bold text-xs flex items-center justify-center">
              QC
            </div>
            <div className="text-left">
              <div className="text-[11px] font-bold text-slate-900 dark:text-slate-100 leading-tight">
                KS. Nguyễn Hải Nam
              </div>
              <div className="text-[9.5px] text-slate-500 dark:text-slate-400">
                Trưởng Ban QLDA / QS
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

import React from 'react';
import {
  Building2,
  MapPin,
  User,
  Calendar,
  Layers,
  TrendingUp,
  DollarSign,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { ProjectInfo, Contract, ActiveNavMenu } from '../types';
import { INITIAL_PROJECTS_INFO } from '../data/sampleData';
import { formatCurrency } from '../utils/formatters';

interface ProjectsOverviewViewProps {
  projects: ProjectInfo[];
  contracts: Contract[];
  onSelectProject: (projectName: string) => void;
  onSelectMenu: (menu: ActiveNavMenu) => void;
}

export const ProjectsOverviewView: React.FC<ProjectsOverviewViewProps> = ({
  projects = INITIAL_PROJECTS_INFO,
  contracts,
  onSelectProject,
  onSelectMenu,
}) => {
  const totalPortfolioBudget = projects.reduce((sum, p) => sum + p.totalBudget, 0);
  const totalPortfolioDisbursed = projects.reduce((sum, p) => sum + p.totalDisbursed, 0);
  const avgPortfolioProgress = Math.round(
    projects.reduce((sum, p) => sum + p.overallProgress, 0) / projects.length
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-[#111a2e] p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-indigo-600 text-white shadow-xs">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg md:text-xl font-black text-slate-900 dark:text-white">
              Danh Mục 5 Đại Dự Án Trọng Điểm
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Hệ thống giám sát tổng thể tiến độ giải ngân, cơ cấu gói thầu và phân bổ vốn đầu tư.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-slate-50 dark:bg-[#0c1424] p-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 shrink-0">
          <div>
            <div className="text-[10px] text-slate-400 font-bold uppercase">Tổng Vốn Đầu Tư</div>
            <div className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
              {formatCurrency(totalPortfolioBudget, true)}
            </div>
          </div>
          <div className="h-8 w-px bg-slate-200 dark:bg-slate-700" />
          <div>
            <div className="text-[10px] text-slate-400 font-bold uppercase">Đã Giải Ngân</div>
            <div className="text-sm sm:text-base font-black text-emerald-600 dark:text-emerald-400">
              {formatCurrency(totalPortfolioDisbursed, true)} ({Math.round((totalPortfolioDisbursed / totalPortfolioBudget) * 100)}%)
            </div>
          </div>
        </div>
      </div>

      {/* Projects Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {projects.map((project, idx) => {
          const projectContracts = contracts.filter((c) => c.projectName === project.name);
          const projectContractValue = projectContracts.reduce((sum, c) => sum + c.adjustedValue, 0);
          const projectDisbursed = projectContracts.reduce((sum, c) => sum + c.paidAmount, 0);
          const disPercent = Math.round((project.totalDisbursed / project.totalBudget) * 100);

          return (
            <div
              key={project.id}
              className="bg-white dark:bg-[#111a2e] rounded-3xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-700 transition duration-200 flex flex-col justify-between space-y-4"
            >
              {/* Project Card Header */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10.5px] font-black px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-900/60 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                      0{idx + 1} • {project.code}
                    </span>
                    <span className="text-[10.5px] font-extrabold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {project.status}
                    </span>
                  </div>
                  <span className="text-xs font-mono font-black text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-lg border border-indigo-200 dark:border-indigo-800">
                    Tiến độ: {project.overallProgress}%
                  </span>
                </div>

                <h2 className="text-base font-black text-slate-900 dark:text-white leading-snug">
                  {project.name}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {project.description}
                </p>
              </div>

              {/* Details & Location */}
              <div className="bg-slate-50 dark:bg-[#0c1424] p-3.5 rounded-2xl border border-slate-200/70 dark:border-slate-800/80 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                  <span className="truncate">{project.location}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  <User className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                  <span className="truncate">GĐ DA: <strong>{project.projectManager}</strong></span>
                </div>
                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  <Calendar className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>Kế hoạch: {project.startDate} → {project.expectedEndDate}</span>
                </div>
              </div>

              {/* Financial Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-slate-500 dark:text-slate-400">
                    Giải ngân: <strong className="text-emerald-600 dark:text-emerald-400">{formatCurrency(project.totalDisbursed, true)}</strong> / {formatCurrency(project.totalBudget, true)}
                  </span>
                  <span className="font-bold text-slate-700 dark:text-slate-300">
                    {disPercent}%
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="bg-indigo-600 h-full rounded-full transition-all"
                    style={{ width: `${disPercent}%` }}
                  />
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div className="text-xs text-slate-500">
                  <span>{projectContracts.length} gói thầu đang theo dõi</span>
                </div>

                <button
                  onClick={() => {
                    onSelectProject(project.name);
                    onSelectMenu('CONTRACTS');
                  }}
                  className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <span>Xem các gói thầu</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

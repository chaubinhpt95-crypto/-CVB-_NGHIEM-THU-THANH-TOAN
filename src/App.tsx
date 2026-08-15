import React, { useState, useEffect } from 'react';
import { SidebarMenu } from './components/SidebarMenu';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { ContractsView } from './components/ContractsView';
import { PaymentsView } from './components/PaymentsView';
import { ProjectsOverviewView } from './components/ProjectsOverviewView';
import { BchLogsView } from './components/BchLogsView';
import { AddContractModal } from './components/AddContractModal';
import { AddPaymentModal } from './components/AddPaymentModal';
import { AddBchLogModal } from './components/AddBchLogModal';
import { ContractDetailModal } from './components/ContractDetailModal';
import {
  ActiveNavMenu,
  Contract,
  PaymentRecord,
  BchLog,
  ProjectInfo,
  Milestone,
} from './types';
import {
  INITIAL_CONTRACTS,
  INITIAL_PAYMENT_RECORDS,
  INITIAL_BCH_LOGS,
  INITIAL_PROJECTS_INFO,
} from './data/sampleData';
import {
  subscribeToContracts,
  subscribeToPayments,
  subscribeToBchLogs,
  addContractToFirebase,
  updateContractInFirebase,
  addPaymentToFirebase,
  updatePaymentInFirebase,
  addBchLogToFirebase,
  seedFirebaseIfEmpty,
} from './firebase';

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [activeMenu, setActiveMenu] = useState<ActiveNavMenu>('DASHBOARD');
  const [selectedProject, setSelectedProject] = useState<string>('ALL');
  const [globalSearch, setGlobalSearch] = useState<string>('');
  const [firebaseStatus, setFirebaseStatus] = useState<'CONNECTED' | 'SYNCING' | 'ERROR' | 'OFFLINE'>('SYNCING');

  // Firebase Synchronized State
  const [contracts, setContracts] = useState<Contract[]>(() => {
    const saved = localStorage.getItem('qcqs_contracts');
    return saved ? JSON.parse(saved) : INITIAL_CONTRACTS;
  });

  const [payments, setPayments] = useState<PaymentRecord[]>(() => {
    const saved = localStorage.getItem('qcqs_payments');
    return saved ? JSON.parse(saved) : INITIAL_PAYMENT_RECORDS;
  });

  const [bchLogs, setBchLogs] = useState<BchLog[]>(() => {
    const saved = localStorage.getItem('qcqs_logs');
    return saved ? JSON.parse(saved) : INITIAL_BCH_LOGS;
  });

  const [projects] = useState<ProjectInfo[]>(INITIAL_PROJECTS_INFO);

  // Modals state
  const [isAddContractModalOpen, setIsAddContractModalOpen] = useState(false);
  const [isAddPaymentModalOpen, setIsAddPaymentModalOpen] = useState(false);
  const [isAddLogModalOpen, setIsAddLogModalOpen] = useState(false);
  const [selectedContractForDetail, setSelectedContractForDetail] = useState<Contract | null>(null);
  const [contractForPayment, setContractForPayment] = useState<Contract | null>(null);

  // 1. Initialize Firebase & Real-time Listeners
  useEffect(() => {
    let unsubContracts: (() => void) | null = null;
    let unsubPayments: (() => void) | null = null;
    let unsubLogs: (() => void) | null = null;

    async function initFirebaseSync() {
      try {
        setFirebaseStatus('SYNCING');
        // Auto-seed initial real dataset if empty in user's Firebase project
        await seedFirebaseIfEmpty(INITIAL_CONTRACTS, INITIAL_PAYMENT_RECORDS, INITIAL_BCH_LOGS);

        // Subscribe to contracts collection
        unsubContracts = subscribeToContracts(
          (firebaseContracts) => {
            if (firebaseContracts && firebaseContracts.length > 0) {
              setContracts(firebaseContracts);
              localStorage.setItem('qcqs_contracts', JSON.stringify(firebaseContracts));
            }
            setFirebaseStatus('CONNECTED');
          },
          (err) => {
            console.warn('Contracts sync error, fallback to local cache:', err);
            setFirebaseStatus('ERROR');
          }
        );

        // Subscribe to payments collection
        unsubPayments = subscribeToPayments(
          (firebasePayments) => {
            if (firebasePayments && firebasePayments.length > 0) {
              setPayments(firebasePayments);
              localStorage.setItem('qcqs_payments', JSON.stringify(firebasePayments));
            }
            setFirebaseStatus('CONNECTED');
          },
          (err) => {
            console.warn('Payments sync error, fallback to local cache:', err);
          }
        );

        // Subscribe to BCH logs collection
        unsubLogs = subscribeToBchLogs(
          (firebaseLogs) => {
            if (firebaseLogs && firebaseLogs.length > 0) {
              setBchLogs(firebaseLogs);
              localStorage.setItem('qcqs_logs', JSON.stringify(firebaseLogs));
            }
            setFirebaseStatus('CONNECTED');
          },
          (err) => {
            console.warn('BchLogs sync error, fallback to local cache:', err);
          }
        );
      } catch (error) {
        console.error('Firebase initialization error:', error);
        setFirebaseStatus('OFFLINE');
      }
    }

    initFirebaseSync();

    return () => {
      if (unsubContracts) unsubContracts();
      if (unsubPayments) unsubPayments();
      if (unsubLogs) unsubLogs();
    };
  }, []);

  // Dark mode effect
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Handlers with Direct Firebase Cloud Persistence
  const handleAddContract = async (newContract: Contract) => {
    // Optimistic UI update
    setContracts((prev) => [newContract, ...prev]);

    const now = new Date();
    const timestamp = `${now.toISOString().split('T')[0]} ${now.toTimeString().split(' ')[0].substring(0, 5)}`;
    const newLog: BchLog = {
      id: `log-${Date.now()}`,
      timestamp,
      actor: 'KS. Nguyễn Hải Nam',
      role: 'Ban QLDA Chủ Đầu Tư',
      actionType: 'CONTRACT_AMENDMENT',
      contractCode: newContract.contractCode,
      contractName: newContract.name,
      projectName: newContract.projectName,
      title: `Khởi tạo hợp đồng mới: ${newContract.contractCode}`,
      details: `Gói thầu ${newContract.name} trị giá ${(newContract.adjustedValue / 1e9).toFixed(1)} Tỷ VND đã được phê duyệt và đồng bộ lên Firebase.`,
      statusTag: 'Quan trọng',
      attachmentsCount: 1,
    };
    setBchLogs((prev) => [newLog, ...prev]);

    try {
      await addContractToFirebase(newContract);
      await addBchLogToFirebase(newLog);
    } catch (err) {
      console.error('Error saving contract to Firebase:', err);
    }
  };

  const handleAddPayment = async (newPayment: PaymentRecord) => {
    // Optimistic UI update
    setPayments((prev) => [newPayment, ...prev]);

    let updatedContractTarget: Contract | null = null;

    setContracts((prev) =>
      prev.map((c) => {
        if (c.id === newPayment.contractId || c.contractCode === newPayment.contractCode) {
          const updated = {
            ...c,
            paidAmount: c.paidAmount + newPayment.actualPaidAmount,
            advanceDeducted: c.advanceDeducted + newPayment.advanceDeduction,
          };
          updatedContractTarget = updated;
          return updated;
        }
        return c;
      })
    );

    const now = new Date();
    const timestamp = `${now.toISOString().split('T')[0]} ${now.toTimeString().split(' ')[0].substring(0, 5)}`;
    const newLog: BchLog = {
      id: `log-${Date.now()}`,
      timestamp,
      actor: 'KS. Lê Đình Hoàng',
      role: 'Kỹ Sư QS',
      actionType: 'PAYMENT_APPROVED',
      contractCode: newPayment.contractCode,
      contractName: newPayment.contractName,
      projectName: newPayment.projectName,
      title: `Lập hồ sơ thanh toán: ${newPayment.paymentCode} (Đợt ${newPayment.batchNumber})`,
      details: `Đề nghị thanh toán ${(newPayment.requestedAmount / 1e9).toFixed(2)} Tỷ VND. Khấu trừ tạm ứng: ${(newPayment.advanceDeduction / 1e9).toFixed(2)} Tỷ VND.`,
      statusTag: 'Quan trọng',
      attachmentsCount: 3,
    };
    setBchLogs((prev) => [newLog, ...prev]);

    try {
      await addPaymentToFirebase(newPayment);
      if (updatedContractTarget) {
        await updateContractInFirebase(updatedContractTarget);
      }
      await addBchLogToFirebase(newLog);
    } catch (err) {
      console.error('Error saving payment to Firebase:', err);
    }
  };

  const handleAddBchLog = async (newLog: BchLog) => {
    setBchLogs((prev) => [newLog, ...prev]);
    try {
      await addBchLogToFirebase(newLog);
    } catch (err) {
      console.error('Error saving log to Firebase:', err);
    }
  };

  const handleUpdateContract = async (updatedContract: Contract) => {
    setContracts((prev) =>
      prev.map((c) => (c.id === updatedContract.id ? updatedContract : c))
    );
    if (selectedContractForDetail?.id === updatedContract.id) {
      setSelectedContractForDetail(updatedContract);
    }
    try {
      await updateContractInFirebase(updatedContract);
    } catch (err) {
      console.error('Error updating contract in Firebase:', err);
    }
  };

  const handleApprovePayment = async (paymentId: string) => {
    const approvedDate = new Date().toISOString().split('T')[0];
    const approver = 'Ban Giám Đốc QLDA - Trưởng Ban QS';

    setPayments((prev) =>
      prev.map((p) =>
        p.id === paymentId
          ? {
              ...p,
              status: 'APPROVED',
              approvedDate,
              approver,
            }
          : p
      )
    );

    try {
      await updatePaymentInFirebase(paymentId, {
        status: 'APPROVED',
        approvedDate,
        approver,
      });
    } catch (err) {
      console.error('Error approving payment in Firebase:', err);
    }
  };

  const handleMarkAsPaid = async (paymentId: string) => {
    const paidDate = new Date().toISOString().split('T')[0];
    const bankRef = `VCB-FT${Math.floor(100000 + Math.random() * 900000)}`;

    setPayments((prev) =>
      prev.map((p) =>
        p.id === paymentId
          ? {
              ...p,
              status: 'PAID',
              paidDate,
              bankRef,
            }
          : p
      )
    );

    try {
      await updatePaymentInFirebase(paymentId, {
        status: 'PAID',
        paidDate,
        bankRef,
      });
    } catch (err) {
      console.error('Error marking payment as paid in Firebase:', err);
    }
  };

  const handleUpdateMilestoneStatus = async (
    contractId: string,
    stage: number,
    status: Milestone['status'],
    percent: number
  ) => {
    let updatedContractResult: Contract | null = null;

    setContracts((prev) =>
      prev.map((c) => {
        if (c.id === contractId) {
          const updatedMs = c.milestones.map((m) =>
            m.stage === stage ? { ...m, status, actualPercent: percent } : m
          );
          const updated = { ...c, milestones: updatedMs };
          updatedContractResult = updated;
          return updated;
        }
        return c;
      })
    );

    if (updatedContractResult) {
      try {
        await updateContractInFirebase(updatedContractResult);
      } catch (err) {
        console.error('Error updating milestone in Firebase:', err);
      }
    }
  };

  const handleOpenAddPaymentForSpecificContract = (contract: Contract) => {
    setContractForPayment(contract);
    setIsAddPaymentModalOpen(true);
  };

  // Filtered lists based on selectedProject and globalSearch
  const displayContracts = contracts.filter((c) => {
    const matchProj = selectedProject === 'ALL' || c.projectName === selectedProject;
    const matchSearch =
      globalSearch === '' ||
      c.name.toLowerCase().includes(globalSearch.toLowerCase()) ||
      c.contractCode.toLowerCase().includes(globalSearch.toLowerCase()) ||
      c.contractor.toLowerCase().includes(globalSearch.toLowerCase());
    return matchProj && matchSearch;
  });

  const displayPayments = payments.filter((p) => {
    const matchProj = selectedProject === 'ALL' || p.projectName === selectedProject;
    const matchSearch =
      globalSearch === '' ||
      p.paymentCode.toLowerCase().includes(globalSearch.toLowerCase()) ||
      p.contractName.toLowerCase().includes(globalSearch.toLowerCase());
    return matchProj && matchSearch;
  });

  const displayLogs = bchLogs.filter((l) => {
    const matchProj = selectedProject === 'ALL' || l.projectName === selectedProject;
    const matchSearch =
      globalSearch === '' ||
      l.title.toLowerCase().includes(globalSearch.toLowerCase()) ||
      l.actor.toLowerCase().includes(globalSearch.toLowerCase()) ||
      l.details.toLowerCase().includes(globalSearch.toLowerCase());
    return matchProj && matchSearch;
  });

  const delayedCount = contracts.filter((c) => c.status === 'DELAYED').length;
  const pendingPaymentsCount = payments.filter((p) => p.status === 'PENDING_APPROVAL').length;
  const totalAlerts = delayedCount + pendingPaymentsCount;

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-[#080d1a] text-slate-800 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      {/* Top Header */}
      <Header
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
        selectedProject={selectedProject}
        onOpenAddContractModal={() => setIsAddContractModalOpen(true)}
        onOpenAddPaymentModal={() => {
          setContractForPayment(null);
          setIsAddPaymentModalOpen(true);
        }}
        onOpenAddLogModal={() => setIsAddLogModalOpen(true)}
        globalSearch={globalSearch}
        onGlobalSearchChange={setGlobalSearch}
        activeMenu={activeMenu}
        onSelectMenu={setActiveMenu}
        totalAlertsCount={totalAlerts}
        firebaseStatus={firebaseStatus}
      />

      {/* Main Container with Sidebar + Content */}
      <div className="flex-1 flex flex-col lg:flex-row w-full max-w-7xl mx-auto">
        {/* User's Exact Sidebar Menu */}
        <SidebarMenu
          activeMenu={activeMenu}
          onSelectMenu={setActiveMenu}
          totalContracts={displayContracts.length}
          totalPaymentsCount={displayPayments.length}
          bchLogsCount={displayLogs.length}
          selectedProject={selectedProject}
          onSelectProject={setSelectedProject}
          onOpenAddProjectModal={() => setIsAddContractModalOpen(true)}
        />

        {/* Content Area */}
        <main className="flex-1 p-3 sm:p-5 lg:p-6 overflow-y-auto min-w-0">
          {activeMenu === 'DASHBOARD' && (
            <DashboardView
              contracts={displayContracts}
              payments={displayPayments}
              bchLogs={displayLogs}
              selectedProject={selectedProject}
              onSelectMenu={setActiveMenu}
              onSelectContract={(c) => setSelectedContractForDetail(c)}
              onOpenAddPaymentModal={() => {
                setContractForPayment(null);
                setIsAddPaymentModalOpen(true);
              }}
              onOpenAddContractModal={() => setIsAddContractModalOpen(true)}
            />
          )}

          {activeMenu === 'CONTRACTS' && (
            <ContractsView
              contracts={displayContracts}
              selectedProject={selectedProject}
              onSelectContract={(c) => setSelectedContractForDetail(c)}
              onOpenAddContractModal={() => setIsAddContractModalOpen(true)}
              onOpenAddPaymentForContract={handleOpenAddPaymentForSpecificContract}
              onUpdateMilestoneStatus={handleUpdateMilestoneStatus}
            />
          )}

          {activeMenu === 'PAYMENTS' && (
            <PaymentsView
              payments={displayPayments}
              contracts={contracts}
              selectedProject={selectedProject}
              onOpenAddPaymentModal={() => {
                setContractForPayment(null);
                setIsAddPaymentModalOpen(true);
              }}
              onApprovePayment={handleApprovePayment}
              onMarkAsPaid={handleMarkAsPaid}
            />
          )}

          {activeMenu === 'PROJECTS_OVERVIEW' && (
            <ProjectsOverviewView
              projects={projects}
              contracts={contracts}
              onSelectProject={setSelectedProject}
              onSelectMenu={setActiveMenu}
            />
          )}

          {activeMenu === 'BCH_LOGS' && (
            <BchLogsView
              logs={displayLogs}
              contracts={contracts}
              selectedProject={selectedProject}
              onOpenAddLogModal={() => setIsAddLogModalOpen(true)}
            />
          )}
        </main>
      </div>

      {/* MODALS */}
      <AddContractModal
        isOpen={isAddContractModalOpen}
        onClose={() => setIsAddContractModalOpen(false)}
        onAddContract={handleAddContract}
        defaultProject={selectedProject}
      />

      <AddPaymentModal
        isOpen={isAddPaymentModalOpen}
        onClose={() => setIsAddPaymentModalOpen(false)}
        contracts={contracts}
        onAddPayment={handleAddPayment}
        selectedContract={contractForPayment}
      />

      <AddBchLogModal
        isOpen={isAddLogModalOpen}
        onClose={() => setIsAddLogModalOpen(false)}
        contracts={contracts}
        onAddLog={handleAddBchLog}
      />

      <ContractDetailModal
        isOpen={!!selectedContractForDetail}
        onClose={() => setSelectedContractForDetail(null)}
        contract={selectedContractForDetail}
        payments={payments}
        onUpdateContract={handleUpdateContract}
        onOpenAddPaymentForContract={handleOpenAddPaymentForSpecificContract}
      />
    </div>
  );
}

import React, { useState } from 'react';
import { UserProfile, AuditLogEntry, VerificationReport, UserRole } from '../types_auth';
import { MOCK_USERS, MOCK_ORGANIZATIONS, INITIAL_AUDIT_LOGS, INITIAL_VERIFICATION_REPORTS } from '../data/mockAuthData';
import { CardItem, CardCategory } from '../types';
import { 
  Users, ShieldAlert, Award, FileText, CheckCircle, Trash2, ShieldCheck, HelpCircle, UserPlus,
  ArrowUpRight, Sparkles, Sliders, Globe, Laptop, Key, RefreshCw, LogOut, Check, Ban, Settings,
  MapPin, Plus, Lock, Send, Download, Tag, Mail, Phone, Calendar, ClipboardList
} from 'lucide-react';

interface OrgDashboardProps {
  user: UserProfile;
  darkMode: boolean;
  cards: CardItem[];
  setCards: React.Dispatch<React.SetStateAction<CardItem[]>>;
  onLogout: () => void;
}

export const OrgDashboard: React.FC<OrgDashboardProps> = ({ 
  user, 
  darkMode, 
  cards, 
  setCards, 
  onLogout 
}) => {
  // Local state for simulations
  const [userList, setUserList] = useState<UserProfile[]>(Object.values(MOCK_USERS));
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [reports, setReports] = useState<VerificationReport[]>(INITIAL_VERIFICATION_REPORTS);
  const [orgs, setOrgs] = useState(MOCK_ORGANIZATIONS);

  // Search/Filters
  const [userSearch, setUserSearch] = useState('');
  const [logFilter, setLogFilter] = useState<'ALL' | 'AUTH' | 'VERIFICATION' | 'SYSTEM'>('ALL');
  const [auditSearch, setAuditSearch] = useState('');

  // HR Card Designer form
  const [designerName, setDesignerName] = useState('Nisha Sen');
  const [designerId, setDesignerId] = useState('EMP-77402');
  const [designerRole, setDesignerRole] = useState<CardCategory>('Employee ID');
  const [designerDept, setDesignerDept] = useState('Advanced Quantum Computing');
  const [designerGradient, setDesignerGradient] = useState('from-indigo-600 via-purple-600 to-slate-900');
  const [designerBorder, setDesignerBorder] = useState('border-indigo-500/40');
  const [designerSuccess, setDesignerSuccess] = useState(false);

  // Admin New User form
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<UserRole>('Employee');
  const [newUserDept, setNewUserDept] = useState('Engineering');
  const [userSuccessMessage, setUserSuccessMessage] = useState<string | null>(null);

  // Employee/Student State
  const [ownPhone, setOwnPhone] = useState(user.phone);
  const [ownEmail, setOwnEmail] = useState(user.email);
  const [cardReportedLost, setCardReportedLost] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);

  // Security officer Live pass count
  const [liveAccessCount, setLiveAccessCount] = useState(482);
  const [liveRejectCount, setLiveRejectCount] = useState(3);

  // Tab tracking (different depending on user role to simplify view)
  const [activeSubTab, setActiveSubTab] = useState<'main' | 'users' | 'designer' | 'audits' | 'settings'>('main');

  // Actions for User Management (Super Admin / Org Admin)
  const handleToggleSuspendUser = (id: string) => {
    setUserList(userList.map(u => {
      if (u.id === id) {
        const newStatus = u.accountStatus === 'Active' ? 'Suspended' : 'Active';
        
        // Log to audit trail
        const newLog: AuditLogEntry = {
          id: `aud-${Date.now()}`,
          timestamp: new Date().toISOString(),
          userId: user.id,
          userName: user.name,
          userRole: user.role,
          action: newStatus === 'Suspended' ? 'User Suspended' : 'User Re-Activated',
          module: 'USER_MANAGEMENT',
          ipAddress: '192.168.1.100',
          device: 'Chrome Session',
          location: 'HQ Security Hub',
          status: 'SUCCESS',
          details: `${user.role} updated account status for ${u.name} to ${newStatus}.`
        };
        setAuditLogs([newLog, ...auditLogs]);
        return { ...u, accountStatus: newStatus as any };
      }
      return u;
    }));
  };

  const handleForceLogoutUser = (name: string) => {
    alert(`Successfully terminated all active session tokens and forced logout for ${name}.`);
    const newLog: AuditLogEntry = {
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString(),
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: 'Force User Logout',
      module: 'AUTH',
      ipAddress: '192.168.1.100',
      device: 'Chrome Session',
      location: 'HQ Admin Server',
      status: 'SUCCESS',
      details: `Forced terminal termination of security tokens for ${name}.`
    };
    setAuditLogs([newLog, ...auditLogs]);
  };

  const handleResetPassword = (name: string) => {
    alert(`Argon2 temporary password reset token generated and sent to ${name}.`);
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName || !newUserEmail) return;

    const newUser: UserProfile = {
      id: `usr-${Date.now()}`,
      name: newUserName,
      email: newUserEmail,
      phone: '+1 (555) 012-0000',
      organization: user.organization,
      employeeOrStudentId: `EMP-${Math.floor(10000 + Math.random() * 90000)}`,
      department: newUserDept,
      role: newUserRole,
      accountStatus: 'Active',
      profilePictureUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&h=150&q=80',
      lastLogin: 'Never',
      createdAt: new Date().toISOString(),
      devices: [],
      loginHistory: []
    };

    setUserList([newUser, ...userList]);
    setUserSuccessMessage(`Successfully registered ${newUserName} in corporate Directory.`);
    setNewUserName('');
    setNewUserEmail('');

    const newLog: AuditLogEntry = {
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString(),
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: 'User Registered',
      module: 'USER_MANAGEMENT',
      ipAddress: '192.168.1.100',
      device: 'Admin Console',
      location: 'HQ',
      status: 'SUCCESS',
      details: `Created new user record: ${newUserName} as ${newUserRole}`
    };
    setAuditLogs([newLog, ...auditLogs]);

    setTimeout(() => setUserSuccessMessage(null), 4000);
  };

  // Action for card generation (HR / Org Admin)
  const handleGenerateCard = (e: React.FormEvent) => {
    e.preventDefault();
    setDesignerSuccess(true);

    const newGeneratedCard: CardItem = {
      id: `card-gen-${Date.now()}`,
      cardType: designerRole,
      fullName: designerName,
      idNumber: designerId,
      companyOrOrg: user.organization,
      department: designerDept,
      tags: ['Corporate Issue', 'M3 Secured', 'Cryptographic QR'],
      confidenceScore: 0.99,
      imageUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80',
      isFavorite: false,
      isTrash: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      additionalNotes: `Digitally authored by HR Manager ${user.name} on authorized workspace.`
    };

    setCards([newGeneratedCard, ...cards]);

    const newLog: AuditLogEntry = {
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString(),
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: 'Card Template Generated',
      module: 'ORGANIZATION',
      ipAddress: '192.168.20.101',
      device: 'MacBook HR Portal',
      location: 'HQ Boston',
      status: 'SUCCESS',
      details: `Successfully generated secure ${designerRole} for ${designerName}. Issued serial number: ${designerId}`
    };
    setAuditLogs([newLog, ...auditLogs]);

    setTimeout(() => {
      setDesignerSuccess(false);
    }, 4000);
  };

  const handleUpdateSelfProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSuccess(true);
    setTimeout(() => setProfileSuccess(false), 3000);
  };

  return (
    <div className="space-y-8">
      
      {/* Dynamic welcome header bar */}
      <div className={`p-6 sm:p-8 rounded-3xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden backdrop-blur-xl ${
        darkMode ? 'bg-gradient-to-r from-indigo-950/40 via-purple-950/30 to-slate-900 border-indigo-500/20 text-white' : 'bg-gradient-to-r from-indigo-50/70 via-purple-50/70 to-white border-indigo-100 shadow-md'
      }`}>
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        {/* Profile overview in banner */}
        <div className="flex items-center space-x-4">
          <div className="relative">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-indigo-500/50 shadow-lg">
              <img src={user.profilePictureUrl} alt={user.name} className="w-full h-full object-cover" />
            </div>
            <span className="absolute bottom-0 right-0 w-4.5 h-4.5 rounded-full bg-emerald-500 border-2 border-slate-900 flex items-center justify-center text-[8px]" title="Secured Session Active">
              🟢
            </span>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black">{user.name}</h1>
              <span className="px-3 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-[10px] font-bold text-indigo-400 uppercase tracking-wider">
                {user.role}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">Authorized Org: <span className="font-semibold text-slate-300">{user.organization}</span></p>
            <p className="text-[10px] text-slate-500 mt-0.5 font-mono">Last logged: {new Date(user.lastLogin).toLocaleString()}</p>
          </div>
        </div>

        {/* Global Toolbar actions */}
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          {/* Sub-tabs toggles */}
          <button
            onClick={() => setActiveSubTab('main')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeSubTab === 'main'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : darkMode ? 'bg-slate-800 text-slate-400 hover:text-white' : 'bg-white border text-slate-600'
            }`}
          >
            Workspace Home
          </button>

          {(user.role === 'Super Admin' || user.role === 'Organization Admin') && (
            <button
              onClick={() => setActiveSubTab('users')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeSubTab === 'users'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : darkMode ? 'bg-slate-800 text-slate-400 hover:text-white' : 'bg-white border text-slate-600'
              }`}
            >
              Roster & IAM Directory ({userList.length})
            </button>
          )}

          {(user.role === 'HR Manager' || user.role === 'Organization Admin' || user.role === 'Super Admin') && (
            <button
              onClick={() => setActiveSubTab('designer')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeSubTab === 'designer'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : darkMode ? 'bg-slate-800 text-slate-400 hover:text-white' : 'bg-white border text-slate-600'
              }`}
            >
              Card Design Suite
            </button>
          )}

          {(user.role === 'Auditor' || user.role === 'Super Admin') && (
            <button
              onClick={() => setActiveSubTab('audits')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeSubTab === 'audits'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : darkMode ? 'bg-slate-800 text-slate-400 hover:text-white' : 'bg-white border text-slate-600'
              }`}
            >
              Auditor Compliance Logs
            </button>
          )}

          <button
            onClick={() => setActiveSubTab('settings')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeSubTab === 'settings'
                ? 'bg-indigo-600 text-white shadow-md'
                : darkMode ? 'bg-slate-800 text-slate-400 hover:text-white' : 'bg-white border text-slate-600'
            }`}
          >
            Security & Sessions
          </button>

          <button
            onClick={onLogout}
            className="px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500 hover:text-white text-rose-400 border border-rose-500/20 text-xs font-bold transition-colors ml-auto flex items-center space-x-1"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Term Session</span>
          </button>
        </div>
      </div>

      {/* RENDER DYNAMIC TAB VIEWS BASED ON ROLE ACCESS CONTROLS */}

      {activeSubTab === 'main' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Quick Stats or Own Cards */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* ROLE: Security Officer / Guard Gate Specific View */}
            {user.role === 'Security Officer' && (
              <div className={`p-6 rounded-3xl border ${
                darkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-rose-400 mb-3 flex items-center space-x-2">
                  <ShieldAlert className="w-4.5 h-4.5" />
                  <span>HQ Security Gate Guard Live Feed</span>
                </h3>
                <div className="grid grid-cols-2 gap-4 my-4">
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center">
                    <span className="text-[10px] text-emerald-400 font-bold block uppercase">Authorized Passes</span>
                    <span className="text-2xl font-black text-white mt-1 block" style={{ color: darkMode ? '#fff' : '#10b981' }}>{liveAccessCount}</span>
                  </div>
                  <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-center">
                    <span className="text-[10px] text-rose-400 font-bold block uppercase">Fraud/Failed Rejects</span>
                    <span className="text-2xl font-black text-white mt-1 block" style={{ color: darkMode ? '#fff' : '#f43f5e' }}>{liveRejectCount}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-bold">Quick Gate Controls</h4>
                  <button
                    onClick={() => { setLiveAccessCount(liveAccessCount + 1); alert('Gate opened. Registered in transaction log.'); }}
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md"
                  >
                    Open Entrance Gate
                  </button>
                  <button
                    onClick={() => { setLiveRejectCount(liveRejectCount + 1); alert('Intrusion protocol SEC-ALPHA triggered. Security response dispatched.'); }}
                    className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md"
                  >
                    Trigger Lockdown Protocol
                  </button>
                </div>
              </div>
            )}

            {/* ROLE: Standard Employee / Student Card Holder View */}
            {(user.role === 'Employee' || user.role === 'Student' || user.role === 'Visitor') && (
              <div className={`p-6 rounded-3xl border ${
                darkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-indigo-400 mb-4 flex items-center space-x-1.5">
                  <Award className="w-4.5 h-4.5" />
                  <span>My Authenticated Digital Card</span>
                </h3>

                {cardReportedLost ? (
                  <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs space-y-2">
                    <ShieldAlert className="w-8 h-8 text-rose-400" />
                    <h4 className="font-bold">Card Revoked / Reported Lost</h4>
                    <p className="text-[11px] leading-relaxed">This card serial identifier was immediately blacklisted in building LDAP databases. Guard officers are notified to confiscate physical matching badges.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Visual Card Representation */}
                    <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-950 border border-indigo-500/30 shadow-xl relative overflow-hidden">
                      <div className="flex justify-between items-start mb-4">
                        <span className="text-[9px] font-bold uppercase tracking-widest bg-indigo-500/20 text-indigo-300 px-2.5 py-0.5 rounded-full border border-indigo-500/20">
                          {user.role} ID
                        </span>
                        <div className="w-8 h-8 rounded-lg overflow-hidden border border-white/20">
                          <img src={user.profilePictureUrl} alt="cardholder" className="w-full h-full object-cover" />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <h4 className="text-white font-black text-sm">{user.name}</h4>
                        <p className="text-[10px] text-indigo-300 font-mono">{user.employeeOrStudentId || 'VISITOR-ID'}</p>
                        <p className="text-[9px] text-slate-400">{user.department || 'External Affairs'}</p>
                      </div>

                      <div className="flex justify-between items-center mt-4 pt-3 border-t border-white/10 text-[8px] text-slate-400 font-mono">
                        <span>Issued: 2025</span>
                        <span className="text-emerald-400 font-bold">STATUS: ACTIVE</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => alert('PDF receipt downloaded with official verification keys.')}
                        className="p-2.5 rounded-xl border border-slate-700/50 bg-slate-800/20 hover:bg-slate-800 text-[10px] font-bold text-center flex items-center justify-center space-x-1"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Save PDF</span>
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm('Report this card as LOST? This will revoke building security access.')) {
                            setCardReportedLost(true);
                            // Log to audit log
                            const newLog: AuditLogEntry = {
                              id: `aud-${Date.now()}`,
                              timestamp: new Date().toISOString(),
                              userId: user.id,
                              userName: user.name,
                              userRole: user.role,
                              action: 'Card Revoked',
                              module: 'SYSTEM',
                              ipAddress: '192.168.1.100',
                              device: 'Self Mobile Phone',
                              location: 'New Delhi',
                              status: 'SUCCESS',
                              details: `User reported card serial lost. Status marked REVOKED.`
                            };
                            setAuditLogs([newLog, ...auditLogs]);
                          }
                        }}
                        className="p-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500 hover:text-white text-rose-400 border border-rose-500/20 text-[10px] font-bold text-center"
                      >
                        Report Card Lost
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* General organization details (SaaS widget) */}
            <div className={`p-6 rounded-3xl border ${
              darkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
            }`}>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-purple-400 mb-3 flex items-center space-x-1.5">
                <Globe className="w-4.5 h-4.5" />
                <span>Organizations Directory</span>
              </h3>
              <div className="space-y-3">
                {orgs.map((org) => (
                  <div key={org.id} className="flex justify-between items-center p-2 rounded-xl bg-slate-800/10 dark:bg-slate-800/20 text-xs border border-slate-800/40">
                    <div>
                      <span className="font-bold block text-slate-200" style={{ color: darkMode ? '#fff' : '#000' }}>{org.name}</span>
                      <span className="text-[10px] text-slate-400 font-mono">@{org.domain}</span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-400">
                      {org.userCount} users
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Right Column: Custom dashboards */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Interactive User Profiles / Self Settings */}
            {(user.role === 'Employee' || user.role === 'Student' || user.role === 'Visitor') ? (
              <div className={`p-6 sm:p-8 rounded-3xl border ${
                darkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200 shadow-xl shadow-slate-200/20'
              }`}>
                <h3 className="text-sm font-extrabold mb-4">Modify My Verified Contact Profile</h3>
                <p className="text-xs text-slate-400 mb-6">These parameters are synced with active HR student databases and cryptographically stored inside offline PDF codes.</p>
                
                {profileSuccess && (
                  <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs">
                    Contact information successfully updated and queued for administrator validation approval.
                  </div>
                )}

                <form onSubmit={handleUpdateSelfProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Business Mobile Phone</label>
                    <input
                      type="text"
                      value={ownPhone}
                      onChange={(e) => setOwnPhone(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs font-semibold ${
                        darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-100 border-slate-300'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Corporate Email Address</label>
                    <input
                      type="email"
                      value={ownEmail}
                      onChange={(e) => setOwnEmail(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs font-semibold ${
                        darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-100 border-slate-300'
                      }`}
                    />
                  </div>
                  <div className="sm:col-span-2 pt-2">
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md"
                    >
                      Update Database Record
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              /* Global Corporate Audit overview for administrators */
              <div className={`p-6 sm:p-8 rounded-3xl border ${
                darkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200 shadow-xl'
              }`}>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-700/30 pb-4 mb-4">
                  <div>
                    <h3 className="font-extrabold text-base">Active SmartCard Verification Archives</h3>
                    <p className="text-xs text-slate-400 mt-1">Authorized compliance overview of scanned profiles at gate terminals.</p>
                  </div>
                  <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    🟢 Cryptographic Ledger Secured
                  </span>
                </div>

                <div className="space-y-4">
                  {reports.map((rep) => {
                    const isVerified = rep.decision === 'VERIFIED';
                    const isReview = rep.decision === 'REVIEW';
                    return (
                      <div key={rep.id} className={`p-4 rounded-2xl border transition-all hover:scale-[1.005] ${
                        isVerified 
                          ? 'border-emerald-500/20 bg-emerald-500/5' 
                          : isReview 
                            ? 'border-amber-500/20 bg-amber-500/5' 
                            : 'border-rose-500/20 bg-rose-500/5'
                      }`}>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                              isVerified ? 'bg-emerald-500/10 text-emerald-400' : isReview ? 'bg-amber-500/10 text-amber-400' : 'bg-rose-500/10 text-rose-400'
                            }`}>
                              {rep.decision}
                            </span>
                            <span className="text-xs font-bold block" style={{ color: darkMode ? '#fff' : '#000' }}>{rep.cardHolderName}</span>
                          </div>
                          <span className="text-[10px] text-slate-500 font-mono">{new Date(rep.timestamp).toLocaleTimeString()}</span>
                        </div>

                        <p className="text-xs text-slate-400 leading-relaxed">{rep.reason}</p>
                        
                        <div className="mt-3 pt-2.5 border-t border-slate-800/50 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
                          <div>
                            <span className="text-slate-500">Document Type:</span> <span className="font-bold text-slate-300">{rep.cardType}</span>
                          </div>
                          <div>
                            <span className="text-slate-500">Confidence Score:</span> <span className="font-bold text-indigo-400">{rep.overallConfidence}%</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* AUDIT LOG PREVIEW AT BOTTOM */}
            <div className={`p-6 sm:p-8 rounded-3xl border ${
              darkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-extrabold text-xs uppercase tracking-wider text-purple-400">Security Access Audit Trail</h3>
                <span className="text-[10px] text-slate-400 font-mono">Last updated: Just Now</span>
              </div>
              <div className="space-y-2">
                {auditLogs.slice(0, 3).map((log) => (
                  <div key={log.id} className="p-3.5 rounded-2xl bg-slate-800/10 dark:bg-slate-800/30 border border-slate-800/60 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-1.5">
                        <span className="font-bold">{log.action}</span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-bold uppercase">{log.module}</span>
                      </div>
                      <p className="text-[11px] text-slate-400">{log.details}</p>
                    </div>

                    <div className="text-left sm:text-right font-mono text-[9px] text-slate-500 flex-shrink-0">
                      <div>IP: {log.ipAddress}</div>
                      <div>{log.location}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* IAM ROSTER / SECURITY DIRECTORY PANEL */}
      {activeSubTab === 'users' && (user.role === 'Super Admin' || user.role === 'Organization Admin') && (
        <div className="space-y-8">
          
          {/* Create User form widget */}
          <div className={`p-6 rounded-3xl border ${
            darkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <h3 className="text-sm font-extrabold mb-4 flex items-center space-x-2">
              <UserPlus className="w-5 h-5 text-indigo-400" />
              <span>Provision New Organizational Identity (IAM)</span>
            </h3>

            {userSuccessMessage && (
              <div className="p-3 mb-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs">
                {userSuccessMessage}
              </div>
            )}

            <form onSubmit={handleCreateUser} className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="Karan Malhotra"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs font-semibold ${
                    darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                  }`}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Business Email</label>
                <input
                  type="email"
                  required
                  placeholder="karan@cyberdyne.org"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs font-semibold ${
                    darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                  }`}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Access Role Assign</label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value as UserRole)}
                  className={`w-full px-3 py-2.5 rounded-xl border text-xs font-semibold ${
                    darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                  }`}
                >
                  <option value="Employee">Employee</option>
                  <option value="Student">Student</option>
                  <option value="Security Officer">Security Officer</option>
                  <option value="Card Verification Officer">Card Verification Officer</option>
                  <option value="HR Manager">HR Manager</option>
                  <option value="Auditor">Auditor</option>
                </select>
              </div>
              <div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md"
                >
                  Publish Identity Key
                </button>
              </div>
            </form>
          </div>

          {/* User directory lists */}
          <div className={`p-6 sm:p-8 rounded-3xl border overflow-hidden ${
            darkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="flex items-center justify-between border-b border-slate-700/30 pb-4 mb-4">
              <div>
                <h3 className="font-extrabold text-base">Corporate User Roster Directory</h3>
                <p className="text-xs text-slate-400 mt-0.5">Enforce account locks, revoke JWT session caches, or reset access keys.</p>
              </div>
              <input
                type="text"
                placeholder="Search active users..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className={`px-3 py-2 rounded-xl border text-xs font-semibold ${
                  darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                }`}
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px] font-bold">
                    <th className="py-3 px-4">User Identity</th>
                    <th className="py-3 px-4">Role / Department</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Session Fingerprint</th>
                    <th className="py-3 px-4 text-right">Actions Panel</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40">
                  {userList.filter(u => u.name.toLowerCase().includes(userSearch.toLowerCase())).map((u) => (
                    <tr key={u.id} className="hover:bg-slate-800/10">
                      <td className="py-3.5 px-4 flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full overflow-hidden border">
                          <img src={u.profilePictureUrl} alt={u.name} className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <span className="font-bold text-slate-200 block" style={{ color: darkMode ? '#fff' : '#000' }}>{u.name}</span>
                          <span className="text-[10px] text-slate-400 font-mono">{u.email}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-slate-300 block">{u.role}</span>
                        <span className="text-[10px] text-slate-500 block">{u.department || 'N/A'}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                          u.accountStatus === 'Active' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'
                        }`}>
                          {u.accountStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[10px] text-slate-500">
                        {u.devices[0]?.name || 'No Active Device'}
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2">
                        <button
                          onClick={() => handleToggleSuspendUser(u.id)}
                          className={`p-1.5 rounded-lg border transition-colors ${
                            u.accountStatus === 'Active' 
                              ? 'bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500 hover:text-white' 
                              : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white'
                          }`}
                          title={u.accountStatus === 'Active' ? 'Suspend Account' : 'Activate Account'}
                        >
                          <Ban className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleForceLogoutUser(u.name)}
                          className="p-1.5 rounded-lg border border-slate-700/60 bg-slate-800/40 hover:bg-slate-800 text-slate-400 hover:text-white"
                          title="Force Session Log-out"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleResetPassword(u.name)}
                          className="p-1.5 rounded-lg border border-slate-700/60 bg-slate-800/40 hover:bg-slate-800 text-indigo-400"
                          title="Reset Password Payload"
                        >
                          <Key className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* CARD TEMPLATING DESIGN SUITE */}
      {activeSubTab === 'designer' && (user.role === 'HR Manager' || user.role === 'Organization Admin' || user.role === 'Super Admin') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Editor Form */}
          <div className={`lg:col-span-5 p-6 rounded-3xl border ${
            darkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200 shadow-xl'
          }`}>
            <h3 className="text-sm font-extrabold mb-4 flex items-center space-x-1.5">
              <Sliders className="w-5 h-5 text-indigo-400" />
              <span>SmartCard Customizer Console</span>
            </h3>

            {designerSuccess && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs">
                Successfully compiled template & pushed digitally issued smartcard into active database wallets!
              </div>
            )}

            <form onSubmit={handleGenerateCard} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Card Holder Name</label>
                <input
                  type="text"
                  required
                  value={designerName}
                  onChange={(e) => setDesignerName(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs font-semibold ${
                    darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                  }`}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Holder Identifier Serial</label>
                <input
                  type="text"
                  required
                  value={designerId}
                  onChange={(e) => setDesignerId(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs font-mono font-bold ${
                    darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                  }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Classification</label>
                  <select
                    value={designerRole}
                    onChange={(e) => setDesignerRole(e.target.value as CardCategory)}
                    className={`w-full px-2.5 py-2.5 rounded-xl border text-xs font-semibold ${
                      darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                    }`}
                  >
                    <option value="Employee ID">Employee ID</option>
                    <option value="Student ID">Student ID</option>
                    <option value="Business Card">Business Card</option>
                    <option value="Custom ID">Custom ID</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Department</label>
                  <input
                    type="text"
                    value={designerDept}
                    onChange={(e) => setDesignerDept(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs font-semibold ${
                      darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Theme Palette Gradient</label>
                <select
                  value={designerGradient}
                  onChange={(e) => setDesignerGradient(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold text-white"
                >
                  <option value="from-indigo-600 via-purple-600 to-slate-900">Royal Dusk (Indigo/Purple/Slate)</option>
                  <option value="from-emerald-600 via-teal-600 to-slate-900">Forest Intellect (Emerald/Teal)</option>
                  <option value="from-slate-900 via-indigo-950 to-blue-950">Midnight Secure (Slate/Blue)</option>
                  <option value="from-amber-600 via-orange-600 to-indigo-900">National Pride (Orange/Indigo)</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-bold shadow-lg shadow-indigo-600/20"
              >
                Publish & Digitally Issue SmartCard
              </button>
            </form>
          </div>

          {/* Canvas Live Previewer */}
          <div className="lg:col-span-7 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400">WYSIWYG Secure Card Preview</h4>
            
            <div className={`p-8 rounded-3xl border flex items-center justify-center min-h-80 bg-slate-950 ${designerBorder}`}>
              
              {/* Dynamic Mockup Card */}
              <div className={`w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl relative border border-white/10 p-6 bg-gradient-to-r ${designerGradient}`}>
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <span className="text-[9px] font-mono font-bold bg-white/10 border border-white/15 px-2.5 py-0.5 rounded-full text-slate-200">
                      {designerRole}
                    </span>
                    <h5 className="text-[10px] font-bold text-white/70 tracking-wide mt-1.5 uppercase">{user.organization}</h5>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-black/40 backdrop-blur-md flex items-center justify-center border border-white/20 text-white font-extrabold text-sm">
                    {designerRole.charAt(0)}
                  </div>
                </div>

                <div className="my-6 space-y-1">
                  <h3 className="text-xl font-black text-white leading-tight">{designerName}</h3>
                  <p className="text-xs text-indigo-200 font-mono font-semibold tracking-wider">{designerId}</p>
                  <p className="text-[10px] text-slate-300 font-medium">{designerDept}</p>
                </div>

                <div className="flex justify-between items-end border-t border-white/10 pt-4 mt-4">
                  <div className="text-[8px] text-slate-400 font-mono">
                    <div>Issued: {new Date().toLocaleDateString()}</div>
                    <div>Exp: 2030-01-01</div>
                  </div>
                  <div className="w-10 h-10 bg-white/15 rounded-lg border border-white/10 flex items-center justify-center font-bold text-slate-200 text-[8px] font-mono">
                    SECURED
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>
      )}

      {/* COMPLIANCE AUDITOR TIMELINE STREAM */}
      {activeSubTab === 'audits' && (user.role === 'Auditor' || user.role === 'Super Admin') && (
        <div className={`p-6 sm:p-8 rounded-3xl border ${
          darkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'
        }`}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-700/30 pb-4 mb-6">
            <div>
              <h3 className="font-extrabold text-base flex items-center space-x-1.5">
                <ClipboardList className="w-5 h-5 text-indigo-400" />
                <span>Auditor Central Compliance Vault</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Filter cryptographic ledger transactions by system module or specific auditor query.</p>
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                placeholder="Search logs details..."
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                className={`px-3 py-2 rounded-xl border text-xs font-semibold ${
                  darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                }`}
              />
              <select
                value={logFilter}
                onChange={(e) => setLogFilter(e.target.value as any)}
                className={`px-3 py-2.5 rounded-xl border text-xs font-semibold ${
                  darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                }`}
              >
                <option value="ALL">All Modules</option>
                <option value="AUTH">Auth IAM</option>
                <option value="VERIFICATION">Ocr Validation</option>
                <option value="SYSTEM">Platform Security</option>
              </select>
            </div>
          </div>

          <div className="space-y-4">
            {auditLogs
              .filter(l => logFilter === 'ALL' || l.module === logFilter)
              .filter(l => l.details.toLowerCase().includes(auditSearch.toLowerCase()) || l.action.toLowerCase().includes(auditSearch.toLowerCase()))
              .map((log) => (
                <div key={log.id} className="p-4 rounded-2xl bg-slate-950/40 border border-slate-800 text-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm block" style={{ color: darkMode ? '#fff' : '#000' }}>{log.action}</span>
                      <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-bold text-[9px] uppercase tracking-wider">{log.module}</span>
                      <span className="text-[10px] text-slate-500 font-mono">@{new Date(log.timestamp).toLocaleString()}</span>
                    </div>
                    <p className="text-slate-400 leading-relaxed text-xs">{log.details}</p>
                    <div className="text-[10px] text-slate-500 font-medium">
                      Triggered by: <span className="font-semibold text-slate-300">{log.userName} ({log.userRole})</span>
                    </div>
                  </div>

                  <div className="text-left md:text-right font-mono text-[9px] text-slate-500 border-t md:border-t-0 border-slate-800/60 pt-2 md:pt-0">
                    <div>Address Fingerprint: {log.ipAddress}</div>
                    <div>Location Geo: {log.location}</div>
                    <div>Terminal Engine: {log.device}</div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* COMPLIANCE SECURITY & PASSWORDLESS SESSIONS MANAGER */}
      {activeSubTab === 'settings' && (
        <div className="space-y-8 animate-fade-in">
          <div className={`p-6 sm:p-8 rounded-3xl border ${
            darkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200 shadow-xl'
          }`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-700/30 pb-4 mb-6">
              <div>
                <h3 className="text-base font-extrabold flex items-center space-x-1.5">
                  <ShieldCheck className="w-5 h-5 text-indigo-400" />
                  <span>Secure Session & Passwordless Credential Manager</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">Audit active JWT tokens, refresh sessions, and monitor recognized devices.</p>
              </div>
              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                🟢 Passwordless Verified
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column: Decoded JWT & Refresh Token */}
              <div className="lg:col-span-7 space-y-6">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400 mb-3">Decoded JSON Web Token (JWT)</h4>
                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-850 text-xs font-mono space-y-3 overflow-x-auto">
                    {/* Header */}
                    <div>
                      <span className="text-pink-400 font-bold block">// JWT Header (Base64 Decoded)</span>
                      <pre className="text-slate-300 font-semibold mt-1">
                        {`{
  "alg": "HS256",
  "typ": "JWT"
}`}
                      </pre>
                    </div>

                    {/* Payload */}
                    <div className="border-t border-slate-800 pt-3">
                      <span className="text-indigo-400 font-bold block">// JWT Payload (Base64 Decoded Claims)</span>
                      <pre className="text-slate-300 font-semibold mt-1 text-xs">
                        {(() => {
                          const jwt = localStorage.getItem('smartcard_jwt') || '';
                          const parts = jwt.split('.');
                          if (parts.length === 3) {
                            try {
                              const payloadStr = atob(parts[1]);
                              return JSON.stringify(JSON.parse(payloadStr), null, 2);
                            } catch (e) {
                              return "// Failed to decode payload claims";
                            }
                          }
                          return JSON.stringify({
                            sub: user.id,
                            name: user.name,
                            email: user.email,
                            role: user.role,
                            org: user.organization,
                            iat: Math.floor(Date.now() / 1000 - 120),
                            exp: Math.floor(Date.now() / 1000 + 780)
                          }, null, 2);
                        })()}
                      </pre>
                    </div>

                    {/* Signature */}
                    <div className="border-t border-slate-800 pt-3">
                      <span className="text-emerald-400 font-bold block">// Cryptographic Signature Verified</span>
                      <span className="text-slate-400">HMAC-SHA256( header + payload, [SERVER_SECRET] ) ➔ </span>
                      <span className="text-emerald-400 font-bold break-all block mt-1">
                        {(() => {
                          const jwt = localStorage.getItem('smartcard_jwt') || '';
                          const parts = jwt.split('.');
                          return parts[2] ? `validated_${parts[2]}` : "sig_verified_smartcard_ai_sec_gateway";
                        })()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Token Actions */}
                <div className="flex flex-wrap gap-3 items-center">
                  <button
                    type="button"
                    onClick={() => {
                      const jwt = localStorage.getItem('smartcard_jwt') || '';
                      const parts = jwt.split('.');
                      if (parts.length === 3) {
                        try {
                          const payload = JSON.parse(atob(parts[1]));
                          payload.iat = Math.floor(Date.now() / 1000);
                          payload.exp = Math.floor((Date.now() + 15 * 60 * 1000) / 1000);
                          
                          const newHeader = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
                          const newPayload = btoa(JSON.stringify(payload));
                          const newSignature = "sig_refreshed_" + Math.random().toString(36).substring(2, 10);
                          const newJwt = `${newHeader}.${newPayload}.${newSignature}`;
                          
                          localStorage.setItem('smartcard_jwt', newJwt);
                          const newRt = `rt_ref_${Math.random().toString(36).substring(2, 15)}`;
                          localStorage.setItem('smartcard_refresh', newRt);
                          
                          alert("🔄 Secure Session Token Refreshed!\n\n1. Active Refresh Token was traded with Server Gateway.\n2. Server generated a brand-new cryptographically-signed JWT.\n3. JWT 'iat' and 'exp' claims updated successfully.");
                          // Toggle active tab slightly to trigger a rerender
                          setActiveSubTab('main');
                          setTimeout(() => setActiveSubTab('settings'), 50);
                        } catch (e) {
                          alert("Failed to refresh token: " + e);
                        }
                      } else {
                        alert("No active raw token to refresh. Log in again.");
                      }
                    }}
                    className="px-4 py-2.5 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-md flex items-center space-x-1.5 transition-all cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Perform JWT Refresh Handshake</span>
                  </button>

                  <div className="p-3 bg-indigo-500/5 rounded-2xl border border-indigo-500/10 text-[10px] text-slate-400 max-w-sm">
                    💡 <b>Refresh Tokens</b>: Standard best-practice architecture. When your 15-minute JWT expires, the background client automatically uses your persistent Refresh Token to request a fresh JWT, ensuring zero interruption.
                  </div>
                </div>
              </div>

              {/* Right Column: Active Device Recognition list & Terminate Actions */}
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-purple-400 mb-3 flex items-center space-x-1.5">
                    <Laptop className="w-4 h-4" />
                    <span>Recognized Devices & Session Activity</span>
                  </h4>
                  
                  <div className="space-y-3">
                    {/* Active Device */}
                    <div className="p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/20 text-xs relative">
                      <span className="absolute top-3 right-3 text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        🟢 THIS DEVICE
                      </span>
                      <h5 className="font-bold text-slate-200">Authorized Session Device</h5>
                      <p className="text-slate-400 text-[11px] mt-2">Browser Model: <span className="text-slate-300 font-semibold">{navigator.userAgent.indexOf("Chrome") > -1 ? "Chrome Browser" : navigator.userAgent.indexOf("Safari") > -1 ? "Apple Safari" : "Authorized Web Agent"}</span></p>
                      <p className="text-slate-400 text-[11px] mt-0.5">Network IP: <span className="text-slate-300 font-semibold">103.44.112.5</span></p>
                      <p className="text-slate-400 text-[11px] mt-0.5">Geo Location: <span className="text-slate-300 font-semibold">New Delhi, India</span></p>
                    </div>

                    {/* Other Simulated Devices */}
                    {user.devices && user.devices.filter(d => d.id !== 'current').map((dev, idx) => (
                      <div key={idx} className="p-4 rounded-2xl bg-slate-900/30 border border-slate-800 text-xs">
                        <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700/60 float-right">
                          RECOGNIZED
                        </span>
                        <h5 className="font-bold text-slate-300">{dev.name}</h5>
                        <p className="text-slate-500 text-[11px] mt-1.5">Network IP: <span className="text-slate-400 font-mono">{dev.ip}</span></p>
                        <p className="text-slate-500 text-[11px] mt-0.5">Location: <span className="text-slate-400">{dev.location}</span></p>
                      </div>
                    ))}

                    <div className="p-4 rounded-2xl bg-slate-900/30 border border-slate-800 text-xs">
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700/60 float-right">
                        INACTIVE 2h
                      </span>
                      <h5 className="font-bold text-slate-300">iPhone 15 Pro Max (Safari Mobile)</h5>
                      <p className="text-slate-500 text-[11px] mt-1.5">Network IP: <span className="text-slate-400 font-mono">172.56.21.144</span></p>
                      <p className="text-slate-500 text-[11px] mt-0.5">Location: <span className="text-slate-400">San Francisco, CA</span></p>
                    </div>
                  </div>
                </div>

                {/* LOGOUT FROM ALL DEVICES ACTION */}
                <div className="border-t border-slate-800/60 pt-4 space-y-3">
                  <h5 className="text-[11px] font-bold uppercase tracking-wide text-rose-400">Emergency Security Action</h5>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    If you detect suspicious activity or lose a logged-in device, terminate all issued JWT/Refresh tokens and completely logout from every recognized device.
                  </p>
                  
                  <button
                    type="button"
                    onClick={() => {
                      const confirmLogout = window.confirm("⚠️ Are you sure you want to terminate all session tokens and logout from all devices?\n\nThis will invalidate your active JWT, delete refresh tokens, and redirect to the Login Portal.");
                      if (confirmLogout) {
                        localStorage.removeItem('smartcard_session');
                        localStorage.removeItem('smartcard_jwt');
                        localStorage.removeItem('smartcard_refresh');
                        alert("🔒 All Device Sessions Revoked Successfully!\n\nYour cryptographic tokens are deleted, and all recognized sessions are terminated.");
                        onLogout();
                      }
                    }}
                    className="w-full py-3 rounded-xl bg-rose-500/10 hover:bg-rose-600 hover:text-white border border-rose-500/20 text-rose-400 text-xs font-bold transition-all active:scale-[0.99] flex items-center justify-center space-x-1.5 cursor-pointer"
                  >
                    <span>Logout from All Devices</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

import React, { useState } from 'react';
import { CardItem, CardCategory } from '../types';
import { VerificationPipeline } from './VerificationPipeline';
import { 
  X, Edit3, Trash2, Share2, Download, Star, ShieldCheck, Mail, Phone, 
  Globe, MapPin, Calendar, Tag, Check, Copy, AlertTriangle, User, Building, CreditCard,
  FileText, Award, HeartPulse, ShieldAlert
} from 'lucide-react';

interface CardDetailModalProps {
  card: CardItem;
  darkMode: boolean;
  onClose: () => void;
  onUpdate: (updatedCard: CardItem) => void;
  onDelete: (cardId: string) => void;
  onToggleFavorite: (cardId: string) => void;
}

export const CardDetailModal: React.FC<CardDetailModalProps> = ({
  card,
  darkMode,
  onClose,
  onUpdate,
  onDelete,
  onToggleFavorite
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedCard, setEditedCard] = useState<CardItem>({ ...card });
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);

  const handleSaveEdit = () => {
    onUpdate({ ...editedCard, updatedAt: new Date().toISOString() });
    setIsEditing(false);
  };

  const copyText = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const exportAsVCard = () => {
    const vcardData = `BEGIN:VCARD
VERSION:3.0
FN:${editedCard.fullName}
ORG:${editedCard.companyOrOrg || ''}
TITLE:${editedCard.designation || ''}
TEL;TYPE=WORK,VOICE:${editedCard.phoneNumber || ''}
EMAIL;TYPE=PREF,INTERNET:${editedCard.email || ''}
URL:${editedCard.website || ''}
ADR;TYPE=WORK:;;${editedCard.address || ''} ${editedCard.city || ''} ${editedCard.state || ''} ${editedCard.postalCode || ''}
NOTE:${editedCard.additionalNotes || ''}
END:VCARD`;

    const blob = new Blob([vcardData], { type: 'text/vcard;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${(editedCard.fullName || 'card').replace(/\s+/g, '_')}_contact.vcf`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setExportSuccess('vCard (.vcf) downloaded successfully!');
    setTimeout(() => setExportSuccess(null), 3000);
  };

  const exportAsJson = () => {
    const jsonStr = JSON.stringify(editedCard, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${editedCard.id}_smartcard.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setExportSuccess('JSON payload exported successfully!');
    setTimeout(() => setExportSuccess(null), 3000);
  };

  const getFieldConfidenceBadge = (fieldName: string) => {
    const conf = editedCard.fieldConfidences?.[fieldName] ?? editedCard.confidenceScore;
    const isUncertain = conf < 0.90;
    return (
      <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono flex items-center space-x-1 ${
        isUncertain 
          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' 
          : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
      }`}>
        {isUncertain && <AlertTriangle className="w-3 h-3 text-amber-400" />}
        <span>{Math.round(conf * 100)}%</span>
      </span>
    );
  };

  // Determine category theme
  const getCategoryTheme = (type: CardCategory) => {
    switch (type) {
      case 'Aadhaar Card':
      case 'PAN Card':
      case 'Passport':
      case 'Voter ID':
      case 'Driving Licence':
        return {
          bannerGradient: 'from-amber-600 via-orange-600 to-indigo-900',
          badgeBg: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
          accentColor: 'text-amber-400',
          superName: '🇮🇳 Government of India Document'
        };
      case 'Business Card':
        return {
          bannerGradient: 'from-blue-600 via-indigo-600 to-slate-900',
          badgeBg: 'bg-blue-500/10 text-blue-300 border-blue-500/20',
          accentColor: 'text-blue-400',
          superName: '🏢 Business & Professional Card'
        };
      case 'Employee ID':
        return {
          bannerGradient: 'from-purple-600 via-indigo-600 to-slate-900',
          badgeBg: 'bg-purple-500/10 text-purple-300 border-purple-500/20',
          accentColor: 'text-purple-400',
          superName: '🆔 Company Employee ID Document'
        };
      case 'Student ID':
      case 'Library Card':
        return {
          bannerGradient: 'from-emerald-600 via-teal-600 to-slate-900',
          badgeBg: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
          accentColor: 'text-emerald-400',
          superName: '🎓 Academic & Student Institution ID'
        };
      case 'Credit/Debit Card':
        return {
          bannerGradient: 'from-slate-900 via-indigo-950 to-blue-950',
          badgeBg: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20',
          accentColor: 'text-indigo-400',
          superName: '💳 Secure Banking & Financial Card'
        };
      case 'Insurance Card':
        return {
          bannerGradient: 'from-cyan-600 via-blue-600 to-slate-900',
          badgeBg: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/20',
          accentColor: 'text-cyan-400',
          superName: '🛡️ Insurance & Coverage Policy'
        };
      case 'Health Card':
        return {
          bannerGradient: 'from-rose-600 via-red-600 to-slate-900',
          badgeBg: 'bg-rose-500/10 text-rose-300 border-rose-500/20',
          accentColor: 'text-rose-400',
          superName: '🏥 Medical & Health Identification'
        };
      default:
        return {
          bannerGradient: 'from-indigo-600 via-purple-600 to-slate-900',
          badgeBg: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20',
          accentColor: 'text-indigo-400',
          superName: '📄 Verified Enterprise Document'
        };
    }
  };

  const theme = getCategoryTheme(editedCard.cardType);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className={`w-full max-w-4xl rounded-3xl border overflow-hidden shadow-2xl my-8 ${
        darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
      }`}>
        
        {/* Top Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/50 bg-slate-800/20">
          <div className="flex items-center space-x-3">
            <span className={`px-3.5 py-1 rounded-full text-xs font-semibold border ${theme.badgeBg}`}>
              {editedCard.cardType}
            </span>
            <div className="hidden sm:flex items-center space-x-1.5 text-xs text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>AI Confidence: {Math.round(editedCard.confidenceScore * 100)}%</span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => onToggleFavorite(editedCard.id)}
              className={`p-2 rounded-xl transition-all ${
                editedCard.isFavorite ? 'text-amber-400 bg-amber-400/10' : 'text-slate-400 hover:text-white'
              }`}
              title="Toggle Favorite"
            >
              <Star className={`w-5 h-5 ${editedCard.isFavorite ? 'fill-amber-400' : ''}`} />
            </button>
            <button
              onClick={() => {
                if (window.confirm('Delete this card permanently?')) {
                  onDelete(editedCard.id);
                  onClose();
                }
              }}
              className="p-2 rounded-xl text-rose-400 hover:bg-rose-500/10 transition-colors"
              title="Delete Card"
            >
              <Trash2 className="w-5 h-5" />
            </button>
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 space-y-8 max-h-[75vh] overflow-y-auto">
          
          {/* Document Banner with Category Theme */}
          <div className={`relative rounded-3xl overflow-hidden h-72 bg-gradient-to-r ${theme.bannerGradient} border border-slate-700/80 shadow-2xl p-6 flex flex-col justify-between`}>
            <div className="absolute top-0 right-0 p-8 opacity-15 pointer-events-none">
              <Award className="w-48 h-48 text-white" />
            </div>

            <div>
              <div className="inline-block px-3 py-1 rounded-full bg-black/40 backdrop-blur-md text-[11px] font-semibold text-white mb-2 border border-white/10">
                {theme.superName}
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-white drop-shadow-md">
                {editedCard.fullName || editedCard.companyOrOrg || 'Document Details'}
              </h1>
              <p className="text-sm text-slate-200 font-medium mt-1">
                {editedCard.designation || editedCard.idNumber || editedCard.issuingAuthority || ''}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/15">
              <div className="flex items-center space-x-2">
                <div className="w-14 h-14 rounded-xl overflow-hidden border-2 border-white/30 bg-black/50 shadow-md">
                  <img src={editedCard.imageUrl} alt="Card preview" className="w-full h-full object-cover" />
                </div>
                <div className="text-xs text-white/90">
                  <div className="font-bold">Scanned via CameraX</div>
                  <div className="opacity-75">{new Date(editedCard.createdAt).toLocaleDateString()}</div>
                </div>
              </div>

              <div className="flex space-x-2">
                <button
                  onClick={exportAsVCard}
                  className="px-4 py-2.5 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-md text-white text-xs font-semibold shadow-lg flex items-center space-x-2 transition-all border border-white/20"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Export vCard</span>
                </button>
                <button
                  onClick={exportAsJson}
                  className="px-4 py-2.5 rounded-xl bg-black/40 hover:bg-black/60 backdrop-blur-md text-white text-xs font-semibold flex items-center space-x-2 transition-all border border-white/10"
                >
                  <Download className="w-4 h-4" />
                  <span>JSON Schema</span>
                </button>
              </div>
            </div>
          </div>

          {exportSuccess && (
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs text-center font-medium">
              {exportSuccess}
            </div>
          )}

          {/* Action Header: Edit toggle */}
          <div className="flex items-center justify-between border-b border-slate-700/50 pb-4">
            <div>
              <h2 className="text-lg font-bold">Dynamic Structured Extraction</h2>
              <p className="text-xs text-slate-400">Fields are automatically structured based on detected document type.</p>
            </div>
            <button
              onClick={() => {
                if (isEditing) handleSaveEdit();
                else setIsEditing(true);
              }}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 transition-all"
            >
              <Edit3 className="w-4 h-4" />
              <span>{isEditing ? 'Save All Changes' : 'Edit Document Fields'}</span>
            </button>
          </div>

          {/* DYNAMIC SECTIONS HIDING EMPTY FIELDS */}

          {/* SECTION 1: Personal & Government Info */}
          {(editedCard.fullName || editedCard.fatherName || editedCard.dateOfBirth || editedCard.gender || editedCard.nationality || editedCard.idNumber) && (
            <div className="space-y-4">
              <h3 className={`text-xs font-bold uppercase tracking-wider flex items-center space-x-2 ${theme.accentColor}`}>
                <User className="w-4 h-4" />
                <span>Personal & Identification Information</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                
                {editedCard.fullName && (
                  <div className={`p-4 rounded-2xl border ${darkMode ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] font-semibold uppercase text-slate-400">Full Name</span>
                      {getFieldConfidenceBadge('fullName')}
                    </div>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedCard.fullName}
                        onChange={(e) => setEditedCard({ ...editedCard, fullName: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    ) : (
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm">{editedCard.fullName}</span>
                        <button onClick={() => copyText(editedCard.fullName, 'name')} className="text-slate-400 hover:text-white">
                          {copiedField === 'name' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {editedCard.idNumber && (
                  <div className={`p-4 rounded-2xl border ${darkMode ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] font-semibold uppercase text-slate-400">ID / Card Number</span>
                      {getFieldConfidenceBadge('idNumber')}
                    </div>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedCard.idNumber}
                        onChange={(e) => setEditedCard({ ...editedCard, idNumber: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white font-mono"
                      />
                    ) : (
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-semibold text-sm text-amber-300">{editedCard.idNumber}</span>
                        <button onClick={() => copyText(editedCard.idNumber, 'id')} className="text-slate-400 hover:text-white">
                          {copiedField === 'id' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {editedCard.fatherName && (
                  <div className={`p-4 rounded-2xl border ${darkMode ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] font-semibold uppercase text-slate-400">Father's Name</span>
                      {getFieldConfidenceBadge('fatherName')}
                    </div>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedCard.fatherName}
                        onChange={(e) => setEditedCard({ ...editedCard, fatherName: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    ) : (
                      <span className="font-semibold text-sm">{editedCard.fatherName}</span>
                    )}
                  </div>
                )}

                {editedCard.motherName && (
                  <div className={`p-4 rounded-2xl border ${darkMode ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                    <span className="text-[11px] font-semibold uppercase text-slate-400 block mb-1">Mother's Name</span>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedCard.motherName}
                        onChange={(e) => setEditedCard({ ...editedCard, motherName: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    ) : (
                      <span className="font-semibold text-sm">{editedCard.motherName}</span>
                    )}
                  </div>
                )}

                {editedCard.dateOfBirth && (
                  <div className={`p-4 rounded-2xl border ${darkMode ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] font-semibold uppercase text-slate-400">Date of Birth</span>
                      {getFieldConfidenceBadge('dateOfBirth')}
                    </div>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedCard.dateOfBirth}
                        onChange={(e) => setEditedCard({ ...editedCard, dateOfBirth: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    ) : (
                      <span className="font-semibold text-sm">{editedCard.dateOfBirth}</span>
                    )}
                  </div>
                )}

                {editedCard.gender && (
                  <div className={`p-4 rounded-2xl border ${darkMode ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                    <span className="text-[11px] font-semibold uppercase text-slate-400 block mb-1">Gender</span>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedCard.gender}
                        onChange={(e) => setEditedCard({ ...editedCard, gender: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    ) : (
                      <span className="font-semibold text-sm">{editedCard.gender}</span>
                    )}
                  </div>
                )}

                {editedCard.nationality && (
                  <div className={`p-4 rounded-2xl border ${darkMode ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                    <span className="text-[11px] font-semibold uppercase text-slate-400 block mb-1">Nationality</span>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedCard.nationality}
                        onChange={(e) => setEditedCard({ ...editedCard, nationality: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    ) : (
                      <span className="font-semibold text-sm">{editedCard.nationality}</span>
                    )}
                  </div>
                )}

                {editedCard.bloodGroup && (
                  <div className={`p-4 rounded-2xl border ${darkMode ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                    <span className="text-[11px] font-semibold uppercase text-slate-400 block mb-1">Blood Group</span>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedCard.bloodGroup}
                        onChange={(e) => setEditedCard({ ...editedCard, bloodGroup: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    ) : (
                      <span className="font-semibold text-sm text-rose-400">{editedCard.bloodGroup}</span>
                    )}
                  </div>
                )}

              </div>
            </div>
          )}

          {/* SECTION 2: Organization / Company / Institution / Bank Info */}
          {(editedCard.companyOrOrg || editedCard.designation || editedCard.department || editedCard.schoolOrCollegeName || editedCard.course || editedCard.bankName || editedCard.cardNetwork) && (
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center space-x-2">
                <Building className="w-4 h-4" />
                <span>Organization & Institutional Information</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                
                {editedCard.companyOrOrg && (
                  <div className={`p-4 rounded-2xl border ${darkMode ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                    <span className="text-[11px] font-semibold uppercase text-slate-400 block mb-1">Company / Organization</span>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedCard.companyOrOrg}
                        onChange={(e) => setEditedCard({ ...editedCard, companyOrOrg: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    ) : (
                      <span className="font-semibold text-sm">{editedCard.companyOrOrg}</span>
                    )}
                  </div>
                )}

                {editedCard.designation && (
                  <div className={`p-4 rounded-2xl border ${darkMode ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                    <span className="text-[11px] font-semibold uppercase text-slate-400 block mb-1">Designation</span>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedCard.designation}
                        onChange={(e) => setEditedCard({ ...editedCard, designation: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    ) : (
                      <span className="font-semibold text-sm">{editedCard.designation}</span>
                    )}
                  </div>
                )}

                {editedCard.schoolOrCollegeName && (
                  <div className={`p-4 rounded-2xl border ${darkMode ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                    <span className="text-[11px] font-semibold uppercase text-slate-400 block mb-1">School / College</span>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedCard.schoolOrCollegeName}
                        onChange={(e) => setEditedCard({ ...editedCard, schoolOrCollegeName: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    ) : (
                      <span className="font-semibold text-sm">{editedCard.schoolOrCollegeName}</span>
                    )}
                  </div>
                )}

                {editedCard.course && (
                  <div className={`p-4 rounded-2xl border ${darkMode ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                    <span className="text-[11px] font-semibold uppercase text-slate-400 block mb-1">Course / Class</span>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedCard.course}
                        onChange={(e) => setEditedCard({ ...editedCard, course: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    ) : (
                      <span className="font-semibold text-sm">{editedCard.course}</span>
                    )}
                  </div>
                )}

                {editedCard.bankName && (
                  <div className={`p-4 rounded-2xl border ${darkMode ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                    <span className="text-[11px] font-semibold uppercase text-slate-400 block mb-1">Bank Name & Network</span>
                    <span className="font-semibold text-sm">{editedCard.bankName} {editedCard.cardNetwork ? `(${editedCard.cardNetwork})` : ''}</span>
                  </div>
                )}

              </div>
            </div>
          )}

          {/* SECTION 3: Contact & Communication */}
          {(editedCard.phoneNumber || editedCard.email || editedCard.website) && (
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center space-x-2">
                <Phone className="w-4 h-4" />
                <span>Contact & Communication</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                
                {editedCard.phoneNumber && (
                  <div className={`p-4 rounded-2xl border ${darkMode ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                    <span className="text-[11px] font-semibold uppercase text-slate-400 block mb-1">Phone Number</span>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedCard.phoneNumber}
                        onChange={(e) => setEditedCard({ ...editedCard, phoneNumber: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    ) : (
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Phone className="w-4 h-4 text-indigo-400" />
                          <span className="font-semibold text-sm">{editedCard.phoneNumber}</span>
                        </div>
                        <button onClick={() => copyText(editedCard.phoneNumber || '', 'phone')} className="text-slate-400 hover:text-white">
                          {copiedField === 'phone' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {editedCard.email && (
                  <div className={`p-4 rounded-2xl border ${darkMode ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                    <span className="text-[11px] font-semibold uppercase text-slate-400 block mb-1">Email Address</span>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedCard.email}
                        onChange={(e) => setEditedCard({ ...editedCard, email: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    ) : (
                      <div className="flex items-center space-x-2 truncate">
                        <Mail className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                        <span className="font-semibold text-sm truncate">{editedCard.email}</span>
                      </div>
                    )}
                  </div>
                )}

                {editedCard.website && (
                  <div className={`p-4 rounded-2xl border ${darkMode ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                    <span className="text-[11px] font-semibold uppercase text-slate-400 block mb-1">Website</span>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedCard.website}
                        onChange={(e) => setEditedCard({ ...editedCard, website: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    ) : (
                      <div className="flex items-center space-x-2 truncate">
                        <Globe className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                        <span className="font-semibold text-sm truncate">{editedCard.website}</span>
                      </div>
                    )}
                  </div>
                )}

              </div>
            </div>
          )}

          {/* SECTION 4: Address & Validity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {editedCard.address && (
              <div className={`p-4 rounded-2xl border ${darkMode ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                <span className="text-[11px] font-semibold uppercase text-slate-400 block mb-2">Address & Location</span>
                {isEditing ? (
                  <textarea
                    value={editedCard.address}
                    onChange={(e) => setEditedCard({ ...editedCard, address: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                    rows={2}
                  />
                ) : (
                  <div className="flex items-start space-x-2">
                    <MapPin className="w-4 h-4 text-indigo-400 mt-0.5 flex-shrink-0" />
                    <span className="text-sm font-medium">{editedCard.address} {editedCard.city ? `• ${editedCard.city}` : ''} {editedCard.state ? `, ${editedCard.state}` : ''} {editedCard.postalCode ? `- ${editedCard.postalCode}` : ''}</span>
                  </div>
                )}
              </div>
            )}

            {(editedCard.issueDate || editedCard.expiryDate || editedCard.issuingAuthority) && (
              <div className={`p-4 rounded-2xl border ${darkMode ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                <span className="text-[11px] font-semibold uppercase text-slate-400 block mb-2">Validity & Authority</span>
                <div className="space-y-1.5 text-xs">
                  {editedCard.issueDate && <div><span className="text-slate-400">Issue Date:</span> <span className="font-semibold">{editedCard.issueDate}</span></div>}
                  {editedCard.expiryDate && <div><span className="text-slate-400">Expiry Date:</span> <span className="font-semibold text-amber-400">{editedCard.expiryDate}</span></div>}
                  {editedCard.issuingAuthority && <div><span className="text-slate-400">Authority:</span> <span className="font-semibold">{editedCard.issuingAuthority}</span></div>}
                </div>
              </div>
            )}
          </div>

          {/* Advanced Verification Pipeline */}
          <VerificationPipeline card={editedCard} darkMode={darkMode} />

          {/* Tags & Additional Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="text-[11px] font-semibold uppercase text-slate-400 block mb-2">Tags</span>
              <div className="flex flex-wrap gap-2">
                {editedCard.tags.map((tag, idx) => (
                  <span key={idx} className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-300 text-xs font-medium border border-indigo-500/20">
                    <Tag className="w-3 h-3" />
                    <span>{tag}</span>
                  </span>
                ))}
              </div>
            </div>

            {editedCard.additionalNotes && (
              <div className={`p-4 rounded-2xl border ${darkMode ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                <span className="text-[11px] font-semibold uppercase text-slate-400 block mb-1">Additional Notes</span>
                <p className="text-xs text-slate-300 leading-relaxed">{editedCard.additionalNotes}</p>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};

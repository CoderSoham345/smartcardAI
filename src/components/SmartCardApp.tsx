import React, { useState } from 'react';
import { CardItem, CardCategory } from '../types';
import { INITIAL_CARDS } from '../data/mockCards';
import { ScannerModal } from './ScannerModal';
import { CardDetailModal } from './CardDetailModal';
import { LoginPortal } from './LoginPortal';
import { OrgDashboard } from './OrgDashboard';
import { UserProfile } from '../types_auth';
import { MOCK_USERS } from '../data/mockAuthData';
import { 
  Search, Plus, Sparkles, Star, Trash2, Settings, ShieldCheck, 
  Smartphone, Filter, Grid, List, RefreshCw, Cloud, Lock, ExternalLink, UserCheck, Calendar, ShieldAlert
} from 'lucide-react';

interface SmartCardAppProps {
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
}

export const SmartCardApp: React.FC<SmartCardAppProps> = ({ darkMode, setDarkMode }) => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('smartcard_session');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });
  const [appViewMode, setAppViewMode] = useState<'dashboard' | 'wallet'>('dashboard');
  const [cards, setCards] = useState<CardItem[]>(INITIAL_CARDS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeNavFilter, setActiveNavFilter] = useState<'all' | 'favorites' | 'trash'>('all');
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [selectedCard, setSelectedCard] = useState<CardItem | null>(null);

  const categories: string[] = [
    'All',
    'Aadhaar Card',
    'PAN Card',
    'Driving Licence',
    'Passport',
    'Business Card',
    'Credit/Debit Card',
    'Employee ID',
    'Student ID',
    'Health Card',
    'Insurance Card'
  ];

  const handleCardExtracted = (extractedData: any, imageBase64: string) => {
    const newCard: CardItem = {
      id: `card-${Date.now()}`,
      cardType: extractedData.cardType || 'Business Card',
      fullName: extractedData.fullName || 'Scanned Document Holder',
      fatherName: extractedData.fatherName || '',
      companyOrOrg: extractedData.companyOrOrg || 'Organization',
      designation: extractedData.designation || 'Representative',
      department: extractedData.department || '',
      phoneNumber: extractedData.phoneNumber || '+91 99999 88888',
      email: extractedData.email || 'contact@example.com',
      website: extractedData.website || 'https://example.com',
      address: extractedData.address || 'Verified Address, City',
      city: extractedData.city || '',
      state: extractedData.state || '',
      postalCode: extractedData.postalCode || '',
      idNumber: extractedData.idNumber || 'ID-XXXX',
      expiryDate: extractedData.expiryDate || '2030-01-01',
      issueDate: extractedData.issueDate || '2024-01-01',
      issuingAuthority: extractedData.issuingAuthority || 'Govt of India / Enterprise',
      bloodGroup: extractedData.bloodGroup || '',
      tags: extractedData.tags || ['AI Scanned', 'CameraX'],
      additionalNotes: extractedData.additionalNotes || 'Extracted via SmartCard AI CameraX & Gemini 2.5 Flash OCR engine.',
      confidenceScore: extractedData.confidenceScore || 0.96,
      fieldConfidences: extractedData.fieldConfidences || { fullName: 0.98, idNumber: 0.99 },
      imageUrl: imageBase64,
      isFavorite: false,
      isTrash: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setCards([newCard, ...cards]);
    setIsScannerOpen(false);
    setSelectedCard(newCard);
  };

  const handleUpdateCard = (updatedCard: CardItem) => {
    setCards(cards.map(c => c.id === updatedCard.id ? updatedCard : c));
    if (selectedCard && selectedCard.id === updatedCard.id) {
      setSelectedCard(updatedCard);
    }
  };

  const handleDeleteCard = (cardId: string) => {
    setCards(cards.map(c => c.id === cardId ? { ...c, isTrash: true } : c));
  };

  const handleToggleFavorite = (cardId: string) => {
    setCards(cards.map(c => c.id === cardId ? { ...c, isFavorite: !c.isFavorite } : c));
  };

  const filteredCards = cards.filter(card => {
    if (activeNavFilter === 'favorites' && (!card.isFavorite || card.isTrash)) return false;
    if (activeNavFilter === 'trash' && !card.isTrash) return false;
    if (activeNavFilter !== 'trash' && card.isTrash) return false;

    if (selectedCategory !== 'All' && card.cardType !== selectedCategory) return false;

    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return (
        card.fullName.toLowerCase().includes(q) ||
        (card.companyOrOrg && card.companyOrOrg.toLowerCase().includes(q)) ||
        card.cardType.toLowerCase().includes(q) ||
        card.idNumber.toLowerCase().includes(q) ||
        card.tags.some(t => t.toLowerCase().includes(q)) ||
        (card.phoneNumber && card.phoneNumber.toLowerCase().includes(q))
      );
    }
    return true;
  });

  if (!currentUser) {
    return (
      <LoginPortal
        darkMode={darkMode}
        onLoginSuccess={(usr) => {
          setCurrentUser(usr);
          setAppViewMode('dashboard');
        }}
      />
    );
  }

  return (
    <div className={`min-h-[calc(100vh-4rem)] flex flex-col ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      
      {/* App Shell Header */}
      <div className={`border-b px-4 sm:px-8 py-4 backdrop-blur-md ${darkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-white/80 border-slate-200'}`}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Workspace vs Wallet View Switcher */}
          <div className="flex bg-slate-800/10 dark:bg-slate-800/40 p-1 rounded-xl border border-slate-700/15 w-full sm:w-auto">
            <button
              onClick={() => setAppViewMode('dashboard')}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                appViewMode === 'dashboard'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Corporate Portal</span>
            </button>
            <button
              onClick={() => setAppViewMode('wallet')}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                appViewMode === 'wallet'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Smartphone className="w-4 h-4" />
              <span>Cards Pocket</span>
            </button>
          </div>

          {appViewMode === 'wallet' ? (
            /* Search Bar (Only shown for Wallet) */
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search pocket cards..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full pl-10 pr-4 py-2.5 rounded-2xl border text-sm font-medium transition-all ${
                  darkMode ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-500 focus:border-indigo-500' : 'bg-slate-100 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-indigo-500'
                }`}
              />
            </div>
          ) : (
            /* Status Tag (Shown for Corporate Portal) */
            <div className="flex items-center space-x-2 text-xs font-semibold px-3 py-1.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/25">
              <span>Secure Session:</span>
              <span className="text-indigo-400 uppercase font-black bg-indigo-500/15 px-2 py-0.5 rounded border border-indigo-500/25 text-[9px]">{currentUser.role}</span>
            </div>
          )}

          {/* Quick Nav Filter Buttons (Only shown for Wallet) */}
          {appViewMode === 'wallet' && (
            <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
              <button
                onClick={() => setActiveNavFilter('all')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                  activeNavFilter === 'all'
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                    : darkMode ? 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800' : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                }`}
              >
                All Cards ({cards.filter(c => !c.isTrash).length})
              </button>
              <button
                onClick={() => setActiveNavFilter('favorites')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center space-x-1 ${
                  activeNavFilter === 'favorites'
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                    : darkMode ? 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800' : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                }`}
              >
                <Star className="w-3.5 h-3.5" />
                <span>Favorites</span>
              </button>
              <button
                onClick={() => setActiveNavFilter('trash')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center space-x-1 ${
                  activeNavFilter === 'trash'
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                    : darkMode ? 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800' : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Trash ({cards.filter(c => c.isTrash).length})</span>
              </button>
              <button
                onClick={() => setIsScannerOpen(true)}
                className="flex items-center space-x-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:opacity-90 text-white text-xs font-bold shadow-xl shadow-indigo-600/40 transition-all ml-2"
              >
                <Plus className="w-4 h-4" />
                <span>Scan Card</span>
              </button>
            </div>
          )}

        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full">
        {appViewMode === 'dashboard' ? (
          <OrgDashboard
            user={currentUser}
            darkMode={darkMode}
            cards={cards}
            setCards={setCards}
            onLogout={() => {
              localStorage.removeItem('smartcard_session');
              localStorage.removeItem('smartcard_jwt');
              localStorage.removeItem('smartcard_refresh');
              setCurrentUser(null);
            }}
          />
        ) : (
          <>
            {/* Category Horizontal Chips */}
            {activeNavFilter !== 'trash' && (
              <div className="flex items-center space-x-2 overflow-x-auto pb-4 mb-6 no-scrollbar">
                {categories.map((cat) => {
                  const isActive = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all flex items-center space-x-1.5 ${
                        isActive
                          ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                          : darkMode ? 'bg-slate-900/80 border border-slate-800 text-slate-400 hover:text-white' : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 shadow-sm'
                      }`}
                    >
                      <span>{cat}</span>
                    </button>
                  );
                })}
          </div>
        )}

        {/* Cards Grid */}
        {filteredCards.length === 0 ? (
          <div className="text-center py-20 space-y-4">
            <div className="w-16 h-16 rounded-3xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto">
              <Sparkles className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold">No documents found</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Tap "Scan Card" to open CameraX scanner and extract structured information using Gemini AI OCR.
            </p>
            <button
              onClick={() => setIsScannerOpen(true)}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30"
            >
              Scan New Card Now
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCards.map((card) => (
              <div
                key={card.id}
                onClick={() => setSelectedCard(card)}
                className={`group rounded-3xl border overflow-hidden transition-all duration-300 hover:scale-[1.01] hover:shadow-2xl cursor-pointer flex flex-col justify-between ${
                  darkMode ? 'bg-slate-900/80 border-slate-800 hover:border-indigo-500/50' : 'bg-white border-slate-200 hover:border-indigo-500/50 shadow-sm'
                }`}
              >
                {/* Card Banner Image */}
                <div className="relative h-44 overflow-hidden bg-slate-950">
                  <img src={card.imageUrl} alt={card.fullName} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-80" />
                  
                  <div className="absolute top-3 left-3 flex items-center space-x-2">
                    <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-semibold text-white border border-white/10">
                      {card.cardType}
                    </span>
                  </div>

                  <div className="absolute top-3 right-3 flex items-center space-x-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleFavorite(card.id);
                      }}
                      className={`p-2 rounded-xl backdrop-blur-md transition-all ${
                        card.isFavorite ? 'bg-amber-400/20 text-amber-400' : 'bg-black/40 text-slate-300 hover:text-white'
                      }`}
                    >
                      <Star className={`w-4 h-4 ${card.isFavorite ? 'fill-amber-400' : ''}`} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm('Delete this card?')) {
                          handleDeleteCard(card.id);
                        }
                      }}
                      className="p-2 rounded-xl bg-black/40 backdrop-blur-md text-rose-400 hover:bg-rose-500/20 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="absolute bottom-3 left-4 right-4">
                    <h3 className="text-lg font-bold text-white drop-shadow-md truncate">{card.fullName}</h3>
                    <p className="text-xs text-indigo-300 font-medium truncate">{card.designation || card.idNumber}</p>
                  </div>
                </div>

                {/* Card Body details */}
                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">ID: {card.idNumber || 'N/A'}</span>
                    <span className="text-emerald-400 flex items-center space-x-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{Math.round(card.confidenceScore * 100)}% Conf.</span>
                    </span>
                  </div>

                  <div className="pt-2 border-t border-slate-700/40 flex flex-wrap gap-1.5">
                    {card.tags.slice(0, 3).map((tag, idx) => (
                      <span key={idx} className="text-[10px] px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 font-medium border border-indigo-500/20">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </>
    )}

      </div>

      {/* Scanner Modal */}
      {isScannerOpen && (
        <ScannerModal
          darkMode={darkMode}
          onClose={() => setIsScannerOpen(false)}
          onCardExtracted={handleCardExtracted}
        />
      )}

      {/* Card Detail Modal */}
      {selectedCard && (
        <CardDetailModal
          card={selectedCard}
          darkMode={darkMode}
          onClose={() => setSelectedCard(null)}
          onUpdate={handleUpdateCard}
          onDelete={handleDeleteCard}
          onToggleFavorite={handleToggleFavorite}
        />
      )}

    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Calculator,
  Table2,
  Boxes,
  FolderKanban,
  Gift,
  LayoutGrid,
  Award,
  Settings,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  ArrowUpRight,
} from 'lucide-react';
import type {
  ComboPackage,
  FramePricingProduct,
  GlobalPricingSettings,
} from '@/types/pricingStudio';
import {
  DEFAULT_COMBO_PACKAGES,
  DEFAULT_GLOBAL_SETTINGS,
  DEFAULT_STUDIO_PRODUCTS,
  loadStudioCombos,
  loadStudioProducts,
  loadStudioSettings,
  saveStudioCombos,
  saveStudioProducts,
  saveStudioSettings,
} from '@/utils/pricingEngine';
import {
  attemptAdminLogin,
  fetchProtectedAdminData,
  getOwnerEmail,
  isAdminSessionUnlocked,
  lockAdminSession,
  PRIVATE_RATES_PATH,
  touchAdminSession,
} from '@/utils/adminSecurity';
import DashboardOverviewTab from '@/components/pricing-studio/DashboardOverviewTab';
import ProductCalculatorTab from '@/components/pricing-studio/ProductCalculatorTab';
import PriceMasterTab from '@/components/pricing-studio/PriceMasterTab';
import ComboBuilderTab from '@/components/pricing-studio/ComboBuilderTab';
import CollectionsManagerTab from '@/components/pricing-studio/CollectionsManagerTab';
import GiftTemplateManagerTab from '@/components/pricing-studio/GiftTemplateManagerTab';
import MakeYourWallAdminTab from '@/components/pricing-studio/MakeYourWallAdminTab';
import WallStoriesAdminTab from '@/components/pricing-studio/WallStoriesAdminTab';
import SettingsTab from '@/components/pricing-studio/SettingsTab';

type StudioTabId =
  | 'dashboard'
  | 'calculator'
  | 'master'
  | 'combos'
  | 'collections'
  | 'gifts'
  | 'make-wall'
  | 'wall-stories'
  | 'settings';

const PricingStudioPage: React.FC = () => {
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => isAdminSessionUnlocked());
  const [ownerEmailInput, setOwnerEmailInput] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const requiredOwnerEmail = getOwnerEmail();

  useEffect(() => {
    if (!isUnlocked) return;
    fetchProtectedAdminData().then((res) => {
      if (!res.ok) {
        setIsUnlocked(false);
        return;
      }
      if (res.data?.studioProducts) setProducts(res.data.studioProducts);
      if (res.data?.studioSettings) setSettings(res.data.studioSettings);
    });
    const onActivity = () => touchAdminSession();
    window.addEventListener('pointerdown', onActivity);
    window.addEventListener('keydown', onActivity);
    const timer = window.setInterval(() => {
      if (!isAdminSessionUnlocked()) {
        setIsUnlocked(false);
      }
    }, 30000);
    return () => {
      window.removeEventListener('pointerdown', onActivity);
      window.removeEventListener('keydown', onActivity);
      window.clearInterval(timer);
    };
  }, [isUnlocked]);

  const [activeTab, setActiveTab] = useState<StudioTabId>('dashboard');
  const [settings, setSettings] = useState<GlobalPricingSettings>(() => loadStudioSettings());
  const [products, setProducts] = useState<FramePricingProduct[]>(() => loadStudioProducts());
  const [combos, setCombos] = useState<ComboPackage[]>(() => loadStudioCombos());
  const [editingProduct, setEditingProduct] = useState<FramePricingProduct | null>(null);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isVerifying) return;
    setIsVerifying(true);
    setAuthError('');
    try {
      const res = await attemptAdminLogin(password, ownerEmailInput);
      if (res.ok) {
        if (res.data?.studioProducts) setProducts(res.data.studioProducts);
        if (res.data?.studioSettings) setSettings(res.data.studioSettings);
        setIsUnlocked(true);
        setPassword('');
        setAuthError('');
      } else {
        setAuthError(res.error || 'Incorrect owner credentials.');
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const handleLock = () => {
    lockAdminSession();
    setIsUnlocked(false);
  };

  const handleSaveProduct = (saved: FramePricingProduct) => {
    const exists = products.some((p) => p.id === saved.id);
    const next = exists
      ? products.map((p) => (p.id === saved.id ? saved : p))
      : [saved, ...products];
    setProducts(next);
    saveStudioProducts(next);
    setEditingProduct(saved);
  };

  const handleDuplicateProduct = (prod: FramePricingProduct) => {
    const now = new Date().toISOString();
    const copy: FramePricingProduct = {
      ...prod,
      id: `wlr-${Date.now()}`,
      name: `${prod.name} (Copy)`,
      sku: `${prod.sku}-COPY`,
      createdAt: now,
      updatedAt: now,
    };
    const next = [copy, ...products];
    setProducts(next);
    saveStudioProducts(next);
  };

  const handleDeleteProduct = (id: string) => {
    const next = products.filter((p) => p.id !== id);
    setProducts(next);
    saveStudioProducts(next);
    if (editingProduct?.id === id) setEditingProduct(null);
  };

  const handleUpdateCombos = (next: ComboPackage[]) => {
    setCombos(next);
    saveStudioCombos(next);
  };

  const handleSaveSettings = (next: GlobalPricingSettings) => {
    setSettings(next);
    saveStudioSettings(next);
  };

  const handleResetAllStudio = async () => {
    setCombos(DEFAULT_COMBO_PACKAGES);
    saveStudioCombos(DEFAULT_COMBO_PACKAGES);
    const fresh = await fetchProtectedAdminData();
    if (fresh.ok && fresh.data?.studioProducts && fresh.data?.studioSettings) {
      setProducts(fresh.data.studioProducts);
      setSettings(fresh.data.studioSettings);
    } else {
      setSettings(DEFAULT_GLOBAL_SETTINGS);
      setProducts(DEFAULT_STUDIO_PRODUCTS);
    }
    setEditingProduct(null);
  };

  if (!isUnlocked) {
    return (
      <div className="min-h-[75vh] bg-[#F7F7F5] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white border border-[#E5E5E0] rounded-[6px] p-8 space-y-6 shadow-sm">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#777777]">
              <Lock size={12} />
              <span>WALLORA Owner Portal</span>
            </span>
            <h1 className="text-2xl font-semibold tracking-tight text-[#171717]">
              WALLORA Pricing Studio
            </h1>
            <p className="text-xs text-[#777777] leading-relaxed">
              Enter your admin password to access unit cost calculators, Glass vs Acrylic comparisons, Price Master, and the Combo Budget Builder.
            </p>
          </div>

          <form onSubmit={handleUnlock} className="space-y-3">
            {requiredOwnerEmail && (
              <input
                type="email"
                required
                value={ownerEmailInput}
                onChange={(e) => {
                  setOwnerEmailInput(e.target.value);
                  if (authError) setAuthError('');
                }}
                placeholder="Owner email address"
                autoComplete="off"
                className="w-full px-3.5 py-2.5 border border-[#E5E5E0] rounded-[4px] text-sm focus:outline-none focus:border-[#171717]"
              />
            )}
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (authError) setAuthError('');
                }}
                placeholder="Enter admin password"
                className="w-full pl-3.5 pr-10 py-2.5 border border-[#E5E5E0] focus:border-[#171717] rounded-[4px] text-sm focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777777] hover:text-[#171717]"
              >
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>

            {authError && <p className="text-xs text-rose-600 font-medium">{authError}</p>}

            <button
              type="submit"
              disabled={isVerifying}
              className="w-full py-2.5 bg-[#171717] hover:bg-black disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-[0.18em] rounded-[4px] inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Unlock size={14} />
              <span>{isVerifying ? 'Verifying...' : 'Unlock Studio'}</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  const TABS: { id: StudioTabId; label: string; sub: string; icon: React.ComponentType<any> }[] = [
    { id: 'dashboard', label: 'Dashboard', sub: 'KPIs & Profit Health', icon: LayoutDashboard },
    { id: 'calculator', label: 'Product Calculator', sub: 'Cost, Sheet & Margin', icon: Calculator },
    { id: 'master', label: 'Price Master', sub: 'Saved SKUs & CSV', icon: Table2 },
    { id: 'combos', label: 'Combo Builder', sub: '₹699–₹1899 & Budget', icon: Boxes },
    { id: 'collections', label: 'Collections & Combos', sub: 'Mini, God, Gallery & Qty', icon: FolderKanban },
    { id: 'gifts', label: 'Gift Studio', sub: 'Occasions & Templates', icon: Gift },
    { id: 'make-wall', label: 'Make Your Wall', sub: 'Enquiries, Colours & Rooms', icon: LayoutGrid },
    { id: 'wall-stories', label: 'Wall Stories', sub: 'Photo Reviews & Coupons', icon: Award },
    { id: 'settings', label: 'Settings', sub: 'Packing, Ship & Rules', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#171717]">
      {/* Top SaaS Studio Header */}
      <div className="bg-white border-b border-[#E5E5E0]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B69A78]">
              WALLORA Internal Operating System
            </span>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#171717]">
              WALLORA Pricing &amp; Combo Studio
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-2 rounded-[4px] border text-left flex items-center gap-2 transition-colors ${
                    active
                      ? 'bg-[#171717] text-white border-[#171717]'
                      : 'bg-white text-[#171717] border-[#E5E5E0] hover:border-[#171717]'
                  }`}
                >
                  <Icon size={14} />
                  <div>
                    <p className="text-xs font-semibold leading-none">{tab.label}</p>
                    <p
                      className={`text-[10px] mt-0.5 hidden sm:block ${
                        active ? 'text-[#D4D4D4]' : 'text-[#777777]'
                      }`}
                    >
                      {tab.sub}
                    </p>
                  </div>
                </button>
              );
            })}

            <Link
              to={PRIVATE_RATES_PATH}
              onClick={() => touchAdminSession()}
              className="px-3 py-2 bg-[#F5F3EF] border border-[#E5E5E0] hover:border-[#171717] text-[#171717] text-xs font-medium rounded-[4px] inline-flex items-center gap-1"
            >
              <span>Offline Rates</span>
              <ArrowUpRight size={13} />
            </Link>

            <button
              type="button"
              onClick={handleLock}
              className="ml-auto lg:ml-2 px-3 py-2 border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-medium rounded-[4px] inline-flex items-center gap-1.5"
            >
              <Lock size={13} />
              <span>Lock</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Active Tab Content */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8">
        {activeTab === 'dashboard' && (
          <DashboardOverviewTab
            products={products}
            combos={combos}
            settings={settings}
            onNavigateTab={(t) => setActiveTab(t)}
          />
        )}

        {activeTab === 'calculator' && (
          <ProductCalculatorTab
            settings={settings}
            editingProduct={editingProduct}
            onSaveProduct={handleSaveProduct}
            onClearEditing={() => setEditingProduct(null)}
          />
        )}

        {activeTab === 'master' && (
          <PriceMasterTab
            products={products}
            settings={settings}
            onEditProduct={(prod) => {
              setEditingProduct(prod);
              setActiveTab('calculator');
            }}
            onDuplicateProduct={handleDuplicateProduct}
            onDeleteProduct={handleDeleteProduct}
            onCreateNew={() => {
              setEditingProduct(null);
              setActiveTab('calculator');
            }}
          />
        )}

        {activeTab === 'combos' && (
          <ComboBuilderTab
            combos={combos}
            products={products}
            settings={settings}
            onUpdateCombos={handleUpdateCombos}
            onResetCombos={() => {
              setCombos(DEFAULT_COMBO_PACKAGES);
              saveStudioCombos(DEFAULT_COMBO_PACKAGES);
            }}
          />
        )}

        {activeTab === 'collections' && (
          <CollectionsManagerTab products={products} settings={settings} />
        )}

        {activeTab === 'gifts' && (
          <GiftTemplateManagerTab products={products} settings={settings} />
        )}

        {activeTab === 'make-wall' && (
          <MakeYourWallAdminTab products={products} settings={settings} />
        )}

        {activeTab === 'wall-stories' && <WallStoriesAdminTab />}

        {activeTab === 'settings' && (
          <SettingsTab
            settings={settings}
            onSaveSettings={handleSaveSettings}
            onResetAllStudio={handleResetAllStudio}
          />
        )}
      </div>
    </div>
  );
};

export default PricingStudioPage;

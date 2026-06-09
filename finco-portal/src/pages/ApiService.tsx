import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  ChevronUp, ChevronDown, ChevronRight, Search, Loader2,
  Users, CreditCard, Car, Building2, Briefcase, ScanLine, FileText, Fingerprint,
  FolderOpen, BookOpen, ShieldCheck, BarChart3, Receipt, FileSearch, Landmark,
  BadgeCheck, CircleDollarSign, ClipboardList,
} from 'lucide-react';
import PageWrapper from '@/components/layout/PageWrapper';
import { apiApi } from '@/lib/api';
import type { Api } from '@/lib/types';

const SUBCATEGORY_ORDER = [
  'Individual Identification',
  'Banking And Finance',
  'Business Identification',
  'Employment History',
  'OCR',
  'Other',
];

/* Map api_name → icon component for variety within categories */
const API_ICON_MAP: Record<string, React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>> = {
  'aadhaar-verify': Users,
  'digilocker': Users,
  'driving-license': Car,
  'pan-verify': CreditCard,
  'passport-verify': Users,
  'voter-id-verify': Users,
  'bank-account-verify': Landmark,
  'bank-statement-analysis': BarChart3,
  'ckyc-verify': ShieldCheck,
  'crif-credit-report': FileSearch,
  'equifax-report': FileSearch,
  'scoreme-analysis': CircleDollarSign,
  'cin-verify': Building2,
  'drug-license': ClipboardList,
  'fssai-verify': BadgeCheck,
  'gst-analysis': Receipt,
  'gst-verify': Receipt,
  'itr-analysis': FileText,
  'mca-analysis': BookOpen,
  'udyam-verify': Building2,
  'employment-history': Briefcase,
  'find-uan': Fingerprint,
  'pan-ocr': ScanLine,
  'rc-full': Car,
  'rc-lite': Car,
};

/* Default icon per subcategory */
const CATEGORY_DEFAULT_ICON: Record<string, React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>> = {
  'Individual Identification': Users,
  'Banking And Finance': Landmark,
  'Business Identification': Building2,
  'Employment History': Briefcase,
  'OCR': ScanLine,
  'Other': FolderOpen,
};

const BRAND = '#2d5a8e';
const BRAND_LIGHT = '#edf2f8';

export default function ApiService() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const { data: apis = [], isLoading } = useQuery<Api[]>({
    queryKey: ['apis'],
    queryFn: () => apiApi.list(),
  });

  const filtered = useMemo(() => {
    if (!search.trim()) return apis;
    const q = search.toLowerCase();
    return apis.filter(a =>
      (a.api_display_name || a.api_name || '').toLowerCase().includes(q) ||
      (a.api_subcategory || '').toLowerCase().includes(q) ||
      (a.description || '').toLowerCase().includes(q)
    );
  }, [apis, search]);

  const grouped = useMemo(() => {
    const map: Record<string, Api[]> = {};
    for (const api of filtered) {
      const cat = api.api_subcategory || 'Other';
      if (!map[cat]) map[cat] = [];
      map[cat].push(api);
    }
    return SUBCATEGORY_ORDER
      .filter(cat => map[cat]?.length)
      .map(cat => ({ category: cat, apis: map[cat] }));
  }, [filtered]);

  const toggle = (cat: string) => setCollapsed(prev => ({ ...prev, [cat]: !prev[cat] }));

  const getIcon = (api: Api) => {
    return API_ICON_MAP[api.api_name] || CATEGORY_DEFAULT_ICON[api.api_subcategory || 'Other'] || FolderOpen;
  };

  return (
    <PageWrapper title="Service Catalog">
      {/* Search bar */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ position: 'relative', maxWidth: 420 }}>
          <Search size={16} color="#9ca3af" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search APIs by name or category..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width: '100%', padding: '10px 14px 10px 40px',
              fontSize: 13, border: '1px solid #e8ecf1', borderRadius: 8,
              backgroundColor: '#fff', color: '#1a2332', outline: 'none',
            }}
          />
        </div>
      </div>

      {isLoading && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 40, justifyContent: 'center', color: '#9ca3af' }}>
          <Loader2 size={18} className="animate-spin" /> Loading APIs...
        </div>
      )}

      {!isLoading && grouped.length === 0 && (
        <div style={{ textAlign: 'center', padding: 60, color: '#9ca3af', fontSize: 14 }}>
          {search ? 'No APIs match your search.' : 'No APIs found. Create services in Service Management first.'}
        </div>
      )}

      {/* Grouped sections */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        {grouped.map(({ category, apis: catApis }) => {
          const isCollapsed = collapsed[category];

          return (
            <div key={category}>
              {/* ── Category header ── */}
              <button
                onClick={() => toggle(category)}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  width: '100%', padding: '14px 20px',
                  backgroundColor: BRAND_LIGHT,
                  border: 'none', borderBottom: `2px solid ${BRAND}`,
                  borderRadius: 0, cursor: 'pointer', textAlign: 'left',
                }}
              >
                <span style={{ fontSize: 15, fontWeight: 700, color: BRAND }}>{category}</span>
                {isCollapsed
                  ? <ChevronDown size={20} color={BRAND} strokeWidth={2} />
                  : <ChevronUp size={20} color={BRAND} strokeWidth={2} />
                }
              </button>

              {/* ── API cards grid ── */}
              {!isCollapsed && (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: 16,
                  padding: '20px 0',
                }}>
                  {catApis.map(api => {
                    const Icon = getIcon(api);
                    return (
                      <div
                        key={api.id}
                        onClick={() => navigate(`/service-catalog/${api.id}`)}
                        style={{
                          display: 'flex', alignItems: 'center',
                          backgroundColor: '#fff', borderRadius: 10,
                          border: '1px solid #e0e6ed',
                          padding: '16px 18px',
                          cursor: 'pointer',
                          transition: 'box-shadow 0.15s, border-color 0.15s',
                        }}
                        onMouseEnter={e => {
                          (e.currentTarget as HTMLDivElement).style.boxShadow = '0 2px 10px rgba(45,90,142,0.1)';
                          (e.currentTarget as HTMLDivElement).style.borderColor = '#a8c0dc';
                        }}
                        onMouseLeave={e => {
                          (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
                          (e.currentTarget as HTMLDivElement).style.borderColor = '#e0e6ed';
                        }}
                      >
                        {/* Icon */}
                        <div style={{
                          width: 40, height: 40, borderRadius: 10,
                          backgroundColor: BRAND_LIGHT,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          flexShrink: 0,
                        }}>
                          <Icon size={20} color={BRAND} strokeWidth={1.6} />
                        </div>

                        {/* Name */}
                        <span style={{
                          flex: 1, marginLeft: 14,
                          fontSize: 13, fontWeight: 600, color: '#1a2332',
                          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                        }}>
                          {api.api_display_name || api.api_name}
                        </span>

                        {/* Arrow button */}
                        <div style={{
                          width: 32, height: 32, borderRadius: '50%',
                          backgroundColor: BRAND,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          flexShrink: 0, marginLeft: 12,
                        }}>
                          <ChevronRight size={16} color="#fff" strokeWidth={2.5} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </PageWrapper>
  );
}

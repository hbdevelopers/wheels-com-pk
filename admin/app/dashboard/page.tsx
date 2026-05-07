'use client';
// admin/app/dashboard/page.tsx
import { useState, useEffect } from 'react';
import { Users, Car, DollarSign, AlertTriangle, TrendingUp, ShieldCheck, Bell, ChevronDown, Eye, CheckCircle, XCircle, Flag, BarChart2, Package, Trash2 } from 'lucide-react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

const C = {
  bg: '#0A0B0F', sidebar: '#0D0E14', card: '#111318', border: '#1C1E26',
  green: '#00E676', greenDim: '#00C85A', red: '#FF4757', amber: '#FFB300',
  blue: '#3D8EFF', purple: '#9B59FF', white: '#FFFFFF',
  gray1: '#E8E9EE', gray2: '#9A9BAA', gray3: '#4A4B5A', gray4: '#1E2028',
};

const STATS = [
  { label: 'Total Users', value: '48,291', change: '+12.4%', up: true, icon: Users, color: C.blue },
  { label: 'Active Listings', value: '12,847', change: '+8.1%', up: true, icon: Car, color: C.green },
  { label: 'Revenue (PKR)', value: '4.2 Cr', change: '+23.7%', up: true, icon: DollarSign, color: C.purple },
  { label: 'Fraud Reports', value: '34', change: '-18%', up: false, icon: AlertTriangle, color: C.amber },
];

const RECENT_LISTINGS = [
  { id: 1, title: '2022 Toyota Corolla Altis', seller: 'Ahmed Raza', city: 'Lahore', price: '65 Lac', status: 'pending', flagged: false, time: '2m ago' },
  { id: 2, title: '2021 Honda Civic Oriel', seller: 'AutoMax KHI', city: 'Karachi', price: '72 Lac', status: 'active', flagged: false, time: '8m ago' },
  { id: 3, title: '2019 Suzuki Alto VXR', seller: 'Bilal Hassan', city: 'Islamabad', price: '22 Lac', status: 'pending', flagged: true, time: '15m ago' },
  { id: 4, title: '2023 Hyundai Tucson AWD', seller: 'Premier Motors', city: 'Lahore', price: '1.18 Cr', status: 'active', flagged: false, time: '32m ago' },
  { id: 5, title: '2020 KIA Sportage FWD', seller: 'Usman Ali', city: 'Rawalpindi', price: '82 Lac', status: 'rejected', flagged: true, time: '1h ago' },
];

const REVENUE_DATA = [12, 18, 14, 22, 19, 28, 31, 26, 35, 38, 42, 48];

function StatCard({ label, value, change, up, icon: Icon, color }: any) {
  return (
    <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: '20px 24px', flex: 1, minWidth: 200 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <div style={{ width: 40, height: 40, borderRadius: 12, background: color + '22', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={20} color={color} />
        </div>
        <span style={{ fontSize: 12, fontWeight: 700, padding: '3px 8px', borderRadius: 99, color: up ? C.green : C.red, background: up ? C.green + '22' : C.red + '22' }}>{up ? '↑' : '↓'} {change}</span>
      </div>
      <div style={{ fontSize: 26, fontWeight: 800, color: C.white, letterSpacing: '-1px', marginBottom: 4 }}>{value}</div>
      <div style={{ fontSize: 12, color: C.gray2 }}>{label}</div>
    </div>
  );
}

function StatusBadge({ status }: any) {
  const map: any = {
    pending: { color: C.amber, label: 'Pending' },
    active: { color: C.green, label: 'Active' },
    rejected: { color: C.red, label: 'Rejected' },
  };
  const s = map[status] || map.pending;
  return (
    <span style={{ fontSize: 11, fontWeight: 700, color: s.color, background: s.color + '22', padding: '3px 9px', borderRadius: 99 }}>
      {s.label}
    </span>
  );
}

export default function DashboardPage() {
  return (
    <div style={{ padding: '28px 32px', overflowY: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 800, color: C.white, letterSpacing: '-0.5px' }}>Dashboard</div>
          <div style={{ fontSize: 13, color: C.gray2, marginTop: 2 }}>wheels.com.pk Admin Panel</div>
        </div>
        <button style={{ padding: '8px 16px', background: C.green, border: 'none', borderRadius: 10, fontSize: 12, fontWeight: 700, color: '#000', cursor: 'pointer' }}>
          Export Report
        </button>
      </div>

      {/* Stats Row */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
        {STATS.map(s => <StatCard key={s.label} {...s} />)}
      </div>

      {/* Revenue chart */}
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: '20px 24px', marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 13, color: C.gray2, marginBottom: 4 }}>Monthly Revenue</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: C.white }}>PKR 4.2 Cr</div>
          </div>
          <span style={{ fontSize: 11, color: C.green, background: C.green + '22', padding: '3px 8px', borderRadius: 99, fontWeight: 700 }}>↑ 23.7%</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 80 }}>
          {REVENUE_DATA.map((v, i) => {
            const max = Math.max(...REVENUE_DATA);
            const h = (v / max) * 72 + 8;
            const isLast = i === REVENUE_DATA.length - 1;
            return <div key={i} style={{ flex: 1, height: h, borderRadius: '4px 4px 0 0', background: isLast ? C.green : C.green + '44', minWidth: 4 }} />;
          })}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
          {['J','F','M','A','M','J','J','A','S','O','N','D'].map(m => (
            <div key={m} style={{ flex: 1, textAlign: 'center', fontSize: 9, color: C.gray3 }}>{m}</div>
          ))}
        </div>
      </div>

      {/* Recent Listings */}
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: `1px solid ${C.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: C.white }}>Listings Queue</div>
          <span style={{ fontSize: 11, color: C.amber, background: C.amber + '22', padding: '2px 8px', borderRadius: 99, fontWeight: 700 }}>34 pending</span>
        </div>
        <div>
          {RECENT_LISTINGS.map((listing, i) => (
            <div key={listing.id} style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '12px 20px',
              borderBottom: i < RECENT_LISTINGS.length - 1 ? `1px solid ${C.border}` : 'none',
            }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: C.white, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{listing.title}</span>
                  {listing.flagged && <AlertTriangle size={12} color={C.red} />}
                </div>
                <div style={{ fontSize: 11, color: C.gray2 }}>{listing.seller} · {listing.city} · {listing.price}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                <StatusBadge status={listing.status} />
                {listing.status === 'pending' && (
                  <>
                    <button style={{ width: 28, height: 28, borderRadius: 8, background: C.green + '22', border: `1px solid ${C.green}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                      <CheckCircle size={14} color={C.green} />
                    </button>
                    <button style={{ width: 28, height: 28, borderRadius: 8, background: C.red + '22', border: `1px solid ${C.red}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                      <XCircle size={14} color={C.red} />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

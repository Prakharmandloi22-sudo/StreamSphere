'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../lib/authContext';
import { api } from '../../lib/api';
import { SubscriptionPlan } from '../../lib/types';
import { ShieldCheck, Check, Zap, AlertTriangle, Monitor, Sparkles } from 'lucide-react';

export default function AccountPage() {
  const { user, refreshProfile } = useAuth();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [subData, setSubData] = useState<any>(null);
  const [upgrading, setUpgrading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    api.getPlans().then(setPlans).catch(() => {});
    api.getMySubscription().then(setSubData).catch(() => {});
  }, [user]);

  const handleUpgrade = async (code: string) => {
    setUpgrading(true);
    try {
      await api.upgradePlan(code);
      setMsg(`Successfully upgraded to ${code.toUpperCase()} plan!`);
      await refreshProfile();
      const updated = await api.getMySubscription();
      setSubData(updated);
    } catch (err: any) {
      setMsg(`Error: ${err.message}`);
    } finally {
      setUpgrading(false);
    }
  };

  const handleCancel = async () => {
    try {
      await api.cancelSubscription();
      setMsg('Subscription cancellation scheduled for end of billing cycle.');
      await refreshProfile();
    } catch (err: any) {
      setMsg(`Error: ${err.message}`);
    }
  };

  const activeSub = user?.subscription;

  return (
    <div className="pt-24 px-6 max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Account & Subscriptions</h1>
        <p className="text-xs text-gray-400 mt-1">Manage your active subscription plan, entitlements, and devices.</p>
      </div>

      {msg && (
        <div className="p-4 rounded-xl bg-primary/20 border border-primary/40 text-sm text-gray-200">
          {msg}
        </div>
      )}

      {/* Profile Overview */}
      <div className="p-6 rounded-2xl bg-surface border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="text-xs text-gray-400 uppercase tracking-wider font-semibold">User Profile</div>
          <h2 className="text-2xl font-bold text-white mt-1">{user?.name}</h2>
          <p className="text-sm text-gray-400">{user?.email}</p>
          <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-950/80 text-emerald-400 border border-emerald-800">
            Role: {user?.role}
          </span>
        </div>

        {/* Current Entitlements Box */}
        <div className="p-4 rounded-xl bg-surface-hover border border-white/10 space-y-2">
          <div className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Active Entitlements</div>
          <div className="text-lg font-bold text-white flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <span>{activeSub ? activeSub.planName : 'No Active Plan'}</span>
          </div>
          <div className="text-xs text-gray-300 space-y-1">
            <div className="flex items-center space-x-2">
              <Monitor className="w-3.5 h-3.5 text-gray-400" />
              <span>Max Resolution: <strong className="text-cyan-400">{activeSub?.maxResolution || '480p'}</strong></span>
            </div>
            <div>Concurrent Screens: <strong className="text-white">{activeSub?.maxConcurrentStreams || 1}</strong></div>
            {activeSub && (
              <div className="text-gray-400">
                Billing Cycle Renews: {new Date(activeSub.currentPeriodEnd).toLocaleDateString()}
              </div>
            )}
          </div>
          {activeSub && activeSub.status === 'ACTIVE' && (
            <button
              onClick={handleCancel}
              className="text-xs text-red-400 hover:underline pt-2 block"
            >
              Cancel Subscription
            </button>
          )}
        </div>
      </div>

      {/* Subscription Plans Pricing Grid */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-white">Available Subscription Plans</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((p) => {
            const isCurrent = activeSub?.planCode.toLowerCase() === p.code.toLowerCase();
            return (
              <div
                key={p.id}
                className={`p-6 rounded-2xl border transition-all ${
                  isCurrent
                    ? 'bg-surface-hover border-primary glow-primary'
                    : 'bg-surface border-white/10 hover:border-white/20'
                } flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-lg text-white">{p.name}</h4>
                    {isCurrent && (
                      <span className="px-2 py-0.5 rounded bg-primary text-white text-[10px] font-black uppercase">
                        Current
                      </span>
                    )}
                  </div>
                  <div className="mt-3 text-3xl font-black text-white">
                    ${(p.priceMonthlyCents / 100).toFixed(2)}
                    <span className="text-xs text-gray-400 font-normal"> / month</span>
                  </div>

                  <ul className="mt-6 space-y-2.5 text-xs text-gray-300">
                    <li className="flex items-center space-x-2">
                      <Check className="w-4 h-4 text-emerald-400 flex-none" />
                      <span>Max Quality: <strong className="text-cyan-300">{p.maxResolution}</strong></span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <Check className="w-4 h-4 text-emerald-400 flex-none" />
                      <span>{p.maxConcurrentStreams} Concurrent Screens</span>
                    </li>
                    {p.features?.map((f, i) => (
                      <li key={i} className="flex items-center space-x-2">
                        <Check className="w-4 h-4 text-emerald-400 flex-none" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  disabled={isCurrent || upgrading}
                  onClick={() => handleUpgrade(p.code)}
                  className={`mt-6 w-full py-2.5 rounded-xl font-bold text-sm transition-all ${
                    isCurrent
                      ? 'bg-white/10 text-gray-400 cursor-not-allowed'
                      : 'bg-primary text-white hover:bg-primary-hover shadow-lg shadow-primary/30'
                  }`}
                >
                  {isCurrent ? 'Active Plan' : `Upgrade to ${p.code.toUpperCase()}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

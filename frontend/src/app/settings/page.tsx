"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Settings,
  Save,
  LogOut,
  Trash2,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";

export default function SettingsPage() {
  const router = useRouter();
  const { user, logout, refreshUser } = useAuth();
  const [fullName, setFullName] = useState(user?.full_name || "");
  const [preferredMarket, setPreferredMarket] = useState(
    user?.preferred_market || "IN"
  );
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    try {
      await api.updateSettings({
        full_name: fullName,
        preferred_market: preferredMarket,
      });
      await refreshUser();
      setSavedMsg("Profile settings updated.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await api.deleteAccount();
      logout();
      router.push("/");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppShell>
      <div className="max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Settings className="w-6 h-6 text-sky-400" />
            <span>Settings &amp; Privacy</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage your account profile, preferred market, and data controls.
          </p>
        </div>

        {/* Profile Form */}
        <form
          onSubmit={handleSave}
          className="p-6 rounded-xl bg-[#0D1322] border border-slate-800 space-y-4"
        >
          <h2 className="text-sm font-semibold text-white">
            Profile &amp; Market Preferences
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Account Email
              </label>
              <input
                type="email"
                disabled
                value={user?.email || ""}
                className="w-full px-3 py-2 rounded-lg bg-[#06090F] border border-slate-800 text-xs text-slate-400"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0A0E17] border border-slate-700 text-xs text-white focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Preferred Market
              </label>
              <select
                value={preferredMarket}
                onChange={(e) => setPreferredMarket(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0A0E17] border border-slate-700 text-xs text-white"
              >
                <option value="IN">India (NSE / BSE)</option>
                <option value="US">United States (NYSE / NASDAQ)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Interface Theme
              </label>
              <input
                type="text"
                disabled
                value="Institutional Dark Navy (Default)"
                className="w-full px-3 py-2 rounded-lg bg-[#06090F] border border-slate-800 text-xs text-slate-400"
              />
            </div>
          </div>

          {savedMsg && (
            <p className="text-xs text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>{savedMsg}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-semibold text-xs flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? "Saving..." : "Save Changes"}</span>
          </button>
        </form>

        {/* Privacy Info */}
        <div className="p-6 rounded-xl bg-[#0D1322] border border-slate-800 space-y-2">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Data Isolation &amp; Privacy</span>
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Your uploaded PDFs, research sessions, and watchlists are strictly
            isolated to your authenticated user ID. StockSage AI treats all
            uploaded financial documents as untrusted input and sanitizes
            document text prior to AI retrieval.
          </p>
        </div>

        {/* Session & Danger Zone */}
        <div className="p-6 rounded-xl bg-[#0D1322] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <button
            onClick={() => {
              logout();
              router.push("/login");
            }}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium flex items-center gap-2 self-start"
          >
            <LogOut className="w-4 h-4" />
            <span>Log Out</span>
          </button>

          {!confirmDelete ? (
            <button
              onClick={() => setConfirmDelete(true)}
              className="px-4 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-medium flex items-center gap-2 self-start"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete Account</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-red-400 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                Permanent!
              </span>
              <button
                onClick={handleDeleteAccount}
                disabled={deleting}
                className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold"
              >
                {deleting ? "Deleting..." : "Confirm Delete"}
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}

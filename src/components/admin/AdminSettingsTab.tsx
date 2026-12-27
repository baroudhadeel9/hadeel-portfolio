'use client';

import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import type { Dictionary } from '@/types/dictionary';

interface CatalogModel {
  provider: 'google' | 'groq';
  id: string;
  label: string;
}

interface SettingsFormState {
  enabled: boolean;
  activeProvider: 'google' | 'groq';
  activeModel: string;
  fallbackEnabled: boolean;
  personaAr: string;
  personaEn: string;
  tone: 'formal' | 'professional_warm' | 'concise';
  systemRules: string;
  maxOutputTokens: number;
  dailyTokenBudget: number;
}

interface AdminSettingsTabProps {
  labels: Dictionary['admin'];
}

export const AdminSettingsTab: React.FC<AdminSettingsTabProps> = ({ labels }) => {
  const [settings, setSettings] = useState<SettingsFormState | null>(null);
  const [models, setModels] = useState<CatalogModel[]>([]);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      const res = await fetch('/api/admin/settings', { cache: 'no-store' });
      if (res.ok) {
        const json = (await res.json()) as {
          settings: SettingsFormState;
          catalogModels: CatalogModel[];
        };
        setSettings(json.settings);
        setModels(json.catalogModels);
      }
    })();
  }, []);

  if (!settings) {
    return <div className="h-48 rounded-2xl bg-surface-subtle animate-pulse" />;
  }

  const providerModels = models.filter(m => m.provider === settings.activeProvider);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const json = (await res.json()) as { success?: boolean; error?: string };
      setStatusMsg(res.ok && json.success ? labels.saved : (json.error ?? labels.errorGeneric));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={e => void handleSave(e)}
      className="rounded-2xl border border-border-hairline bg-surface p-6 space-y-5"
    >
      {statusMsg && (
        <div
          role="status"
          className="rounded-xl border border-accent-border bg-accent-soft px-4 py-2.5 text-xs font-medium text-ink"
        >
          {statusMsg}
        </div>
      )}

      <div className="flex flex-wrap gap-6">
        <label className="inline-flex items-center gap-2.5 text-sm font-bold text-ink cursor-pointer">
          <input
            type="checkbox"
            checked={settings.enabled}
            onChange={e => setSettings({ ...settings, enabled: e.target.checked })}
            className="h-4 w-4 accent-[#5e7a2c]"
          />
          <span>{labels.agentEnabled}</span>
        </label>

        <label className="inline-flex items-center gap-2.5 text-sm font-medium text-ink-secondary cursor-pointer">
          <input
            type="checkbox"
            checked={settings.fallbackEnabled}
            onChange={e => setSettings({ ...settings, fallbackEnabled: e.target.checked })}
            className="h-4 w-4 accent-[#7a5179]"
          />
          <span>{labels.fallbackLabel}</span>
        </label>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <label className="space-y-1.5 text-xs font-semibold text-ink-secondary">
          <span>{labels.providerLabel}</span>
          <select
            value={settings.activeProvider}
            onChange={e => {
              const nextProvider = e.target.value as 'google' | 'groq';
              const firstModel = models.find(m => m.provider === nextProvider)?.id ?? '';
              setSettings({ ...settings, activeProvider: nextProvider, activeModel: firstModel });
            }}
            className="w-full rounded-xl border border-border-strong bg-canvas/50 px-3 py-2.5 text-sm text-ink"
          >
            <option value="google">Google Gemini</option>
            <option value="groq">Groq</option>
          </select>
        </label>

        <label className="space-y-1.5 text-xs font-semibold text-ink-secondary">
          <span>{labels.modelLabel}</span>
          <select
            value={settings.activeModel}
            onChange={e => setSettings({ ...settings, activeModel: e.target.value })}
            dir="ltr"
            className="w-full rounded-xl border border-border-strong bg-canvas/50 px-3 py-2.5 text-sm text-ink"
          >
            {providerModels.map(m => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1.5 text-xs font-semibold text-ink-secondary">
          <span>{labels.toneLabel}</span>
          <select
            value={settings.tone}
            onChange={e =>
              setSettings({ ...settings, tone: e.target.value as SettingsFormState['tone'] })
            }
            className="w-full rounded-xl border border-border-strong bg-canvas/50 px-3 py-2.5 text-sm text-ink"
          >
            <option value="professional_warm">professional_warm</option>
            <option value="formal">formal</option>
            <option value="concise">concise</option>
          </select>
        </label>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <label className="space-y-1.5 text-xs font-semibold text-ink-secondary">
          <span>{labels.personaArLabel}</span>
          <textarea
            rows={3}
            value={settings.personaAr}
            onChange={e => setSettings({ ...settings, personaAr: e.target.value })}
            className="w-full rounded-xl border border-border-strong bg-canvas/50 px-3 py-2 text-sm text-ink"
          />
        </label>

        <label className="space-y-1.5 text-xs font-semibold text-ink-secondary">
          <span>{labels.personaEnLabel}</span>
          <textarea
            rows={3}
            dir="ltr"
            value={settings.personaEn}
            onChange={e => setSettings({ ...settings, personaEn: e.target.value })}
            className="w-full rounded-xl border border-border-strong bg-canvas/50 px-3 py-2 text-sm text-ink"
          />
        </label>
      </div>

      <label className="block space-y-1.5 text-xs font-semibold text-ink-secondary">
        <span>{labels.rulesLabel}</span>
        <textarea
          rows={3}
          value={settings.systemRules}
          onChange={e => setSettings({ ...settings, systemRules: e.target.value })}
          className="w-full rounded-xl border border-border-strong bg-canvas/50 px-3 py-2 text-sm text-ink"
        />
      </label>

      <div className="grid sm:grid-cols-2 gap-4">
        <label className="space-y-1.5 text-xs font-semibold text-ink-secondary">
          <span>{labels.maxTokensLabel}</span>
          <input
            type="number"
            min={128}
            max={2048}
            value={settings.maxOutputTokens}
            onChange={e => setSettings({ ...settings, maxOutputTokens: Number(e.target.value) })}
            dir="ltr"
            className="w-full rounded-xl border border-border-strong bg-canvas/50 px-3 py-2 text-sm text-ink"
          />
        </label>

        <label className="space-y-1.5 text-xs font-semibold text-ink-secondary">
          <span>{labels.dailyBudgetLabel}</span>
          <input
            type="number"
            min={0}
            max={5000000}
            value={settings.dailyTokenBudget}
            onChange={e => setSettings({ ...settings, dailyTokenBudget: Number(e.target.value) })}
            dir="ltr"
            className="w-full rounded-xl border border-border-strong bg-canvas/50 px-3 py-2 text-sm text-ink"
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-xl bg-[#5e7a2c] hover:bg-[#4f6724] disabled:opacity-50 px-5 py-2.5 text-sm font-bold text-white cursor-pointer"
      >
        <Save className="w-4 h-4" aria-hidden="true" />
        <span>{labels.saveSettings}</span>
      </button>
    </form>
  );
};

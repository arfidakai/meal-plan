"use client";

import { useState, useEffect } from "react";
import { FoodPreference } from "@/lib/types";
import { useLang } from "@/lib/i18n/LanguageContext";
import { Dict } from "@/lib/i18n/dict";

interface PreferencesScreenProps {
  sessionId: string;
  onBack: () => void;
}

const CATEGORIES: (keyof Dict["foodCategories"])[] = ["protein", "sayur", "karbo", "buah", "snack", "minuman", "lainnya"];

export function PreferencesScreen({ sessionId, onBack }: PreferencesScreenProps) {
  const { t } = useLang();
  const [preferences, setPreferences] = useState<FoodPreference[]>([]);
  const [loading, setLoading] = useState(false);
  const [nama, setNama] = useState("");
  const [kategori, setKategori] = useState("protein");
  const [kalori, setKalori] = useState("");
  const [harga, setHarga] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/preferences", {
        headers: { "x-session-id": sessionId },
      });
      if (!res.ok) throw new Error("Failed to load preferences");
      const data = await res.json();
      setPreferences(data);
    } catch (err) {
      console.error(err);
      setError(t.preferences.errorLoad);
    } finally {
      setLoading(false);
    }
  };

  const handleAddPreference = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!nama.trim()) {
      setError(t.preferences.errorEmptyName);
      return;
    }

    try {
      const res = await fetch("/api/preferences", {
        method: "POST",
        headers: { "x-session-id": sessionId },
        body: JSON.stringify({
          nama: nama.trim(),
          kategori,
          kalori: kalori || undefined,
          estimasi_harga: harga || undefined,
        }),
      });

      if (!res.ok) throw new Error("Failed to add preference");
      const newPref = await res.json();
      setPreferences([newPref, ...preferences]);
      setNama("");
      setKategori("protein");
      setKalori("");
      setHarga("");
      setSuccess(t.preferences.successAdd);
    } catch (err) {
      console.error(err);
      setError(t.preferences.errorAdd);
    }
  };

  const handleDeletePreference = async (id: string | undefined) => {
    if (!id) return;

    try {
      const res = await fetch("/api/preferences", {
        method: "DELETE",
        headers: { "x-session-id": sessionId },
        body: JSON.stringify({ id }),
      });

      if (!res.ok) throw new Error("Failed to delete preference");
      setPreferences(preferences.filter((p) => p.id !== id));
      setSuccess(t.preferences.successDelete);
    } catch (err) {
      console.error(err);
      setError(t.preferences.errorDelete);
    }
  };

  return (
    <div className="screen" style={{ paddingTop: "20px" }}>
      <div className="screen-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "16px" }}>
        <h1 style={{ fontSize: "24px", margin: 0 }}>{t.preferences.title}</h1>
        <button
          onClick={onBack}
          style={{
            background: "none",
            border: "none",
            fontSize: "20px",
            cursor: "pointer",
            padding: "8px",
          }}
        >
          ✕
        </button>
      </div>

      {/* Add preference form */}
      <div className="card" style={{ marginBottom: "24px" }}>
        <div className="card-label">{t.preferences.addSectionLabel}</div>
        <form onSubmit={handleAddPreference}>
          <div className="input-group" style={{ marginBottom: "12px" }}>
            <label>{t.preferences.nameLabel}</label>
            <input
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder={t.preferences.namePlaceholder}
            />
          </div>

          <div className="input-group" style={{ marginBottom: "12px" }}>
            <label>{t.preferences.categoryLabel}</label>
            <select value={kategori} onChange={(e) => setKategori(e.target.value)}>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {t.foodCategories[cat]}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
            <div className="input-group">
              <label>{t.preferences.calorieLabel}</label>
              <input
                type="number"
                value={kalori}
                onChange={(e) => setKalori(e.target.value)}
                placeholder={t.preferences.calorieNamePlaceholder}
              />
            </div>
            <div className="input-group">
              <label>{t.preferences.priceLabel}</label>
              <input
                type="text"
                value={harga}
                onChange={(e) => setHarga(e.target.value)}
                placeholder={t.preferences.pricePlaceholder}
              />
            </div>
          </div>

          {error && <div className="error-msg" style={{ marginBottom: "12px" }}>{error}</div>}
          {success && <div style={{ background: "#E8F5E9", border: "1px solid #C8E6C9", borderRadius: "12px", padding: "12px 14px", fontSize: "12px", color: "#2E7D32", marginBottom: "12px" }}>{success}</div>}

          <button type="submit" className="btn-primary">
            {t.preferences.addBtn}
          </button>
        </form>
      </div>

      {/* Preferences list */}
      <div style={{ marginBottom: "24px" }}>
        <h2 className="screen-header" style={{ paddingTop: 0, paddingBottom: "12px", margin: 0 }}>{t.preferences.listTitle} ({preferences.length})</h2>
        {loading ? (
          <div style={{ textAlign: "center", padding: "20px", color: "var(--muted)" }}>{t.preferences.loadingText}</div>
        ) : preferences.length === 0 ? (
          <div style={{ textAlign: "center", padding: "20px", color: "var(--muted)" }}>{t.preferences.emptyText}</div>
        ) : (
          preferences.map((pref) => (
            <div key={pref.id} className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px" }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: "14px", marginBottom: "4px" }}>{pref.nama}</div>
                <div style={{ fontSize: "12px", color: "var(--muted)" }}>
                  {t.foodCategories[pref.kategori as keyof typeof t.foodCategories] ?? pref.kategori}
                  {pref.kalori ? ` • ${pref.kalori} kcal` : ""}
                  {pref.estimasi_harga ? ` • Rp${pref.estimasi_harga}` : ""}
                </div>
              </div>
              <button
                onClick={() => handleDeletePreference(pref.id)}
                className="btn-danger"
                style={{ marginLeft: "12px" }}
              >
                {t.preferences.deleteBtn}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

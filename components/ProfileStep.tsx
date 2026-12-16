"use client";

import { Profile } from "@/lib/types";
import { calcBMI } from "@/lib/utils";
import { FOOD_OPTIONS, CAT_TABS, FoodCategoryValue } from "@/lib/constants";
import { useLang } from "@/lib/i18n/LanguageContext";
import { bmiCatLabel } from "@/lib/i18n/dict";

// Sub-komponen pendukung chips makanan
export function FoodCategoryChips({
  catKey,
  data,
  getTagClass,
  toggleFood,
  onAddCustom,
  customItems = []
}: {
  catKey: string;
  data: FoodCategoryValue;
  getTagClass: (food: string) => string;
  toggleFood: (food: string) => void;
  onAddCustom: () => void;
  customItems?: any[];
}) {
  const { t } = useLang();
  const currentCustoms = customItems.filter(item => item.kategori === catKey).map(item => item.nama);

  const renderChips = (foods: string[]) => (
    <div className="tag-wrap" style={{ marginTop: 0 }}>
      {foods.map((f) => (
        <span key={f} className={getTagClass(f)} onClick={() => toggleFood(f)}>{t.foodLabels[f] ?? f}</span>
      ))}
      {currentCustoms.map((f) => (
        <span key={f} className={getTagClass(f)} onClick={() => toggleFood(f)}>{t.foodLabels[f] ?? f} ✨</span>
      ))}
      <span className="tag" onClick={onAddCustom} style={{ borderStyle: "dashed", borderColor: "var(--sage)" }}>
        {t.profileStep.addOther}
      </span>
    </div>
  );

  if (Array.isArray(data)) return renderChips(data);

  return (
    <>
      {Object.entries(data as Record<string, string[]>).map(([subcat, foods]) => (
        <div key={subcat} style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: "var(--muted)", marginBottom: 8, textTransform: "uppercase" }}>
            {t.foodSubcatLabels[subcat as keyof typeof t.foodSubcatLabels] ?? subcat}
          </div>
          {renderChips(foods)}
        </div>
      ))}
    </>
  );
}

// === STEP 1: DATA DIRI ===
export function StepDataDiri({ profile, setProfile, bmi }: { profile: Profile; setProfile: any; bmi: any }) {
  const { t } = useLang();
  return (
    <div className="card">
      <div className="input-group" style={{ marginBottom: 10 }}>
        <label>{t.profileStep.namaLabel}</label>
        <input
          value={profile.nama}
          onChange={(e) => setProfile((p: any) => ({ ...p, nama: e.target.value }))}
          placeholder={t.profileStep.namaPlaceholder}
        />
      </div>
      <div className="profile-grid">
        <div className="input-group"><label>{t.profileStep.bbLabel}</label>
          <input type="number" value={profile.bb} onChange={(e) => setProfile((p: any) => ({ ...p, bb: e.target.value }))} placeholder="55" />
        </div>
        <div className="input-group"><label>{t.profileStep.tbLabel}</label>
          <input type="number" value={profile.tb} onChange={(e) => setProfile((p: any) => ({ ...p, tb: e.target.value }))} placeholder="160" />
        </div>
        <div className="input-group"><label>{t.profileStep.usiaLabel}</label>
          <input type="number" value={profile.usia} onChange={(e) => setProfile((p: any) => ({ ...p, usia: e.target.value }))} placeholder="25" />
        </div>
        <div className="input-group"><label>{t.profileStep.genderLabel}</label>
          <select value={profile.gender} onChange={(e) => setProfile((p: any) => ({ ...p, gender: e.target.value }))}>
            <option value="">{t.profileStep.genderPlaceholder}</option>
            <option value="laki-laki">{t.enumLabels.gender["laki-laki"]}</option>
            <option value="perempuan">{t.enumLabels.gender.perempuan}</option>
          </select>
        </div>
      </div>
      {bmi && (
        <div className="bmi-row">
          <span style={{ fontSize: 12, color: "var(--muted)" }}>{t.profileStep.bmiLabel}</span>
          <div className="bmi-badge"><span className="bmi-val">{bmi.val}</span>{bmiCatLabel(bmi.cat, t)}</div>
        </div>
      )}
    </div>
  );
}

// === STEP 2: GAYA HIDUP ===
export function StepGayaHidup({ profile, setProfile }: { profile: Profile; setProfile: any }) {
  const { t } = useLang();
  return (
    <>
      <div className="card">
        <div className="card-label">{t.profileStep.activityCardLabel}</div>
        <div className="tag-wrap">
          {(["sedentary", "ringan", "sedang", "berat"] as const).map((val) => (
            <span key={val} className={"tag" + (profile.aktivitas === val ? " tag-like" : "")} onClick={() => setProfile((p: any) => ({ ...p, aktivitas: val }))} style={{ display: "flex", flexDirection: "column", gap: 2, padding: "8px 14px" }}>
              <span style={{ fontWeight: 600 }}>{t.enumLabels.aktivitas[val].label}</span>
              <span style={{ fontSize: 10, opacity: 0.75 }}>{t.enumLabels.aktivitas[val].desc}</span>
            </span>
          ))}
        </div>
        <div className="card-label" style={{ marginTop: 16 }}>{t.profileStep.goalCardLabel}</div>
        <div className="tag-wrap">
          {(["turun", "naik", "maintain", "sehat"] as const).map((val) => (
            <span key={val} className={"tag" + (profile.tujuan === val ? " tag-like" : "")} onClick={() => setProfile((p: any) => ({ ...p, tujuan: val }))}>
              {t.enumLabels.tujuan[val].emoji} {t.enumLabels.tujuan[val].label}
            </span>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-label">{t.profileStep.budgetCardLabel}</div>
        <div className="tag-wrap" style={{ marginBottom: 12 }}>
          {["15000", "25000", "35000", "50000"].map((b) => (
            <span key={b} className={"tag" + (profile.budget === b ? " tag-like" : "")} onClick={() => setProfile((p: any) => ({ ...p, budget: b }))}>
              Rp {Number(b).toLocaleString("id-ID")}
            </span>
          ))}
        </div>
        <div className="input-group">
          <label>{t.profileStep.budgetCustomLabel}</label>
          <input type="number" value={profile.budget} min="5000" onChange={(e) => setProfile((p: any) => ({ ...p, budget: e.target.value }))} placeholder={t.profileStep.budgetCustomPlaceholder} />
        </div>
      </div>

      <div className="card">
        <div className="card-label">{t.profileStep.frequencyCardLabel}</div>
        <div className="tag-wrap">
          {(["2", "3"] as const).map((val) => (
            <span key={val} className={"tag" + (profile.frekuensiMakan === val ? " tag-like" : "")} onClick={() => setProfile((p: any) => ({ ...p, frekuensiMakan: val }))} style={{ display: "flex", flexDirection: "column", gap: 2, padding: "8px 14px" }}>
              <span style={{ fontWeight: 700, fontSize: 14 }}>{t.enumLabels.frekuensiMakan[val].label}</span>
              <span style={{ fontSize: 10, opacity: 0.75 }}>{t.enumLabels.frekuensiMakan[val].desc}</span>
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
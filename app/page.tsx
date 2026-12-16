"use client";

import { useState, useEffect } from "react";
import { Profile } from "@/lib/types";
import { ProfileScreen, ProfileViewScreen } from "@/components/ProfileScreen";
import { PlannerScreen } from "@/components/PlannerScreen";
import { ChallengeScreen } from "@/components/ChallengeScreen";
import { StockScreen } from "@/components/StockScreen";
import { LanguageProvider, useLang } from "@/lib/i18n/LanguageContext";
import appStyle from "@/styles/appStyle";

type Screen = "profile" | "planner" | "challenge" | "stock";

export default function App() {
  return (
    <LanguageProvider>
      <AppShell />
    </LanguageProvider>
  );
}

function AppShell() {
  const { lang, setLang, t } = useLang();
  const [screen, setScreen] = useState<Screen>("profile");
  const [profile, setProfile] = useState<Profile>({
    nama: "", bb: "", tb: "", usia: "", gender: "",
    aktivitas: "", tujuan: "", budget: "30000", frekuensiMakan: "3",
    likes: [], dislikes: [],
  });
  const [saved, setSaved] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [sessionId, setSessionId] = useState("");

  useEffect(() => {
    let id = localStorage.getItem("cleaneat_session");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("cleaneat_session", id);
    }
    setSessionId(id);
    fetch("/api/setup", { method: "POST" }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!sessionId) return;
    fetch("/api/profile", { headers: { "x-session-id": sessionId } })
      .then((r) => r.json())
      .then((data) => {
        if (data) {
          setProfile({
            nama: data.nama ?? "",
            bb: data.bb ?? "",
            tb: data.tb ?? "",
            usia: data.usia ?? "",
            gender: data.gender ?? "",
            aktivitas: data.aktivitas ?? "",
            tujuan: data.tujuan ?? "",
            budget: data.budget ?? "30000",
            frekuensiMakan: data.frekuensiMakan ?? "3",
            likes: data.likes ?? [],
            dislikes: data.dislikes ?? [],
          });
          setSaved(true);
          setScreen("planner");
        }
      })
      .catch(() => {});
  }, [sessionId]);

  function handleSave() {
    setSaved(true);
    setEditingProfile(false);
    setScreen("planner");
    if (sessionId) {
      fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-session-id": sessionId },
        body: JSON.stringify(profile),
      }).catch(() => {});
    }
  }

  const navItems = [
    { key: "profile" as Screen, icon: "👤", label: t.nav.profile },
    { key: "planner" as Screen, icon: "🥗", label: t.nav.planner },
    { key: "challenge" as Screen, icon: "🎯", label: t.nav.challenge },
    { key: "stock" as Screen, icon: "📦", label: t.nav.stock },
  ];

  return (
    <div>
      <style>{appStyle}</style>
      <div className="app">
        <div className="status-bar" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontFamily: "'DM Serif Display', serif", fontSize: 14, color: "var(--sage-dark)" }}>
            CleanEat
          </span>
          <button
            onClick={() => setLang(lang === "id" ? "en" : "id")}
            style={{
              background: "var(--sage-light, #F1F5F2)",
              border: "1px solid var(--sage, #C2D1C6)",
              borderRadius: 50,
              padding: "2px 10px",
              fontSize: 11,
              fontWeight: 700,
              color: "var(--sage-dark)",
              cursor: "pointer",
            }}
          >
            {lang === "id" ? "ID" : "EN"}
          </button>
        </div>

        {screen === "profile" && saved && !editingProfile && (
          <ProfileViewScreen 
            profile={profile} 
            onEdit={() => setEditingProfile(true)} 
            sessionId={sessionId}
          />
        )}
        
        {screen === "profile" && (!saved || editingProfile) && (
          <ProfileScreen
            profile={profile}
            setProfile={setProfile}
            onSave={handleSave}
            saved={saved}
            mode={saved ? "edit" : "onboarding"}
          />
        )}
        
        {screen === "planner" && saved && <PlannerScreen profile={profile} />}
        {screen === "planner" && !saved && (
          <div className="screen">
            <div className="error-msg" style={{ marginTop: 20 }}>{t.common.profileRequired}</div>
          </div>
        )}
        
        {screen === "challenge" && <ChallengeScreen sessionId={sessionId} />}
        {screen === "stock" && <StockScreen sessionId={sessionId} onBack={() => setScreen("planner")} />}

        <nav className="bottom-nav">
          {navItems.map((n) => {
            const isActive = screen === n.key;
            return (
              <div key={n.key} className="nav-item" onClick={() => setScreen(n.key)}>
                <span className={"nav-icon" + (isActive ? " nav-icon-active" : "")}>{n.icon}</span>
                <span className={"nav-label" + (isActive ? " nav-label-active" : "")}>{n.label}</span>
              </div>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
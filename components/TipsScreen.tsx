"use client";

import { Profile } from "@/lib/types";
import { calcBMI } from "@/lib/utils";
import { Lang } from "@/lib/i18n/dict";
import { useLang } from "@/lib/i18n/LanguageContext";

type Tip = { title: string; body: string };

// ── Completeness check ────────────────────────────────────────────────────────

function getMissingFields(profile: Profile, lang: Lang): string[] {
  const missing: string[] = [];
  if (!profile.bb || !profile.tb) missing.push(lang === "en" ? "Weight & Height" : "Berat & Tinggi");
  if (!profile.tujuan) missing.push(lang === "en" ? "Goal" : "Tujuan");
  if (!profile.aktivitas) missing.push(lang === "en" ? "Activity" : "Aktivitas");
  return missing;
}

// ── Generic tips (fallback when profile kosong) ───────────────────────────────

function GENERIC_TIPS(lang: Lang): Tip[] {
  return [
    {
      title: lang === "en" ? "Clean Eating Is Simple" : "Clean Eating itu Simpel",
      body: lang === "en"
        ? "Choose foods closest to their original form — the less processed, the better. No need for a strict diet, just consistency."
        : "Pilih makanan yang paling dekat bentuk aslinya — makin sedikit diproses, makin baik. Tidak perlu diet ketat, cukup konsisten.",
    },
    {
      title: lang === "en" ? "Protein at Every Meal" : "Protein di Setiap Makan",
      body: lang === "en"
        ? "Tofu, tempeh, eggs, and fish are the best protein sources for a budget under Rp 30K per day."
        : "Tahu, tempe, telur, dan ikan adalah sumber protein terbaik untuk budget di bawah Rp 30K per hari.",
    },
    {
      title: lang === "en" ? "Complex Carbs" : "Karbohidrat Kompleks",
      body: lang === "en"
        ? "Swap white rice for brown rice or oats. Steadier energy and longer-lasting fullness."
        : "Ganti nasi putih dengan nasi merah atau oat. Energi lebih stabil dan rasa kenyang lebih lama.",
    },
    {
      title: lang === "en" ? "Add More Vegetables" : "Perbanyak Sayur",
      body: lang === "en"
        ? "Fill half your plate with vegetables at every meal. Spinach, water spinach, and broccoli are cheap and nutrient-rich."
        : "Isi setengah piringmu dengan sayuran setiap makan. Bayam, kangkung, dan brokoli murah dan kaya nutrisi.",
    },
    {
      title: lang === "en" ? "Hydration" : "Hidrasi",
      body: lang === "en"
        ? "At least 8 glasses a day. Try drinking a glass of water before eating — hunger is often actually thirst."
        : "Minimal 8 gelas per hari. Coba minum segelas air dulu sebelum makan — sering kali rasa lapar itu sebenarnya haus.",
    },
  ];
}

function GENERIC_HACKS(lang: Lang): string[] {
  return lang === "en"
    ? [
        "Buy vegetables at the morning market — 20–30% cheaper and fresher",
        "Cooking at home is far more economical than buying ready meals",
        "Eggs and tempeh: the most affordable, highly nutritious protein",
        "Batch cooking: cook once for 2–3 days at a time",
        "Bananas as a snack: cheap, filling, and rich in potassium",
      ]
    : [
        "Beli sayuran di pasar pagi — lebih murah 20–30% dan lebih segar",
        "Masak sendiri jauh lebih hemat dari beli jadi",
        "Telur dan tempe: protein paling terjangkau dan bergizi tinggi",
        "Batch cooking: masak sekali untuk 2–3 hari sekaligus",
        "Pisang sebagai snack: murah, kenyang, dan kaya kalium",
      ];
}

// ── Personalized tips ─────────────────────────────────────────────────────────

function getTips(profile: Profile, bmi: ReturnType<typeof calcBMI>, lang: Lang): Tip[] {
  const tips: Tip[] = [];
  const bb = Number(profile.bb);

  if (profile.tujuan === "turun") {
    tips.push({
      title: lang === "en" ? "A Healthy Calorie Deficit" : "Defisit Kalori yang Sehat",
      body: lang === "en"
        ? `To lose weight, cut just 300–500 kcal a day. At ${profile.bb} kg, start with a smaller rice portion + more vegetables — don't go too extreme.`
        : `Untuk turun BB, kurangi 300–500 kcal per hari saja. Dengan BB ${profile.bb} kg, mulai dari porsi nasi lebih kecil + perbanyak sayur — jangan terlalu ekstrem.`,
    });
  } else if (profile.tujuan === "naik") {
    const targetProtein = bb ? Math.round(bb * 1.8) : null;
    tips.push({
      title: lang === "en" ? "Calorie + Protein Surplus" : "Surplus Kalori + Protein",
      body: lang === "en"
        ? `Target${targetProtein ? ` around ${targetProtein}g` : ""} of protein per day. Add 1–2 eggs or a glass of milk for extra calories without excess fat.`
        : `Target${targetProtein ? ` sekitar ${targetProtein}g` : ""} protein per hari. Tambah 1–2 telur atau segelas susu untuk kalori ekstra tanpa lemak berlebih.`,
    });
  } else if (profile.tujuan === "maintain") {
    tips.push({
      title: lang === "en" ? "Consistency Is Key" : "Konsistensi adalah Kuncinya",
      body: lang === "en"
        ? "Keep the same meal schedule every day. Varying your menu is fine, but consistent meal times help keep metabolism stable."
        : "Jaga jadwal makan yang sama tiap hari. Variasi menu oke, tapi waktu makan konsisten membantu metabolisme tetap stabil.",
    });
  } else {
    tips.push({
      title: lang === "en" ? "Clean Eating Is Simple" : "Clean Eating itu Simpel",
      body: lang === "en"
        ? "Choose foods closest to their original form — the less processed, the better. No need for a strict diet, just consistency."
        : "Pilih makanan yang paling dekat bentuk aslinya — makin sedikit diproses, makin baik. Tidak perlu diet ketat, cukup konsisten.",
    });
  }

  if (bmi) {
    if (bmi.cat === "Underweight") {
      tips.push({
        title: lang === "en" ? "Add Nutrient-Dense Calories" : "Tambah Kalori Padat Nutrisi",
        body: lang === "en"
          ? "Avocado, nuts, and bananas are calorie-dense yet nutritious snacks. Great for gaining weight healthily."
          : "Alpukat, kacang-kacangan, dan pisang adalah snack padat kalori sekaligus bergizi. Cocok untuk naikkan BB secara sehat.",
      });
    } else if (bmi.cat === "Overweight" || bmi.cat === "Obesitas") {
      tips.push({
        title: lang === "en" ? "Add More Fiber" : "Perbanyak Serat",
        body: lang === "en"
          ? "Vegetables and fruit rich in fiber keep you full longer and reduce snacking urges. Fill half your plate with vegetables at every meal."
          : "Sayur dan buah kaya serat bikin kenyang lebih lama dan kurangi keinginan ngemil. Isi setengah piring dengan sayur di setiap makan.",
      });
    } else {
      tips.push({
        title: lang === "en" ? "Keep Up Complex Carbs" : "Jaga Karbohidrat Kompleks",
        body: lang === "en"
          ? "Your BMI is normal — maintain it with quality carb choices like brown rice, oats, or boiled potatoes for stable energy."
          : "BMI kamu normal — pertahankan dengan pilihan karbo berkualitas seperti nasi merah, oat, atau kentang rebus untuk energi stabil.",
      });
    }
  }

  if (profile.aktivitas === "berat") {
    tips.push({
      title: lang === "en" ? "Protein for Recovery" : "Protein untuk Recovery",
      body: lang === "en"
        ? "Eat protein within 30–60 minutes after intense exercise. Boiled eggs or fried tempeh are effective enough for muscle recovery."
        : "Makan protein dalam 30–60 menit setelah olahraga berat. Telur rebus atau tempe goreng sudah cukup efektif untuk pemulihan otot.",
    });
  } else if (profile.aktivitas === "sedentary") {
    tips.push({
      title: lang === "en" ? "Complex Carbs" : "Karbohidrat Kompleks",
      body: lang === "en"
        ? "Swap white rice for brown rice or oats. More stable energy all day — important if you sit a lot and rarely move."
        : "Ganti nasi putih dengan nasi merah atau oat. Energi lebih stabil sepanjang hari — penting kalau kamu banyak duduk dan jarang bergerak.",
    });
  } else {
    tips.push({
      title: lang === "en" ? "Choose Quality Protein" : "Pilih Protein Berkualitas",
      body: lang === "en"
        ? "Tofu, tempeh, eggs, and fish are the best protein sources for a budget under Rp 30K per day."
        : "Tahu, tempe, telur, dan ikan adalah sumber protein terbaik untuk budget di bawah Rp 30K per hari.",
    });
  }

  if (profile.frekuensiMakan === "2") {
    tips.push({
      title: lang === "en" ? "Make the Most of 2 Meals" : "Maksimalkan 2 Waktu Makan",
      body: lang === "en"
        ? "With 2 meals a day, make sure every portion has enough protein + complex carbs so energy lasts and you don't get hungry midday."
        : "Dengan 2x makan, pastikan setiap porsi cukup protein + karbo kompleks supaya energi tahan lama dan tidak lapar tengah hari.",
    });
  } else if (profile.frekuensiMakan === "5") {
    tips.push({
      title: lang === "en" ? "The Right Snacks" : "Snack yang Tepat",
      body: lang === "en"
        ? "Snacking doesn't mean junk food. Fresh fruit, boiled cassava, or a handful of nuts are filling, clean choices."
        : "Snack bukan berarti junk food. Buah segar, rebusan singkong, atau segenggam kacang adalah pilihan clean yang mengenyangkan.",
    });
  } else {
    tips.push({
      title: lang === "en" ? "Don't Skip Meals" : "Jangan Skip Makan",
      body: lang === "en"
        ? "Eating regularly is better than big but infrequent meals. Skipping meals can actually lead to overeating later."
        : "Makan teratur lebih baik dari makan besar tapi jarang. Skip makan justru bisa bikin makan berlebihan di waktu berikutnya.",
    });
  }

  if (profile.dislikes.includes("Nasi merah") || profile.dislikes.includes("Oat")) {
    tips.push({
      title: lang === "en" ? "Healthy Carb Alternatives" : "Alternatif Karbo Sehat",
      body: lang === "en"
        ? "Not a fan of brown rice or oats? Cassava, boiled potatoes, or corn are also great complex carbs that are easier to find."
        : "Ga suka nasi merah atau oat? Singkong, kentang rebus, atau jagung juga karbo kompleks yang bagus dan lebih mudah didapat.",
    });
  } else {
    tips.push({
      title: lang === "en" ? "Hydration" : "Hidrasi",
      body: profile.aktivitas === "berat"
        ? (lang === "en"
            ? "You're active — drink at least 3 liters a day. Mild dehydration alone can lower performance and make you hungrier."
            : "Kamu aktif — minum minimal 3 liter per hari. Dehidrasi ringan sudah bisa turunkan performa dan bikin cepat lapar.")
        : (lang === "en"
            ? "At least 8 glasses a day. Try drinking a glass of water before eating — hunger is often actually thirst."
            : "Minimal 8 gelas per hari. Coba minum segelas air dulu sebelum makan — sering kali rasa lapar itu sebenarnya haus."),
    });
  }

  return tips.slice(0, 5);
}

function getHacks(profile: Profile, lang: Lang): string[] {
  const budget = Number(profile.budget);
  const hacks: string[] = [];

  if (budget <= 20000) {
    hacks.push(
      lang === "en"
        ? "Eggs are the cheapest protein source — Rp 2,500–3,000/each, can be cooked any way"
        : "Telur sumber protein paling murah — Rp 2.500–3.000/butir, bisa diolah jadi apa saja"
    );
    hacks.push(
      lang === "en"
        ? "Tempeh is cheaper than tofu but richer in protein — prioritize tempeh"
        : "Tempe lebih murah dari tahu tapi lebih kaya protein — prioritaskan tempe"
    );
    hacks.push(
      lang === "en"
        ? "Spinach and water spinach: the cheapest vegetables with the highest nutrition"
        : "Bayam dan kangkung: sayur termurah dengan nutrisi paling tinggi"
    );
    hacks.push(
      lang === "en"
        ? "Bananas = an affordable, filling snack rich in potassium"
        : "Pisang = snack terjangkau, bikin kenyang, dan kaya kalium"
    );
    hacks.push(
      lang === "en"
        ? "Cook rice once for 2 days — saves gas, store it in the fridge"
        : "Masak nasi sekali untuk 2 hari — hemat gas, simpan di kulkas"
    );
  } else if (budget <= 35000) {
    hacks.push(
      lang === "en"
        ? "Buy vegetables at the morning market — 20–30% cheaper than a minimarket"
        : "Beli sayuran di pasar pagi — lebih murah 20–30% dari minimarket"
    );
    hacks.push(
      lang === "en"
        ? `Cook at home: chicken + brown rice + stir-fried vegetables can fit a Rp ${budget.toLocaleString("id-ID")}/day budget`
        : `Masak sendiri: ayam + nasi merah + tumis sayur bisa masuk budget Rp ${budget.toLocaleString("id-ID")}/hari`
    );
    hacks.push(
      lang === "en"
        ? "Batch cooking: cook 2–3 portions at once to save time and fuel"
        : "Batch cooking: masak 2–3 porsi sekaligus hemat waktu dan bahan bakar"
    );
    hacks.push(
      lang === "en"
        ? "Eggs and tempeh as daily protein, fish occasionally for variety"
        : "Telur dan tempe sebagai protein harian, ikan sesekali untuk variasi"
    );
    hacks.push(
      lang === "en"
        ? "Local fruit (bananas, papaya, mango) is always cheaper and fresher"
        : "Buah lokal (pisang, pepaya, mangga) selalu lebih murah dan lebih segar"
    );
  } else {
    hacks.push(
      lang === "en"
        ? `A Rp ${budget.toLocaleString("id-ID")}/day budget is enough for daily protein variety — rotate chicken, fish, eggs, tofu, tempeh`
        : `Budget Rp ${budget.toLocaleString("id-ID")}/hari cukup untuk variasi protein tiap hari — rotasi ayam, ikan, telur, tahu, tempe`
    );
    hacks.push(
      lang === "en"
        ? "Cooking at home is still far cheaper than buying — invest in basic seasonings"
        : "Masak sendiri tetap jauh lebih hemat dari beli — investasikan di bumbu dasar"
    );
    hacks.push(
      lang === "en"
        ? "Buy frozen protein (chicken, fish) in bulk for a more efficient price"
        : "Beli protein frozen (ayam, ikan) dalam jumlah besar untuk harga lebih efisien"
    );
    hacks.push(
      lang === "en"
        ? "Meal prep on Sunday night for the week — saves time and avoids impulsive eating"
        : "Meal prep Minggu malam untuk seminggu — hemat waktu dan hindari makan impulsif"
    );
    hacks.push(
      lang === "en"
        ? "Seasonal fruit is always cheaper and more nutritious than imported fruit"
        : "Buah musiman selalu lebih murah dan lebih bergizi dari buah impor"
    );
  }

  if (profile.likes.includes("Tahu") || profile.likes.includes("Tempe")) {
    hacks.push(
      lang === "en"
        ? "Your favorite tofu & tempeh can be cooked 10+ ways: fried, braised, stir-fried, steamed — variety at no extra cost"
        : "Tahu & tempe favoritmu bisa diolah 10+ cara: goreng, bacem, tumis, kukus — variasi tanpa biaya tambahan"
    );
  }
  if (profile.dislikes.includes("Nasi putih")) {
    hacks.push(
      lang === "en"
        ? "Already avoiding white rice? Brown rice costs about the same but is far more filling"
        : "Sudah hindari nasi putih? Nasi merah hampir sama harganya tapi jauh lebih mengenyangkan"
    );
  }

  return hacks.slice(0, 5);
}

export function TipsScreen({ profile }: { profile: Profile }) {
  const { lang, t } = useLang();
  const bmi = calcBMI(profile.bb, profile.tb);
  const missingFields = getMissingFields(profile, lang);
  const isComplete = missingFields.length === 0;

  const tips = isComplete ? getTips(profile, bmi, lang) : GENERIC_TIPS(lang);
  const hacks = isComplete ? getHacks(profile, lang) : GENERIC_HACKS(lang);

  return (
    <div className="screen">
      <div className="screen-header">
        <h1>Tips{profile.nama ? (lang === "en" ? ` for ${profile.nama}` : ` untuk ${profile.nama}`) : ""}</h1>
        <p>{isComplete
          ? (lang === "en" ? "Tailored to your profile and goals" : "Disesuaikan dengan profil dan tujuanmu")
          : (lang === "en" ? "A clean eating guide for you" : "Panduan clean eating buat kamu")}</p>
      </div>

      {/* Soft nudge banner — hanya muncul kalau profil belum lengkap */}
      {!isComplete && (
        <div style={{
          background: "var(--gold-light)",
          border: "1.5px solid var(--gold)",
          borderRadius: 16,
          padding: "12px 16px",
          marginBottom: 14,
          display: "flex",
          gap: 10,
          alignItems: "flex-start",
        }}>
          <span style={{ fontSize: 18, flexShrink: 0 }}>✨</span>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--brown)", marginBottom: 4 }}>
              {lang === "en" ? "These tips are still general" : "Tips ini masih umum"}
            </div>
            <div style={{ fontSize: 12, color: "var(--muted)", lineHeight: 1.5, marginBottom: 8 }}>
              {lang === "en"
                ? "Complete your profile for tips tailored to your condition and goals."
                : "Lengkapi profil untuk tips yang disesuaikan dengan kondisi dan tujuanmu."}
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {missingFields.map((f) => (
                <span key={f} style={{
                  fontSize: 11,
                  fontWeight: 600,
                  background: "var(--gold)",
                  color: "white",
                  borderRadius: 50,
                  padding: "2px 10px",
                }}>
                  + {f}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* BMI + Goal card */}
      <div className="tip-card">
        {bmi ? (
          <>
            <h3>BMI {bmi.val} — {bmi.cat === "Obesitas" ? t.enumLabels.bmiObese : bmi.cat}</h3>
            <p>
              {bmi.cat === "Underweight" && (lang === "en" ? "Focus on gradually increasing calorie and protein intake." : "Fokus tingkatkan asupan kalori dan protein secara bertahap.")}
              {bmi.cat === "Normal" && (lang === "en" ? "Ideal BMI! Maintain it with a consistent eating pattern." : "BMI ideal! Pertahankan dengan pola makan konsisten.")}
              {bmi.cat === "Overweight" && (lang === "en" ? "Gradually reduce calories, add more vegetables and protein." : "Perlahan kurangi kalori, perbanyak sayur dan protein.")}
              {bmi.cat === "Obesitas" && (lang === "en" ? "Consulting a doctor is recommended — start with small, consistent changes." : "Konsultasi dokter dianjurkan — mulai dari perubahan kecil yang konsisten.")}
              {profile.tujuan && ` ${lang === "en" ? "Goal" : "Tujuan"}: ${t.enumLabels.tujuan[profile.tujuan as keyof typeof t.enumLabels.tujuan]?.label ?? profile.tujuan}.`}
            </p>
          </>
        ) : (
          <>
            <h3>{lang === "en" ? "Let's start clean eating!" : "Yuk mulai clean eating!"}</h3>
            <p>{lang === "en"
              ? "Fill in your weight and height in your profile to see your BMI status and personal recommendations."
              : "Isi berat dan tinggi badan di profil untuk melihat status BMI dan rekomendasi personalmu."}</p>
          </>
        )}
      </div>

      {/* Tips */}
      <div className="card">
        <div className="card-label">{isComplete
          ? (lang === "en" ? "Personal Tips" : "Tips Personal")
          : (lang === "en" ? "Clean Eating Tips" : "Tips Clean Eating")}</div>
        {tips.map((tip) => (
          <div key={tip.title} style={{ display: "flex", gap: 12, marginBottom: 14 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text)", marginBottom: 2 }}>{tip.title}</div>
              <div style={{ fontSize: 12, color: "var(--muted)", lineHeight: 1.5 }}>{tip.body}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Budget hacks */}
      <div className="card">
        <div className="card-label">
          {isComplete
            ? (lang === "en"
                ? `Budget Hack · Rp ${Number(profile.budget || 0).toLocaleString("id-ID")}/day`
                : `Budget Hack · Rp ${Number(profile.budget || 0).toLocaleString("id-ID")}/hari`)
            : "Budget Hack"}
        </div>
        {hacks.map((hack, i) => (
          <div key={i} style={{ display: "flex", gap: 10, marginBottom: 8 }}>
            <span style={{ color: "var(--sage-dark)", fontWeight: 700, fontSize: 13 }}>+</span>
            <span style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.4 }}>{hack}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

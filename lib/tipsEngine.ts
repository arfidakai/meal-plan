import { Profile } from "@/lib/types";
import { calcBMI } from "@/lib/utils";
import { Lang } from "@/lib/i18n/dict";

export type Tip = {
  title: string;
  body: string;
};

export function getRandomPersonalTip(profile: Profile, lang: Lang): Tip {
  const bmi = calcBMI(profile.bb, profile.tb);
  const tips: Tip[] = [];

  const bb = Number(profile.bb);
  const budget = Number(profile.budget);

  // ── 1. Goal-based Tips ───────────────────────────────────────────────────
  if (profile.tujuan === "turun") {
    tips.push({
      title: lang === "en" ? "💡 A Healthy Calorie Deficit" : "💡 Defisit Kalori yang Sehat",
      body: lang === "en"
        ? `Cut 300–500 kcal/day. At ${profile.bb} kg, focus on trimming excess carbs and eating more vegetables. Don't go extreme!`
        : `Kurangi 300–500 kcal/hari. Dengan BB ${profile.bb} kg, fokus kurangi porsi karbohidrat berlebih dan perbanyak sayur. Jangan ekstrem!`,
    });
  }

  if (profile.tujuan === "naik") {
    const proteinTarget = bb ? Math.round(bb * 1.8) : 100;
    tips.push({
      title: lang === "en" ? "💪 Calorie + Protein Surplus" : "💪 Surplus Kalori + Protein",
      body: lang === "en"
        ? `Aim for about ${proteinTarget}g of protein per day. Add eggs, milk, or tempeh to help gain weight healthily.`
        : `Target sekitar ${proteinTarget}g protein per hari. Tambahkan telur, susu, atau tempe untuk membantu kenaikan berat badan secara sehat.`,
    });
  }

  if (profile.tujuan === "maintain") {
    tips.push({
      title: lang === "en" ? "🔄 Consistency Is Key" : "🔄 Konsistensi adalah Kuncinya",
      body: lang === "en"
        ? "Keep the same meal schedule every day. Varying your menu is fine, but consistent meal times help keep metabolism stable."
        : "Jaga jadwal makan yang sama tiap hari. Variasi menu oke, tapi waktu makan konsisten membantu metabolisme tetap stabil.",
    });
  }

  // ── 2. BMI-based Tips ────────────────────────────────────────────────────
  if (bmi?.cat === "Underweight") {
    tips.push({
      title: lang === "en" ? "🥑 Nutrient-Dense Calories" : "🥑 Kalori Padat Nutrisi",
      body: lang === "en"
        ? "Avocado, bananas, nuts, and milk can help you gain weight healthily without excess fat."
        : "Alpukat, pisang, kacang-kacangan, dan susu bisa membantu meningkatkan berat badan secara sehat tanpa lemak berlebih.",
    });
  }

  if (bmi?.cat === "Normal") {
    tips.push({
      title: lang === "en" ? "🎯 Keep Up the Good Work" : "🎯 Pertahankan yang Sudah Baik",
      body: lang === "en"
        ? "Your weight is already in a healthy range. Focus on staying consistent with healthy eating and physical activity."
        : "Berat badanmu sudah berada dalam rentang ideal. Fokus pada konsistensi pola makan sehat dan aktivitas fisik.",
    });
  }

  if (bmi?.cat === "Overweight" || bmi?.cat === "Obesitas") {
    tips.push({
      title: lang === "en" ? "🥗 Add More Fiber" : "🥗 Perbanyak Serat",
      body: lang === "en"
        ? "Fill half your plate with vegetables to stay full longer and reduce snacking urges throughout the day."
        : "Isi setengah piring dengan sayur untuk membantu kenyang lebih lama dan mengurangi keinginan ngemil seharian.",
    });
  }

  if (bmi?.cat === "Obesitas") {
    tips.push({
      title: lang === "en" ? "🚶 Start With Light Activity" : "🚶 Mulai dari Aktivitas Ringan",
      body: lang === "en"
        ? "A 20–30 minute walk every day can gradually and safely increase calorie burn without stressing your joints."
        : "Jalan kaki 20–30 menit setiap hari dapat membantu meningkatkan pembakaran kalori secara bertahap dan aman bagi sendi.",
    });
  }

  // ── 3. Goal + BMI Combination ────────────────────────────────────────────
  if (profile.tujuan === "naik" && bmi?.cat === "Underweight") {
    tips.push({
      title: lang === "en" ? "🍚 Don't Fear Carbs" : "🍚 Jangan Takut Karbohidrat",
      body: lang === "en"
        ? "Complex carbs like brown rice, potatoes, and oatmeal are great for gaining weight when paired with protein."
        : "Karbohidrat kompleks seperti nasi merah, kentang, dan oatmeal sangat baik membantu menaikkan berat badan jika dikombinasikan dengan protein.",
    });
  }

  if (profile.tujuan === "turun" && (bmi?.cat === "Overweight" || bmi?.cat === "Obesitas")) {
    tips.push({
      title: lang === "en" ? "📉 Set Realistic Targets" : "📉 Target yang Realistis",
      body: lang === "en"
        ? "Losing 0.5–1 kg per week is already very healthy, safe, and sustainable progress for the long run."
        : "Menurunkan 0,5–1 kg per minggu sudah termasuk progres yang sangat sehat, aman, dan berkelanjutan untuk jangka panjang.",
    });
  }

  if (profile.tujuan === "turun" && bmi?.cat === "Normal") {
    tips.push({
      title: lang === "en" ? "⚖️ Focus on Body Composition" : "⚖️ Fokus Komposisi Tubuh",
      body: lang === "en"
        ? "Your BMI is already normal. Focus on building muscle through light exercise and reducing body fat percentage rather than just the number on the scale."
        : "BMI kamu sudah normal. Fokus meningkatkan massa otot lewat olahraga ringan dan mengurangi persentase lemak daripada sekadar menurunkan angka timbangan.",
    });
  }

  // ── 4. Aktivitas-based Tips (Pindahan Baru) ──────────────────────────────
  if (profile.aktivitas === "berat") {
    tips.push({
      title: lang === "en" ? "🍳 Protein for Recovery" : "🍳 Protein untuk Recovery",
      body: lang === "en"
        ? "You're very active! Eat protein within 30–60 minutes after intense physical activity. Boiled eggs or tempeh are effective enough to help muscle recovery."
        : "Kamu sangat aktif! Makan protein dalam 30–60 menit setelah beraktivitas fisik berat. Telur rebus atau tempe sudah cukup efektif membantu pemulihan otot.",
    });
  } else if (profile.aktivitas === "sedentary") {
    tips.push({
      title: lang === "en" ? "🌾 Stable Energy for a Sitting Lifestyle" : "🌾 Energi Stabil Saat Banyak Duduk",
      body: lang === "en"
        ? "Since your days are mostly spent sitting, prioritize quality carbs like brown rice or boiled potatoes so energy stays stable and you don't get drowsy easily."
        : "Karena aktivitasmu seharian lebih banyak duduk, utamakan pilihan karbo berkualitas seperti nasi merah atau kentang rebus agar energi stabil dan tidak gampang ngantuk.",
    });
  }

  // ── 5. Frekuensi Makan-based Tips (Pindahan Baru) ────────────────────────
  if (profile.frekuensiMakan === "2") {
    tips.push({
      title: lang === "en" ? "🍽️ Make the Most of 2 Meals" : "🍽️ Maksimalkan 2 Waktu Makan",
      body: lang === "en"
        ? "With a 2x-a-day eating pattern, make sure every plate is packed with protein + complex carbs so your energy lasts all day."
        : "Dengan pola 2x makan harian, pastikan setiap piring porsinya padat protein + karbo kompleks agar energimu awet sepanjang hari.",
    });
  } else if (profile.frekuensiMakan === "5") {
    tips.push({
      title: lang === "en" ? "🍓 A Clean Snack Strategy" : "🍓 Strategi Snack Clean",
      body: lang === "en"
        ? "Eating 5x a day means snack portions need to be controlled. Choose fresh fruit, boiled cassava, or a handful of nuts as a filling, clean option."
        : "Makan 5x sehari berarti porsi snack harus dijaga. Pilih buah segar, rebusan singkong, atau segenggam kacang sebagai opsi clean yang mengenyangkan.",
    });
  }

  // ── 6. Budget-based Tips ─────────────────────────────────────────────────
  if (budget <= 20000) {
    tips.push({
      title: lang === "en" ? "🪙 Rp20K Budget Hack" : "🪙 Budget Hack Rp20K",
      body: lang === "en"
        ? "Tempeh and eggs are the cheapest protein sources with excellent nutritional quality and a friendly price."
        : "Tempe dan telur adalah sumber protein paling murah dengan kualitas gizi yang sangat baik dan bersahabat di kantong.",
    });
  }

  if (budget > 20000 && budget <= 35000) {
    tips.push({
      title: lang === "en" ? "🛒 Shop at the Morning Market" : "🛒 Belanja Pasar Pagi",
      body: lang === "en"
        ? "Daily vegetables and local fruit at the morning market are usually much fresher and 20–30% cheaper than a minimarket."
        : "Sayuran harian dan buah lokal di pasar pagi biasanya jauh lebih segar dan 20-30% lebih murah dibanding minimarket.",
    });
  }

  if (budget <= 25000) {
    tips.push({
      title: lang === "en" ? "🐟 Affordable Protein Alternatives" : "🐟 Protein Hemat Alternatif",
      body: lang === "en"
        ? "Salted mackerel, tempeh, tofu, and eggs give you high daily protein at a super wallet-friendly price."
        : "Ikan pindang, tempe, tahu, dan telur memberikan asupan protein tinggi harian dengan harga yang super ramah kantong.",
    });
  }

  // ── 7. Budget + Goal Combination ─────────────────────────────────────────
  if (profile.tujuan === "naik" && budget <= 20000) {
    tips.push({
      title: lang === "en" ? "💪 Budget Bulking" : "💪 Bulking Hemat",
      body: lang === "en"
        ? "A simple combo of eggs, tempeh, tofu, and a proper rice portion is the cheapest and most effective way to gain weight."
        : "Kombinasi sederhana telur, tempe, tahu, dan porsi nasi yang pas adalah cara paling murah dan efektif untuk menambah berat badan.",
    });
  }

  if (profile.tujuan === "turun" && budget <= 20000) {
    tips.push({
      title: lang === "en" ? "🥬 Dieting Doesn't Have to Be Expensive" : "🥬 Diet Tidak Harus Mahal",
      body: lang === "en"
        ? "Water spinach, spinach, cabbage, and cucumber are the cheapest low-calorie vegetables that can make your plate look full and filling."
        : "Kangkung, bayam, kol, dan mentimun adalah sayur rendah kalori paling murah yang bisa bikin piring makanmu terlihat penuh dan mengenyangkan.",
    });
  }

  // ── 8. Likes / Dislikes Food Logic (Pindahan Baru) ──────────────────────
  if (profile.likes.includes("Tahu") || profile.likes.includes("Tempe")) {
    tips.push({
      title: lang === "en" ? "🍢 Soy Dish Variations" : "🍢 Variasi Olahan Kedelai",
      body: lang === "en"
        ? "Your favorite tofu & tempeh can be prepared in 10+ clean ways: braised without frying, stir-fried with minimal oil, or steamed to stay oil-free."
        : "Tahu & tempe favoritmu bisa diolah dengan banyak cara clean: bacem tanpa digoreng, tumis minim minyak, atau dikukus agar bebas kalori minyak.",
    });
  }

  if (profile.dislikes.includes("Nasi merah") || profile.dislikes.includes("Oat")) {
    tips.push({
      title: lang === "en" ? "🥔 Other Carb Alternatives" : "🥔 Alternatif Karbohidrat Lain",
      body: lang === "en"
        ? "Not into brown rice or oats? Boiled cassava, potatoes, or sweet corn are also excellent sources of complex carbs."
        : "Nggak cocok dengan nasi merah atau oat? Singkong rebus, kentang, atau jagung manis juga merupakan sumber karbo kompleks yang jempolan.",
    });
  } else {
    tips.push({
      title: lang === "en" ? "💧 A Simple Hydration Rule" : "💧 Aturan Hidrasi Simpel",
      body: lang === "en"
        ? "Drink at least 8 glasses of water a day. Try having a glass of water before eating — hunger is often actually thirst."
        : "Minum minimal 8 gelas air per hari. Coba biasakan minum segelas air putih sebelum makan — sering kali rasa lapar itu sebenarnya sinyal haus.",
    });
  }

  // ── 9. Personalized Protein ─────────────────────────────────────────────
  if (bb) {
    const proteinNeed = Math.round(bb * 1.5);
    tips.push({
      title: lang === "en" ? "🥚 Daily Protein Target" : "🥚 Target Protein Harian",
      body: lang === "en"
        ? `At ${bb} kg, aim for around ${proteinNeed} grams of protein per day from your whole foods.`
        : `Dengan berat badan ${bb} kg, usahakan mengonsumsi sekitar ${proteinNeed} gram protein per hari dari makanan utuh kamu.`,
    });
  }

  // ── 10. Motivation Tips ──────────────────────────────────────────────────
  tips.push(
    {
      title: lang === "en" ? "🔥 A Little Better Today" : "🔥 Sedikit Lebih Baik Hari Ini",
      body: lang === "en"
        ? "You don't need to be perfect. One slightly healthier meal choice today is already big progress."
        : "Tidak perlu sempurna. Satu pilihan porsi makanan yang sedikit lebih sehat hari ini sudah merupakan kemajuan besar.",
    },
    {
      title: lang === "en" ? "🌱 Consistency > Perfection" : "🌱 Konsistensi > Perfeksi",
      body: lang === "en"
        ? "Small changes done routinely every day are far more effective than a strict extreme diet that only lasts a week."
        : "Perubahan kecil yang rutin dilakukan setiap hari jauh lebih efektif daripada diet ekstrem ketat yang hanya bertahan seminggu.",
    },
    {
      title: lang === "en" ? "🏆 Focus on Habits" : "🏆 Fokus pada Kebiasaan",
      body: lang === "en"
        ? "The number on the scale matters, but focusing on building good eating habits will give permanent, long-term results."
        : "Target berat badan di timbangan memang penting, tetapi fokus membangun kebiasaan makan yang baik akan memberikan hasil permanen jangka panjang.",
    }
  );

  // Fallback jika profile kosong melompong
  if (tips.length === 0) {
    return {
      title: lang === "en" ? "🌿 Clean Eating Is Simple" : "🌿 Clean Eating itu Simpel",
      body: lang === "en"
        ? "Choose foods that are closest to their original form. The less processed by a factory, the better the nutrition usually is."
        : "Pilih makanan yang paling dekat dengan bentuk aslinya. Semakin sedikit diproses oleh pabrik, biasanya semakin baik gizinya.",
    };
  }

  const randomIndex = Math.floor(Math.random() * tips.length);
  return tips[randomIndex];
}

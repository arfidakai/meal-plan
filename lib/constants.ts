import { Dict } from "@/lib/i18n/dict";

export type FoodCategoryValue = string[] | Record<string, string[]>;

export const FOOD_OPTIONS: Record<string, FoodCategoryValue> = {
  protein: {
    Hewani: ["Ayam", "Telur", "Ikan", "Udang", "Daging sapi", "Tuna kaleng"],
    Nabati: ["Tahu", "Tempe", "Kacang merah", "Kacang hijau"],
  },
  carbs: {
    Kompleks: ["Nasi merah", "Oat", "Kentang", "Singkong", "Jagung", "Roti gandum"],
    Sederhana: ["Nasi putih", "Mie", "Roti putih"],
  },
  veggies: {
    Hijau: ["Bayam", "Kangkung", "Brokoli", "Sawi"],
    Lainnya: ["Wortel", "Timun", "Tomat", "Kol"],
  },
  fruits: ["Pisang", "Pepaya", "Apel", "Jeruk", "Semangka", "Melon", "Mangga", "Alpukat"],
};

export const CAT_TABS: { key: keyof Dict["catLabels"]; emoji: string }[] = [
  { key: "protein", emoji: "🥩" },
  { key: "carbs", emoji: "🌾" },
  { key: "veggies", emoji: "🥦" },
  { key: "fruits", emoji: "🍎" },
];

export const CAT_LABELS: Record<string, string> = {
  protein: "Protein",
  carbs: "Karbohidrat",
  veggies: "Sayuran",
  fruits: "Buah",
};

export const MEAL_CONFIGS: Record<string, { key: Exclude<keyof Dict["mealLabels"], "flexibleTime">; time: string }[]> = {
  "2": [
    { key: "sarapan", time: "07.00 - 08.00" },
    { key: "malam", time: "18.00 - 19.30" },
  ],
  "3": [
    { key: "sarapan", time: "07.00 - 08.00" },
    { key: "siang", time: "11.30 - 13.00" },
    { key: "malam", time: "18.00 - 19.30" },
  ],
  "4": [
    { key: "sarapan", time: "06.00 - 08.00" },
    { key: "siang", time: "11.30 - 13.00" },
    { key: "malam", time: "18.00 - 19.30" },
    { key: "snack", time: "Bebas" },
  ],
  "5": [
    { key: "sarapan", time: "07.00 - 08.00" },
    { key: "snack_pagi", time: "10.00 - 10.30" },
    { key: "siang", time: "12.00 - 13.00" },
    { key: "snack_sore", time: "15.30 - 16.00" },
    { key: "malam", time: "18.00 - 19.30" },
  ],
};

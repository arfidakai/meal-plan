export type Lang = "id" | "en";

const id = {
  common: {
    loading: "Memuat...",
    cancel: "Batal",
    delete: "Hapus",
    close: "✕",
  },
  nav: {
    profile: "Profil",
    planner: "Meal Plan",
    challenge: "Challenge",
    stock: "Stock",
  },
};

export type Dict = typeof id;

const en = {
  common: {
    loading: "Loading...",
    cancel: "Cancel",
    delete: "Delete",
    close: "✕",
  },
  nav: {
    profile: "Profile",
    planner: "Meal Plan",
    challenge: "Challenge",
    stock: "Stock",
  },
};

export const dict: Record<Lang, Dict> = { id, en };

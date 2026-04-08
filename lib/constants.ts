import type { TalentFilters, VoiceLanguageOption } from "@/lib/types";

export const hospitalityRoles = [
  "Chef",
  "Sous Chef",
  "Pastry Chef",
  "Restaurant Manager",
  "Waiter",
  "Bartender",
  "Housekeeping",
  "Catering Staff",
  "Front Office Executive",
  "Steward",
  "Commis Chef",
  "Food and Beverage Manager",
  "Banquet Coordinator",
  "Barista",
  "Kitchen Supervisor",
  "Hotel Operations Manager",
  "Guest Relations Executive",
  "Concierge",
  "Event Manager",
  "Procurement Manager"
];

export const voiceLanguages: VoiceLanguageOption[] = [
  { label: "English", locale: "en-US" },
  { label: "Hindi", locale: "hi-IN" },
  { label: "Tamil", locale: "ta-IN" },
  { label: "Telugu", locale: "te-IN" },
  { label: "Bengali", locale: "bn-IN" },
  { label: "Chinese", locale: "zh-CN" },
  { label: "French", locale: "fr-FR" },
  { label: "Korean", locale: "ko-KR" },
  { label: "German", locale: "de-DE" },
  { label: "Spanish", locale: "es-ES" }
];

export const emptyTalentFilters: TalentFilters = {
  role: "All roles",
  country: "",
  city: "",
  query: ""
};

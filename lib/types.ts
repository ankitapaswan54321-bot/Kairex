export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

export type AppUser = {
  id: string;
  username: string;
  email: string;
  photoURL: string;
  provider: string;
  createdAt: string;
  updatedAt: string;
};

export type CVDocument = {
  id: string;
  userId: string;
  name: string;
  role: string;
  headline: string;
  summary: string;
  skills: string[];
  experience: string;
  achievements: string;
  education: string;
  languages: string[];
  locationCountry: string;
  locationCity: string;
  published: boolean;
  updatedAt: string;
  createdAt: string;
};

export type WalletDocument = {
  id: string;
  userId: string;
  balance: number;
  currency: string;
  updatedAt: string;
  createdAt: string;
};

export type WalletTransaction = {
  id: string;
  userId: string;
  type: "fund_added";
  amount: number;
  currency: string;
  note: string;
  createdAt: string;
};

export type TalentFilters = {
  role: string;
  country: string;
  city: string;
  query: string;
};

export type VoiceLanguageOption = {
  label: string;
  locale: string;
};

export type VoiceAnswerKey =
  | "name"
  | "role"
  | "skills"
  | "experience"
  | "achievements"
  | "education"
  | "summary";

export type VoiceAnswerState = Record<VoiceAnswerKey, string>;

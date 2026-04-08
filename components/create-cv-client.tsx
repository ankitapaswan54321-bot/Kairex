"use client";

import type { Dispatch, SetStateAction } from "react";
import { useEffect, useMemo, useState } from "react";
import { Mic, MicOff, Save, Volume2 } from "lucide-react";

import { hospitalityRoles, voiceLanguages } from "@/lib/constants";
import { getCVDocument, saveCVDocument } from "@/lib/firestore";
import { isFirebaseConfigured } from "@/lib/firebase";
import type { CVDocument, VoiceAnswerKey, VoiceAnswerState } from "@/lib/types";
import { splitCommaSeparated } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";

const voiceQuestions: Array<{ key: VoiceAnswerKey; prompt: string }> = [
  { key: "name", prompt: "What is your full name?" },
  { key: "role", prompt: "What role are you targeting in hospitality?" },
  { key: "skills", prompt: "What are your key skills?" },
  { key: "experience", prompt: "Tell me about your experience." },
  { key: "achievements", prompt: "What are your achievements?" },
  { key: "education", prompt: "What is your education background?" },
  { key: "summary", prompt: "Share a short professional summary about yourself." }
];

const emptyVoiceAnswers: VoiceAnswerState = {
  name: "",
  role: "",
  skills: "",
  experience: "",
  achievements: "",
  education: "",
  summary: ""
};

type CVFormState = {
  name: string;
  role: string;
  headline: string;
  summary: string;
  skills: string;
  experience: string;
  achievements: string;
  education: string;
  languages: string;
  locationCountry: string;
  locationCity: string;
  published: boolean;
};

const emptyForm: CVFormState = {
  name: "",
  role: "",
  headline: "",
  summary: "",
  skills: "",
  experience: "",
  achievements: "",
  education: "",
  languages: "",
  locationCountry: "",
  locationCity: "",
  published: false
};

export function CreateCVClient() {
  const { firebaseUser, userProfile } = useAuth();
  const [form, setForm] = useState<CVFormState>(emptyForm);
  const [voiceAnswers, setVoiceAnswers] = useState<VoiceAnswerState>(emptyVoiceAnswers);
  const [voiceLocale, setVoiceLocale] = useState("en-US");
  const [activeMode, setActiveMode] = useState<"manual" | "voice">("manual");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [isListening, setIsListening] = useState(false);

  useEffect(() => {
    if (!firebaseUser || !isFirebaseConfigured) {
      setLoading(false);
      return;
    }

    void getCVDocument(firebaseUser.uid)
      .then((document) => {
        if (document) {
          setForm(fromDocument(document));
        } else {
          setForm((current) => ({
            ...current,
            name: userProfile?.username || firebaseUser.displayName || "",
            role: "",
            locationCountry: "",
            locationCity: ""
          }));
        }
      })
      .catch((nextError) => {
        setError(nextError instanceof Error ? nextError.message : "Unable to load CV.");
      })
      .finally(() => setLoading(false));
  }, [firebaseUser, userProfile]);

  const generatedPreview = useMemo(() => {
    return {
      name: voiceAnswers.name || form.name,
      role: voiceAnswers.role || form.role,
      summary: voiceAnswers.summary || form.summary,
      skills: voiceAnswers.skills || form.skills,
      experience: voiceAnswers.experience || form.experience,
      achievements: voiceAnswers.achievements || form.achievements,
      education: voiceAnswers.education || form.education
    };
  }, [form, voiceAnswers]);

  async function handleSave() {
    if (!firebaseUser) {
      return;
    }

    setSaving(true);
    setStatus("");
    setError("");

    try {
      await saveCVDocument({
        userId: firebaseUser.uid,
        name: form.name,
        role: form.role,
        headline: form.headline,
        summary: form.summary,
        skills: splitCommaSeparated(form.skills),
        experience: form.experience,
        achievements: form.achievements,
        education: form.education,
        languages: splitCommaSeparated(form.languages),
        locationCountry: form.locationCountry,
        locationCity: form.locationCity,
        published: form.published
      });
      setStatus("CV saved successfully.");
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Unable to save CV.");
    } finally {
      setSaving(false);
    }
  }

  function askCurrentQuestion() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setError("Text-to-speech is not available in this browser.");
      return;
    }

    const utterance = new SpeechSynthesisUtterance(voiceQuestions[currentQuestionIndex].prompt);
    utterance.lang = voiceLocale;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  function startListening() {
    if (typeof window === "undefined") {
      return;
    }

    const SpeechRecognitionConstructor =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognitionConstructor) {
      setError("Speech recognition is not available in this browser.");
      return;
    }

    const recognition = new SpeechRecognitionConstructor();
    recognition.lang = voiceLocale;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    setIsListening(true);

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = event.results[0][0]?.transcript || "";
      const question = voiceQuestions[currentQuestionIndex];
      setVoiceAnswers((current) => ({ ...current, [question.key]: transcript }));
      setIsListening(false);
      setCurrentQuestionIndex((current) => Math.min(current + 1, voiceQuestions.length - 1));
    };

    recognition.onerror = () => {
      setIsListening(false);
      setError("Voice capture failed. Please try again or continue manually.");
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  }

  function applyVoiceAnswers() {
    setForm((current) => ({
      ...current,
      name: voiceAnswers.name || current.name,
      role: voiceAnswers.role || current.role,
      headline: voiceAnswers.role
        ? `${voiceAnswers.role} ready for global hospitality opportunities`
        : current.headline,
      summary: voiceAnswers.summary || current.summary,
      skills: voiceAnswers.skills || current.skills,
      experience: voiceAnswers.experience || current.experience,
      achievements: voiceAnswers.achievements || current.achievements,
      education: voiceAnswers.education || current.education
    }));
    setStatus("Voice answers applied to the CV editor.");
  }

  if (!isFirebaseConfigured) {
    return (
      <div className="rounded-[2rem] border border-amber-200 bg-amber-50 p-6 text-sm text-amber-700">
        Firebase must be configured before CV creation can be used.
      </div>
    );
  }

  if (loading) {
    return (
      <div className="rounded-[2rem] border border-white/60 bg-white/85 p-6 text-sm text-slate-500 shadow-soft">
        Loading your CV workspace...
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <div className="rounded-[2rem] border border-white/60 bg-white/85 p-8 shadow-soft">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-brand-700">Create CV</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
              Build a structured CV manually or through AI-guided voice prompts.
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-500">
              Save, edit, and publish your profile to make it visible in Find Talent.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              className={`rounded-2xl px-4 py-2 text-sm font-medium ${activeMode === "manual" ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-700"}`}
              onClick={() => setActiveMode("manual")}
              type="button"
            >
              Manual builder
            </button>
            <button
              className={`rounded-2xl px-4 py-2 text-sm font-medium ${activeMode === "voice" ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-700"}`}
              onClick={() => setActiveMode("voice")}
              type="button"
            >
              AI voice builder
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-[2rem] border border-white/60 bg-white/85 p-8 shadow-soft">
          {activeMode === "manual" ? (
            <div className="space-y-5">
              <CVForm form={form} setForm={setForm} />
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-700">Voice language</span>
                  <select
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
                    onChange={(event) => setVoiceLocale(event.target.value)}
                    value={voiceLocale}
                  >
                    {voiceLanguages.map((language) => (
                      <option key={language.locale} value={language.locale}>
                        {language.label}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm font-medium text-slate-800"
                  onClick={askCurrentQuestion}
                  type="button"
                >
                  <Volume2 className="h-4 w-4" />
                  Read question aloud
                </button>
              </div>

              <div className="rounded-[1.75rem] border border-brand-100 bg-brand-50 p-5">
                <p className="text-sm font-medium text-brand-700">Current question</p>
                <h3 className="mt-2 text-xl font-semibold text-brand-950">
                  {voiceQuestions[currentQuestionIndex].prompt}
                </h3>
              </div>

              <button
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white"
                onClick={startListening}
                type="button"
              >
                {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                {isListening ? "Listening..." : "Start voice answer"}
              </button>

              <div className="grid gap-3">
                {voiceQuestions.map((item) => (
                  <div className="rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3" key={item.key}>
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">{item.key}</p>
                    <p className="mt-2 text-sm text-slate-700">{voiceAnswers[item.key] || "Waiting for answer..."}</p>
                  </div>
                ))}
              </div>

              <button
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white"
                onClick={applyVoiceAnswers}
                type="button"
              >
                Apply answers to CV
              </button>
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
              disabled={saving}
              onClick={() => void handleSave()}
              type="button"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save CV"}
            </button>
            <button
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700"
              onClick={() => setForm((current) => ({ ...current, published: !current.published }))}
              type="button"
            >
              {form.published ? "Unpublish CV" : "Publish CV"}
            </button>
          </div>

          {status ? (
            <p className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {status}
            </p>
          ) : null}

          {error ? (
            <p className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </p>
          ) : null}
        </div>

        <div className="rounded-[2rem] border border-white/60 bg-white/85 p-8 shadow-soft">
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-brand-700">Live CV preview</p>
          <div className="mt-5 rounded-[1.75rem] border border-slate-100 bg-slate-50 p-6">
            <h3 className="text-2xl font-semibold text-slate-950">{generatedPreview.name || "Your Name"}</h3>
            <p className="mt-1 text-sm font-medium text-brand-700">{generatedPreview.role || "Target role"}</p>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              {generatedPreview.summary || "Your summary will appear here after you type or speak it."}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {splitCommaSeparated(generatedPreview.skills).length ? (
                splitCommaSeparated(generatedPreview.skills).map((skill) => (
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-700" key={skill}>
                    {skill}
                  </span>
                ))
              ) : (
                <span className="text-sm text-slate-400">Skills preview</span>
              )}
            </div>
            <div className="mt-6 space-y-4 text-sm text-slate-600">
              <div>
                <p className="font-semibold text-slate-900">Experience</p>
                <p className="mt-1 leading-7">{generatedPreview.experience || "Add experience details."}</p>
              </div>
              <div>
                <p className="font-semibold text-slate-900">Achievements</p>
                <p className="mt-1 leading-7">{generatedPreview.achievements || "Add achievements."}</p>
              </div>
              <div>
                <p className="font-semibold text-slate-900">Education</p>
                <p className="mt-1 leading-7">{generatedPreview.education || "Add education history."}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function CVForm({
  form,
  setForm
}: {
  form: CVFormState;
  setForm: Dispatch<SetStateAction<CVFormState>>;
}) {
  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Name" value={form.name} onChange={(value) => setForm((current) => ({ ...current, name: value }))} />
        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-700">Role</span>
          <select
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
            onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))}
            value={form.role}
          >
            <option value="">Select role</option>
            {hospitalityRoles.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </label>
      </div>

      <Field
        label="Headline"
        value={form.headline}
        onChange={(value) => setForm((current) => ({ ...current, headline: value }))}
      />
      <Area
        label="Summary"
        value={form.summary}
        onChange={(value) => setForm((current) => ({ ...current, summary: value }))}
      />
      <Field
        label="Skills"
        helper="Separate with commas"
        value={form.skills}
        onChange={(value) => setForm((current) => ({ ...current, skills: value }))}
      />
      <Area
        label="Experience"
        value={form.experience}
        onChange={(value) => setForm((current) => ({ ...current, experience: value }))}
      />
      <Area
        label="Achievements"
        value={form.achievements}
        onChange={(value) => setForm((current) => ({ ...current, achievements: value }))}
      />
      <Area
        label="Education"
        value={form.education}
        onChange={(value) => setForm((current) => ({ ...current, education: value }))}
      />
      <div className="grid gap-4 md:grid-cols-3">
        <Field
          label="Languages"
          helper="Comma separated"
          value={form.languages}
          onChange={(value) => setForm((current) => ({ ...current, languages: value }))}
        />
        <Field
          label="Country"
          value={form.locationCountry}
          onChange={(value) => setForm((current) => ({ ...current, locationCountry: value }))}
        />
        <Field
          label="City"
          value={form.locationCity}
          onChange={(value) => setForm((current) => ({ ...current, locationCity: value }))}
        />
      </div>
    </>
  );
}

function Field({
  label,
  value,
  helper,
  onChange
}: {
  label: string;
  value: string;
  helper?: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="space-y-2">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <input
        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
        onChange={(event) => onChange(event.target.value)}
        value={value}
      />
      {helper ? <span className="text-xs text-slate-400">{helper}</span> : null}
    </label>
  );
}

function Area({
  label,
  value,
  onChange
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="space-y-2">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <textarea
        className="min-h-32 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
        onChange={(event) => onChange(event.target.value)}
        value={value}
      />
    </label>
  );
}

function fromDocument(document: CVDocument): CVFormState {
  return {
    name: document.name,
    role: document.role,
    headline: document.headline,
    summary: document.summary,
    skills: document.skills.join(", "),
    experience: document.experience,
    achievements: document.achievements,
    education: document.education,
    languages: document.languages.join(", "),
    locationCountry: document.locationCountry,
    locationCity: document.locationCity,
    published: document.published
  };
}

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognition;
    webkitSpeechRecognition?: new () => SpeechRecognition;
  }
}

interface SpeechRecognition extends EventTarget {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
}

interface SpeechRecognitionEvent {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

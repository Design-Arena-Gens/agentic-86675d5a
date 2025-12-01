"use client";

import type { ChangeEvent, FormEvent } from "react";
import { useMemo, useRef, useState } from "react";
import {
  AlarmClock,
  Edit3,
  Moon,
  Plus,
  Printer,
  RefreshCcw,
  Repeat,
  Trash2,
} from "lucide-react";

type Entry = {
  id: string;
  plateNumber: string;
  yukBilan: number;
  yuksiz: number;
  sofVazin: number;
  date: string;
  summa: number;
  checkNumber: string;
};

type FormState = {
  plateNumber: string;
  yukBilan: string;
  yuksiz: string;
  date: string;
  summa: string;
  checkNumber: string;
};

const initialForm: FormState = {
  plateNumber: "",
  yukBilan: "",
  yuksiz: "",
  date: new Date().toISOString().split("T")[0],
  summa: "30000",
  checkNumber: "",
};

const presetEntries: Entry[] = [
  {
    id: "seed-1",
    plateNumber: "UZ 90 AAV",
    yukBilan: 52000,
    yuksiz: 18000,
    sofVazin: 34000,
    date: new Date().toISOString().split("T")[0],
    summa: 30000,
    checkNumber: "CHK-3012",
  },
  {
    id: "seed-2",
    plateNumber: "KZ 55 RLM",
    yukBilan: 61000,
    yuksiz: 20500,
    sofVazin: 40500,
    date: new Date().toISOString().split("T")[0],
    summa: 40000,
    checkNumber: "CHK-7840",
  },
];

const CamelLogo = () => (
  <svg
    viewBox="0 0 180 60"
    className="h-14 w-auto text-amber-200 drop-shadow-lg"
    aria-hidden="true"
  >
    <path
      d="M10 46c6-10 12-24 22-24 8 0 12 10 19 10s9-16 20-16 15 18 24 18 9-12 18-12c10 0 15 14 24 14 6 0 12-6 18-6 8 0 12 6 15 12l-8 10H10z"
      fill="currentColor"
      opacity={0.85}
    />
    <circle cx="40" cy="20" r="4" fill="currentColor" opacity={0.9} />
    <circle cx="110" cy="18" r="4" fill="currentColor" opacity={0.9} />
  </svg>
);

const makeId = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `entry-${crypto.randomUUID()}`;
  }
  return `entry-${Math.random().toString(36).slice(2)}`;
};

export default function Home() {
  const [entries, setEntries] = useState<Entry[]>(presetEntries);
  const [formState, setFormState] = useState<FormState>(initialForm);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  const sofVazinCalculated = useMemo(() => {
    const yukBilan = parseFloat(formState.yukBilan || "0");
    const yuksiz = parseFloat(formState.yuksiz || "0");
    return Math.max(yukBilan - yuksiz, 0);
  }, [formState.yukBilan, formState.yuksiz]);

  const handleFieldChange = (field: keyof FormState) => (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormState((previous) => ({
      ...previous,
      [field]: event.target.value,
    }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const yukBilan = parseFloat(formState.yukBilan || "0");
    const yuksiz = parseFloat(formState.yuksiz || "0");
    const sofVazin = Math.max(yukBilan - yuksiz, 0);
    const summa = parseFloat(formState.summa || "0");

    if (!formState.plateNumber.trim()) {
      return;
    }

    if (editingId) {
      setEntries((previous) =>
        previous.map((entry) =>
          entry.id === editingId
            ? {
                ...entry,
                plateNumber: formState.plateNumber.trim().toUpperCase(),
                yukBilan,
                yuksiz,
                sofVazin,
                date: formState.date,
                summa,
                checkNumber: formState.checkNumber.trim().toUpperCase(),
              }
            : entry,
        ),
      );
      setEditingId(null);
    } else {
      setEntries((previous) => [
        {
          id: makeId(),
          plateNumber: formState.plateNumber.trim().toUpperCase(),
          yukBilan,
          yuksiz,
          sofVazin,
          date: formState.date,
          summa,
          checkNumber: formState.checkNumber.trim().toUpperCase() || `CHK-${Math.floor(Math.random() * 9000 + 1000)}`,
        },
        ...previous,
      ]);
    }

    setFormState((prev) => ({
      ...initialForm,
      date: prev.date,
    }));
  };

  const handleEdit = (entry: Entry) => {
    setEditingId(entry.id);
    setFormState({
      plateNumber: entry.plateNumber,
      yukBilan: entry.yukBilan.toString(),
      yuksiz: entry.yuksiz.toString(),
      date: entry.date,
      summa: entry.summa.toString(),
      checkNumber: entry.checkNumber,
    });
    formRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = (id: string) => {
    setEntries((previous) => previous.filter((entry) => entry.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setFormState((prev) => ({
        ...initialForm,
        date: prev.date,
      }));
    }
  };

  const handleDeleteAll = () => {
    setEntries([]);
    setEditingId(null);
  };

  const handleRelay = () => {
    setEntries((previous) =>
      previous.map((entry) => ({
        ...entry,
        sofVazin: Math.max(entry.yukBilan - entry.yuksiz, 0),
      })),
    );
  };

  const filteredEntries = useMemo<{ entry: Entry; matches: boolean }[]>(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) {
      return entries.map((entry) => ({ entry, matches: false }));
    }

    return entries
      .map((entry) => {
        const matches =
          entry.plateNumber.toLowerCase().includes(query) ||
          entry.checkNumber.toLowerCase().includes(query) ||
          entry.date.toLowerCase().includes(query) ||
          entry.summa.toString().includes(query) ||
          entry.yukBilan.toString().includes(query) ||
          entry.yuksiz.toString().includes(query) ||
          entry.sofVazin.toString().includes(query);

        return { entry, matches };
      })
      .filter(({ matches }) => matches);
  }, [entries, searchTerm]);

  const activeRows = searchTerm.trim()
    ? filteredEntries
    : entries.map((entry) => ({ entry, matches: false }));

  return (
    <div className="min-h-screen w-full bg-black/30 backdrop-blur-sm">
      <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-8 px-4 py-10 text-white sm:px-8 lg:px-14">
        <section className="flex flex-col gap-6 rounded-3xl border border-white/20 bg-black/50 p-8 shadow-2xl">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <CamelLogo />
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-amber-100 sm:text-3xl">
                  Caravan Weight Control
                </h1>
                <p className="text-sm text-amber-50/70">
                  Comprehensive add · delete · edit · relay station for rapid weight compliance.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative flex items-center gap-3 rounded-full border border-red-200/50 bg-red-500/20 px-5 py-2 text-sm text-red-100 shadow-lg">
                <AlarmClock className="h-5 w-5 animate-pulse" />
                <span className="uppercase tracking-wide">Alarm Active</span>
              </div>
              <div className="hidden h-12 w-12 animate-ping rounded-full bg-red-400/50 md:block" aria-hidden="true" />
            </div>
          </div>

          <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <form
                ref={formRef}
                onSubmit={handleSubmit}
                className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6"
              >
                <label className="flex flex-col gap-2">
                  <span className="text-xs uppercase tracking-wide text-amber-100">Plate Number</span>
                  <input
                    required
                    value={formState.plateNumber}
                    onChange={handleFieldChange("plateNumber")}
                    placeholder="Enter plate"
                    className="rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm uppercase text-white placeholder:text-white/50 focus:border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-200/50"
                  />
                </label>

                <label className="flex flex-col gap-2">
                  <span className="text-xs uppercase tracking-wide text-amber-100">Yuk bilan (Kg)</span>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={formState.yukBilan}
                    onChange={handleFieldChange("yukBilan")}
                    placeholder="Load weight"
                    className="rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm text-white placeholder:text-white/50 focus:border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-200/50"
                  />
                </label>

                <label className="flex flex-col gap-2">
                  <span className="text-xs uppercase tracking-wide text-amber-100">Yuksiz (Kg)</span>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={formState.yuksiz}
                    onChange={handleFieldChange("yuksiz")}
                    placeholder="Empty weight"
                    className="rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm text-white placeholder:text-white/50 focus:border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-200/50"
                  />
                </label>

                <label className="flex flex-col gap-2">
                  <span className="text-xs uppercase tracking-wide text-amber-100">Sof Vazin (Kg)</span>
                  <input
                    type="number"
                    value={sofVazinCalculated.toFixed(2)}
                    readOnly
                    className="cursor-not-allowed rounded-lg border border-amber-300/60 bg-amber-100/10 px-3 py-2 text-sm text-amber-100"
                  />
                </label>

                <label className="flex flex-col gap-2">
                  <span className="text-xs uppercase tracking-wide text-amber-100">Date</span>
                  <input
                    type="date"
                    value={formState.date}
                    onChange={handleFieldChange("date")}
                    className="rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm text-white placeholder:text-white/50 focus:border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-200/50"
                  />
                </label>

                <label className="flex flex-col gap-2">
                  <span className="text-xs uppercase tracking-wide text-amber-100">Summa</span>
                  <select
                    value={formState.summa}
                    onChange={handleFieldChange("summa")}
                    className="rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm text-white focus:border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-200/50"
                  >
                    <option value="30000">30,000</option>
                    <option value="40000">40,000</option>
                    <option value="50000">50,000</option>
                  </select>
                </label>

                <label className="flex flex-col gap-2">
                  <span className="text-xs uppercase tracking-wide text-amber-100">Add-on Check Number</span>
                  <input
                    value={formState.checkNumber}
                    onChange={handleFieldChange("checkNumber")}
                    placeholder="CHK-XXXX"
                    className="rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm uppercase text-white placeholder:text-white/50 focus:border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-200/50"
                  />
                </label>

                <button
                  type="submit"
                  className="mt-2 flex items-center justify-center gap-2 rounded-xl border border-amber-200/30 bg-amber-500/30 px-4 py-2 text-sm font-semibold uppercase tracking-wide text-amber-100 transition hover:bg-amber-500/40"
                >
                  {editingId ? (
                    <>
                      <Edit3 className="h-4 w-4" />
                      Update Entry
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      Add Entry
                    </>
                  )}
                </button>
              </form>

              <div className="flex flex-1 items-center gap-3 rounded-full border border-white/10 bg-black/40 px-4 py-3">
                <Moon className="h-5 w-5 text-amber-200" />
                <input
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search plate, date, or check number"
                  className="w-full bg-transparent text-sm text-white placeholder:text-white/50 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => formRef.current?.scrollIntoView({ behavior: "smooth" })}
              className="flex items-center gap-2 rounded-full border border-amber-200/30 bg-amber-500/25 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-amber-100 transition hover:bg-amber-500/40"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
            <button
              onClick={handleDeleteAll}
              className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white transition hover:bg-white/20"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white transition hover:bg-white/20"
            >
              <Printer className="h-4 w-4" />
              Print
            </button>
            <button
              onClick={() => window.location.reload()}
              className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white transition hover:bg-white/20"
            >
              <RefreshCcw className="h-4 w-4" />
              Reload
            </button>
            <button
              onClick={handleRelay}
              className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white transition hover:bg-white/20"
            >
              <Repeat className="h-4 w-4" />
              Relay
            </button>
          </div>
        </section>

        <section className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-black/40 p-6 backdrop-blur">
          <header className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-semibold uppercase tracking-wider text-amber-100">
              Live Registry
            </h2>
            <div className="flex flex-wrap items-center gap-4 text-xs uppercase tracking-wide text-white/70">
              <span>Records: {entries.length}</span>
              <span>
                Total Sof Vazin:{" "}
                {entries.reduce((total, entry) => total + entry.sofVazin, 0).toLocaleString()}
                {" kg"}
              </span>
              <span>
                Total Summa:{" "}
                {entries.reduce((total, entry) => total + entry.summa, 0).toLocaleString()}
              </span>
            </div>
          </header>

          <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
            <div className="grid grid-cols-7 gap-2 border-b border-white/10 bg-black/40 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-amber-100">
              <div>Plate_Number</div>
              <div>Yuk_bilan</div>
              <div>Yuksiz</div>
              <div>Sof_Vazin</div>
              <div>Sana (Date)</div>
              <div>Price</div>
              <div>Check Number</div>
            </div>

            <div className="divide-y divide-white/5">
              {activeRows.length === 0 && (
                <div className="px-4 py-6 text-center text-sm text-white/70">
                  No records to display. Add an entry to begin.
                </div>
              )}

              {activeRows.map(({ entry, matches }) => (
                <div
                  key={entry.id}
                  className={`grid grid-cols-7 items-center gap-2 px-4 py-4 text-sm transition ${
                    matches ? "bg-red-500/10 text-red-200" : "text-white"
                  }`}
                >
                  <div className="font-semibold uppercase">{entry.plateNumber}</div>
                  <div>{entry.yukBilan.toLocaleString()}</div>
                  <div>{entry.yuksiz.toLocaleString()}</div>
                  <div>{entry.sofVazin.toLocaleString()}</div>
                  <div>{entry.date}</div>
                  <div>{entry.summa.toLocaleString()}</div>
                  <div className="flex items-center justify-between gap-4">
                    <span>{entry.checkNumber}</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEdit(entry)}
                        className="rounded-full border border-white/10 p-1 hover:border-amber-200/50 hover:text-amber-200"
                        aria-label="Edit entry"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(entry.id)}
                        className="rounded-full border border-white/10 p-1 hover:border-red-300/60 hover:text-red-300"
                        aria-label="Delete entry"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight, MapPin } from "lucide-react";

import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/ui/section-heading";

type BranchSlug = "cabang-1" | "cabang-2" | "cabang-4";

type LocationsSectionProps = {
  openingHoursBySlug: Record<BranchSlug, string | null>;
};

type OpeningStatus = {
  state: "open" | "closed" | "unknown";
  message: string;
  detail: string;
};

type DailySchedule = {
  day: number;
  open: number;
  close: number;
};

const DAY_ALIASES: Record<string, number> = {
  minggu: 0,
  ahad: 0,
  senin: 1,
  selasa: 2,
  rabu: 3,
  kamis: 4,
  jumat: 5,
  jumaat: 5,
  sabtu: 6,
};

const DAY_NAMES = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

const locations = [
  {
    number: "01",
    slug: "cabang-1" as const,
    name: "Kopilogi Cikuray",
    city: "Garut, Jawa Barat",
    concept: "Modern Futuristic",
    image: "/gambar/tempat/kopilogi-cikuray.jpg",
    href: "/cabang-1",
  },
  {
    number: "02",
    slug: "cabang-2" as const,
    name: "Waroeng Kopilogi",
    city: "Garut, Jawa Barat",
    concept: "Traditional Heritage",
    image: "/gambar/tempat/waroeng-kopilogi.png",
    href: "/cabang-2",
  },
  {
    number: "04",
    slug: "cabang-4" as const,
    name: "Kopilogi Tasik",
    city: "Tasikmalaya, Jawa Barat",
    concept: "Contemporary Cozy",
    image: "/gambar/tempat/kopilogi-tasik.png",
    href: "/cabang-4",
  },
];

function getJakartaTime(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const getPart = (type: string) => parts.find((part) => part.type === type)?.value ?? "";

  const englishDays = [
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
  ];

  return {
    day: englishDays.indexOf(getPart("weekday").toLowerCase()),
    minutes: Number(getPart("hour")) * 60 + Number(getPart("minute")),
  };
}

function parseOpeningHours(value: string | null): DailySchedule[] {
  if (!value) return [];

  return value
    .split(/[|\n;]+/)
    .map((item) => item.trim())
    .filter(Boolean)
    .flatMap((item): DailySchedule[] => {
      const separatorIndex = item.indexOf(":");

      if (separatorIndex === -1) return [];

      const dayLabel = item.slice(0, separatorIndex).trim().toLowerCase();

      const hoursLabel = item.slice(separatorIndex + 1).trim();

      const day = DAY_ALIASES[dayLabel];

      if (day === undefined) return [];

      // Hari libur atau tutup tidak mempunyai jadwal buka.
      if (/tutup|libur|closed/i.test(hoursLabel)) return [];

      // Format jam operasional 24 jam.
      if (/24\s*jam|24\s*hours/i.test(hoursLabel)) {
        return [{ day, open: 0, close: 1440 }];
      }

      const match = hoursLabel.match(/(\d{1,2})[:.](\d{2})\s*[–—-]\s*(\d{1,2})[:.](\d{2})/);

      if (!match) return [];

      const open = Number(match[1]) * 60 + Number(match[2]);
      let close = Number(match[3]) * 60 + Number(match[4]);

      if (close === 0 && open > 0) {
        close = 1440;
      }

      if (open < 0 || open >= 1440 || close < 0 || close > 1440) {
        return [];
      }

      return [{ day, open, close }];
    });
}

function formatClock(minutes: number) {
  const normalized = minutes % 1440;
  const hours = Math.floor(normalized / 60);
  const mins = normalized % 60;

  return `${String(hours).padStart(2, "0")}.${String(mins).padStart(2, "0")}`;
}

function getOpeningStatus(openingHours: string | null, now: Date | null): OpeningStatus {
  if (!openingHours || !now) {
    return {
      state: "unknown",
      message: "Jam operasional belum tersedia",
      detail: "Silakan periksa informasi cabang.",
    };
  }

  const schedules = parseOpeningHours(openingHours);

  if (schedules.length === 0) {
    return {
      state: "unknown",
      message: "Jam operasional belum tersedia",
      detail: "Jadwal cabang belum dapat dibaca.",
    };
  }

  const current = getJakartaTime(now);

  if (current.day < 0) {
    return {
      state: "unknown",
      message: "Status belum tersedia",
      detail: "Silakan periksa informasi cabang.",
    };
  }

  const today = schedules.find((schedule) => schedule.day === current.day);

  // Periksa apakah cabang masih buka dari jadwal hari sebelumnya.
  const previousDay = (current.day + 6) % 7;
  const yesterday = schedules.find(
    (schedule) =>
      schedule.day === previousDay &&
      schedule.close < schedule.open &&
      current.minutes < schedule.close,
  );

  const openNow =
    Boolean(
      today &&
      today.close > today.open &&
      current.minutes >= today.open &&
      current.minutes < today.close,
    ) ||
    Boolean(today && today.close < today.open && current.minutes >= today.open) ||
    Boolean(yesterday);

  if (openNow) {
    const activeSchedule = yesterday ?? today!;

    return {
      state: "open",
      message: "Sedang Buka",
      detail:
        activeSchedule.close === 1440
          ? "Buka hingga pukul 00.00"
          : `Tutup pukul ${formatClock(activeSchedule.close)}`,
    };
  }

  // Cari jadwal buka berikutnya.
  for (let offset = 0; offset < 7; offset++) {
    const day = (current.day + offset) % 7;
    const schedule = schedules.find((item) => item.day === day);

    if (!schedule) continue;

    if (offset === 0 && schedule.open <= current.minutes) {
      continue;
    }

    return {
      state: "closed",
      message: "Sedang Tutup",
      detail:
        offset === 0
          ? `Buka kembali pukul ${formatClock(schedule.open)}`
          : `Buka ${DAY_NAMES[day]}, pukul ${formatClock(schedule.open)}`,
    };
  }

  return {
    state: "closed",
    message: "Sedang Tutup",
    detail: "Jadwal buka berikutnya belum tersedia.",
  };
}

export function LocationsSection({ openingHoursBySlug }: LocationsSectionProps) {
  const [currentTime, setCurrentTime] = useState<Date | null>(null);

  useEffect(() => {
    const updateTime = () => setCurrentTime(new Date());

    updateTime();

    const intervalId = window.setInterval(updateTime, 60_000);

    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <section id="locations" className="bg-background py-20 md:py-28 lg:py-32">
      <Container>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="mb-10 flex flex-col justify-between gap-5 md:mb-14 md:flex-row md:items-end"
        >
          <SectionHeading
            eyebrow="Find Your Kopilogi"
            title="Satu nama, tiga suasana."
            description="Pilih tempat yang cocok untuk cerita berikutnya."
          />

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <MapPin className="size-4" />
            <span>Garut & Tasikmalaya</span>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {locations.map((location, index) => {
            const status = getOpeningStatus(openingHoursBySlug[location.slug], currentTime);

            return (
              <motion.div
                key={location.number}
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.65,
                  delay: index * 0.12,
                  ease: "easeOut",
                }}
              >
                <Link
                  href={location.href}
                  aria-label={`Jelajahi ${location.name}. ${status.message}`}
                  className="group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-muted sm:aspect-[3/4] lg:aspect-[4/5]"
                >
                  <Image
                    src={location.image}
                    alt={`Suasana ${location.name}`}
                    fill
                    sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />

                  <div className="absolute inset-0 bg-black/10 transition-colors duration-500 group-hover:bg-black/20" />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/20" />

                  <div className="absolute left-5 top-5 flex size-10 items-center justify-center rounded-full border border-white/35 bg-black/10 text-xs font-medium text-white backdrop-blur-md">
                    {location.number}
                  </div>

                  <div className="absolute right-5 top-5 flex size-10 items-center justify-center rounded-full bg-white text-black transition-transform duration-300 group-hover:rotate-45">
                    <ArrowUpRight className="size-5" />
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-6">
                    <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.2em] text-white/70">
                      {location.concept}
                    </p>

                    <h3 className="text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">
                      {location.name}
                    </h3>

                    <div className="mt-2 flex items-center gap-2 text-sm text-white/70">
                      <MapPin className="size-3.5 shrink-0" />
                      <span>{location.city}</span>
                    </div>

                    <div
                      aria-live="polite"
                      className="mt-4 inline-flex max-w-full items-center gap-2.5 rounded-full border border-white/20 bg-black/35 px-3 py-2 backdrop-blur-md"
                    >
                      <span
                        className={`size-2 shrink-0 rounded-full ${
                          status.state === "open"
                            ? "bg-emerald-400"
                            : status.state === "closed"
                              ? "bg-red-400"
                              : "bg-gray-300"
                        }`}
                      />

                      <span className="min-w-0">
                        <span className="block text-xs font-semibold">{status.message}</span>
                        <span className="mt-0.5 block text-[10px] text-white/75">
                          {status.detail}
                        </span>
                      </span>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-white/25 pt-4">
                      <span className="text-xs font-medium uppercase tracking-[0.16em]">
                        Explore branch
                      </span>

                      <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="mt-6 text-xs leading-5 text-muted-foreground"
        >
          Setiap cabang punya karakter dan suasana yang berbeda. Temukan tempat yang paling sesuai
          denganmu.
        </motion.p>
      </Container>
    </section>
  );
}

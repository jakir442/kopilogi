import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Coffee,
  Heart,
  Info,
  MapPin,
  Sparkles,
  Users,
  Utensils,
  type LucideIcon,
} from "lucide-react";

import {
  AboutStyles,
  BackToHome,
  CountUp,
  Reveal,
  RotatingText,
  ScrollProgress,
  TiltCard,
} from "@/components/layout/about-motion";
import Image from "next/image";
import {
  BranchFinder,
  type FinderOption,
} from "@/components/layout/about-branch-finder";

export const metadata: Metadata = {
  title: "Tentang Kami | Kopilogi Kita",
  description:
    "Kenali perjalanan Kopilogi, menu unggulan, karakter tiga cabang aktif, dan pengalaman yang ditawarkan Kopilogi Kita.",
};

/* -------------------------------------------------------------------------- */
/*  DATA (hanya fakta yang sudah terverifikasi)                                */
/* -------------------------------------------------------------------------- */

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const branches = [
  {
    id: "cikuray",
    number: "01",
    name: "Kopilogi Cikuray",
    location: "Garut",
    description:
      "Ruang ngopi dengan karakter modern dan futuristik untuk menemani aktivitas, percakapan, dan waktu santaimu.",
    href: "/cabang-1",
    theme: "from-slate-950 via-slate-900 to-cyan-950",
    accent: "text-cyan-300",
    border: "border-cyan-400",
    tag: "Modern & Futuristik",
  },
  {
    id: "waroeng",
    number: "02",
    name: "Waroeng Kopilogi",
    location: "Garut",
    description:
      "Menghadirkan nuansa klasik dan hangat untuk menikmati kopi serta berkumpul bersama orang-orang terdekat.",
    href: "/cabang-2",
    theme: "from-amber-950 via-amber-900 to-stone-800",
    accent: "text-amber-200",
    border: "border-amber-400",
    tag: "Hangat & Klasik",
  },
  {
    id: "tasik",
    number: "03",
    name: "Kopilogi Tasik",
    location: "Tasikmalaya",
    description:
      "Tempat untuk menikmati suasana yang nyaman, berbagi cerita, dan menciptakan momen sederhana yang berkesan.",
    href: "/cabang-4",
    theme: "from-emerald-950 via-emerald-900 to-teal-900",
    accent: "text-emerald-200",
    border: "border-emerald-400",
    tag: "Nyaman & Santai",
  },
];

const finderOptions: FinderOption[] = branches.map((b) => ({
  id: b.id,
  mood: b.tag,
  name: b.name,
  location: b.location,
  description: b.description,
  href: b.href,
  border: b.border,
}));

const values = [
  {
    icon: Coffee,
    title: "Sajian untuk setiap momen",
    description:
      "Kopi dan pilihan makanan menjadi bagian dari pengalaman bersantai, bekerja, dan berkumpul bersama.",
  },
  {
    icon: Heart,
    title: "Pelayanan yang hangat",
    description:
      "Kami ingin setiap kunjungan menjadi pengalaman yang nyaman, bersahabat, dan menyenangkan.",
  },
  {
    icon: Users,
    title: "Ruang untuk terhubung",
    description:
      "Kopilogi hadir sebagai tempat untuk bertemu, bertukar cerita, dan mempererat hubungan.",
  },
];

const timeline = [
  {
    when: "2015",
    title: "Awal perjalanan",
    description:
      "Memulai perjalanan sebagai angkringan dengan semangat menghadirkan tempat untuk menikmati sajian sederhana.",
  },
  {
    when: "Tahap berikutnya",
    title: "Bertumbuh di Pasar Sehati",
    description:
      "Perjalanan berlanjut ke Pasar Sehati sebagai bagian dari perkembangan usaha.",
  },
  {
    when: "Sekitar 2017",
    title: "Berkembang menjadi kafe",
    description:
      "Kopilogi melanjutkan perjalanannya dengan konsep kafe untuk menikmati kopi, makanan, dan kebersamaan.",
  },
  {
    when: "Saat ini",
    title: "Tiga cabang aktif",
    description:
      "Kopilogi hadir di Garut dan Tasikmalaya dengan tiga cabang yang masing-masing memiliki karakter suasana sendiri.",
  },
];

type ExploreItem = {
  icon: LucideIcon;
  title: string;
  description: string;
  href: string;
};

const explore: ExploreItem[] = [
  {
    icon: Sparkles,
    title: "Sejarah Kopilogi",
    description: "Perjalanan dari angkringan hingga menjadi kafe.",
    href: "#cerita",
  },
  {
    icon: MapPin,
    title: "Cabang",
    description: "Kenali tiga cabang aktif beserta karakter suasananya.",
    href: "#cabang",
  },
  {
    icon: Utensils,
    title: "Menu unggulan",
    description: "Lihat sajian favorit yang menemani momen di Kopilogi.",
    href: "/#best-sellers",
  },
  {
    icon: Info,
    title: "Fasilitas & layanan",
    description:
      "Bisa berbeda di tiap cabang, jadi cek halaman detail cabangnya.",
    href: "#cabang",
  },
];

const faqs = [
  {
    q: "Apa itu Kopilogi Kita?",
    a: "Kopilogi Kita adalah platform informasi yang membantu pelanggan mengenal Kopilogi, menjelajahi cabang, melihat menu, serta mengetahui fasilitas dan layanan sebelum berkunjung.",
  },
  {
    q: "Ada berapa cabang Kopilogi?",
    a: "Saat ini terdapat tiga cabang aktif: Kopilogi Cikuray dan Waroeng Kopilogi di Garut, serta Kopilogi Tasik di Tasikmalaya.",
  },
  {
    q: "Apakah menu dan harga sama di semua cabang?",
    a: "Ketersediaan menu dan harga dapat berbeda antar cabang. Lihat menu unggulan di beranda atau buka halaman cabang yang ingin kamu kunjungi.",
  },
  {
    q: "Apakah saya perlu membuat akun?",
    a: "Tidak. Kamu bisa melihat informasi cabang dan menu tanpa perlu login.",
  },
  {
    q: "Bagaimana memilih cabang yang cocok?",
    a: "Setiap cabang punya karakter berbeda: Kopilogi Cikuray bernuansa modern dan futuristik, Waroeng Kopilogi klasik dan hangat, sedangkan Kopilogi Tasik nyaman dan santai.",
  },
];

const marqueeWords = ["Coffee", "Food", "Moments", "Kopilogi", "Kebersamaan"];

/* -------------------------------------------------------------------------- */
/*  HALAMAN                                                                    */
/* -------------------------------------------------------------------------- */

export default function TentangKamiPage() {
  return (
    <main className="min-h-screen overflow-x-clip bg-background text-foreground">
      <AboutStyles />
      <ScrollProgress />
      <BackToHome />

      {/* ------------------------------ HERO ------------------------------ */}
      <section className="relative isolate border-b border-border/60">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
          <div className="animate-drift absolute -right-32 -top-24 size-[26rem] rounded-full bg-primary/15 blur-3xl" />
          <div
            className="animate-drift absolute -bottom-32 -left-24 size-80 rounded-full bg-amber-500/15 blur-3xl"
            style={{ animationDelay: "-6s" }}
          />
          <div
            className="animate-drift absolute left-1/3 top-1/2 size-60 rounded-full bg-orange-400/10 blur-3xl"
            style={{ animationDelay: "-10s" }}
          />
        </div>

        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-32 sm:px-6 sm:pb-24 sm:pt-36 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:pb-28">
          {/* Kiri: teks */}
          <div>
            <Reveal direction="down">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/70 px-4 py-2 text-xs font-semibold text-muted-foreground backdrop-blur">
                <Sparkles className="size-4 text-primary" />
                Cerita di balik Kopilogi
              </div>
            </Reveal>

            <Reveal delay={100}>
              <h1 className="max-w-3xl text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
                Lebih dari sekadar{" "}
                <span className="animate-shimmer bg-gradient-to-r from-primary via-amber-500 to-primary bg-[length:200%_auto] bg-clip-text text-transparent">
                  secangkir kopi.
                </span>
              </h1>
            </Reveal>

            <Reveal delay={200}>
              <p className="mt-5 flex flex-wrap items-center gap-x-2 text-xl font-semibold text-foreground/90 sm:text-2xl">
                <span>Tempat untuk</span>
                <RotatingText
                  words={[
                    "bertemu.",
                    "berbagi cerita.",
                    "menikmati sajian.",
                    "menciptakan momen.",
                  ]}
                  className="text-primary"
                />
              </p>
            </Reveal>

            <Reveal delay={300}>
              <p className="mt-6 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
                Kopilogi adalah tempat untuk menikmati sajian, bertemu,
                berbagi cerita, dan menciptakan momen berharga. Kami percaya
                bahwa pengalaman sederhana dapat menjadi kenangan yang
                istimewa.
              </p>
            </Reveal>

            <Reveal delay={400}>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="#cabang"
                  className={`group inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/30 ${focusRing}`}
                >
                  Temukan Cabang
                  <ArrowDownRight className="size-4 transition-transform group-hover:translate-y-0.5" />
                </Link>

                <Link
                  href="/#best-sellers"
                  className={`group inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-border bg-background/70 px-6 text-sm font-semibold transition-colors hover:bg-muted ${focusRing}`}
                >
                  Kenali Menu Kami
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </Reveal>

            {/* Statistik */}
            <Reveal delay={500}>
              <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-border/70 pt-6">
                <div>
                  <dt className="text-xs text-muted-foreground">Sejak</dt>
                  <dd className="mt-1 text-2xl font-bold sm:text-3xl">
                    <CountUp to={2015} duration={2200} />
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Cabang</dt>
                  <dd className="mt-1 text-2xl font-bold sm:text-3xl">
                    <CountUp to={3} duration={1200} />
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Kota</dt>
                  <dd className="mt-1 text-2xl font-bold sm:text-3xl">
                    <CountUp to={2} duration={1000} />
                  </dd>
                </div>
              </dl>
            </Reveal>
          </div>

          {/* Kanan: cangkir beruap */}
          <Reveal direction="scale" delay={250}>
            <div className="relative mx-auto flex aspect-square w-full max-w-md items-center justify-center">
              <div
                aria-hidden="true"
                className="animate-spin-slow absolute inset-2 rounded-full border border-dashed border-primary/30"
              />
              <div
                aria-hidden="true"
                className="animate-spin-reverse absolute inset-12 rounded-full border border-border/70"
              />

              <div className="relative flex size-60 items-center justify-center rounded-[2.5rem] border border-border/60 bg-muted/80 shadow-2xl shadow-primary/10 backdrop-blur sm:size-64">
                <span
                  aria-hidden="true"
                  className="animate-pulse-ring absolute size-32 rounded-full border border-primary/40"
                />
                <span
                  aria-hidden="true"
                  className="animate-pulse-ring absolute size-32 rounded-full border border-primary/40"
                  style={{ animationDelay: "-1.5s" }}
                />

                <div className="animate-float relative flex size-28 items-center justify-center rounded-3xl border border-border/70 bg-background shadow-lg">
                  <span
                    aria-hidden="true"
                    className="animate-steam absolute -top-4 left-7 h-9 w-2 rounded-full bg-gradient-to-t from-primary/50 to-transparent blur-sm"
                  />
                  <span
                    aria-hidden="true"
                    className="animate-steam absolute -top-6 left-1/2 h-11 w-2 -translate-x-1/2 rounded-full bg-gradient-to-t from-primary/50 to-transparent blur-sm"
                    style={{ animationDelay: "-1.1s" }}
                  />
                  <span
                    aria-hidden="true"
                    className="animate-steam absolute -top-4 right-7 h-9 w-2 rounded-full bg-gradient-to-t from-primary/50 to-transparent blur-sm"
                    style={{ animationDelay: "-2.1s" }}
                  />
                  <Image
          src="/logo/kopilogi-no-bg.png"
          alt="Logo Kopilogi"
          fill
          sizes="14px"
          className="object-contain p-1 transition-transform duration-300 group-hover:scale-105"
          priority
        />
                </div>
              </div>

              <div
                className="animate-float absolute left-0 top-10 inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/90 px-4 py-2 text-sm font-semibold shadow-md backdrop-blur"
                style={{ animationDelay: "-1s" }}
              >
                <Coffee className="size-4 text-primary" />
                Coffee
              </div>
              <div
                className="animate-float absolute bottom-14 right-0 inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/90 px-4 py-2 text-sm font-semibold shadow-md backdrop-blur"
                style={{ animationDelay: "-3s" }}
              >
                <Utensils className="size-4 text-primary" />
                Food
              </div>
              <div
                className="animate-float absolute bottom-2 left-12 inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/90 px-4 py-2 text-sm font-semibold shadow-md backdrop-blur"
                style={{ animationDelay: "-4.5s" }}
              >
                <Sparkles className="size-4 text-primary" />
                Moments
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ----------------------------- MARQUEE ----------------------------- */}
      <section
        aria-hidden="true"
        className="marquee-wrap overflow-hidden border-b border-border/60 bg-primary py-4 text-primary-foreground"
      >
        <div className="animate-marquee flex w-max items-center">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center">
              {marqueeWords.map((word) => (
                <span
                  key={`${copy}-${word}`}
                  className="flex items-center gap-6 pr-6 text-lg font-bold tracking-tight sm:text-xl"
                >
                  {word}
                  <Coffee className="size-5 opacity-70" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* ---------------------------- CERITA KAMI ---------------------------- */}
      <section
        id="cerita"
        className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 sm:px-6 sm:py-28 lg:px-8"
      >
        <div className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Reveal direction="left">
              <p className="text-sm font-semibold text-primary">
                Tentang kami
              </p>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                Perjalanan yang tumbuh bersama pelanggan.
              </h2>
            </Reveal>
          </div>

          <div className="space-y-5 text-sm leading-8 text-muted-foreground sm:text-base">
            <Reveal>
              <p>
                Kopilogi memulai perjalanannya pada tahun 2015 sebagai
                angkringan. Seiring waktu, perjalanan tersebut berlanjut ke
                Pasar Sehati sebelum berkembang menjadi kafe sekitar tahun
                2017.
              </p>
            </Reveal>

            <Reveal delay={120}>
              <p>
                Perkembangan ini menjadi bagian dari perjalanan Kopilogi dalam
                menghadirkan tempat untuk menikmati kopi, makanan, dan
                kebersamaan. Setiap cabang memiliki karakter suasana
                tersendiri sehingga pengunjung dapat memilih tempat yang
                sesuai dengan kebutuhan dan preferensinya.
              </p>
            </Reveal>

            <Reveal delay={240}>
              <p>
                Melalui Kopilogi Kita, informasi mengenai cabang, menu,
                fasilitas, dan layanan disajikan dalam satu tempat agar
                pelanggan lebih mudah mengenal Kopilogi sebelum berkunjung.
              </p>
            </Reveal>
          </div>
        </div>

        {/* TIMELINE */}
        <Reveal direction="none" className="relative mt-20">
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-4 top-0 w-px -translate-x-1/2 bg-border/60 md:left-1/2"
          >
            <div className="grow-line h-full w-full bg-gradient-to-b from-primary via-amber-500 to-primary/20" />
          </div>

          <ol className="space-y-12 md:space-y-16">
            {timeline.map((item, i) => {
              const isLeft = i % 2 === 0;

              return (
                <li
                  key={item.title}
                  className="relative pl-12 md:grid md:grid-cols-2 md:gap-20 md:pl-0"
                >
                  <span
                    aria-hidden="true"
                    className="absolute left-4 top-7 flex size-4 -translate-x-1/2 items-center justify-center md:left-1/2"
                  >
                    <span className="animate-pulse-ring absolute size-4 rounded-full bg-primary/50" />
                    <span className="relative size-4 rounded-full border-4 border-background bg-primary" />
                  </span>

                  <div
                    className={
                      isLeft ? "md:col-start-1 md:text-right" : "md:col-start-2"
                    }
                  >
                    <Reveal direction={isLeft ? "left" : "right"} delay={100}>
                      <TiltCard className="rounded-2xl border border-border/70 bg-card p-6 text-left md:text-inherit">
                        <p className="text-sm font-semibold text-primary">
                          {item.when}
                        </p>
                        <h3 className="mt-3 text-lg font-bold">{item.title}</h3>
                        <p className="mt-2 text-sm leading-7 text-muted-foreground">
                          {item.description}
                        </p>
                      </TiltCard>
                    </Reveal>
                  </div>
                </li>
              );
            })}
          </ol>
        </Reveal>
      </section>

      {/* ---------------------------- NILAI KOPILOGI ---------------------------- */}
      <section className="border-y border-border/60 bg-muted/30">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-28 lg:px-8">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold text-primary">
              Yang kami hargai
            </p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Bukan cuma tentang kopi.
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
              Pengalaman yang baik terbentuk dari sajian, suasana, dan
              orang-orang yang berbagi momen di dalamnya.
            </p>
          </Reveal>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {values.map((value, i) => {
              const Icon = value.icon;

              return (
                <Reveal key={value.title} delay={i * 120} className="h-full">
                  <TiltCard className="group h-full rounded-2xl border border-border/70 bg-background p-6 sm:p-7">
                    <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-all duration-500 group-hover:rotate-12 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon className="size-6" />
                    </div>

                    <h3 className="mt-5 text-lg font-bold">{value.title}</h3>

                    <p className="mt-3 text-sm leading-7 text-muted-foreground">
                      {value.description}
                    </p>

                    <span
                      aria-hidden="true"
                      className="mt-6 block h-0.5 w-10 rounded-full bg-primary/40 transition-all duration-500 group-hover:w-full group-hover:bg-primary"
                    />
                  </TiltCard>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------------------------- MENU UNGGULAN ---------------------------- */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-28 lg:px-8">
        <Reveal direction="scale">
          <div className="overflow-hidden rounded-[2rem] border border-border/70 bg-card">
            <div className="grid lg:grid-cols-2">
              <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">
                <p className="text-sm font-semibold text-primary">
                  Favorit pelanggan
                </p>

                <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                  Ice Coffee Logi
                </h2>

                <p className="mt-5 text-sm leading-8 text-muted-foreground sm:text-base">
                  Ice Coffee Logi merupakan salah satu menu unggulan Kopilogi.
                  Nikmati pilihan menu Kopilogi dan temukan sajian yang cocok
                  untuk menemani waktu santai maupun aktivitasmu.
                </p>

                <p className="mt-3 text-xs leading-6 text-muted-foreground">
                  Ketersediaan menu dan harga dapat berbeda antar cabang.
                </p>

                <Link
                  href="/#best-sellers"
                  className={`group mt-7 inline-flex min-h-11 w-fit items-center gap-2 rounded-full text-sm font-semibold text-primary transition-opacity hover:opacity-75 ${focusRing}`}
                >
                  Jelajahi menu unggulan
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>

              <div className="relative flex min-h-72 items-center justify-center overflow-hidden bg-gradient-to-br from-amber-100 via-orange-50 to-stone-200 p-8 dark:from-amber-950/50 dark:via-stone-900 dark:to-stone-950 sm:min-h-96">
                <div
                  aria-hidden="true"
                  className="animate-drift absolute size-64 rounded-full bg-amber-400/25 blur-3xl"
                />

                {[
                  { left: "30%", size: "size-3", delay: "0s" },
                  { left: "42%", size: "size-2", delay: "-1.2s" },
                  { left: "55%", size: "size-4", delay: "-2.4s" },
                  { left: "66%", size: "size-2", delay: "-3.4s" },
                  { left: "48%", size: "size-3", delay: "-0.6s" },
                ].map((b, i) => (
                  <span
                    key={i}
                    aria-hidden="true"
                    className={`animate-bubble absolute bottom-24 rounded-full border border-amber-900/20 bg-white/60 ${b.size}`}
                    style={{ left: b.left, animationDelay: b.delay }}
                  />
                ))}

                <div className="relative flex size-48 items-center justify-center rounded-full border border-amber-900/10 bg-white/40 shadow-xl backdrop-blur sm:size-60">
                  <div
                    aria-hidden="true"
                    className="animate-spin-slow absolute inset-3 rounded-full border border-dashed border-amber-900/25"
                  />
                  <div className="animate-float flex size-32 items-center justify-center rounded-full border border-amber-900/10 bg-background/80 sm:size-40">
                    <Coffee className="size-16 text-amber-800 dark:text-amber-200 sm:size-20" />
                  </div>
                </div>

                <span className="absolute bottom-6 right-6 rounded-full border border-white/30 bg-background/80 px-4 py-2 text-xs font-semibold text-foreground shadow-sm backdrop-blur">
                  Coffee · Food · Moments
                </span>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* -------------------------------- CABANG -------------------------------- */}
      <section
        id="cabang"
        className="scroll-mt-24 border-t border-border/60 bg-muted/30"
      >
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-28 lg:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold text-primary">
                  Temukan suasanamu
                </p>

                <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                  Tiga cabang, karakter berbeda.
                </h2>

                <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
                  Kenali setiap cabang dan temukan tempat yang paling cocok
                  untuk momenmu berikutnya. Fasilitas dan layanan dapat
                  berbeda di tiap cabang.
                </p>
              </div>

              <Link
                href="/#locations"
                className={`group inline-flex min-h-11 w-fit items-center gap-2 rounded-full text-sm font-semibold text-primary hover:opacity-75 ${focusRing}`}
              >
                Lihat semua cabang
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>

          {/* Pencari cabang interaktif */}
          <Reveal className="mt-10">
            <BranchFinder options={finderOptions} />
          </Reveal>

          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            {branches.map((branch, i) => (
              <Reveal key={branch.number} delay={i * 140} className="h-full">
                <TiltCard className="h-full">
                  <article className="group h-full overflow-hidden rounded-2xl border border-border/70 bg-background">
                    <div
                      className={`relative flex min-h-48 flex-col justify-between overflow-hidden bg-gradient-to-br p-6 text-white ${branch.theme}`}
                    >
                      <div
                        aria-hidden="true"
                        className="animate-spin-slow absolute -right-10 -top-10 size-36 rounded-full border border-dashed border-white/20"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute -bottom-12 -left-8 size-32 rounded-full bg-white/5 transition-transform duration-700 group-hover:scale-150"
                      />

                      <div className="relative flex items-center justify-between">
                        <span className="text-xs font-bold tracking-[0.2em] text-white/70">
                          KOPILOGI · {branch.number}
                        </span>

                        <Coffee
                          className={`size-5 transition-transform duration-500 group-hover:rotate-[20deg] group-hover:scale-125 ${branch.accent}`}
                        />
                      </div>

                      <div className="relative">
                        <p className={`text-xs font-semibold ${branch.accent}`}>
                          {branch.tag}
                        </p>

                        <h3 className="mt-2 text-2xl font-bold tracking-tight">
                          {branch.name}
                        </h3>
                      </div>
                    </div>

                    <div className="p-6">
                      <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                        <MapPin className="size-3.5" aria-hidden="true" />
                        {branch.location}
                      </p>

                      <p className="mt-4 min-h-20 text-sm leading-7 text-muted-foreground">
                        {branch.description}
                      </p>

                      <Link
                        href={branch.href}
                        aria-label={`Jelajahi ${branch.name}`}
                        className={`mt-5 inline-flex min-h-11 items-center gap-2 rounded-full text-sm font-semibold text-primary ${focusRing}`}
                      >
                        Jelajahi cabang
                        <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </article>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------- PETA JELAJAH ---------------------------- */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-28 lg:px-8">
        <Reveal className="max-w-2xl">
          <p className="text-sm font-semibold text-primary">
            Jelajahi Kopilogi Kita
          </p>
          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Yang bisa kamu temukan di sini.
          </h2>
          <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
            Kenali Kopilogi sebelum berkunjung, dari sejarah, cabang, sampai
            menu unggulan.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {explore.map((item, i) => {
            const Icon = item.icon;

            return (
              <Reveal key={item.title} delay={i * 100} className="h-full">
                <Link
                  href={item.href}
                  className={`group flex h-full flex-col rounded-2xl border border-border/70 bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 ${focusRing}`}
                >
                  <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="size-5" aria-hidden="true" />
                  </div>

                  <h3 className="mt-5 text-base font-bold">{item.title}</h3>

                  <p className="mt-2 text-sm leading-7 text-muted-foreground">
                    {item.description}
                  </p>

                  <ArrowRight
                    className="mt-auto size-4 text-primary transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* -------------------------------- FAQ -------------------------------- */}
      <section className="border-y border-border/60 bg-muted/30">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-6 sm:py-28 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20 lg:px-8">
          <Reveal direction="left">
            <p className="text-sm font-semibold text-primary">Tanya jawab</p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Pertanyaan yang sering muncul.
            </h2>
          </Reveal>

          <div className="space-y-3">
            {faqs.map((item, i) => (
              <Reveal key={item.q} delay={i * 80}>
                <details className="group rounded-2xl border border-border/70 bg-background px-6 transition-colors open:border-primary/40">
                  <summary
                    className={`flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-xl py-4 text-left text-base font-semibold [&::-webkit-details-marker]:hidden ${focusRing}`}
                  >
                    {item.q}
                    <ChevronDown
                      className="size-5 shrink-0 text-primary transition-transform duration-300 group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="pb-5 text-sm leading-7 text-muted-foreground">
                    {item.a}
                  </p>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* -------------------------------- PENUTUP -------------------------------- */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-28 lg:px-8">
        <Reveal direction="scale">
          <div className="relative overflow-hidden rounded-[2rem] bg-primary px-6 py-14 text-center text-primary-foreground sm:px-12 sm:py-20">
            <div
              aria-hidden="true"
              className="animate-spin-slow pointer-events-none absolute -right-20 -top-20 size-64 rounded-full border border-dashed border-current opacity-20"
            />
            <div
              aria-hidden="true"
              className="animate-spin-reverse pointer-events-none absolute -bottom-28 -left-16 size-64 rounded-full border border-dashed border-current opacity-20"
            />

            <div className="relative mx-auto max-w-2xl">
              <div className="relative mx-auto flex size-16 items-center justify-center">
                <span
                  aria-hidden="true"
                  className="animate-pulse-ring absolute size-12 rounded-full border border-current opacity-50"
                />
                <Coffee className="animate-float relative size-9" />
              </div>

              <h2 className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl">
                Mari ciptakan momen bersama Kopilogi.
              </h2>

              <p className="mt-4 text-sm leading-7 opacity-85 sm:text-base">
                Pilih cabang favoritmu, kenali menunya, dan jadikan kunjungan
                berikutnya bagian dari cerita yang menyenangkan.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  href="#cabang"
                  className={`group inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-background px-6 text-sm font-semibold text-foreground transition-all hover:-translate-y-0.5 hover:shadow-lg ${focusRing}`}
                >
                  Temukan cabang kami
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </Link>

                <Link
                  href="/"
                  className={`group inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-current/40 px-6 text-sm font-semibold transition-colors hover:bg-white/10 ${focusRing}`}
                >
                  <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
                  Kembali ke Beranda
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
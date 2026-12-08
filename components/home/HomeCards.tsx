"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { useLang } from "@/lib/i18n";
import {
  House,
  BellRing,
  FolderArchive,
  Landmark,
  Star,
  MessagesSquare,
  GraduationCap,
  UserPlus,
  type LucideIcon,
} from "lucide-react";

type CardItem = {
  titleKey?: string;
  title?: { ar: string; fr: string };
  desc: { ar: string; fr: string };
  href: string;
  icon?: LucideIcon;
  logo?: boolean;
  gradient: string;
  locked?: boolean;
};

const cards: CardItem[] = [
  {
    title: { ar: "انتسب الآن", fr: "Adhérer maintenant" },
    desc: { ar: "انضم إلى الاتحاد العام للطلاب الموريتانيين", fr: "Rejoignez l'Union Générale des Étudiants Mauritaniens" },
    href: "https://ugem-members.vercel.app/join",
    icon: UserPlus,
    gradient: "from-yellow-400 via-amber-500 to-emerald-600",
  },
  { titleKey: "nav.home", desc: { ar: "الواجهة الرئيسية", fr: "Page principale" }, href: "/", icon: House, gradient: "from-emerald-700 to-teal-500" },
  { titleKey: "nav.annonces", desc: { ar: "آخر الأخبار الرسمية", fr: "Actualités officielles" }, href: "/annonces", icon: BellRing, gradient: "from-amber-700 to-yellow-600" },
  { titleKey: "nav.archive", desc: { ar: "ملفات ومحاضرات PDF", fr: "Fichiers et supports PDF" }, href: "/archive", icon: FolderArchive, gradient: "from-sky-700 to-cyan-500" },
  { titleKey: "nav.reviews", desc: { ar: "المراجعات", fr: "Revisions" }, href: "/reviews", icon: Star, gradient: "from-indigo-700 to-blue-500" },
  { titleKey: "nav.feg", desc: { ar: "معلومات عن الكلية", fr: "Infos sur la faculté" }, href: "/feg", icon: Landmark, gradient: "from-rose-700 to-red-500" },
  { titleKey: "nav.ugem", desc: { ar: "عن قسم الاتحاد", fr: "Section UGEM" }, href: "/ugem", logo: true, gradient: "from-green-800 to-emerald-500" },
  { titleKey: "nav.groups", desc: { ar: "روابط المجموعات", fr: "Liens des groupes" }, href: "/groupes", icon: MessagesSquare, gradient: "from-lime-700 to-green-500" },
  { titleKey: "nav.specialites", desc: { ar: "كل التخصصات", fr: "Toutes les spécialités" }, href: "/specialites", icon: GraduationCap, gradient: "from-orange-800 to-amber-600" },
  {
    title: { ar: "طالب جديد", fr: "Nouveau etudiant" },
    desc: { ar: "قسم مخصص للطلاب الجدد", fr: "Section dediee aux nouveaux etudiants" },
    href: "/new-student",
    icon: UserPlus,
    gradient: "from-emerald-700 to-teal-500",
  },
];

export default function HomeCards() {
  const { t, lang } = useLang();
  const reduce = useReducedMotion();
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number; key: string }[]>([]);
  const [extraImages, setExtraImages] = useState<string[]>([]);

  const variants = useMemo<Variants>(
    () => ({
      hidden: {},
      show: {
        transition: { staggerChildren: 0.08, delayChildren: 0.04 },
      },
    }),
    []
  );

  const item = useMemo<Variants>(
    () => ({
      hidden: { opacity: 0, y: 18, scale: 0.94 },
      show: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { type: "spring", stiffness: 170, damping: 18 },
      },
    }),
    []
  );

  useEffect(() => {
    fetch("/api/site-assets")
      .then((res) => res.json() as Promise<{ urls?: string[]; url?: string }>)
      .then((data) => {
        if (Array.isArray(data.urls) && data.urls.length) {
          setExtraImages(data.urls.filter(Boolean));
          return;
        }
        if (typeof data.url === "string" && data.url.trim()) {
          setExtraImages([data.url]);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <section className="cards-shell">
      <motion.div className="cards-grid" variants={variants} initial="hidden" animate="show">
        {cards.map((card) => {
          const Icon = card.icon;
          const key = card.href;
          const title = card.titleKey ? t(card.titleKey) : lang === "fr" ? card.title?.fr : card.title?.ar;
          const isLocked = Boolean(card.locked);
          return (
            <motion.div key={card.href} variants={item}>
              <Link
                href={card.href}
                target={card.href.startsWith("https://") ? "_blank" : undefined}
                rel={card.href.startsWith("https://") ? "noreferrer" : undefined}
                aria-disabled={isLocked}
                onClick={(event) => {
                  if (isLocked) event.preventDefault();
                }}
              >
                <motion.article
                  className={`home-card bg-gradient-to-br ${card.gradient} ${isLocked ? "cursor-not-allowed saturate-75" : ""}`}
                  whileHover={reduce ? undefined : { y: -4, scale: 1.015 }}
                  whileTap={reduce ? undefined : { scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  onMouseMove={(e) => {
                    if (reduce) return;
                    const target = e.currentTarget;
                    const rect = target.getBoundingClientRect();
                    const x = e.clientX - rect.left;
                    const y = e.clientY - rect.top;
                    const rx = ((y / rect.height) * 2 - 1) * -2;
                    const ry = ((x / rect.width) * 2 - 1) * 2;
                    target.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
                    target.style.setProperty("--sx", `${x}px`);
                    target.style.setProperty("--sy", `${y}px`);
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
                  }}
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const x = e.clientX - rect.left;
                    const y = e.clientY - rect.top;
                    const id = Date.now();
                    setRipples((prev) => [...prev, { id, x, y, key }]);
                    setTimeout(() => {
                      setRipples((prev) => prev.filter((r) => r.id !== id));
                    }, 450);
                  }}
                >
                  <div className="card-spot" />
                  <motion.div className="home-card-icon" whileHover={reduce ? undefined : { rotate: 4, y: -2 }} transition={{ type: "spring", stiffness: 360, damping: 14 }}>
                    {card.logo ? (
                      <img
                        src="/ugem-logo.jpg"
                        alt="UGEM"
                        className="h-12 w-12 rounded-full border border-white/70 object-cover shadow-md"
                      />
                    ) : (
                      Icon && <Icon size={46} className="text-white" />
                    )}
                  </motion.div>
                  {isLocked ? (
                    <span className="mb-2 inline-flex items-center rounded-full border border-white/30 bg-white/15 px-3 py-1 text-[11px] font-black text-white">
                      قريبًا
                    </span>
                  ) : null}
                  <h3 className="home-card-title">{title}</h3>
                  <p className="home-card-subtitle">{lang === "fr" ? card.desc.fr : card.desc.ar}</p>

                  {ripples
                    .filter((r) => r.key === key)
                    .map((r) => (
                      <span
                        key={r.id}
                        className="ripple"
                        style={{ left: r.x, top: r.y }}
                      />
                    ))}
                </motion.article>
              </Link>
            </motion.div>
          );
        })}
      </motion.div>
      <div className="home-collage">
        <img
          src="/publicugem-collage.jpg"
          alt="لقطات من أنشطة الاتحاد العام للطلاب الموريتانيين"
          className="home-collage-img"
          loading="lazy"
        />
      </div>
      {extraImages.length
        ? extraImages.map((img) => (
            <div key={img} className="home-collage home-collage-extra">
              <img
                src={img}
                alt="صورة جديدة من الإدارة"
                className="home-collage-img"
                loading="lazy"
              />
            </div>
          ))
        : null}
    </section>
  );
}

"use client";

import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  Download,
  FileText,
  Phone,
} from "lucide-react";
import { getRuntimeUiLocale } from "@/i18n/runtime-ui";
import { plannerCopy } from "@/i18n/planner";
import { Skyline } from "./Skyline";
import styles from "./hero.module.css";

type Service = {
  id: string;
  title: string;
  features: string[];
  requirements: string[];
};

type Topic = { id: string; service: string; text: string };

const subscribeToMount = () => () => {};

function ConsultationPlanner() {
  // The exported HTML appears before React can update the topic list.
  const ready = useSyncExternalStore(subscribeToMount, () => true, () => false);
  const labels = plannerCopy[getRuntimeUiLocale(useLocale())];
  const t = useTranslations("services");
  const services = t.raw("items") as Service[];
  const [serviceId, setServiceId] = useState(services[0].id);
  const [view, setView] = useState<"features" | "requirements" | "list">(
    "features",
  );
  const [selected, setSelected] = useState<Topic[]>([]);
  const topicList = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef<number | null>(null);
  const service = services.find((item) => item.id === serviceId) ?? services[0];
  const topics =
    view === "list"
      ? selected
      : service[view].map((text) => ({
          id: [service.id, view, text].join("/"),
          service: service.title,
          text,
        }));

  useLayoutEffect(() => {
    const index = pendingFocus.current;
    if (index === null) return;
    pendingFocus.current = null;
    topicList.current?.querySelectorAll("input")[index]?.focus();
  }, [selected]);

  function toggle(topic: Topic, checked: boolean) {
    const next = checked
      ? [...selected, topic]
      : selected.filter((item) => item.id !== topic.id);
    setSelected(next);
    if (view === "list" && !checked) {
      const index = selected.findIndex((item) => item.id === topic.id);
      if (next.length) {
        pendingFocus.current = Math.min(index, next.length - 1);
      } else {
        setView("features");
        pendingFocus.current = 0;
      }
    }
  }

  function download() {
    const lines = [
      labels.title,
      "",
      ...selected.map((topic) => `☐ ${topic.service} · ${topic.text}`),
    ];
    const file = new Blob(["\uFEFF", lines.join("\n")], {
      type: "text/plain;charset=utf-8",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "consultation.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  return (
    <section
      className={styles.planner}
      aria-labelledby="planner-heading"
      aria-busy={!ready}
      id="planner"
    >
      <h2 id="planner-heading" className="font-serif">
        {labels.title}
      </h2>
      <p>{labels.hint}</p>
      <div className={styles.select}>
        <select
          aria-label={t("title")}
          disabled={!ready}
          value={service.id}
          onChange={(event) => {
            setServiceId(event.target.value);
            setView("features");
          }}
        >
          {services.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}
            </option>
          ))}
        </select>
        <ChevronDown aria-hidden="true" size={18} />
      </div>
      <div className={styles.views} role="group" aria-label={t("details")}>
        <button
          type="button"
          disabled={!ready}
          onClick={() => setView("features")}
          aria-pressed={view === "features"}
        >
          {t("whatWeHandle")}
        </button>
        <button
          type="button"
          disabled={!ready}
          onClick={() => setView("requirements")}
          aria-pressed={view === "requirements"}
        >
          {t("keyRequirements")}
        </button>
      </div>
      <div className={styles.topics} ref={topicList}>
        {topics.map((topic) => (
          <label key={topic.id}>
            <input
              type="checkbox"
              disabled={!ready}
              checked={selected.some((item) => item.id === topic.id)}
              onChange={(event) => toggle(topic, event.target.checked)}
            />
            <Check size={16} aria-hidden="true" />
            <span>
              {view === "list" && <small>{topic.service}</small>}
              {topic.text}
            </span>
          </label>
        ))}
      </div>
      <div className={styles.controls}>
        <button
          type="button"
          aria-pressed={view === "list"}
          onClick={() => setView(view === "list" ? "features" : "list")}
          disabled={!selected.length}
        >
          {labels.list} <span aria-live="polite">{selected.length}</span>
        </button>
        <button type="button" onClick={download} disabled={!selected.length}>
          <Download aria-hidden="true" size={17} />
          {labels.download}
        </button>
      </div>
    </section>
  );
}

export function HeroSection() {
  const tCommon = useTranslations("common");
  const t = useTranslations("hero");
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={`container-wide ${styles.layout}`}>
        <div className={styles.intro}>
          <p className={styles.badge}>{t("badge")}</p>
          <h1 id="hero-title" className="font-serif">
            {t("title")} <em>{t("titleHighlight")}</em>
          </h1>
          <p className={styles.subtitle}>{t("subtitle")}</p>
          <div className={styles.actions}>
            <a href="#contact">
              {process.env.NEXT_PUBLIC_STATIC_PAGES === "true" ? tCommon("previewForm") : t("cta")}
              <ArrowRight size={17} aria-hidden="true" />
            </a>
            <a href="#services">{t("ctaSecondary")}</a>
          </div>
        </div>
        <ConsultationPlanner />
        <Skyline />
      </div>
      <div className={styles.trust}>
        <div className="container-wide">
          <span>
            <Phone aria-hidden="true" />
            {t("directAccess")}
          </span>
          <span>
            <Clock aria-hidden="true" />
            {t("responseTime")}
          </span>
          <span>
            <FileText aria-hidden="true" />
            {t("transparentFees")}
          </span>
        </div>
      </div>
    </section>
  );
}

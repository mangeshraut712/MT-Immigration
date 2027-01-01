"use client";

import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";

const subscribe = () => () => undefined;
const currentYear = () => new Date().getFullYear();

export default function Copyright({ buildYear, name }: { buildYear: number; name: string }) {
  const t = useTranslations("footer");
  const year = useSyncExternalStore(subscribe, currentYear, () => buildYear);

  return <p>{t("copyright", { year, name })}</p>;
}

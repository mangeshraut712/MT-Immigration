"use client";

import { useChatDestination } from "./useChatDestination";

import { motion, useReducedMotion } from "framer-motion";
import { useRef } from "react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Heart,
  GraduationCap,
  Shield,
  Briefcase,
  Plane,
  RefreshCw,
  Zap,
  FileText,
  Globe,
  ArrowRight,
  CheckCircle2,
  Clock,
  ChevronRight,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import Link from "next/link";
import { localizeHref } from "@/i18n/routing";

const serviceIcons = {
  visitor: Plane,
  student: GraduationCap,
  marriage: Heart,
  "change-status": RefreshCw,
  "work-permit": Briefcase,
  asylum: Shield,
  "u-visa": FileText,
  "advance-parole": Globe,
  expedite: Zap,
} as const;

type ServiceItem = {
  id: keyof typeof serviceIcons;
  title: string;
  description: string;
  timeline: string;
  price: string;
  features: string[];
  requirements: string[];
  stat: string;
};

export function ServicesSection() {
  const sectionRef = useChatDestination();
  const tCommon = useTranslations("common");
  const pathname = usePathname();
  const tServices = useTranslations("services");
  const shouldReduceMotion = useReducedMotion();
  const destination = useRef<"pricing" | "contact" | null>(null);
  const services = (tServices.raw("items") as ServiceItem[]).map((service) => ({
    ...service,
    icon: serviceIcons[service.id],
  }));

  return (
    <section
      ref={sectionRef}
      id="services"
      className="section-padding relative overflow-hidden bg-gradient-subtle"
    >
      <div className="pointer-events-none absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-zinc-100/70 blur-[100px] dark:bg-zinc-800/60" />

      <div className="container-wide relative z-10">
        {/* Header */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.4 }}
          className="max-w-3xl mb-16 md:mb-24"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="h-px w-12 bg-primary"></div>
            <span className="text-sm font-semibold tracking-widest uppercase text-primary">
              {tServices("title")}
            </span>
          </div>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-serif font-medium text-foreground mb-8 leading-[1.1]">
            {tServices("heading").split(",")[0]}, <br />
            <span className="text-zinc-400 italic dark:text-zinc-500">
              {tServices("heading").split(",").slice(1).join(",").trim()}
            </span>
          </h2>
          <p className="max-w-2xl text-balance text-xl leading-relaxed text-muted-foreground">
            {tServices("subtitle")}
          </p>
        </motion.div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {services.map((service, index) => (
            <Dialog key={service.id}>
              <DialogTrigger asChild>
                <motion.button
                  type="button"
                  initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: shouldReduceMotion ? 0 : index * 0.05, duration: shouldReduceMotion ? 0 : 0.3 }}
                  whileHover={shouldReduceMotion ? {} : { y: -4 }}
                  className="surface-panel group relative flex h-full flex-col rounded-2xl p-6 text-start transition-all duration-300 hover:border-border hover:shadow-xl focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:p-8"
                >
                  <div className="mb-6 inline-flex rounded-xl bg-muted p-3 text-foreground transition-all duration-300 group-hover:scale-110 group-hover:bg-foreground group-hover:text-background">
                    <service.icon size={28} strokeWidth={1.5} />
                  </div>

                  <h3 className="mb-3 text-2xl font-serif font-medium text-foreground transition-colors group-hover:text-foreground">
                    {service.title}
                  </h3>

                  <p className="mb-6 grow leading-relaxed text-muted-foreground">
                    {service.description}
                  </p>

                  <div className="mt-auto flex items-center justify-between border-t border-border/70 pt-6">
                    <Badge
                      variant="secondary"
                      className="bg-muted font-normal text-muted-foreground"
                    >
                      {service.timeline}
                    </Badge>
                    <div className="flex items-center text-sm font-semibold text-foreground">
                      {tServices("details")}{" "}
                      <ChevronRight size={16} className="ml-1" />
                    </div>
                  </div>
                </motion.button>
              </DialogTrigger>

              <DialogContent
                className="max-w-2xl max-h-[90vh] overflow-y-auto sm:max-h-[90vh]"
                onCloseAutoFocus={(event) => {
                  // Keep normal trigger restoration for Escape and opening a new tab.
                  const id = destination.current;
                  destination.current = null;
                  if (!id) return;
                  const heading = document.querySelector<HTMLElement>(`#${id} h2`);
                  if (!heading) return;
                  event.preventDefault();
                  heading.tabIndex = -1;
                  heading.addEventListener("blur", () => heading.removeAttribute("tabindex"), { once: true });
                  // Following the same hash again need not cause a router scroll.
                  heading.closest("section")?.scrollIntoView({ block: "start" });
                  heading.focus({ preventScroll: true });
                }}
              >
                <DialogHeader>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="rounded-xl bg-muted p-3 text-foreground">
                      <service.icon size={32} />
                    </div>
                    <div>
                      <DialogTitle className="text-2xl font-serif">
                        {service.title}
                      </DialogTitle>
                      <DialogDescription className="text-base mt-1">
                        {service.description}
                      </DialogDescription>
                    </div>
                  </div>
                </DialogHeader>

                <div className="grid md:grid-cols-2 gap-8 py-4">
                  {/* Features */}
                  <div className="space-y-4">
                    <h4 className="font-semibold text-foreground flex items-center gap-2">
                      <CheckCircle2 size={18} className="text-zinc-600" />
                      {tServices("whatWeHandle")}
                    </h4>
                    <ul className="space-y-3">
                      {service.features.map((feature, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-sm text-muted-foreground"
                        >
                          <span className="block w-1.5 h-1.5 rounded-full bg-zinc-300 mt-1.5 shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Requirements & Info */}
                  <div className="space-y-6">
                    <div>
                      <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                        <FileText size={18} className="text-zinc-600" />
                        {tServices("keyRequirements")}
                      </h4>
                      <ul className="space-y-2">
                        {service.requirements.map((req, i) => (
                          <li
                            key={i}
                            className="mr-2 mb-2 inline-block rounded-md bg-muted px-3 py-1.5 text-sm text-muted-foreground"
                          >
                            {req}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="surface-muted rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock size={14} /> {tServices("estimatedTimeline")}
                        </span>
                        <span className="font-semibold text-foreground">
                          {service.timeline}
                        </span>
                      </div>
                      <div className="my-3 h-px bg-border/70" />
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Star
                          size={14}
                          className="fill-muted-foreground text-muted-foreground"
                        />
                        <span className="italic">{service.stat}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-3 border-t border-border/70 pt-6 sm:flex-row">
                  <Button
                    asChild
                    className="h-12 flex-1 rounded-xl bg-foreground text-base text-background hover:opacity-92"
                  >
                    <DialogClose asChild>
                      <Link
                        href={localizeHref(pathname, "/#contact")}
                        onNavigate={() => { destination.current = "contact"; }}
                      >
                        {process.env.NEXT_PUBLIC_STATIC_PAGES === "true" ? tCommon("previewForm") : tServices("bookConsultation")}
                        <ArrowRight size={16} className="ml-2" />
                      </Link>
                    </DialogClose>
                  </Button>
                  <Button
                    variant="outline"
                    className="h-12 flex-1 rounded-xl border-border/70 text-base hover:bg-muted"
                    asChild
                  >
                    <DialogClose asChild>
                      <Link
                        href={localizeHref(pathname, "/#pricing")}
                        onNavigate={() => { destination.current = "pricing"; }}
                      >
                        {tServices("viewPricing", { price: service.price })}
                      </Link>
                    </DialogClose>
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          ))}
        </div>
      </div>
    </section>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./page.module.css";

const sections = [
  {
    id: "section-1",
    eyebrow: "01",
    title: "Te amo",
    accent: "Me encanta compartir mi tiempo contigo y amo a la persona que he conocido a lo largo de todos estos años. Incluso los momentos más sencillos a tu lado se vuelven especiales para mí. Gracias por ser tú y por compartir tu vida conmigo.",
  },
  {
    id: "section-2",
    eyebrow: "02",
    title: "Te conozco",
    accent: "Con los años he aprendido a conocer tus gustos: esas cosas que te hacen sonreír y también las que definitivamente no son para ti. Me encanta descubrir esos pequeños detalles que te hacen ser tú. Este primer regalo lleva un poquito de ambos.",
  },
  {
    id: "section-3",
    eyebrow: "03",
    title: "Para ti",
    accent: "Sé que te gustan los accesorios y que a veces tienes gustos muy específicos, así que escogí algo pensando en ti. Espero que este próximo regalo te guste tanto como a mí me gusta verte feliz.",
  },
  {
    id: "section-4",
    eyebrow: "04",
    title: "Lo que más amas",
    accent: "También sé quién es la persona que más amas, y este pequeño regalo es para ella, porque siempre está incluida en el amor que siento por ti.",
  },
  {
    id: "section-5",
    eyebrow: "05",
    title: "Vida activa",
    accent: "También sé que tratas de llevar una vida activa, aunque a veces no nos da tiempo para eso. Este regalo es para que puedas usarlo en esos momentos.",
  },
  {
    id: "section-6",
    eyebrow: "06",
    title: "Conozco otros secretos",
    accent: "También conozco otros aspectos de ti, pero son un poco más privados, así que no te daré mucha información sobre eso aquí.",
  },
  {
    id: "section-7",
    eyebrow: "07",
    title: "Te cuidas",
    accent: "Sé que te gusta cuidarte y esto que encontré es perfecto para ti, casi tiene tu nombre como yo te tengo grabada en mí para siempre.",
  },
  {
    id: "section-8",
    eyebrow: "08",
    title: "Con amor",
    accent: "Espero que te gusten estos regalos. Los escogí pensando en ti, en las cosas que te gustan y quise hacer algo especial. Agradezco cada momento contigo y espero pasar muchos mas y seguir conociendo mas de ti.",
  },
];

function TypingLine({ text, visibleCount }: { text: string; visibleCount: number }) {
  return (
    <>
      <span className={styles.screenReaderOnly}>{text}</span>
      <span className={styles.textLayers} aria-hidden="true">
        <span className={styles.textPlaceholder} aria-hidden="true">{text}</span>
        <span className={styles.typedText} aria-hidden="true">{text.slice(0, visibleCount)}</span>
        <span className={styles.reducedMotionText} aria-hidden="true">{text}</span>
      </span>
    </>
  );
}

function SectionContent({
  section,
  active,
}: {
  section: (typeof sections)[number];
  active: boolean;
}) {
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    if (!active) return;

    const total = section.title.length + section.accent.length;
    let count = 0;
    const timer = window.setInterval(() => {
      count += 1;
      setVisibleCount(count);
      if (count >= total) window.clearInterval(timer);
    }, 12);

    return () => window.clearInterval(timer);
  }, [active, section.title.length, section.accent.length]);

  return (
    <div className={styles.content} lang="es">
      <p className={styles.eyebrow}>{section.eyebrow} / {String(sections.length).padStart(2, "0")}</p>
      <h1><TypingLine text={section.title} visibleCount={visibleCount} /></h1>
      <p className={styles.accent}>
        <TypingLine text={section.accent} visibleCount={Math.max(0, visibleCount - section.title.length)} />
      </p>
    </div>
  );
}

export default function Home() {
  const [activeSection, setActiveSection] = useState(0);
  const isNavigating = useRef(false);
  const navigationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const navigateTo = (index: number) => {
    const nextIndex = Math.max(0, Math.min(sections.length - 1, index));
    isNavigating.current = true;
    document.getElementById(sections[nextIndex].id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });

    if (navigationTimer.current) clearTimeout(navigationTimer.current);
    navigationTimer.current = setTimeout(() => {
      isNavigating.current = false;
    }, 900);
  };

  useEffect(() => {
    const onWheel = (event: WheelEvent) => {
      if (isNavigating.current || Math.abs(event.deltaY) < 20) return;

      event.preventDefault();
      navigateTo(activeSection + (event.deltaY > 0 ? 1 : -1));
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowDown" || event.key === "PageDown") {
        event.preventDefault();
        navigateTo(activeSection + 1);
      }
      if (event.key === "ArrowUp" || event.key === "PageUp") {
        event.preventDefault();
        navigateTo(activeSection - 1);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeSection]);

  useEffect(() => {
    return () => {
      if (navigationTimer.current) clearTimeout(navigationTimer.current);
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visible) {
          const index = sections.findIndex((section) => section.id === visible.target.id);
          if (index >= 0) setActiveSection(index);
        }
      },
      { threshold: [0.25, 0.55, 0.75] },
    );

    sections.forEach((section) => {
      const element = document.getElementById(section.id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <main className={styles.scrollContainer}>
      {sections.map((section, index) => (
        <section
          key={section.id}
          id={section.id}
          className={`${styles.section} ${styles[`theme${index + 1}`]}`}
          aria-label={section.title}
        >
          <div className={styles.orb} aria-hidden="true" />
          <SectionContent
            key={index === activeSection ? "active" : "inactive"}
            section={section}
            active={index === activeSection}
          />
          {index < sections.length - 1 && (
            <button
              className={styles.scrollHint}
              type="button"
              onClick={() => navigateTo(index + 1)}
              aria-label={`Go to ${sections[index + 1].title}`}
            >
              <span>Scroll</span>
              <span className={styles.arrow}>↓</span>
            </button>
          )}
        </section>
      ))}

      <div className={styles.festiveOverlay} aria-hidden="true">
        <div className={styles.garland}>
          {Array.from({ length: 20 }, (_, index) => (
            <span
              key={index}
              style={{
                animationDuration: `${2800 + ((index * 7) % 11) * 230}ms`,
                animationDelay: `${-((index * 13) % 20) * 210}ms`,
              }}
            />
          ))}
        </div>
        {Array.from({ length: 60 }, (_, index) => (
          <span
            key={index}
            className={styles.snowflake}
            style={{
              left: `${2 + (index * 37) % 96}%`,
              width: `${3 + (index % 4)}px`,
              height: `${3 + (index % 4)}px`,
              animationDuration: `${10 + (index % 8)}s`,
              animationDelay: `${-((index * 7) % 180) / 10}s`,
            }}
          />
        ))}
      </div>

      <nav
        className={`${styles.dots} ${activeSection === 6 ? styles.lightDots : ""}`}
        aria-label="Section navigation"
      >
        {sections.map((section, index) => (
          <button
            key={section.id}
            type="button"
            className={index === activeSection ? styles.activeDot : ""}
            onClick={() => navigateTo(index)}
            aria-label={`Go to section ${index + 1}: ${section.title}`}
            aria-current={index === activeSection ? "true" : undefined}
          />
        ))}
      </nav>
    </main>
  );
}

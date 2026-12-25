
"use client";

import { useEffect, useState } from "react";

export default function Home() {
  const [active, setActive] = useState("dashboard");
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    const saved = localStorage.getItem("dorma-theme");
    if (saved === "light" || saved === "dark") {
      setTheme(saved);
    }
  }, []);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    localStorage.setItem("dorma-theme", next);
  };

  const menu = [
    ["dashboard", "داشبورد"],
    ["planner", "برنامه‌ریزی درسی"],
    ["counselor", "مشاور هوشمند"],
    ["progress", "گزارش پیشرفت"],
  ];

  return (
    <main className="dorma" data-theme={theme}>
      <aside className="sidebar">
        <h1>DORMA<span>.</span></h1>
        <p className="tagline">YOUR PERSONAL STUDY SPACE</p>

        <nav>
          {menu.map(([id, label]) => (
            <button
              key={id}
              className={active === id ? "selected" : ""}
              onClick={() => setActive(id)}
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="side-bottom">
          <span>✦</span>
          <p>مسیر موفقیتت رو بساز.</p>
        </div>
      </aside>

      <section className="content">
        <header>
          <span>فضای اختصاصی دانش‌آموز</span>

          <div className="header-actions">
            <button
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label="تغییر تم"
              title="تغییر تم"
            >
              <span className={`theme-option ${theme === "light" ? "active" : ""}`}>
                ☀
              </span>
              <span className={`theme-option ${theme === "dark" ? "active" : ""}`}>
                ☾
              </span>
            </button>

            <div className="avatar">D</div>
          </div>
        </header>

        <div className="welcome">
          <span className="eyebrow">WELCOME TO DORMA</span>
          <h2>آینده‌ات رو <span>هوشمندانه</span> بساز.</h2>
          <p>
            اینجا قراره با برنامه‌ریزی درست، قدم‌به‌قدم به
            هدف‌هات نزدیک‌تر بشی.
          </p>
        </div>

        <div className="stats">
          <article>
            <span>هدف مطالعه روزانه</span>
            <strong>۶ ساعت</strong>
            <small>برای پیشرفت مداوم</small>
          </article>

          <article>
            <span>درس‌های امروز</span>
            <strong>۰</strong>
            <small>آماده شروعی؟</small>
          </article>

          <article>
            <span>وضعیت پیشرفت</span>
            <strong>شروع نشده</strong>
            <small>مسیرت از اینجا شروع می‌شه</small>
          </article>
        </div>

        <div className="panel">
          <span className="eyebrow">YOUR WORKSPACE</span>
          <h3>{menu.find(([id]) => id === active)?.[1]}</h3>
          <p>
            {active === "dashboard"
              ? "به فضای اختصاصی خودت خوش اومدی."
              : active === "planner"
              ? "برنامه درسی روزانه‌ات رو اینجا مدیریت کن."
              : active === "counselor"
              ? "مشاور هوشمند DORMA همراهته."
              : "عملکرد و روند پیشرفتت رو اینجا بررسی کن."}
          </p>
        </div>

        <footer>
          DORMA ✦ ساخته‌شده با عشق، برای رویاهای بزرگ
        </footer>
      </section>
    </main>
  );
}

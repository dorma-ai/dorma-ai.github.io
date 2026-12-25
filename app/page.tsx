
"use client";

import { useState } from "react";

export default function Home() {
  const [active, setActive] = useState("dashboard");

  const menu = [
    ["dashboard", "داشبورد"],
    ["planner", "برنامه‌ریزی درسی"],
    ["counselor", "مشاور هوشمند"],
    ["progress", "گزارش پیشرفت"],
  ];

  return (
    <main className="dorma">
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
          <div className="avatar">D</div>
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
          <h3>
            {menu.find(([id]) => id === active)?.[1]}
          </h3>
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
          DORMA © 2026 — با عشق ساخته شد، برای آینده‌ای روشن. ✦
        </footer>
      </section>
    </main>
  );
}

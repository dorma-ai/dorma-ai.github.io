
"use client";

import { useEffect, useState } from "react";

type Task = {
  id: number;
  subject: string;
  detail: string;
  duration: string;
  done: boolean;
};

export default function Home() {
  const [active, setActive] = useState("dashboard");
  const [theme, setTheme] = useState("light");
  const [tasks, setTasks] = useState<Task[]>([
    { id: 1, subject: "زیست‌شناسی", detail: "مطالعه فصل دوم", duration: "۹۰ دقیقه", done: false },
    { id: 2, subject: "شیمی", detail: "مرور نکات و تست", duration: "۶۰ دقیقه", done: false },
    { id: 3, subject: "ریاضی", detail: "حل تمرین", duration: "۶۰ دقیقه", done: false },
    { id: 4, subject: "ادبیات", detail: "آرایه‌های ادبی", duration: "۴۵ دقیقه", done: false },
  ]);
  const [studyHours, setStudyHours] = useState(0);
  const [studyMinutes, setStudyMinutes] = useState(0);
  const [tests, setTests] = useState(0);
  const [newSubject, setNewSubject] = useState("");
  const [newDetail, setNewDetail] = useState("");

  useEffect(() => {
    const savedTheme = localStorage.getItem("dorma-theme");
    if (savedTheme === "light" || savedTheme === "dark") {
      setTheme(savedTheme);
    }
  }, []);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    localStorage.setItem("dorma-theme", next);
  };

  const completed = tasks.filter((task) => task.done).length;
  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  const menu = [
    ["dashboard", "داشبورد"],
    ["planner", "برنامه‌ریزی درسی"],
    ["counselor", "مشاور هوشمند"],
    ["progress", "گزارش پیشرفت"],
  ];

  const toggleTask = (id: number) => {
    setTasks((old) =>
      old.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task
      )
    );
  };

  const addTask = () => {
    if (!newSubject.trim()) return;

    setTasks((old) => [
      ...old,
      {
        id: Date.now(),
        subject: newSubject.trim(),
        detail: newDetail.trim() || "مطالعه و تمرین",
        duration: "۳۰ دقیقه",
        done: false,
      },
    ]);

    setNewSubject("");
    setNewDetail("");
  };

  const addStudyTime = () => {
    setStudyMinutes((old) => {
      const total = old + 30;
      setStudyHours((hours) => hours + Math.floor(total / 60));
      return total % 60;
    });
  };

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
            >
              <span className={`theme-option ${theme === "light" ? "active" : ""}`}>☀</span>
              <span className={`theme-option ${theme === "dark" ? "active" : ""}`}>☾</span>
            </button>
            <div className="avatar">D</div>
          </div>
        </header>

        {active === "dashboard" && (
          <>
            <div className="welcome">
              <span className="eyebrow">WELCOME TO DORMA</span>
              <h2>آینده‌ات رو <span>هوشمندانه</span> بساز.</h2>
              <p>
                هر قدم کوچیک امروز، تو رو به هدف‌های بزرگت نزدیک‌تر می‌کنه.
              </p>
            </div>

            <div className="stats">
              <article>
                <span>زمان مطالعه ثبت‌شده</span>
                <strong>{studyHours} ساعت و {studyMinutes} دقیقه</strong>
                <small>زمان مطالعه امروز</small>
              </article>

              <article>
                <span>تست‌های ثبت‌شده</span>
                <strong>{tests}</strong>
                <small>تعداد تست‌های امروز</small>
              </article>

              <article>
                <span>پیشرفت برنامه امروز</span>
                <strong>{progress}٪</strong>
                <small>{completed} از {tasks.length} فعالیت انجام شده</small>
              </article>
            </div>

            <div className="panel">
              <span className="eyebrow">TODAY'S STUDY PLAN</span>
              <h3>برنامه مطالعه امروز</h3>

              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>

              <p>{progress}٪ از برنامه امروزت تکمیل شده.</p>

              <div className="task-list">
                {tasks.map((task) => (
                  <div className="task-item" key={task.id}>
                    <label className="task-check">
                      <input
                        type="checkbox"
                        checked={task.done}
                        onChange={() => toggleTask(task.id)}
                      />
                      <span className="custom-check" />
                    </label>

                    <div className={task.done ? "task-info done" : "task-info"}>
                      <strong>{task.subject}</strong>
                      <small>{task.detail}</small>
                    </div>

                    <span className="task-duration">{task.duration}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="panel quick-panel">
              <span className="eyebrow">QUICK ACTIONS</span>
              <h3>ثبت عملکرد امروز</h3>

              <div className="quick-actions">
                <button onClick={addStudyTime}>
                  + ثبت ۳۰ دقیقه مطالعه
                </button>

                <button onClick={() => setTests((old) => old + 10)}>
                  + ثبت ۱۰ تست
                </button>
              </div>
            </div>
          </>
        )}

        {active === "planner" && (
          <div className="panel">
            <span className="eyebrow">STUDY PLANNER</span>
            <h3>برنامه‌ریزی درسی</h3>
            <p>درس‌های موردنظرت رو به برنامه امروز اضافه کن.</p>

            <div className="task-form">
              <input
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                placeholder="نام درس"
              />
              <input
                value={newDetail}
                onChange={(e) => setNewDetail(e.target.value)}
                placeholder="توضیحات فعالیت"
              />
              <button onClick={addTask}>افزودن به برنامه +</button>
            </div>

            <div className="task-list">
              {tasks.map((task) => (
                <div className="task-item" key={task.id}>
                  <label className="task-check">
                    <input
                      type="checkbox"
                      checked={task.done}
                      onChange={() => toggleTask(task.id)}
                    />
                    <span className="custom-check" />
                  </label>
                  <div className={task.done ? "task-info done" : "task-info"}>
                    <strong>{task.subject}</strong>
                    <small>{task.detail}</small>
                  </div>
                  <span className="task-duration">{task.duration}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {active === "counselor" && (
          <div className="panel">
            <span className="eyebrow">DORMA AI COUNSELOR</span>
            <h3>مشاور هوشمند DORMA</h3>
            <p>
              این بخش برای تحلیل عملکرد، پیشنهاد برنامه و پاسخ به
              سؤال‌های درسی طراحی شده است.
            </p>
            <p>قابلیت گفت‌وگوی هوشمند در مرحله بعد به این بخش متصل می‌شود.</p>
          </div>
        )}

        {active === "progress" && (
          <>
            <div className="panel">
              <span className="eyebrow">YOUR PROGRESS</span>
              <h3>گزارش پیشرفت امروز</h3>
              <strong className="progress-number">{progress}٪</strong>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>
              <p>تعداد فعالیت‌های تکمیل‌شده: {completed} از {tasks.length}</p>
            </div>

            <div className="stats">
              <article>
                <span>زمان مطالعه</span>
                <strong>{studyHours}:{String(studyMinutes).padStart(2, "0")}</strong>
                <small>ساعت و دقیقه</small>
              </article>
              <article>
                <span>تعداد تست‌ها</span>
                <strong>{tests}</strong>
                <small>تست ثبت‌شده</small>
              </article>
              <article>
                <span>فعالیت‌های تکمیل‌شده</span>
                <strong>{completed}</strong>
                <small>فعالیت</small>
              </article>
            </div>
          </>
        )}

        <footer>
          DORMA ✦ ساخته‌شده با عشق، برای رویاهای بزرگ
        </footer>
      </section>
    </main>
  );
}

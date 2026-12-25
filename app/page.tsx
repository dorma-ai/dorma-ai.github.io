
"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase/client";

type Task = {
  id: number;
  subject: string;
  detail: string;
  duration: string;
  done: boolean;
};

type Profile = {
  id: string;
  full_name: string | null;
  field: string | null;
  grade: string | null;
  study_stage: string | null;
  selected_subjects: string[] | null;
  daily_study_hours: number | null;
  daily_study_minutes: number | null;
  daily_goal: string | null;
  available_times: string[] | null;
};

const subjectsByField: Record<string, string[]> = {
  تجربی: ["زیست‌شناسی", "شیمی", "فیزیک", "ریاضی", "زمین‌شناسی", "فارسی", "عربی", "دین و زندگی"],
  ریاضی: ["ریاضی", "فیزیک", "شیمی", "هندسه", "گسسته", "آمار", "فارسی", "عربی"],
  انسانی: ["علوم و فنون", "عربی", "اقتصاد", "جامعه‌شناسی", "فلسفه", "منطق", "تاریخ", "جغرافیا", "فارسی"],
  هنر: ["درک عمومی هنر", "خلاقیت تصویری", "خلاقیت نمایشی", "ترسیم فنی"],
  فنی: ["ریاضی", "فیزیک", "دانش فنی", "فارسی", "عربی"],
};

export default function Home() {
  const [active, setActive] = useState("dashboard");
  const [theme, setTheme] = useState("light");

  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);

  const [authMode, setAuthMode] = useState<"login" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [authError, setAuthError] = useState("");
  const [authBusy, setAuthBusy] = useState(false);

  const [fullName, setFullName] = useState("");
  const [field, setField] = useState("تجربی");
  const [grade, setGrade] = useState("دوازدهم");
  const [studyStage, setStudyStage] = useState("کنکور");
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [dailyHours, setDailyHours] = useState("5");
  const [dailyMinutes, setDailyMinutes] = useState("0");
  const [dailyGoal, setDailyGoal] = useState("آمادگی برای امتحانات و کنکور");
  const [availableTimes, setAvailableTimes] = useState<string[]>(["عصر"]);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState("");

  const [tasks, setTasks] = useState<Task[]>([]);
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

  useEffect(() => {
    let activeEffect = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!activeEffect) return;

      if (error) {
        setAuthError(error.message);
      }

      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!activeEffect) return;
      setUser(session?.user ?? null);
      setAuthMessage("");
      setAuthError("");
    });

    return () => {
      activeEffect = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setProfile(null);
      setProfileLoading(false);
      return;
    }

    let activeEffect = true;
    setProfileLoading(true);

    const loadProfile = async () => {
      const { data, error } = await supabase
        .from("student_profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (!activeEffect) return;

      if (error) {
        setProfileError("دریافت اطلاعات حساب با خطا مواجه شد: " + error.message);
      } else if (data) {
        const savedProfile = data as Profile;
        setProfile(savedProfile);
        setFullName(savedProfile.full_name ?? "");
        setField(savedProfile.field ?? "تجربی");
        setGrade(savedProfile.grade ?? "دوازدهم");
        setStudyStage(savedProfile.study_stage ?? "کنکور");
        setSelectedSubjects(savedProfile.selected_subjects ?? []);
        setDailyHours(String(savedProfile.daily_study_hours ?? 0));
        setDailyMinutes(String(savedProfile.daily_study_minutes ?? 0));
        setDailyGoal(savedProfile.daily_goal ?? "");
        setAvailableTimes(savedProfile.available_times ?? []);

        setTasks(
          (savedProfile.selected_subjects ?? []).map((subject, index) => ({
            id: index + 1,
            subject,
            detail: "مطالعه و تمرین",
            duration: "۶۰ دقیقه",
            done: false,
          }))
        );
      }

      setProfileLoading(false);
    };

    loadProfile();

    return () => {
      activeEffect = false;
    };
  }, [user]);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    localStorage.setItem("dorma-theme", next);
  };

  const toggleSubject = (subject: string) => {
    setSelectedSubjects((old) =>
      old.includes(subject)
        ? old.filter((item) => item !== subject)
        : [...old, subject]
    );
  };

  const toggleAvailableTime = (time: string) => {
    setAvailableTimes((old) =>
      old.includes(time)
        ? old.filter((item) => item !== time)
        : [...old, time]
    );
  };

  const handleAuth = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAuthError("");
    setAuthMessage("");
    setAuthBusy(true);

    try {
      if (authMode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: window.location.origin + "/",
          },
        });

        if (error) throw error;

        if (data.session) {
          setAuthMessage("حساب ساخته شد. حالا اطلاعات تحصیلی‌ات رو تکمیل کن.");
        } else {
          setAuthMessage(
            "ثبت‌نام انجام شد! ایمیلت رو بررسی کن و لینک تأیید حساب رو بزن؛ بعد وارد DORMA شو."
          );
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) throw error;
        setAuthMessage("با موفقیت وارد شدی.");
      }
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : "خطایی رخ داد. دوباره تلاش کن."
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const saveProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!user) return;

    if (selectedSubjects.length === 0) {
      setProfileError("حداقل یک درس انتخاب کن.");
      return;
    }

    setSavingProfile(true);
    setProfileError("");

    const profileData = {
      id: user.id,
      full_name: fullName.trim(),
      field,
      grade,
      study_stage: studyStage,
      selected_subjects: selectedSubjects,
      daily_study_hours: Math.max(0, Number(dailyHours) || 0),
      daily_study_minutes: Math.min(59, Math.max(0, Number(dailyMinutes) || 0)),
      daily_goal: dailyGoal,
      available_times: availableTimes,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from("student_profiles")
      .upsert(profileData, { onConflict: "id" });

    if (error) {
      setProfileError("ذخیره اطلاعات انجام نشد: " + error.message);
    } else {
      setProfile(profileData);
      setTasks(
        selectedSubjects.map((subject, index) => ({
          id: index + 1,
          subject,
          detail: "مطالعه و تمرین",
          duration: "۶۰ دقیقه",
          done: false,
        }))
      );
      setActive("dashboard");
    }

    setSavingProfile(false);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
    setTasks([]);
    setActive("dashboard");
    setEmail("");
    setPassword("");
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

  if (loading) {
    return (
      <main className="dorma" data-theme={theme}>
        <div className="panel" style={{ maxWidth: 500, margin: "100px auto", textAlign: "center" }}>
          در حال بررسی حساب کاربری...
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="dorma" data-theme={theme} dir="rtl">
        <section
          className="content"
          style={{
            width: "100%",
            maxWidth: 520,
            margin: "auto",
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: 24,
          }}
        >
          <div className="panel" style={{ padding: 28 }}>
            <div style={{ textAlign: "center", marginBottom: 28 }}>
              <h1 style={{ fontSize: 38, margin: 0 }}>
                DORMA<span>.</span>
              </h1>
              <p className="eyebrow">YOUR PERSONAL STUDY SPACE</p>
              <h2>{authMode === "signup" ? "به دورما خوش اومدی" : "خوش برگشتی!"}</h2>
              <p>برای ورود به فضای اختصاصی تحصیلی خودت اقدام کن.</p>
            </div>

            <div className="quick-actions" style={{ marginBottom: 22 }}>
              <button
                type="button"
                onClick={() => {
                  setAuthMode("signup");
                  setAuthError("");
                  setAuthMessage("");
                }}
              >
                ثبت‌نام
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode("login");
                  setAuthError("");
                  setAuthMessage("");
                }}
              >
                ورود
              </button>
            </div>

            <form onSubmit={handleAuth} className="task-form">
              <label>ایمیل</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@email.com"
                required
                autoComplete="email"
              />

              <label>رمز عبور</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="رمز عبور"
                required
                minLength={6}
                autoComplete={authMode === "signup" ? "new-password" : "current-password"}
              />

              <button type="submit" disabled={authBusy}>
                {authBusy
                  ? "لطفاً صبر کن..."
                  : authMode === "signup"
                    ? "ساخت حساب کاربری"
                    : "ورود به حساب"}
              </button>
            </form>

            {authMessage && (
              <p style={{ color: "green", marginTop: 18 }}>{authMessage}</p>
            )}
            {authError && (
              <p style={{ color: "#d94865", marginTop: 18 }}>{authError}</p>
            )}

            <p style={{ textAlign: "center", marginTop: 24 }}>
              DORMA ✦ ساخته‌شده با عشق، برای رویاهای بزرگ
            </p>
          </div>
        </section>
      </main>
    );
  }

  if (profileLoading) {
    return (
      <main className="dorma" data-theme={theme}>
        <div className="panel" style={{ maxWidth: 500, margin: "100px auto", textAlign: "center" }}>
          در حال بارگذاری اطلاعات تحصیلی...
        </div>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="dorma" data-theme={theme} dir="rtl">
        <section
          className="content"
          style={{
            width: "100%",
            maxWidth: 700,
            margin: "auto",
            minHeight: "100vh",
            padding: 24,
          }}
        >
          <div className="panel" style={{ padding: 28 }}>
            <span className="eyebrow">WELCOME TO DORMA</span>
            <h2>بیا فضای درس خوندنت رو شخصی‌سازی کنیم ✦</h2>
            <p>این اطلاعات برای ساخت برنامه متناسب با شرایط تحصیلی تو استفاده می‌شن.</p>

            <form onSubmit={saveProfile} className="task-form">
              <label>نام و نام خانوادگی</label>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="نامت رو وارد کن"
                required
              />

              <label>رشته تحصیلی</label>
              <select
                value={field}
                onChange={(e) => {
                  setField(e.target.value);
                  setSelectedSubjects([]);
                }}
              >
                {Object.keys(subjectsByField).map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>

              <label>پایه تحصیلی</label>
              <select value={grade} onChange={(e) => setGrade(e.target.value)}>
                {["دهم", "یازدهم", "دوازدهم", "فارغ‌التحصیل"].map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>

              <label>مقطع و هدف تحصیلی</label>
              <select value={studyStage} onChange={(e) => setStudyStage(e.target.value)}>
                {["مدرسه", "کنکور", "امتحانات نهایی", "ترکیبی"].map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>

              <label>درس‌هایی که می‌خوای در برنامه‌ات باشن</label>
              <div className="subject-options" style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                {subjectsByField[field].map((subject) => (
                  <label key={subject} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <input
                      type="checkbox"
                      checked={selectedSubjects.includes(subject)}
                      onChange={() => toggleSubject(subject)}
                    />
                    {subject}
                  </label>
                ))}
              </div>

              <label>هدف روزانه مطالعه (ساعت)</label>
              <input
                type="number"
                min="0"
                max="24"
                value={dailyHours}
                onChange={(e) => setDailyHours(e.target.value)}
              />

              <label>دقیقه اضافه</label>
              <input
                type="number"
                min="0"
                max="59"
                value={dailyMinutes}
                onChange={(e) => setDailyMinutes(e.target.value)}
              />

              <label>هدف اصلی تو</label>
              <input
                value={dailyGoal}
                onChange={(e) => setDailyGoal(e.target.value)}
                placeholder="مثلاً آمادگی برای امتحانات"
              />

              <label>چه زمان‌هایی برای مطالعه در دسترس هستی؟</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
                {["صبح", "ظهر", "عصر", "شب"].map((time) => (
                  <label key={time} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <input
                      type="checkbox"
                      checked={availableTimes.includes(time)}
                      onChange={() => toggleAvailableTime(time)}
                    />
                    {time}
                  </label>
                ))}
              </div>

              {profileError && (
                <p style={{ color: "#d94865" }}>{profileError}</p>
              )}

              <button type="submit" disabled={savingProfile}>
                {savingProfile ? "در حال ذخیره..." : "ذخیره اطلاعات و ورود به داشبورد"}
              </button>
            </form>

            <button
              type="button"
              onClick={signOut}
              style={{ marginTop: 18 }}
            >
              خروج از حساب
            </button>
          </div>
        </section>
      </main>
    );
  }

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
          <span>فضای اختصاصی {profile.full_name || "دانش‌آموز"}</span>

          <div className="header-actions">
            <button
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label="تغییر تم"
            >
              <span className={`theme-option ${theme === "light" ? "active" : ""}`}>☀</span>
              <span className={`theme-option ${theme === "dark" ? "active" : ""}`}>☾</span>
            </button>
            <div className="avatar">{(profile.full_name || "D").charAt(0)}</div>
            <button onClick={signOut}>خروج</button>
          </div>
        </header>

        {active === "dashboard" && (
          <>
            <div className="welcome">
              <span className="eyebrow">WELCOME TO DORMA</span>
              <h2>{profile.full_name}، آینده‌ات رو <span>هوشمندانه</span> بساز.</h2>
              <p>
                {profile.field} · پایه {profile.grade} · {profile.study_stage}
              </p>
              <p>{profile.daily_goal}</p>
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
                <button onClick={addStudyTime}>+ ثبت ۳۰ دقیقه مطالعه</button>
                <button onClick={() => setTests((old) => old + 10)}>+ ثبت ۱۰ تست</button>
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
              این بخش برای تحلیل عملکرد، پیشنهاد برنامه و پاسخ به سؤال‌های درسی طراحی شده است.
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

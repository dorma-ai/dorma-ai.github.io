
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

const steps = [
  { title: "اطلاعات شخصی", subtitle: "اول با هم آشنا بشیم", icon: "✦" },
  { title: "مسیر تحصیلی", subtitle: "مسیر آموزشی خودت رو انتخاب کن", icon: "◇" },
  { title: "درس‌های تو", subtitle: "درس‌هایی که می‌خوای دنبال کنی", icon: "✧" },
  { title: "هدف و زمان", subtitle: "برنامه رو با سبک زندگی‌ات هماهنگ کنیم", icon: "♡" },
];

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

  const [step, setStep] = useState(0);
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
      if (error) setAuthError(error.message);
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
    setProfileError("");

    const loadProfile = async () => {
      const { data, error } = await supabase
        .from("student_profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (!activeEffect) return;

      if (error) {
        setProfileError("دریافت اطلاعات با خطا مواجه شد: " + error.message);
      } else if (data) {
        const saved = data as Profile;
        setProfile(saved);
        setFullName(saved.full_name ?? "");
        setField(saved.field ?? "تجربی");
        setGrade(saved.grade ?? "دوازدهم");
        setStudyStage(saved.study_stage ?? "کنکور");
        setSelectedSubjects(saved.selected_subjects ?? []);
        setDailyHours(String(saved.daily_study_hours ?? 0));
        setDailyMinutes(String(saved.daily_study_minutes ?? 0));
        setDailyGoal(saved.daily_goal ?? "");
        setAvailableTimes(saved.available_times ?? []);
        setTasks(
          (saved.selected_subjects ?? []).map((subject, index) => ({
            id: index + 1,
            subject,
            detail: "مطالعه و تمرین",
            duration: "۶۰ دقیقه",
            done: false,
          }))
        );
      } else {
        setProfile(null);
        setStep(0);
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

  const nextStep = () => {
    setProfileError("");

    if (step === 0 && !fullName.trim()) {
      setProfileError("لطفاً نامت رو وارد کن.");
      return;
    }

    if (step === 2 && selectedSubjects.length === 0) {
      setProfileError("حداقل یک درس انتخاب کن.");
      return;
    }

    if (step < 3) {
      setStep((old) => old + 1);
    }
  };

  const saveProfile = async () => {
    if (!user) return;

    if (selectedSubjects.length === 0) {
      setProfileError("حداقل یک درس انتخاب کن.");
      setStep(2);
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
          setAuthMessage("حسابت ساخته شد. حالا اطلاعات تحصیلی‌ات رو تکمیل کن.");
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

  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
    setTasks([]);
    setActive("dashboard");
    setEmail("");
    setPassword("");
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

  const toggleTask = (id: number) => {
    setTasks((old) =>
      old.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task
      )
    );
  };

  const addStudyTime = () => {
    setStudyMinutes((old) => {
      const total = old + 30;
      setStudyHours((hours) => hours + Math.floor(total / 60));
      return total % 60;
    });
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

  if (loading) {
    return (
      <main className="dorma" data-theme={theme} dir="rtl">
        <div className="onboarding-loading">در حال آماده‌سازی فضای DORMA...</div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="dorma" data-theme={theme} dir="rtl">
        <section className="auth-screen">
          <div className="auth-card">
            <div className="auth-brand">
              <div className="auth-logo">D.</div>
              <span>YOUR PERSONAL STUDY SPACE</span>
            </div>

            <div className="auth-heading">
              <span className="eyebrow">WELCOME TO DORMA</span>
              <h2>{authMode === "signup" ? "شروع یک مسیر تازه" : "دوباره به دورما خوش اومدی"}</h2>
              <p>فضای اختصاصی درس خوندنت منتظرته.</p>
            </div>

            <div className="auth-tabs">
              <button
                type="button"
                className={authMode === "signup" ? "active" : ""}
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
                className={authMode === "login" ? "active" : ""}
                onClick={() => {
                  setAuthMode("login");
                  setAuthError("");
                  setAuthMessage("");
                }}
              >
                ورود
              </button>
            </div>

            <form onSubmit={handleAuth} className="auth-form">
              <label>آدرس ایمیل</label>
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
                placeholder="حداقل ۶ کاراکتر"
                required
                minLength={6}
                autoComplete={authMode === "signup" ? "new-password" : "current-password"}
              />

              <button type="submit" disabled={authBusy} className="auth-submit">
                {authBusy ? "لطفاً صبر کن..." : authMode === "signup" ? "ساخت حساب کاربری" : "ورود به حساب"}
              </button>
            </form>

            {authMessage && <p className="success-message">{authMessage}</p>}
            {authError && <p className="error-message">{authError}</p>}

            <div className="auth-footer">DORMA ✦ ساخته‌شده برای رویاهای بزرگ</div>
          </div>
        </section>
      </main>
    );
  }

  if (profileLoading) {
    return (
      <main className="dorma" data-theme={theme} dir="rtl">
        <div className="onboarding-loading">در حال بارگذاری اطلاعات تحصیلی...</div>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="dorma" data-theme={theme} dir="rtl">
        <section className="onboarding-screen">
          <div className="onboarding-top">
            <div className="onboarding-brand">
              <span className="onboarding-brand-mark">D.</span>
              <span>DORMA</span>
            </div>
            <button className="onboarding-exit" onClick={signOut}>خروج از حساب</button>
          </div>

          <div className="onboarding-layout">
            <aside className="onboarding-aside">
              <span className="eyebrow">YOUR JOURNEY STARTS HERE</span>
              <h1>مسیر موفقیتت رو <span>از اینجا</span> بساز.</h1>
              <p>چند قدم کوتاه تا ساختن فضای اختصاصی مطالعه تو فاصله داریم.</p>

              <div className="onboarding-decoration">
                <span>✦</span>
                <div>
                  <strong>یک برنامه، مخصوص تو</strong>
                  <small>با توجه به هدف‌ها و زمان‌های خودت</small>
                </div>
              </div>

              <div className="onboarding-quote">
                «هر قدم کوچک، شروع یک اتفاق بزرگه.»
              </div>
            </aside>

            <div className="onboarding-card">
              <div className="wizard-header">
                <div>
                  <span className="eyebrow">PERSONALIZE YOUR SPACE</span>
                  <h2>{steps[step].title}</h2>
                  <p>{steps[step].subtitle}</p>
                </div>
                <div className="wizard-step-number">
                  <strong>0{step + 1}</strong>
                  <span>/ 04</span>
                </div>
              </div>

              <div className="wizard-progress">
                <div style={{ width: `${((step + 1) / 4) * 100}%` }} />
              </div>

              <div className="wizard-steps">
                {steps.map((item, index) => (
                  <div
                    key={item.title}
                    className={`wizard-step ${index === step ? "current" : ""} ${index < step ? "completed" : ""}`}
                  >
                    <span>{index < step ? "✓" : item.icon}</span>
                    <small>{item.title}</small>
                  </div>
                ))}
              </div>

              <div className="wizard-content">
                {step === 0 && (
                  <div className="wizard-section">
                    <div className="wizard-icon">✦</div>
                    <h3>دوست داریم با چه اسمی صدات کنیم؟</h3>
                    <p>نامت رو وارد کن تا فضای DORMA شخصی‌تر بشه.</p>
                    <label className="field-label">نام و نام خانوادگی</label>
                    <input
                      className="premium-input"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="مثلاً درسا احسانی"
                      autoFocus
                    />
                    <div className="wizard-hint">✧ اطلاعاتت فقط برای حساب خودت استفاده می‌شه.</div>
                  </div>
                )}

                {step === 1 && (
                  <div className="wizard-section">
                    <div className="wizard-icon">◇</div>
                    <h3>مسیر تحصیلی خودت رو انتخاب کن</h3>
                    <p>این اطلاعات کمک می‌کنه درس‌های متناسب با تو نمایش داده بشن.</p>

                    <label className="field-label">رشته تحصیلی</label>
                    <div className="choice-grid">
                      {Object.keys(subjectsByField).map((item) => (
                        <button
                          type="button"
                          key={item}
                          className={`choice-card ${field === item ? "chosen" : ""}`}
                          onClick={() => {
                            setField(item);
                            setSelectedSubjects([]);
                          }}
                        >
                          <span>{item === "تجربی" ? "⚗" : item === "ریاضی" ? "∑" : item === "انسانی" ? "✧" : item === "هنر" ? "◈" : "⌘"}</span>
                          <strong>{item}</strong>
                          <small>{field === item ? "انتخاب شده" : "انتخاب رشته"}</small>
                        </button>
                      ))}
                    </div>

                    <label className="field-label">پایه تحصیلی</label>
                    <div className="choice-row">
                      {["دهم", "یازدهم", "دوازدهم", "فارغ‌التحصیل"].map((item) => (
                        <button
                          type="button"
                          key={item}
                          className={`choice-chip ${grade === item ? "chosen" : ""}`}
                          onClick={() => setGrade(item)}
                        >
                          {item}
                        </button>
                      ))}
                    </div>

                    <label className="field-label">مقطع و هدف</label>
                    <div className="choice-row">
                      {["مدرسه", "کنکور", "امتحانات نهایی", "ترکیبی"].map((item) => (
                        <button
                          type="button"
                          key={item}
                          className={`choice-chip ${studyStage === item ? "chosen" : ""}`}
                          onClick={() => setStudyStage(item)}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="wizard-section">
                    <div className="wizard-icon">✧</div>
                    <h3>چه درس‌هایی رو دنبال می‌کنی؟</h3>
                    <p>می‌تونی چند درس رو هم‌زمان انتخاب کنی.</p>

                    <div className="subject-grid">
                      {subjectsByField[field].map((subject, index) => (
                        <button
                          type="button"
                          key={subject}
                          className={`subject-card ${selectedSubjects.includes(subject) ? "chosen" : ""}`}
                          onClick={() => toggleSubject(subject)}
                        >
                          <span className="subject-symbol">{["✦", "◇", "✧", "◈"][index % 4]}</span>
                          <strong>{subject}</strong>
                          <span className="subject-check">
                            {selectedSubjects.includes(subject) ? "✓" : "+"}
                          </span>
                        </button>
                      ))}
                    </div>

                    <div className="selection-count">
                      {selectedSubjects.length} درس انتخاب شده
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="wizard-section">
                    <div className="wizard-icon">♡</div>
                    <h3>برنامه ایده‌آلت چه شکلیه؟</h3>
                    <p>هدف و زمان‌های مطالعه‌ات رو مشخص کن.</p>

                    <label className="field-label">هدف مطالعه روزانه</label>
                    <div className="study-target">
                      <div>
                        <strong>ساعت</strong>
                        <input
                          type="number"
                          min="0"
                          max="24"
                          value={dailyHours}
                          onChange={(e) => setDailyHours(e.target.value)}
                        />
                      </div>
                      <span>:</span>
                      <div>
                        <strong>دقیقه</strong>
                        <input
                          type="number"
                          min="0"
                          max="59"
                          value={dailyMinutes}
                          onChange={(e) => setDailyMinutes(e.target.value)}
                        />
                      </div>
                    </div>

                    <label className="field-label">هدف اصلی تو</label>
                    <input
                      className="premium-input"
                      value={dailyGoal}
                      onChange={(e) => setDailyGoal(e.target.value)}
                      placeholder="مثلاً آمادگی برای کنکور"
                    />

                    <label className="field-label">چه زمان‌هایی در دسترس هستی؟</label>
                    <div className="time-grid">
                      {["صبح", "ظهر", "عصر", "شب"].map((time) => (
                        <button
                          type="button"
                          key={time}
                          className={`time-card ${availableTimes.includes(time) ? "chosen" : ""}`}
                          onClick={() => toggleAvailableTime(time)}
                        >
                          <span>{time === "صبح" ? "☀" : time === "ظهر" ? "◉" : time === "عصر" ? "☼" : "☾"}</span>
                          {time}
                          {availableTimes.includes(time) && <b>✓</b>}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {profileError && <p className="error-message">{profileError}</p>}

              <div className="wizard-actions">
                {step > 0 ? (
                  <button
                    type="button"
                    className="wizard-back"
                    onClick={() => {
                      setProfileError("");
                      setStep((old) => old - 1);
                    }}
                  >
                    مرحله قبل
                  </button>
                ) : (
                  <span />
                )}

                {step < 3 ? (
                  <button type="button" className="wizard-next" onClick={nextStep}>
                    ادامه
                    <span>←</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className="wizard-next"
                    disabled={savingProfile}
                    onClick={saveProfile}
                  >
                    {savingProfile ? "در حال ذخیره..." : "ساخت فضای اختصاصی من"}
                    <span>✦</span>
                  </button>
                )}
              </div>

              <div className="wizard-footer">
                DORMA ✦ قدم‌به‌قدم تا هدف‌های بزرگ
              </div>
            </div>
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
            <button className="theme-toggle" onClick={toggleTheme} aria-label="تغییر تم">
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
              <p>{profile.field} · پایه {profile.grade} · {profile.study_stage}</p>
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
                      <input type="checkbox" checked={task.done} onChange={() => toggleTask(task.id)} />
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
              <input value={newSubject} onChange={(e) => setNewSubject(e.target.value)} placeholder="نام درس" />
              <input value={newDetail} onChange={(e) => setNewDetail(e.target.value)} placeholder="توضیحات فعالیت" />
              <button onClick={addTask}>افزودن به برنامه +</button>
            </div>
            <div className="task-list">
              {tasks.map((task) => (
                <div className="task-item" key={task.id}>
                  <label className="task-check">
                    <input type="checkbox" checked={task.done} onChange={() => toggleTask(task.id)} />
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
            <p>این بخش برای تحلیل عملکرد، پیشنهاد برنامه و پاسخ به سؤال‌های درسی طراحی شده است.</p>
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

        <footer>DORMA ✦ ساخته‌شده با عشق، برای رویاهای بزرگ</footer>
      </section>
    </main>
  );
}

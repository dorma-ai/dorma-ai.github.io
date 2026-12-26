"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase/client";

type Task = {
  id: string;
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

function getToday() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function Home() {
  const [active, setActive] = useState("dashboard");
  const [theme, setTheme] = useState("light");

  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);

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
  const [dataError, setDataError] = useState("");

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [logoutBusy, setLogoutBusy] = useState(false);
  const [logoutError, setLogoutError] = useState("");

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
      setTasks([]);
      setStudyHours(0);
      setStudyMinutes(0);
      setTests(0);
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

  // دریافت برنامه و گزارش‌های ذخیره‌شده
  useEffect(() => {
    if (!user || !profile) return;

    let activeEffect = true;

    const loadStudyData = async () => {
      setDataLoading(true);
      setDataError("");

      const today = getToday();

      const [tasksResult, logsResult, testsResult] = await Promise.all([
        supabase
          .from("study_tasks")
          .select("*")
          .eq("user_id", user.id)
          .eq("task_date", today)
          .order("created_at", { ascending: true }),

        supabase
          .from("study_logs")
          .select("duration_minutes")
          .eq("user_id", user.id)
          .eq("study_date", today),

        supabase
          .from("study_tests")
          .select("total_questions")
          .eq("user_id", user.id)
          .eq("test_date", today),
      ]);

      if (!activeEffect) return;

      if (tasksResult.error || logsResult.error || testsResult.error) {
        setDataError("دریافت اطلاعات با خطا مواجه شد. صفحه را دوباره بارگذاری کن.");
        setDataLoading(false);
        return;
      }

      let savedTasks = tasksResult.data ?? [];

      // اگر هنوز برنامه‌ای وجود ندارد، درس‌های پروفایل به‌عنوان فعالیت اولیه ثبت می‌شوند.
      if (savedTasks.length === 0) {
        const initialTasks = (profile.selected_subjects ?? []).map((subject) => ({
          user_id: user.id,
          title: subject,
          subject,
          task_type: "study",
          description: "مطالعه و تمرین",
          duration_minutes: 60,
          task_date: today,
          status: "pending",
        }));

        if (initialTasks.length > 0) {
          const { data, error } = await supabase
            .from("study_tasks")
            .insert(initialTasks)
            .select("*");

          if (error) {
            setDataError("ساخت برنامه اولیه انجام نشد: " + error.message);
          } else {
            savedTasks = data ?? [];
          }
        }
      }

      setTasks(
        savedTasks.map((item: any) => ({
          id: item.id,
          subject: item.subject,
          detail: item.description ?? "مطالعه و تمرین",
          duration: `${item.duration_minutes ?? 60} دقیقه`,
          done: item.status === "completed",
        }))
      );

      const totalMinutes = (logsResult.data ?? []).reduce(
        (sum, item) => sum + (item.duration_minutes ?? 0),
        0
      );

      setStudyHours(Math.floor(totalMinutes / 60));
      setStudyMinutes(totalMinutes % 60);

      const totalTests = (testsResult.data ?? []).reduce(
        (sum, item) => sum + (item.total_questions ?? 0),
        0
      );

      setTests(totalTests);
      setDataLoading(false);
    };

    loadStudyData();

    return () => {
      activeEffect = false;
    };
  }, [user, profile]);

  useEffect(() => {
    if (!showLogoutConfirm) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !logoutBusy) {
        setShowLogoutConfirm(false);
        setLogoutError("");
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [showLogoutConfirm, logoutBusy]);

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

    if (step < 3) setStep((old) => old + 1);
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
    setLogoutBusy(true);
    setLogoutError("");

    const { error } = await supabase.auth.signOut();

    if (error) {
      setLogoutError("خروج انجام نشد. دوباره تلاش کن.");
      setLogoutBusy(false);
      return;
    }

    setProfile(null);
    setTasks([]);
    setActive("dashboard");
    setEmail("");
    setPassword("");
    setShowLogoutConfirm(false);
    setLogoutBusy(false);
  };

  // افزودن فعالیت و ذخیره مستقیم در دیتابیس
  const addTask = async () => {
    if (!user || !newSubject.trim()) return;

    setDataError("");

    const { data, error } = await supabase
      .from("study_tasks")
      .insert({
        user_id: user.id,
        title: newSubject.trim(),
        subject: newSubject.trim(),
        task_type: "study",
        description: newDetail.trim() || "مطالعه و تمرین",
        duration_minutes: 30,
        task_date: getToday(),
        status: "pending",
      })
      .select("*")
      .single();

    if (error) {
      setDataError("ذخیره فعالیت انجام نشد: " + error.message);
      return;
    }

    setTasks((old) => [
      ...old,
      {
        id: data.id,
        subject: data.subject,
        detail: data.description ?? "مطالعه و تمرین",
        duration: `${data.duration_minutes} دقیقه`,
        done: false,
      },
    ]);

    setNewSubject("");
    setNewDetail("");
  };

  // ذخیره وضعیت انجام فعالیت
  const toggleTask = async (id: string) => {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;

    const nextDone = !task.done;
    setDataError("");

    const { error } = await supabase
      .from("study_tasks")
      .update({
        status: nextDone ? "completed" : "pending",
        completed_at: nextDone ? new Date().toISOString() : null,
      })
      .eq("id", id)
      .eq("user_id", user?.id);

    if (error) {
      setDataError("تغییر وضعیت فعالیت ذخیره نشد: " + error.message);
      return;
    }

    setTasks((old) =>
      old.map((item) =>
        item.id === id ? { ...item, done: nextDone } : item
      )
    );
  };

  // ثبت ۳۰ دقیقه مطالعه در دیتابیس
  const addStudyTime = async () => {
    if (!user) return;

    setDataError("");

    const { error } = await supabase.from("study_logs").insert({
      user_id: user.id,
      subject: "مطالعه عمومی",
      duration_minutes: 30,
      study_date: getToday(),
      description: "ثبت سریع ۳۰ دقیقه مطالعه",
    });

    if (error) {
      setDataError("ثبت ساعت مطالعه انجام نشد: " + error.message);
      return;
    }

    const total = studyHours * 60 + studyMinutes + 30;
    setStudyHours(Math.floor(total / 60));
    setStudyMinutes(total % 60);
  };

  // ثبت ۱۰ تست در دیتابیس
  const addTests = async () => {
    if (!user) return;

    setDataError("");

    const { error } = await supabase.from("study_tests").insert({
      user_id: user.id,
      subject: "عمومی",
      test_title: "ثبت سریع ۱۰ تست",
      total_questions: 10,
      correct_answers: 0,
      wrong_answers: 0,
      unanswered: 10,
      test_date: getToday(),
    });

    if (error) {
      setDataError("ثبت تست انجام نشد: " + error.message);
      return;
    }

    setTests((old) => old + 10);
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
            <button className="onboarding-exit" onClick={() => setShowLogoutConfirm(true)}>
              خروج از حساب
            </button>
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
                    <h3>دوست داری با چه اسمی صدات کنیم؟</h3>
                    <p>نامت رو وارد کن تا فضای DORMA شخصی‌تر بشه.</p>
                    <label className="field-label">نام و نام خانوادگی</label>
                    <input
                      className="premium-input"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="مثلاً درما فرهمند"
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
                    ادامه <span>←</span>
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

        {showLogoutConfirm && (
          <div className="dorma-logout-overlay" onClick={() => !logoutBusy && setShowLogoutConfirm(false)}>
            <div className="dorma-logout-modal" dir="rtl" onClick={(e) => e.stopPropagation()}>
              <div className="dorma-logout-icon">↗</div>
              <span className="dorma-logout-eyebrow">DORMA ACCOUNT</span>
              <h3>می‌خوای خارج بشی؟</h3>
              <p>با خروج از حساب، برای ورود دوباره باید اطلاعات حسابت رو وارد کنی.</p>
              {logoutError && <p className="dorma-logout-error">{logoutError}</p>}
              <div className="dorma-logout-actions">
                <button type="button" className="dorma-logout-cancel" onClick={() => setShowLogoutConfirm(false)} disabled={logoutBusy}>
                  بی‌خیال
                </button>
                <button type="button" className="dorma-logout-confirm" onClick={signOut} disabled={logoutBusy}>
                  {logoutBusy ? "در حال خروج..." : "بله، خارج شو"}
                </button>
              </div>
            </div>
          </div>
        )}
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
            <button
              type="button"
              className="dorma-logout"
              onClick={() => {
                setLogoutError("");
                setShowLogoutConfirm(true);
              }}
              aria-label="خروج از حساب"
            >
              <span className="dorma-logout-arrow">↗</span>
              <span>خروج</span>
            </button>
          </div>
        </header>

        {dataError && <p className="error-message">{dataError}</p>}
        {dataLoading && <p className="wizard-hint">در حال دریافت برنامه و گزارش‌ها...</p>}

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
                {tasks.length === 0 && <p>هنوز فعالیتی برای امروز ثبت نشده.</p>}
              </div>
            </div>

            <div className="panel quick-panel">
              <span className="eyebrow">QUICK ACTIONS</span>
              <h3>ثبت عملکرد امروز</h3>
              <div className="quick-actions">
                <button onClick={addStudyTime}>+ ثبت ۳۰ دقیقه مطالعه</button>
                <button onClick={addTests}>+ ثبت ۱۰ تست</button>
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

      {showLogoutConfirm && (
        <div
          className="dorma-logout-overlay"
          onClick={() => {
            if (!logoutBusy) {
              setShowLogoutConfirm(false);
              setLogoutError("");
            }
          }}
        >
          <div className="dorma-logout-modal" dir="rtl" onClick={(e) => e.stopPropagation()}>
            <div className="dorma-logout-icon">↗</div>
            <span className="dorma-logout-eyebrow">DORMA ACCOUNT</span>
            <h3>می‌خوای خارج بشی؟</h3>
            <p>با خروج از حساب، برای ورود دوباره باید اطلاعات حسابت رو وارد کنی.</p>

            {logoutError && <p className="dorma-logout-error">{logoutError}</p>}

            <div className="dorma-logout-actions">
              <button
                type="button"
                className="dorma-logout-cancel"
                onClick={() => {
                  setShowLogoutConfirm(false);
                  setLogoutError("");
                }}
                disabled={logoutBusy}
              >
                بی‌خیال
              </button>
              <button
                type="button"
                className="dorma-logout-confirm"
                onClick={signOut}
                disabled={logoutBusy}
              >
                {logoutBusy ? "در حال خروج..." : "بله، خارج شو"}
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .dorma-logout {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 38px;
          padding: 0 15px;
          border-radius: 13px;
          border: 1px solid rgba(177, 143, 211, 0.28);
          background: linear-gradient(135deg, rgba(177, 143, 211, 0.15), rgba(255, 255, 255, 0.045));
          color: var(--text, #f5f0fc);
          font-family: inherit;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 4px 15px rgba(40, 20, 55, 0.08);
          transition: transform 180ms ease, background 180ms ease, border-color 180ms ease, box-shadow 180ms ease;
        }

        .dorma-logout:hover {
          transform: translateY(-2px);
          border-color: rgba(177, 143, 211, 0.58);
          background: linear-gradient(135deg, rgba(177, 143, 211, 0.25), rgba(255, 255, 255, 0.08));
          box-shadow: 0 7px 20px rgba(120, 80, 150, 0.16);
        }

        .dorma-logout:active {
          transform: scale(0.96);
        }

        .dorma-logout-arrow {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 21px;
          height: 21px;
          border-radius: 7px;
          background: rgba(177, 143, 211, 0.2);
          color: #c9a8e8;
          font-size: 15px;
          line-height: 1;
        }

        .dorma-logout-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: rgba(12, 8, 18, 0.62);
          backdrop-filter: blur(9px);
          -webkit-backdrop-filter: blur(9px);
          animation: dormaFadeIn 180ms ease both;
        }

        .dorma-logout-modal {
          width: min(100%, 360px);
          padding: 28px 24px 22px;
          border: 1px solid rgba(190, 157, 220, 0.24);
          border-radius: 25px;
          background: linear-gradient(145deg, #2a2034, #1b1625 75%);
          color: #f5f0fc;
          text-align: center;
          box-shadow: 0 24px 80px rgba(0, 0, 0, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.06);
          animation: dormaModalIn 220ms ease both;
        }

        .dorma-logout-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 54px;
          height: 54px;
          margin: 0 auto 17px;
          border: 1px solid rgba(199, 165, 226, 0.25);
          border-radius: 18px;
          background: rgba(183, 146, 211, 0.14);
          color: #d5b5ef;
          font-size: 25px;
        }

        .dorma-logout-eyebrow {
          color: #b99acb;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .dorma-logout-modal h3 {
          margin: 10px 0 9px;
          color: #fff;
          font-size: 19px;
          font-weight: 800;
        }

        .dorma-logout-modal > p {
          margin: 0 auto;
          max-width: 280px;
          color: #b9adbf;
          font-size: 12px;
          line-height: 2;
        }

        .dorma-logout-modal .dorma-logout-error {
          margin-top: 12px;
          color: #ff9dba;
          font-size: 11px;
        }

        .dorma-logout-actions {
          display: flex;
          gap: 10px;
          margin-top: 24px;
        }

        .dorma-logout-actions button {
          flex: 1;
          min-height: 43px;
          border-radius: 12px;
          font-family: inherit;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: transform 160ms ease, opacity 160ms ease;
        }

        .dorma-logout-actions button:active {
          transform: scale(0.97);
        }

        .dorma-logout-actions button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .dorma-logout-cancel {
          border: 1px solid rgba(210, 190, 225, 0.2);
          background: rgba(255, 255, 255, 0.055);
          color: #ded2e8;
        }

        .dorma-logout-confirm {
          border: 1px solid rgba(202, 166, 229, 0.35);
          background: linear-gradient(135deg, #b78bd2, #9167b5);
          color: #fff;
          box-shadow: 0 5px 17px rgba(157, 112, 190, 0.22);
        }

        @keyframes dormaFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes dormaModalIn {
          from { opacity: 0; transform: translateY(12px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        @media (max-width: 480px) {
          .dorma-logout {
            min-height: 34px;
            padding: 0 11px;
            gap: 6px;
            font-size: 11px;
          }

          .dorma-logout-arrow {
            width: 19px;
            height: 19px;
          }

          .dorma-logout-modal {
            padding: 25px 19px 20px;
          }
        }
      `}</style>
    </main>
  );
}

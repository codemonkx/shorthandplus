import React, { useState, useEffect, lazy, Suspense } from 'react';
import Lenis from 'lenis';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import CheckoutModal from './components/CheckoutModal';
import AdmissionModal from './components/AdmissionModal';
import FloatingContactDock from './components/FloatingContactDock';
import ProfileSettingsModal from './components/ProfileSettingsModal';
import LegalPolicyModal from './components/LegalPolicyModal';
import EditorialToast from './components/EditorialToast';
import EditorialConfirmModal from './components/EditorialConfirmModal';
import EditorialLoader from './components/EditorialLoader';
import NotFoundPage from './components/NotFoundPage';
import LandingPage from './views/LandingPage';
import { ScrollProgressBar } from './components/MotionPrimitives';
import { motion, AnimatePresence } from 'framer-motion';

// Lazy-loaded heavy views and exam engines for high-performance code splitting
const DictationRoom = lazy(() => import('./components/DictationRoom'));
const ExamEngine = lazy(() => import('./components/ExamEngine'));
const EvaluationResult = lazy(() => import('./components/EvaluationResult'));
const AudioDictationAssessment = lazy(() => import('./components/AudioDictationAssessment'));

import StenoTestsPage from './views/StenoTestsPage';
import TypingTestsPage from './views/TypingTestsPage';
import ResultsHistoryPage from './views/ResultsHistoryPage';
import PricingPassesView from './views/PricingPassesView';
import AboutAcademyView from './views/AboutAcademyView';
import AdminPortalView from './views/AdminPortalView';
import CoursesPage from './views/CoursesPage';
import ClassesPage from './views/ClassesPage';
import OnlineClassView from './views/OnlineClassView';

const LoadingFallback = () => <EditorialLoader />;

import { INITIAL_USER, STENO_TESTS, TYPING_TESTS, ONLINE_CLASSES_DATA, INITIAL_ACADEMY_COURSES } from './data/mockData';
import api from './services/api';
import { evaluateTranscription } from './utils/diffEvaluation';
import './App.css';
import './landing-redesign.css';

const tabToPath = (tab) => {
  if (!tab || tab === 'landing') return '/';
  if (tab === 'tests' || tab === 'steno-vault') return '/tests';
  if (tab === 'typing-studio') return '/typing';
  if (tab === 'online-classes' || tab === 'dashboard') return '/online-classes';
  return `/${tab}`;
};

const pathToTab = (pathname) => {
  const clean = (pathname || '').replace(/^\/+|\/+$/g, '').toLowerCase();
  if (!clean || clean === 'landing') return 'landing';
  if (clean === 'tests' || clean === 'dictation' || clean === 'steno-vault' || clean === 'vault') return 'tests';
  if (clean === 'typing' || clean === 'typing-studio') return 'typing-studio';
  if (clean === 'dashboard' || clean === 'leaderboard' || clean === 'bulletin') return 'online-classes';
  if (clean === 'online-class' || clean === 'online-classes') return 'online-classes';
  if (clean === 'scorecards') return 'results';
  if (clean === 'subscription') return 'pricing';
  const validTabs = [
    'courses', 
    'classes', 
    'online-classes',
    'about', 
    'admin', 
    'tests',
    'steno-vault', 
    'typing-studio', 
    'results', 
    'pricing'
  ];
  return validTabs.includes(clean) ? clean : 'not-found';
};

export default function App() {
  // Initialize tab from current window URL path or fallback to landing
  const [currentTab, _setCurrentTab] = useState(() => {
    return pathToTab(window.location.pathname);
  });
  const [returnTab, setReturnTab] = useState('landing');
  const [user, setUser] = useState(() => {
    try {
      const isExplicitlyLoggedOut = localStorage.getItem('shorthand_user_logged_out');
      if (isExplicitlyLoggedOut === 'true') return null;
      const saved = localStorage.getItem('shorthand_current_user');
      if (saved) return JSON.parse(saved);
      // In development, fallback to INITIAL_USER for developer convenience; in production default to guest (null)
      return import.meta.env.DEV ? INITIAL_USER : null;
    } catch {
      return import.meta.env.DEV ? INITIAL_USER : null;
    }
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState('student'); // 'student' | 'admin' | 'register'
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState('plan-1mo');
  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const [legalModalTab, setLegalModalTab] = useState('terms');
  const [admissionModalOpen, setAdmissionModalOpen] = useState(false);

  const handleOpenLegal = (tab = 'terms') => {
    setLegalModalTab(tab);
    setLegalModalOpen(true);
  };

  // Set TryHackMe Cyber Dark Theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'tryhackme');
  }, []);

  // Butter-smooth inertia scrolling across all pages
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
      prevent: (node) => Boolean(
        node.closest?.(
          '.checkout-modal-wrapper, .auth-modal-card, .modal-content, .legal-modal-content, .admission-modal-card, [data-lenis-prevent]'
        )
      )
    });

    let rafId = 0;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  // Synchronize state with real backend on load
  useEffect(() => {
    const isExplicitlyLoggedOut = localStorage.getItem('shorthand_user_logged_out');
    if (isExplicitlyLoggedOut === 'true') {
      setUser(null);
    } else {
      api.auth.getMe().then((res) => {
        if (res?.user) {
          setUser(res.user);
          try {
            localStorage.setItem('shorthand_current_user', JSON.stringify(res.user));
          } catch {}
          if (res.user.role === 'admin') {
            api.admin.getTransactions().then((tRes) => {
              if (Array.isArray(tRes?.transactions)) setTransactions(tRes.transactions);
            }).catch(() => {});
          }
        }
      }).catch(() => {});
    }

    const syncLiveClasses = () => {
      api.classes.getLive().then((res) => {
        if (Array.isArray(res?.classes)) setOnlineClasses(res.classes);
      }).catch(() => {});
    };

    syncLiveClasses();
    const liveSyncTimer = setInterval(syncLiveClasses, 30000);

    api.courses.getAll().then((res) => {
      if (Array.isArray(res?.courses)) setAcademyCourses(res.courses);
    }).catch(() => {});

    api.tests.getAll('steno').then((res) => {
      if (Array.isArray(res?.tests)) setStenoTests(res.tests);
    }).catch(() => {});

    api.tests.getAll('typing').then((res) => {
      if (Array.isArray(res?.tests)) setTypingTests(res.tests);
    }).catch(() => {});

    return () => clearInterval(liveSyncTimer);
  }, []);

  // Centralized Live Online Classes State
  const [onlineClasses, setOnlineClasses] = useState(() => {
    try {
      const saved = localStorage.getItem('shorthand_online_classes');
      if (saved) {
        let parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((c) => ({
            ...c,
            instructor: (!c.instructor || c.instructor.includes('Gagan')) ? 'Shadab Sir' : c.instructor,
            instructorRole: (!c.instructorRole || c.instructorRole.includes('18+')) ? 'Faculty Director • 12 Years Experience' : c.instructorRole
          }));
        }
      }
    } catch (e) {
      console.warn('Failed to parse online classes from localStorage', e);
    }
    return ONLINE_CLASSES_DATA;
  });

  const [selectedOnlineClassId, setSelectedOnlineClassId] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem('shorthand_online_classes', JSON.stringify(onlineClasses));
    } catch (e) {
      console.warn('Failed to save online classes to localStorage', e);
    }
  }, [onlineClasses]);

  const handleCreateOnlineClass = async (newClass) => {
    try {
      const res = await api.classes.scheduleLive(newClass);
      if (res?.class) {
        setOnlineClasses((prev) => [res.class, ...prev]);
        return res.class;
      }
    } catch (e) {
      console.warn('Backend API scheduleLive error, falling back locally', e);
    }
    setOnlineClasses((prev) => [newClass, ...prev]);
    return newClass;
  };

  const handleToggleLiveOnlineClass = async (classId) => {
    try {
      const res = await api.classes.toggleLive(classId);
      setOnlineClasses((prev) => prev.map((c) => {
        if (c.id === classId) {
          const nextLive = res?.isLive !== undefined ? res.isLive : !c.isLive;
          return {
            ...c,
            isLive: nextLive,
            tag: nextLive ? 'GOOGLE MEET LIVE CALL ACTIVE' : "TODAY'S REPLAY & ARCHIVE",
            badgeClass: nextLive ? 'badge-live' : 'badge-replay'
          };
        }
        return c;
      }));
    } catch (e) {
      console.warn('Backend API toggleLive error, falling back locally', e);
      setOnlineClasses((prev) => prev.map((c) => {
        if (c.id === classId) {
          const nextLive = !c.isLive;
          return {
            ...c,
            isLive: nextLive,
            tag: nextLive ? 'GOOGLE MEET LIVE CALL ACTIVE' : "TODAY'S REPLAY & ARCHIVE",
            badgeClass: nextLive ? 'badge-live' : 'badge-replay'
          };
        }
        return c;
      }));
    }
  };

  const handleDeleteOnlineClass = async (classId) => {
    try {
      await api.classes.deleteLive(classId);
    } catch (e) {
      console.warn('Backend API deleteLive error, falling back locally', e);
    }
    setOnlineClasses((prev) => prev.filter((c) => c.id !== classId));
  };

  const handleUpdateOnlineClass = async (updatedClass) => {
    try {
      const res = await api.classes.updateLive(updatedClass.id, updatedClass);
      if (res?.class) {
        setOnlineClasses((prev) => prev.map((c) => (c.id === updatedClass.id ? res.class : c)));
        return res.class;
      }
    } catch (e) {
      console.warn('Backend API updateLive error, falling back locally', e);
    }
    setOnlineClasses((prev) => prev.map((c) => (c.id === updatedClass.id ? updatedClass : c)));
    return updatedClass;
  };

  const handleStartOnlineClass = async (classId) => {
    try {
      const res = await api.classes.startLive(classId);
      if (res?.class) {
        setOnlineClasses((prev) => prev.map((c) => (c.id === classId ? res.class : c)));
        return res;
      }
    } catch (e) {
      console.warn('Backend API startLive error, updating locally', e);
    }
    setOnlineClasses((prev) => prev.map((c) => (c.id === classId ? {
      ...c,
      status: 'live',
      isLive: true,
      tag: '🔴 GOOGLE MEET LIVE CALL ACTIVE',
      badgeClass: 'badge-live'
    } : c)));
    return { success: true };
  };

  const handleCompleteOnlineClass = async (classId) => {
    try {
      const res = await api.classes.completeLive(classId);
      if (res?.class) {
        setOnlineClasses((prev) => prev.map((c) => (c.id === classId ? res.class : c)));
        return res;
      }
    } catch (e) {
      console.warn('Backend API completeLive error, updating locally', e);
    }
    setOnlineClasses((prev) => prev.map((c) => (c.id === classId ? {
      ...c,
      status: 'completed',
      isLive: false,
      tag: 'COMPLETED',
      badgeClass: 'badge-completed'
    } : c)));
    return { success: true };
  };

  const handleCancelOnlineClass = async (classId, reason) => {
    try {
      const res = await api.classes.cancelLive(classId, reason);
      if (res?.class) {
        setOnlineClasses((prev) => prev.map((c) => (c.id === classId ? res.class : c)));
        return res;
      }
    } catch (e) {
      console.warn('Backend API cancelLive error, updating locally', e);
    }
    setOnlineClasses((prev) => prev.map((c) => (c.id === classId ? {
      ...c,
      status: 'cancelled',
      isLive: false,
      cancelledReason: reason || 'Cancelled by teacher',
      tag: 'CANCELLED',
      badgeClass: 'badge-cancelled'
    } : c)));
    return { success: true };
  };

  // Centralized Audio Dictations (Steno Tests) State
  const [stenoTests, setStenoTests] = useState(() => {
    try {
      const saved = localStorage.getItem('shorthand_steno_tests');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Failed to parse steno tests from localStorage', e);
    }
    return STENO_TESTS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('shorthand_steno_tests', JSON.stringify(stenoTests));
    } catch (e) {
      console.warn('Failed to save steno tests to localStorage', e);
    }
  }, [stenoTests]);

  const handleAddStenoTest = (newTest) => {
    setStenoTests((prev) => [newTest, ...prev]);
  };

  const handleUpdateStenoTest = (id, updatedFields) => {
    setStenoTests((prev) => prev.map((t) => t.id === id ? { ...t, ...updatedFields } : t));
  };

  const handleDeleteStenoTest = (id) => {
    setStenoTests((prev) => prev.filter((t) => t.id !== id));
  };

  // Centralized Text Typing Tests State
  const [typingTests, setTypingTests] = useState(() => {
    try {
      const saved = localStorage.getItem('shorthand_typing_tests');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Failed to parse typing tests from localStorage', e);
    }
    return TYPING_TESTS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('shorthand_typing_tests', JSON.stringify(typingTests));
    } catch (e) {
      console.warn('Failed to save typing tests to localStorage', e);
    }
  }, [typingTests]);

  const handleAddTypingTest = (newExercise) => {
    setTypingTests((prev) => [newExercise, ...prev]);
  };

  const handleDeleteTypingTest = (id) => {
    setTypingTests((prev) => prev.filter((t) => t.id !== id));
  };

  // Centralized Monthly Transactions & Payment Ledger State (real DB rows only)
  const [transactions, setTransactions] = useState([]);

  const handleAddTransaction = (newTxn) => {
    setTransactions((prev) => [newTxn, ...prev]);
  };

  // Centralized Academy Courses State (Dynamic Catalog)
  const [academyCourses, setAcademyCourses] = useState(() => {
    try {
      const saved = localStorage.getItem('shorthand_academy_courses');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Failed to parse academy courses from localStorage', e);
    }
    return INITIAL_ACADEMY_COURSES;
  });

  useEffect(() => {
    try {
      localStorage.setItem('shorthand_academy_courses', JSON.stringify(academyCourses));
    } catch (e) {
      console.warn('Failed to save academy courses to localStorage', e);
    }
  }, [academyCourses]);

  const handleAddCourse = (newCourse) => {
    setAcademyCourses((prev) => [newCourse, ...prev]);
  };

  const handleUpdateCourse = (updatedCourse) => {
    setAcademyCourses((prev) => prev.map((c) => (c.id === updatedCourse.id ? updatedCourse : c)));
  };

  const handleDeleteCourse = (courseId) => {
    setAcademyCourses((prev) => prev.filter((c) => c.id !== courseId));
  };

  const handleOpenAuth = (tab = 'student') => {
    setAuthModalTab(tab);
    setAuthModalOpen(true);
  };

  // Exam flow states: null | 'dictation' | 'exam' | 'evaluation'
  const [examStage, setExamStage] = useState(null);
  const [currentTest, setCurrentTest] = useState(stenoTests[0] || STENO_TESTS[0]);
  const [latestSubmission, setLatestSubmission] = useState(null);

  // Sync tab changes with browser URL and browser history (HTML5 History API)
  const setCurrentTab = (newTab, replace = false) => {
    const normalizedTab = newTab === 'dashboard' ? 'online-classes' : newTab;
    _setCurrentTab(normalizedTab);
    const targetPath = tabToPath(normalizedTab);
    if (window.location.pathname !== targetPath) {
      if (replace) {
        window.history.replaceState({ tab: normalizedTab }, '', targetPath);
      } else {
        window.history.pushState({ tab: normalizedTab }, '', targetPath);
      }
    }
  };

  // Listen for browser Back and Forward navigation buttons (popstate)
  useEffect(() => {
    // Normalize initial history state and redirect aliases (e.g. /dashboard -> /online-classes)
    if (currentTab !== 'not-found') {
      const targetInitialPath = tabToPath(currentTab);
      if (!window.history.state || window.location.pathname !== targetInitialPath) {
        window.history.replaceState({ tab: currentTab }, '', targetInitialPath);
      }
    }

    const handlePopState = (event) => {
      if (event.state && event.state.tab) {
        _setCurrentTab(event.state.tab === 'dashboard' ? 'online-classes' : event.state.tab);
      } else {
        _setCurrentTab(pathToTab(window.location.pathname));
      }
      setExamStage(null);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Centralized Login Success Handler
  const handleLoginSuccess = (u) => {
    try {
      localStorage.removeItem('shorthand_user_logged_out');
      if (u) {
        localStorage.setItem('shorthand_current_user', JSON.stringify(u));
      }
    } catch {}
    setUser(u);
    setCurrentTab(u?.role === 'admin' ? 'admin' : 'online-classes');
    setAuthModalOpen(false);
    api.classes.getLive().then((res) => {
      if (Array.isArray(res?.classes)) setOnlineClasses(res.classes);
    }).catch(() => {});
  };

  // Centralized Logout Handler: Always clears session and redirects to Homepage (landing) from ANY page
  const handleLogout = () => {
    try {
      localStorage.setItem('shorthand_user_logged_out', 'true');
      localStorage.removeItem('shorthand_current_user');
      sessionStorage.removeItem('shorthand_admin_authenticated');
      api.auth.logout();
    } catch (e) {
      console.warn('Logout API error', e);
    }
    setUser(null);
    setCurrentTab('landing');
    setSidebarOpen(false);
    setExamStage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hasActivePass = Boolean(
    user?.role === 'admin' ||
    (user?.subscription?.status === 'Active' && (user?.subscription?.daysRemaining > 0 || user?.subscription?.isPaid))
  );

  useEffect(() => {
    api.tests.getAll('steno').then((res) => {
      if (Array.isArray(res?.tests)) setStenoTests(res.tests);
    }).catch(() => {});

    api.tests.getAll('typing').then((res) => {
      if (Array.isArray(res?.tests)) setTypingTests(res.tests);
    }).catch(() => {});
  }, [user?.id, hasActivePass]);

  const checkAccessPermission = () => {
    if (!user) {
      handleOpenAuth('student');
      return false;
    }
    if (user.role === 'admin') return true;
    const isSubActive = user.subscription?.status === 'Active' && (user.subscription?.daysRemaining > 0 || user.subscription?.isPaid);
    if (!isSubActive) {
      setSelectedPlanId('plan-1mo');
      setCheckoutModalOpen(true);
      return false;
    }
    return true;
  };

  const handleStartStenoTest = (testId) => {
    if (!checkAccessPermission()) return;
    setReturnTab(currentTab);
    const target = stenoTests.find((t) => t.id === testId) || stenoTests[0] || STENO_TESTS[0];
    setCurrentTest({
      ...target,
      testType: 'steno',
      isSteno: true
    });
    setExamStage('dictation');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartTypingTest = (typingExercise) => {
    if (!checkAccessPermission()) return;
    setReturnTab(currentTab);
    const target = typingTests.find((t) => t.id === typingExercise.id) || typingExercise;
    const adapted = {
      id: target.id,
      title: target.name || target.title,
      category: 'Typing Speed Studio',
      speed: 'Standard',
      language: target.language || 'English',
      duration: target.time || target.duration || '10 Mins',
      totalWords: target.words || target.totalWords || 350,
      passageText: target.passageText || target.passage_text || `Judicial examination rules mandate strict accuracy and rhythmic cadence. Typing proficiency in both English and Hindi requires steady key transitions without looking at keyboard layout. Practice diligently to maintain high words-per-minute standards.`,
      testType: 'typing',
      isSteno: false
    };
    setCurrentTest(adapted);
    setExamStage('exam');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProceedToTyping = () => {
    setExamStage('exam');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitExam = async (submission) => {
    setLatestSubmission(submission);
    setExamStage('evaluation');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Submit candidate examination result to database
    try {
      // Use official LCS evaluation engine for precise word alignment
      const evalMetrics = evaluateTranscription(
        submission.test.passageText || '',
        submission.typedText || '',
        submission.timeTakenSecs || 300
      );

      await api.tests.submitResult({
        testId: submission.test.id,
        testTitle: submission.test.title,
        testType: submission.test.type || 'steno',
        speedWpm: evalMetrics.netWpm,
        accuracyPct: evalMetrics.accuracy,
        totalWords: evalMetrics.totalMasterWords,
        typedWords: evalMetrics.totalTypedWords,
        fullMistakes: evalMetrics.fullMistakes,
        halfMistakes: evalMetrics.halfMistakes,
        effectiveErrors: evalMetrics.effectiveErrors,
        qualificationStatus: evalMetrics.qualificationStatus,
        timeTakenSecs: submission.timeTakenSecs,
        backspaceCount: submission.backspaceCount,
        tabSwitchWarnings: submission.tabSwitchWarnings
      });
    } catch (e) {
      console.warn('Exam submission recorded locally:', e);
    }
  };

  const handleRetakeExam = () => {
    setExamStage('dictation');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExitExam = (toDashboard = false) => {
    setExamStage(null);
    if (toDashboard) {
      setCurrentTab('online-classes');
    } else {
      setCurrentTab(returnTab || 'tests');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewResult = (testId) => {
    const target = stenoTests.find((t) => t.id === testId) || stenoTests[0] || STENO_TESTS[0];
    setLatestSubmission({
      test: target,
      typedText: target.passageText.slice(0, 380) + " election expenditure was opposed in state assemblies by parliament.",
      timeTakenSecs: 340,
      backspaceCount: 18,
      tabSwitchWarnings: 0
    });
    setExamStage('evaluation');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCheckoutWithPlan = (planId) => {
    if (planId) setSelectedPlanId(planId);
    setCheckoutModalOpen(true);
  };

  const handleActivatePlan = (plan, paymentDetails) => {
    const isMonthly = (plan.duration && plan.duration.toLowerCase().includes('month')) || plan.id === 'plan-1mo' || plan.id === 'course-court' || plan.id === 'course-ssc';
    
    // Create and append transaction record to centralized transactions state
    const newTxn = {
      id: paymentDetails?.txnId || `TXN-${Math.floor(10000 + Math.random() * 90000)}`,
      student: user?.name || "Shadab Khan",
      rollNo: user?.rollNo || "SP-2026-084",
      plan: plan.name,
      amount: plan.price,
      mode: paymentDetails?.method || "UPI (Instant)",
      date: "Today, " + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      billingCycle: isMonthly ? "Monthly Subscription" : plan.duration,
      status: "Auto-Verified"
    };
    handleAddTransaction(newTxn);

    const nextBilling = new Date();
    nextBilling.setMonth(nextBilling.getMonth() + 1);

    setUser((prev) => {
      const updatedUser = {
        ...(prev || INITIAL_USER),
        subscription: {
          plan: plan.name,
          status: 'Active',
          isMonthlySubscription: isMonthly,
          monthlyAmount: `₹${plan.price} / Month`,
          nextBillingDate: nextBilling.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          daysRemaining: plan.duration && plan.duration.includes('12') ? 365 : plan.duration && plan.duration.includes('6') ? 180 : 30,
          isPaid: true
        }
      };
      try {
        localStorage.setItem('shorthand_current_user', JSON.stringify(updatedUser));
      } catch {}
      return updatedUser;
    });
    api.auth.getMe().then((meRes) => {
      if (meRes?.user) {
        setUser(meRes.user);
        try {
          localStorage.setItem('shorthand_current_user', JSON.stringify(meRes.user));
        } catch {}
      }
    }).catch(() => {});
    api.classes.getLive().then((res) => {
      if (Array.isArray(res?.classes)) setOnlineClasses(res.classes);
    }).catch(() => {});
  };

  const renderAppMode = () => {
  // Full-Screen Exam Modes
  if (examStage === 'dictation') {
    return (
      <div className="exam-fullscreen-wrapper">
        <Suspense fallback={<LoadingFallback />}>
          <AudioDictationAssessment
            test={currentTest}
            user={user}
            onBackToVault={() => handleExitExam(false)}
            onViewHistory={() => {
              handleExitExam(false);
              setCurrentTab('results');
            }}
          />
        </Suspense>
      </div>
    );
  }

  if (examStage === 'exam') {
    return (
      <div className="exam-fullscreen-wrapper">
        <Suspense fallback={<LoadingFallback />}>
          <ExamEngine
            test={currentTest}
            onSubmitExam={handleSubmitExam}
            onCancel={handleExitExam}
          />
        </Suspense>
      </div>
    );
  }

  if (examStage === 'evaluation') {
    return (
      <div className="corporate-app-shell">
        <Sidebar
          currentTab={currentTab}
          setCurrentTab={setCurrentTab}
          user={user}
          onOpenCheckout={() => handleOpenCheckoutWithPlan()}
          onStartQuickTest={() => handleStartStenoTest(stenoTests[0]?.id || 534)}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onLogout={handleLogout}
        />
        <div className="saas-main-viewport" style={{ backgroundColor: '#FBF8F3' }}>
          <TopBar
            currentTab={currentTab}
            setCurrentTab={setCurrentTab}
            user={user}
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            onOpenCheckout={() => handleOpenCheckoutWithPlan()}
            onOpenAuth={() => handleOpenAuth('student')}
            onLogout={handleLogout}
          />
          <main className="saas-content-area" style={{ backgroundColor: '#FBF8F3' }}>
            <Suspense fallback={<LoadingFallback />}>
              <EvaluationResult
                submission={latestSubmission}
                user={user}
                onRetake={handleRetakeExam}
                onBackToDashboard={() => handleExitExam(true)}
                onBackToTests={() => handleExitExam(false)}
              />
            </Suspense>
          </main>
        </div>
      </div>
    );
  }

  // MODE A: Full Public Marketing Website (Home, Courses, Classes, About)
  const publicTabs = ['landing', 'courses', 'classes', 'about'];
  if (publicTabs.includes(currentTab)) {
    return (
      <div className="public-website-shell">
        <ScrollProgressBar />
        <Navbar
          currentTab={currentTab}
          setCurrentTab={setCurrentTab}
          user={user}
          onOpenCheckout={() => handleOpenCheckoutWithPlan()}
          onLogout={handleLogout}
          onOpenAuth={handleOpenAuth}
          onOpenAdmission={() => setAdmissionModalOpen(true)}
        />
        <main className="public-main-content">
          <Suspense fallback={<LoadingFallback />}>
            <AnimatePresence mode="wait">
              <motion.div
                key={currentTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                {currentTab === 'landing' && (
                  <LandingPage
                    onStartFullTest={handleStartStenoTest}
                    onOpenAuth={() => handleOpenAuth('student')}
                    onLoginSuccess={handleLoginSuccess}
                    onOpenCheckout={() => handleOpenCheckoutWithPlan()}
                    onSelectPlan={handleOpenCheckoutWithPlan}
                    onOpenAdmission={() => setAdmissionModalOpen(true)}
                    setCurrentTab={setCurrentTab}
                  />
                )}

                {currentTab === 'courses' && (
                  <CoursesPage
                    courses={academyCourses}
                    onSelectPlan={handleOpenCheckoutWithPlan}
                    onOpenCheckout={(plan) => handleOpenCheckoutWithPlan(plan)}
                    onOpenAdmission={() => setAdmissionModalOpen(true)}
                    setCurrentTab={setCurrentTab}
                  />
                )}

                {currentTab === 'classes' && (
                  <ClassesPage
                    user={user}
                    onOpenCheckout={() => handleOpenCheckoutWithPlan()}
                    setCurrentTab={setCurrentTab}
                    onlineClasses={onlineClasses}
                    onSelectClass={(classId) => {
                      setSelectedOnlineClassId(classId);
                      setCurrentTab('online-classes');
                    }}
                  />
                )}

                {currentTab === 'about' && (
                  <AboutAcademyView
                    onOpenCheckout={() => handleOpenCheckoutWithPlan()}
                    onOpenAdmission={() => setAdmissionModalOpen(true)}
                    setCurrentTab={setCurrentTab}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </Suspense>
        </main>
        <Footer 
          onOpenCheckout={() => handleOpenCheckoutWithPlan()}
          setCurrentTab={setCurrentTab}
          onOpenLegal={handleOpenLegal}
        />

        <AuthModal
          isOpen={authModalOpen}
          initialTab={authModalTab}
          onClose={() => setAuthModalOpen(false)}
          onLoginSuccess={handleLoginSuccess}
        />
        <AdmissionModal
          isOpen={admissionModalOpen}
          onClose={() => setAdmissionModalOpen(false)}
          onOpenCheckout={handleOpenCheckoutWithPlan}
        />
        <CheckoutModal
          isOpen={checkoutModalOpen}
          onClose={() => setCheckoutModalOpen(false)}
          selectedPlanId={selectedPlanId}
          onActivatePlan={handleActivatePlan}
          user={user}
          onOpenLegal={handleOpenLegal}
        />
        <ProfileSettingsModal
          isOpen={profileModalOpen}
          onClose={() => setProfileModalOpen(false)}
          user={user}
          onUpdateUser={(updated) => {
            setUser(updated);
            try {
              localStorage.setItem('shorthand_current_user', JSON.stringify(updated));
            } catch {}
          }}
          onOpenCheckout={handleOpenCheckoutWithPlan}
        />
        <LegalPolicyModal
          isOpen={legalModalOpen}
          initialTab={legalModalTab}
          onClose={() => setLegalModalOpen(false)}
        />
        <FloatingContactDock 
          onOpenAdmission={() => setAdmissionModalOpen(true)} 
        />
      </div>
    );
  }

  // MODE C: Director & Institute Administration Console
  if (currentTab === 'admin') {
    if (user && user.role !== 'admin') {
      return (
        <div
          style={{
            minHeight: '100vh',
            backgroundColor: '#FBF8F3',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            boxSizing: 'border-box',
            fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '440px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #EAE4DC',
              borderRadius: '16px',
              padding: '32px',
              textAlign: 'center',
              boxShadow: '0 4px 20px rgba(35, 20, 24, 0.04)'
            }}
          >
            <span
              className="font-mono"
              style={{
                display: 'inline-block',
                backgroundColor: '#FCEEEE',
                color: '#991B1B',
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.05em',
                padding: '4px 12px',
                borderRadius: '9999px',
                marginBottom: '14px'
              }}
            >
              RESTRICTED • DIRECTOR CONSOLE
            </span>
            <h1 style={{ fontSize: '21px', fontWeight: 700, color: '#231418', margin: '0 0 8px 0' }}>
              Director Access Required
            </h1>
            <p style={{ fontSize: '13.5px', color: '#7A675E', lineHeight: 1.55, margin: '0 0 22px 0' }}>
              This console is restricted to faculty and institute administrators. Return to your active Candidate Portal to continue practicing.
            </p>
            <button
              type="button"
              onClick={() => setCurrentTab('online-classes')}
              style={{
                backgroundColor: '#231418',
                color: '#FAF6F0',
                border: 'none',
                borderRadius: '10px',
                padding: '10px 20px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Return to Candidate Portal
            </button>
          </div>
        </div>
      );
    }

    return (
      <Suspense fallback={<LoadingFallback />}>
        <AdminPortalView 
          user={user}
          setCurrentTab={setCurrentTab}
          onLogout={handleLogout}
          onLoginSuccess={handleLoginSuccess}
          onStartTest={handleStartStenoTest}
          onStartTypingTest={handleStartTypingTest}
          onlineClasses={onlineClasses}
          onCreateOnlineClass={handleCreateOnlineClass}
          onToggleLiveOnlineClass={handleToggleLiveOnlineClass}
          onStartOnlineClass={handleStartOnlineClass}
          onCompleteOnlineClass={handleCompleteOnlineClass}
          onCancelOnlineClass={handleCancelOnlineClass}
          onDeleteOnlineClass={handleDeleteOnlineClass}
          onUpdateOnlineClass={handleUpdateOnlineClass}
          onJoinClassAsAdmin={(classId) => {
            setSelectedOnlineClassId(classId);
            setCurrentTab('online-classes');
          }}
          stenoTests={stenoTests}
          onAddStenoTest={handleAddStenoTest}
          onUpdateStenoTest={handleUpdateStenoTest}
          onDeleteStenoTest={handleDeleteStenoTest}
          typingTests={typingTests}
          onAddTypingTest={handleAddTypingTest}
          onDeleteTypingTest={handleDeleteTypingTest}
          transactions={transactions}
          courses={academyCourses}
          onAddCourse={handleAddCourse}
          onUpdateCourse={handleUpdateCourse}
          onDeleteCourse={handleDeleteCourse}
        />
      </Suspense>
    );
  }

  // 404 Route Not Found
  if (currentTab === 'not-found') {
    return (
      <NotFoundPage
        user={user}
        onGoBack={() => {
          if (window.history.length > 1) {
            window.history.back();
          } else {
            setCurrentTab(user ? 'online-classes' : 'landing', true);
          }
        }}
        onNavigateDashboard={() => setCurrentTab('online-classes')}
        onNavigateHome={() => setCurrentTab('landing')}
        onNavigateTab={(tabId) => setCurrentTab(tabId)}
      />
    );
  }

  // MODE B: Candidate Portal Guard for Unauthenticated Visitors
  if (!user) {
    return (
      <div
        style={{
          minHeight: '100vh',
          backgroundColor: '#FBF8F3',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          boxSizing: 'border-box',
          fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: '440px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #EAE4DC',
            borderRadius: '16px',
            padding: '32px',
            textAlign: 'center',
            boxShadow: '0 4px 20px rgba(35, 20, 24, 0.04)'
          }}
        >
          <span
            className="font-mono"
            style={{
              display: 'inline-block',
              backgroundColor: '#F5EFE6',
              border: '1px solid #E2DCD3',
              color: '#231418',
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '0.05em',
              padding: '4px 12px',
              borderRadius: '9999px',
              marginBottom: '14px'
            }}
          >
            CANDIDATE PORTAL • SIGN IN REQUIRED
          </span>
          <h1 style={{ fontSize: '21px', fontWeight: 700, color: '#231418', margin: '0 0 8px 0' }}>
            Sign in to access your workspace
          </h1>
          <p style={{ fontSize: '13.5px', color: '#7A675E', lineHeight: 1.55, margin: '0 0 22px 0' }}>
            Please sign in with your candidate credentials to view live classes, audio dictations, typing drills, and scorecards.
          </p>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setCurrentTab('landing')}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E0D8',
                color: '#231418',
                borderRadius: '10px',
                padding: '10px 16px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              &larr; Back to Home
            </button>
            <button
              type="button"
              onClick={() => handleOpenAuth('student')}
              style={{
                backgroundColor: '#231418',
                color: '#FAF6F0',
                border: 'none',
                borderRadius: '10px',
                padding: '10px 20px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Sign In to Continue
            </button>
          </div>
        </div>

        <AuthModal
          isOpen={authModalOpen}
          initialTab={authModalTab}
          onClose={() => setAuthModalOpen(false)}
          onLoginSuccess={handleLoginSuccess}
        />
      </div>
    );
  }

  // MODE B: Candidate Portal (Dashboard, Steno Vault, Typing, Results, Leaderboard, Diplomas, Pricing)
  return (
    <div className="corporate-app-shell">
      {/* Persistent Left Sidebar */}
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        user={user}
        onOpenCheckout={() => handleOpenCheckoutWithPlan()}
        onStartQuickTest={() => handleStartStenoTest(stenoTests[0]?.id || 534)}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
        onOpenProfileSettings={() => setProfileModalOpen(true)}
      />

      {/* Main Content Viewport */}
      <div className="saas-main-viewport">
        <TopBar
          currentTab={currentTab}
          setCurrentTab={setCurrentTab}
          user={user}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          onOpenCheckout={() => handleOpenCheckoutWithPlan()}
          onOpenAuth={() => handleOpenAuth('student')}
          onLogout={handleLogout}
          onOpenProfileSettings={() => setProfileModalOpen(true)}
        />

        <main className="saas-content-area" style={{ backgroundColor: '#FBF8F3' }}>
          <Suspense fallback={<LoadingFallback />}>
            {(currentTab === 'online-classes' || currentTab === 'dashboard') && (
              <OnlineClassView
                user={user}
                hasActivePass={hasActivePass}
                onStartTest={handleStartStenoTest}
                onStartTypingTest={handleStartTypingTest}
                onOpenCheckout={() => handleOpenCheckoutWithPlan()}
                setCurrentTab={setCurrentTab}
                onlineClasses={onlineClasses}
                stenoTests={stenoTests}
                typingTests={typingTests}
                selectedClassId={selectedOnlineClassId}
              />
            )}

            {(currentTab === 'steno-vault' || currentTab === 'tests') && (
              <StenoTestsPage
                tests={stenoTests}
                typingTests={typingTests}
                hasActivePass={hasActivePass}
                onOpenPricing={() => setCurrentTab('pricing')}
                onStartTest={handleStartStenoTest}
                onStartTypingTest={handleStartTypingTest}
              />
            )}

            {currentTab === 'typing-studio' && (
              <TypingTestsPage
                typingTests={typingTests}
                hasActivePass={hasActivePass}
                onOpenPricing={() => setCurrentTab('pricing')}
                onStartTypingTest={handleStartTypingTest}
              />
            )}

            {currentTab === 'results' && (
              <ResultsHistoryPage
                user={user}
                onViewResult={handleViewResult}
              />
            )}

            {(currentTab === 'pricing' || currentTab === 'courses') && (
              <PricingPassesView
                user={user}
                courses={academyCourses}
                onSelectPlan={handleOpenCheckoutWithPlan}
                onOpenCheckout={() => handleOpenCheckoutWithPlan()}
              />
            )}

            {currentTab === 'about' && (
              <AboutAcademyView
                onOpenCheckout={() => handleOpenCheckoutWithPlan()}
                onOpenAdmission={() => setAdmissionModalOpen(true)}
                setCurrentTab={setCurrentTab}
              />
            )}
          </Suspense>
        </main>
      </div>

      <AuthModal
        isOpen={authModalOpen}
        initialTab={authModalTab}
        onClose={() => setAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
      <AdmissionModal
        isOpen={admissionModalOpen}
        onClose={() => setAdmissionModalOpen(false)}
        onOpenCheckout={handleOpenCheckoutWithPlan}
      />
      <CheckoutModal
        isOpen={checkoutModalOpen}
        onClose={() => setCheckoutModalOpen(false)}
        selectedPlanId={selectedPlanId}
        onActivatePlan={handleActivatePlan}
        user={user}
        onOpenLegal={handleOpenLegal}
      />
      <ProfileSettingsModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        user={user}
        onUpdateUser={(updated) => {
          setUser(updated);
          try {
            localStorage.setItem('shorthand_current_user', JSON.stringify(updated));
          } catch {}
        }}
        onOpenCheckout={handleOpenCheckoutWithPlan}
      />
      <LegalPolicyModal
        isOpen={legalModalOpen}
        initialTab={legalModalTab}
        onClose={() => setLegalModalOpen(false)}
      />
    </div>
  );
  };

  return (
    <>
      {renderAppMode()}
      <EditorialToast />
      <EditorialConfirmModal />
    </>
  );
}

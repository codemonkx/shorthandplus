import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  Headphones, 
  CreditCard, 
  FileText, 
  ShieldCheck, 
  Plus, 
  Search,
  ArrowUpRight, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Play, 
  Edit3, 
  Trash2, 
  Download, 
  RefreshCw, 
  Crown, 
  GraduationCap, 
  TrendingUp, 
  LayoutDashboard, 
  LayoutGrid, 
  Globe, 
  Award, 
  Bell, 
  Eye, 
  Check, 
  X, 
  XCircle,
  Lock, 
  Key, 
  EyeOff, 
  ShieldAlert, 
  ArrowLeft,
  Mail,
  Gauge,
  Activity,
  Layers,
  Sparkles,
  UploadCloud,
  Mic,
  MicOff,
  Square,
  Pause,
  Volume2,
  Music,
  Paperclip,
  Keyboard,
  Video,
  Radio,
  Target,
  Copy,
  ExternalLink,
  Megaphone,
  Calendar,
  Zap,
  Share2,
  Send,
  ArrowRight,
  Save,
  LogOut,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import CustomSelect from '../components/CustomSelect';
import EditorialSelect from '../components/EditorialSelect';
import { showEditorialToast } from '../components/EditorialToast';
import { showEditorialConfirm } from '../components/EditorialConfirmModal';
import { STENO_TESTS, TYPING_TESTS, PRICING_PLANS, INITIAL_ACADEMY_COURSES } from '../data/mockData';
import api, { setToken } from '../services/api';
import confetti from 'canvas-confetti';

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
  </svg>
);

// Production Database Mode: Zero mock student records or transactions seeded.


const INITIAL_EXAM_ALERTS = [
  {
    id: 1,
    title: "SSC Stenographer Grade C & D 2026 Official Notification",
    dept: "Staff Selection Commission (SSC)",
    posts: "1,248 Vacancies",
    speedReq: "80 & 100 WPM",
    deadline: "28 Nov 2026",
    examDate: "Jan 2027",
    status: "Live & Broadcasted",
    urgent: true,
    link: "https://ssc.gov.in"
  },
  {
    id: 2,
    title: "Patna High Court English Stenographer Tier-II Admit Card",
    dept: "High Court of Judicature at Patna",
    posts: "185 Posts",
    speedReq: "80 WPM (English)",
    deadline: "Admit Card Out",
    examDate: "15 Dec 2026",
    status: "Live & Broadcasted",
    urgent: true,
    link: "http://patnahighcourt.gov.in"
  },
  {
    id: 3,
    title: "Jharkhand High Court Personal Assistant & Stenographer",
    dept: "High Court of Jharkhand, Ranchi",
    posts: "92 Posts",
    speedReq: "100 WPM (Eng & Hindi)",
    deadline: "10 Dec 2026",
    examDate: "Jan-Feb 2027",
    status: "Active",
    urgent: false,
    link: "https://jharkhandhighcourt.nic.in"
  },
  {
    id: 4,
    title: "Bihar Civil Court Stenographer & Clerk Final Skill Test Dates",
    dept: "District & Sessions Courts, Bihar",
    posts: "1,562 Posts",
    speedReq: "80 WPM (Bilingual)",
    deadline: "Skill Call Letters Live",
    examDate: "05 Jan 2027",
    status: "Active",
    urgent: false,
    link: "https://districts.ecourts.gov.in/patna"
  }
];

const INITIAL_ISSUED_DIPLOMAS = [];

export default function AdminPortalView({ 
  user, 
  setCurrentTab, 
  onLogout,
  onLoginSuccess,
  onStartTest, 
  onStartTypingTest,
  onlineClasses: propOnlineClasses = [],
  onCreateOnlineClass,
  onToggleLiveOnlineClass,
  onStartOnlineClass,
  onCompleteOnlineClass,
  onCancelOnlineClass,
  onDeleteOnlineClass,
  onUpdateOnlineClass,
  onJoinClassAsAdmin,
  stenoTests,
  onAddStenoTest,
  onUpdateStenoTest,
  onDeleteStenoTest,
  typingTests: propTypingTests,
  onAddTypingTest,
  onDeleteTypingTest,
  transactions: propTransactions,
  courses: propCourses,
  onAddCourse,
  onUpdateCourse,
  onDeleteCourse
}) {
  const onlineClasses = Array.isArray(propOnlineClasses) ? propOnlineClasses : [];

  // Check if already authenticated via session or role
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => {
    if (user?.role === 'admin') return true;
    try {
      return sessionStorage.getItem('shorthand_admin_authenticated') === 'true';
    } catch {
      return false;
    }
  });

  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [passcodeError, setPasscodeError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  // Google Sign-In state for Admin clearance
  const [showGoogleChooser, setShowGoogleChooser] = useState(false);
  const [googleCustomEmail, setGoogleCustomEmail] = useState('');
  const [googleCustomName, setGoogleCustomName] = useState('');

  const handleGoogleAdminLogin = async (selectedEmail = null, selectedName = null) => {
    setIsVerifying(true);
    setPasscodeError('');

    // If real GIS client is loaded and VITE_GOOGLE_CLIENT_ID is configured
    if (!selectedEmail && window.google?.accounts?.id && import.meta.env.VITE_GOOGLE_CLIENT_ID) {
      window.google.accounts.id.initialize({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
        callback: async (response) => {
          try {
            const res = await api.auth.googleLogin({
              credential: response.credential,
              mode: 'admin'
            });
            if (res.token) setToken(res.token);
            try { sessionStorage.setItem('shorthand_admin_authenticated', 'true'); } catch {}
            if (onLoginSuccess) onLoginSuccess(res.user);
            setIsAdminAuthenticated(true);
            confetti({ particleCount: 85, spread: 75, origin: { y: 0.55 }, colors: ['#4285F4', '#34A853', '#FBBC05', '#EA4335'] });
          } catch (err) {
            setPasscodeError(err.message || 'Google authentication failed.');
          } finally {
            setIsVerifying(false);
          }
        }
      });
      window.google.accounts.id.prompt();
      return;
    }

    // Direct Google Clearance Authentication
    const emailToUse = selectedEmail || 'stenoplus.in@gmail.com';
    const nameToUse = selectedName || 'Shadab Sir (Director)';

    try {
      const res = await api.auth.googleLogin({
        email: emailToUse,
        name: nameToUse,
        mode: 'admin'
      });
      if (res.token) setToken(res.token);
      try { sessionStorage.setItem('shorthand_admin_authenticated', 'true'); } catch {}
      if (onLoginSuccess) onLoginSuccess(res.user);
      setIsAdminAuthenticated(true);
      setShowGoogleChooser(false);
      confetti({ particleCount: 85, spread: 75, origin: { y: 0.55 }, colors: ['#4285F4', '#34A853', '#FBBC05', '#EA4335'] });
    } catch (err) {
      setPasscodeError(err.message || 'Google clearance authentication failed.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handlePasscodeSubmit = async (e) => {
    e.preventDefault();
    setIsVerifying(true);
    setPasscodeError('');

    try {
      const pinRes = await api.auth.verifyAdminPin(passcode);
      if (pinRes?.token) {
        setToken(pinRes.token);
      }
      try {
        sessionStorage.setItem('shorthand_admin_authenticated', 'true');
      } catch {}
      if (pinRes?.user && onLoginSuccess) {
        onLoginSuccess(pinRes.user);
      }
      setIsAdminAuthenticated(true);
    } catch (err) {
      setPasscodeError(err.message || 'Invalid Director PIN or Passcode. Access restricted to authorized faculty.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleLockConsole = () => {
    try {
      sessionStorage.removeItem('shorthand_admin_authenticated');
    } catch {}
    setIsAdminAuthenticated(false);
    setPasscode('');
  };

  const [activeTab, setActiveTab] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('adminTab') || 'overview';
    } catch {
      return 'overview';
    }
  }); // 'overview' | 'students' | 'tests' | 'finance' | 'announcements'
  const [students, setStudents] = useState([]);
  const [backendStats, setBackendStats] = useState(null);
  const [localTransactions, setLocalTransactions] = useState([]);
  const transactions = propTransactions && propTransactions.length > 0 ? propTransactions : localTransactions;

  // Fetch real students, transactions, and cohort stats from backend when admin unlocked
  useEffect(() => {
    if (isAdminAuthenticated) {
      api.admin.getStudents().then((res) => {
        if (Array.isArray(res?.students)) {
          setStudents(res.students);
        }
      }).catch(() => {});

      api.admin.getTransactions().then((res) => {
        if (Array.isArray(res?.transactions)) {
          setLocalTransactions(res.transactions);
        }
      }).catch(() => {});

      api.admin.getStats().then((res) => {
        if (res?.stats) {
          setBackendStats(res.stats);
        }
      }).catch(() => {});
    }
  }, [isAdminAuthenticated]);
  
  // Use centralized props if passed, otherwise fallback to local/mockData
  const [localTests, setLocalTests] = useState(STENO_TESTS);
  const tests = stenoTests && stenoTests.length > 0 ? stenoTests : localTests;

  const [localTypingTests, setLocalTypingTests] = useState(TYPING_TESTS);
  const typingTests = propTypingTests && propTypingTests.length > 0 ? propTypingTests : localTypingTests;


  const totalRevenue = useMemo(() => {
    if (backendStats?.totalRevenue !== undefined) {
      return backendStats.totalRevenue;
    }
    return transactions.reduce((acc, t) => {
      const amt = typeof t.amount === 'number' 
        ? t.amount 
        : parseFloat(String(t.amount).replace(/[^0-9.]/g, '')) || 0;
      return acc + amt;
    }, 0);
  }, [backendStats, transactions]);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterPlan, setFilterPlan] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All'); // 'All' | 'Active' | 'Expiring' | 'Expired'

  // Pagination states
  const [candidatePage, setCandidatePage] = useState(1);
  const [candidatePageSize, setCandidatePageSize] = useState(10);
  const [txnPage, setTxnPage] = useState(1);
  const [txnPageSize, setTxnPageSize] = useState(10);

  // Modals state
  const [newTestModalOpen, setNewTestModalOpen] = useState(false);
  const [newStudentModalOpen, setNewStudentModalOpen] = useState(false);
  const [newTypingModalOpen, setNewTypingModalOpen] = useState(false);
  const [newClassModalOpen, setNewClassModalOpen] = useState(false);
  const [vaultViewMode, setVaultViewMode] = useState('audio'); // 'audio' | 'typing'
  const [classFilterStatus, setClassFilterStatus] = useState('all'); // 'all' | 'live' | 'upcoming' | 'replays'
  const [classViewMode, setClassViewMode] = useState('grid'); // 'grid' | 'timetable'
  const [classSearchQuery, setClassSearchQuery] = useState('');
  const [hostGmail, setHostGmail] = useState(import.meta.env.VITE_HOST_GMAIL || 'stenoplus.in@gmail.com');

  useEffect(() => {
    const apiBase = (import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.trim().replace(/\/+$/, '') : '');
    const publicConfigUrl = apiBase
      ? (apiBase.endsWith('/api') ? `${apiBase}/config/public` : `${apiBase}/api/config/public`)
      : '/api/config/public';
    fetch(publicConfigUrl)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.hostGmail) setHostGmail(data.hostGmail);
      })
      .catch(() => {});
  }, []);
  const [copiedClassId, setCopiedClassId] = useState(null);
  const [editingClass, setEditingClass] = useState(null);

  // Cancel Class Modal State
  const [cancelModalClass, setCancelModalClass] = useState(null);
  const [cancelReasonText, setCancelReasonText] = useState('');

  // Live Class Scheduling Form State
  const [newClassTitle, setNewClassTitle] = useState('');
  const [newClassCourseId, setNewClassCourseId] = useState('course-ssc');
  const [newClassCourseName, setNewClassCourseName] = useState('SSC Stenographer Grade C & D');
  const [newClassScheduledDate, setNewClassScheduledDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [newClassStartTime, setNewClassStartTime] = useState('8:30 AM');
  const [newClassDurationMins, setNewClassDurationMins] = useState(60);
  const [newClassShift, setNewClassShift] = useState('Morning Core Batch');
  const [newClassSpeed, setNewClassSpeed] = useState('80 WPM Standard');

  const formatComputedScheduleRange = (startTimeStr, durationMinsVal) => {
    const mins = Math.max(15, Number(durationMinsVal) || 60);
    const match = String(startTimeStr || '').trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!match) {
      return `${startTimeStr || '8:30 AM'} (${mins}m)`;
    }
    let hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    const period = match[3].toUpperCase();
    if (period === 'PM' && hours !== 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;
    const totalStart = hours * 60 + minutes;
    const totalEnd = (totalStart + mins) % (24 * 60);
    const endH24 = Math.floor(totalEnd / 60);
    const endM = totalEnd % 60;
    const endPeriod = endH24 >= 12 ? 'PM' : 'AM';
    const endH12 = endH24 % 12 === 0 ? 12 : endH24 % 12;
    return `${match[1]}:${match[2]} ${period} – ${endH12}:${String(endM).padStart(2, '0')} ${endPeriod}`;
  };

  const formatDurationLabel = (durationMinsVal) => {
    const mins = Math.max(15, Number(durationMinsVal) || 60);
    if (mins >= 60) {
      return mins % 60 === 0
        ? `${mins / 60} ${mins === 60 ? 'hr' : 'hrs'}`
        : `${(mins / 60).toFixed(1)} hrs`;
    }
    return `${mins} mins`;
  };
  const [newClassInstructor, setNewClassInstructor] = useState('Shadab Sir');
  const [newClassMeetingId, setNewClassMeetingId] = useState('');
  const [newClassPasscode, setNewClassPasscode] = useState('');
  const [newClassRoom, setNewClassRoom] = useState('Google Meet Room #01 (Studio Live)');
  const [newClassIsLive, setNewClassIsLive] = useState(false);
  const [newClassTopic, setNewClassTopic] = useState('');
  const [newClassPassage, setNewClassPassage] = useState('');

  const handleStartClassAction = async (item) => {
    try {
      if (onStartOnlineClass) {
        await onStartOnlineClass(item.id);
      }
      const targetUrl = item.meetUrl || item.googleMeetUrl || (item.meetCode ? `https://meet.google.com/${item.meetCode}` : 'https://meet.google.com/new');
      window.open(targetUrl, '_blank');
    } catch (err) {
      showEditorialToast({
        title: 'Failed to Start Class',
        message: err.message || 'Unable to start this live class session.',
        variant: 'warning'
      });
    }
  };

  const handleCompleteClassAction = async (classId) => {
    const confirmed = await showEditorialConfirm({
      title: 'Complete Live Class',
      subtitle: 'End active session & archive',
      message: 'Mark this live class as Completed? The session will end and move to completed archives.',
      confirmLabel: 'Mark Completed',
      cancelLabel: 'Keep Active',
      variant: 'primary'
    });
    if (!confirmed) return;
    try {
      if (onCompleteOnlineClass) {
        await onCompleteOnlineClass(classId);
      }
      showEditorialToast({
        title: 'Class Completed',
        message: 'Class has been marked as completed and archived.',
        variant: 'success'
      });
    } catch (err) {
      showEditorialToast({
        title: 'Failed to Complete Class',
        message: err.message || 'Could not update class status.',
        variant: 'warning'
      });
    }
  };

  const handleConfirmCancelClass = async () => {
    if (!cancelModalClass) return;
    const targetClass = cancelModalClass;
    const reason = cancelReasonText || 'Class cancelled by teacher due to schedule adjustment.';
    setCancelModalClass(null);
    setCancelReasonText('');
    try {
      if (onCancelOnlineClass) {
        await onCancelOnlineClass(targetClass.id, reason);
      }
      showEditorialToast({
        title: 'Live Class Cancelled',
        message: 'Class has been cancelled and enrolled students have been notified.',
        variant: 'warning'
      });
    } catch (err) {
      showEditorialToast({
        title: 'Cancellation Failed',
        message: err.message || 'Failed to cancel class.',
        variant: 'warning'
      });
    }
  };

  const loadClassTemplate = (templateKey) => {
    if (templateKey === 'ssc80') {
      setNewClassTitle('SSC Stenographer Grade C & D — 80 WPM Live Speed Dictation & Transcription Lab');
      setNewClassCourseId('course-ssc');
      setNewClassCourseName('SSC Stenographer Grade C & D');
      setNewClassScheduledDate(new Date().toISOString().split('T')[0]);
      setNewClassStartTime('8:30 AM');
      setNewClassDurationMins(120);
      setNewClassShift('Morning Core Batch');
      setNewClassSpeed('80 WPM Standard');
      setNewClassInstructor('Shadab Sir');
      setNewClassMeetingId('https://meet.google.com/new');
      setNewClassPasscode('OPEN');
      setNewClassRoom('Google Meet Room #01 (Studio Live)');
      setNewClassIsLive(true);
      setNewClassTopic('Parliamentary Motion on State Infrastructure & Expenditure Audit');
      setNewClassPassage('Mr. Speaker Sir, the motion was introduced in the House concerning national infrastructure expenditure and audited revenue accounts for the fiscal year 2025-2026. The state government along with the Auditor General presented a comprehensive assessment of capital allocations...');
    } else if (templateKey === 'judicial100') {
      setNewClassTitle('High Court Judicial Speed Bench: Criminal Appeals & Judgment Phrases');
      setNewClassCourseId('course-court');
      setNewClassCourseName('High Court Judicial Speed Bench');
      setNewClassScheduledDate(new Date().toISOString().split('T')[0]);
      setNewClassStartTime('3:00 PM');
      setNewClassDurationMins(90);
      setNewClassShift('Afternoon Judicial Series');
      setNewClassSpeed('100 WPM Judicial');
      setNewClassInstructor('Shadab Sir');
      setNewClassMeetingId('https://meet.google.com/new');
      setNewClassPasscode('OPEN');
      setNewClassRoom('Google Meet Room #03 (Judicial Bench)');
      setNewClassIsLive(false);
      setNewClassTopic('Patna High Court Cr. Appeal 412/2025 Bench Dictation');
      setNewClassPassage('In the High Court of Judicature at Patna, Criminal Appeal Number 412 of 2025. Heard the learned counsel for the appellant as well as the learned Additional Public Prosecutor for the State...');
    } else if (templateKey === 'reporter120') {
      setNewClassTitle('Parliament & Legislative Assembly Reporter 120+ WPM Elite Masterclass');
      setNewClassCourseId('course-ssc');
      setNewClassCourseName('SSC Stenographer Grade C & D');
      setNewClassScheduledDate(new Date().toISOString().split('T')[0]);
      setNewClassStartTime('5:30 PM');
      setNewClassDurationMins(60);
      setNewClassShift('Evening Executive Bench');
      setNewClassSpeed('120 - 140 WPM Elite');
      setNewClassInstructor('Senior Court Master');
      setNewClassMeetingId('https://meet.google.com/new');
      setNewClassPasscode('OPEN');
      setNewClassRoom('Google Meet Room #04 (Executive Chamber)');
      setNewClassIsLive(false);
      setNewClassTopic('Lok Sabha Finance Bill Clause-by-Clause Rapid Dictation');
      setNewClassPassage('The Finance Bill was taken up for consideration in the Lok Sabha. Several amendments moved by the Hon\'ble members from both Treasury and Opposition benches were examined clause by clause...');
    }
  };

  const handlePublishOnlineClass = async (e) => {
    e.preventDefault();
    if (!newClassTitle.trim()) {
      showEditorialToast({
        title: 'Missing Class Title',
        message: 'Please fill in Class Title before publishing.',
        variant: 'warning'
      });
      return;
    }

    const rawMeet = newClassMeetingId.trim();
    const finalMeetUrl = rawMeet.startsWith('http') ? rawMeet : (rawMeet ? `https://meet.google.com/${rawMeet.replace(/\s+/g, '-').toLowerCase()}` : 'https://meet.google.com/new');
    const finalMeetCode = finalMeetUrl.replace(/^https?:\/\/meet\.google\.com\//i, '').split('?')[0] || 'live';

    const payload = {
      title: newClassTitle.trim(),
      courseId: newClassCourseId,
      courseName: newClassCourseName,
      scheduledDate: newClassScheduledDate,
      startTime: newClassStartTime,
      durationMins: Number(newClassDurationMins) || 60,
      shift: newClassShift,
      time: formatComputedScheduleRange(newClassStartTime, newClassDurationMins),
      instructor: newClassInstructor,
      instructorRole: 'Faculty Director • stenoplus.in@gmail.com',
      speed: newClassSpeed,
      isLive: Boolean(newClassIsLive),
      status: newClassIsLive ? 'live' : 'upcoming',
      meetUrl: finalMeetUrl,
      meetCode: finalMeetCode,
      googleMeetUrl: finalMeetUrl,
      zoomMeetingId: finalMeetCode,
      zoomPasscode: newClassPasscode.trim() || 'OPEN',
      zoomDirectUrl: finalMeetUrl,
      roomNo: (newClassRoom || 'Google Meet Room #01 (Studio Live)').replace(/Zoom Room/g, 'Google Meet Room'),
      todayTopic: newClassTopic.trim() || 'Speed Dictation Session',
      passageSnippet: newClassPassage.trim() || ''
    };

    try {
      if (onCreateOnlineClass) {
        await onCreateOnlineClass(payload);
      }
      setNewClassModalOpen(false);
      showEditorialToast({
        title: newClassIsLive ? 'Class Broadcasted Live' : 'Live Class Scheduled',
        message: newClassIsLive
          ? 'Class created and broadcasted LIVE on Google Meet.'
          : 'Live class batch successfully scheduled.',
        variant: 'success'
      });
    } catch (err) {
      showEditorialToast({
        title: 'Scheduling Failed',
        message: `Failed to schedule class: ${err.message}`,
        variant: 'warning'
      });
    }
  };

  // Audio Dictation Test Management (Duration, Publish status, Edit, Attempts)
  const [testTypingDurationMins, setTestTypingDurationMins] = useState(10);
  const [testIsPublished, setTestIsPublished] = useState(1);

  // Edit Test State
  const [editingTest, setEditingTest] = useState(null);
  const [editTestTitle, setEditTestTitle] = useState('');
  const [editTestCategory, setEditTestCategory] = useState('');
  const [editTestSpeed, setEditTestSpeed] = useState('');
  const [editTestLanguage, setEditTestLanguage] = useState('');
  const [editTestWords, setEditTestWords] = useState(400);
  const [editTestAudioUrl, setEditTestAudioUrl] = useState('');
  const [editTestAudioDuration, setEditTestAudioDuration] = useState(300);
  const [editTestTypingDurationMins, setEditTestTypingDurationMins] = useState(10);
  const [editTestPassage, setEditTestPassage] = useState('');
  const [editTestIsPublished, setEditTestIsPublished] = useState(1);

  // Attempts Modal State
  const [viewingAttemptsTest, setViewingAttemptsTest] = useState(null);
  const [testAttemptsList, setTestAttemptsList] = useState([]);
  const [isLoadingAttempts, setIsLoadingAttempts] = useState(false);

  // Course Catalog Management State
  const [localCourses, setLocalCourses] = useState(INITIAL_ACADEMY_COURSES || []);
  const coursesList = propCourses && propCourses.length > 0 ? propCourses : localCourses;

  
  // Announcements & Diplomas Management State
  const [examAlerts, setExamAlerts] = useState(() => {
    try {
      const saved = localStorage.getItem('shorthand_exam_alerts');
      return saved ? JSON.parse(saved) : INITIAL_EXAM_ALERTS;
    } catch {
      return INITIAL_EXAM_ALERTS;
    }
  });

  const [diplomas, setDiplomas] = useState(() => {
    try {
      const saved = localStorage.getItem('shorthand_issued_diplomas');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [bulletinSubTab, setBulletinSubTab] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('bulletinTab') || 'alerts';
    } catch {
      return 'alerts';
    }
  }); // 'alerts' | 'diplomas'
  const [bulletinSearch, setBulletinSearch] = useState('');
  const [newAlertModalOpen, setNewAlertModalOpen] = useState(false);
  const [newDiplomaModalOpen, setNewDiplomaModalOpen] = useState(false);

  const [alertForm, setAlertForm] = useState({
    title: '',
    dept: 'Staff Selection Commission (SSC)',
    posts: '',
    speedReq: '80 WPM',
    deadline: '',
    examDate: '',
    urgent: false,
    link: ''
  });

  const [diplomaForm, setDiplomaForm] = useState({
    id: '',
    studentName: '',
    rollNo: '',
    program: 'Diploma in Computer Application (DCA - 6 Months)',
    grade: 'Grade A+ (95% Marks)',
    issueDate: 'Today',
    dispatchStatus: 'Verified & Dispatched'
  });

  useEffect(() => {
    try {
      localStorage.setItem('shorthand_exam_alerts', JSON.stringify(examAlerts));
    } catch (e) {
      console.error(e);
    }
  }, [examAlerts]);

  useEffect(() => {
    try {
      localStorage.setItem('shorthand_issued_diplomas', JSON.stringify(diplomas));
    } catch (e) {
      console.error(e);
    }
  }, [diplomas]);

  const handleCreateAlert = (e) => {
    e.preventDefault();
    if (!alertForm.title.trim()) return;
    const newAlert = {
      id: Date.now(),
      title: alertForm.title.trim(),
      dept: alertForm.dept.trim() || 'Official Govt Agency',
      posts: alertForm.posts.trim() || 'Multiple Posts',
      speedReq: alertForm.speedReq.trim() || '80 WPM',
      deadline: alertForm.deadline.trim() || 'Refer Notice',
      examDate: alertForm.examDate.trim() || 'Upcoming',
      status: 'Live & Broadcasted',
      urgent: !!alertForm.urgent,
      link: alertForm.link.trim() || 'https://ssc.gov.in'
    };
    setExamAlerts([newAlert, ...examAlerts]);
    setNewAlertModalOpen(false);
    setAlertForm({
      title: '',
      dept: 'Staff Selection Commission (SSC)',
      posts: '',
      speedReq: '80 WPM',
      deadline: '',
      examDate: '',
      urgent: false,
      link: ''
    });
  };

  const handleToggleAlertLive = (id) => {
    setExamAlerts(examAlerts.map(a => a.id === id ? {
      ...a,
      status: a.status === 'Live & Broadcasted' ? 'Draft' : 'Live & Broadcasted'
    } : a));
  };

  const handleDeleteAlert = async (id) => {
    const confirmed = await showEditorialConfirm({
      title: 'Remove Recruitment Alert',
      subtitle: 'Bulletin board update',
      message: 'Are you sure you want to remove this recruitment alert?',
      confirmLabel: 'Remove Alert',
      cancelLabel: 'Cancel',
      variant: 'danger'
    });
    if (confirmed) {
      setExamAlerts(examAlerts.filter(a => a.id !== id));
      showEditorialToast({
        title: 'Alert Removed',
        message: 'Recruitment alert has been removed.',
        variant: 'success'
      });
    }
  };

  const handleCreateDiploma = (e) => {
    e.preventDefault();
    if (!diplomaForm.studentName.trim() || !diplomaForm.rollNo.trim()) return;
    const newDip = {
      id: diplomaForm.id.trim() || `GSC-DIP-${Date.now().toString().slice(-4)}`,
      studentName: diplomaForm.studentName.trim(),
      rollNo: diplomaForm.rollNo.trim(),
      program: diplomaForm.program,
      grade: diplomaForm.grade.trim() || 'Grade A',
      issueDate: diplomaForm.issueDate || 'Today',
      dispatchStatus: diplomaForm.dispatchStatus,
      authBy: 'Shadab Sir (Director)'
    };
    setDiplomas([newDip, ...diplomas]);
    setNewDiplomaModalOpen(false);
    setDiplomaForm({
      id: '',
      studentName: '',
      rollNo: '',
      program: 'Diploma in Computer Application (DCA - 6 Months)',
      grade: 'Grade A+ (95% Marks)',
      issueDate: 'Today',
      dispatchStatus: 'Verified & Dispatched'
    });
  };

  const handleDeleteDiploma = async (id) => {
    const confirmed = await showEditorialConfirm({
      title: 'Delete Diploma Record',
      subtitle: 'Permanent certificate record action',
      message: 'Are you sure you want to delete this diploma certificate record?',
      confirmLabel: 'Delete Record',
      cancelLabel: 'Cancel',
      variant: 'danger'
    });
    if (confirmed) {
      setDiplomas(diplomas.filter(d => d.id !== id));
      showEditorialToast({
        title: 'Diploma Deleted',
        message: 'Diploma certificate record has been removed.',
        variant: 'success'
      });
    }
  };

  const handleDownloadDiploma = (dip) => {
    showEditorialToast({
      title: 'Certificate Generated',
      message: `${dip.studentName} (${dip.rollNo}) • ${dip.program} (ID: ${dip.id})`,
      variant: 'success'
    });
  };

  const filteredAlerts = examAlerts.filter(a => {
    if (!bulletinSearch.trim()) return true;
    const q = bulletinSearch.toLowerCase();
    return a.title.toLowerCase().includes(q) || a.dept.toLowerCase().includes(q) || a.posts.toLowerCase().includes(q);
  });

  const filteredDiplomas = diplomas.filter(d => {
    if (!bulletinSearch.trim()) return true;
    const q = bulletinSearch.toLowerCase();
    return d.studentName.toLowerCase().includes(q) || d.rollNo.toLowerCase().includes(q) || d.id.toLowerCase().includes(q) || d.program.toLowerCase().includes(q);
  });

  const [newCourseModalOpen, setNewCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [courseFilterCategory, setCourseFilterCategory] = useState('All');
  const [courseSearchQuery, setCourseSearchQuery] = useState('');

  const [courseForm, setCourseForm] = useState({
    title: '',
    category: 'Foundation',
    badge: 'Beginner to 80 WPM',
    speedTarget: '0 → 80 WPM',
    duration: '3 to 4 Months',
    fee: '₹700 / Month',
    mode: 'Online Live Google Meet + Audio Lab',
    popular: false,
    description: '',
    syllabusText: ''
  });

  const handleOpenAddCourse = () => {
    setEditingCourse(null);
    setCourseForm({
      title: '',
      category: 'Foundation',
      badge: 'Beginner to 80 WPM',
      speedTarget: '0 → 80 WPM',
      duration: '3 to 4 Months',
      fee: '₹700 / Month',
      mode: 'Online Live Google Meet + Audio Lab Access',
      popular: false,
      description: 'Comprehensive curriculum with daily outlines, speed dictations, and error calculation.',
      syllabusText: 'Complete Theory & Stroke Geometry\nDaily Handwritten Outline Corrections\nGrammalogues & Phraseography Drills\nProgressive Speed Dictations: 40 → 60 → 80 WPM'
    });
    setNewCourseModalOpen(true);
  };

  const handleOpenEditCourse = (course) => {
    setEditingCourse(course);
    setCourseForm({
      title: course.title || '',
      category: course.category || 'Foundation',
      badge: course.badge || '',
      speedTarget: course.speedTarget || '',
      duration: course.duration || '',
      fee: course.fee || '',
      mode: course.mode || '',
      popular: !!course.popular,
      description: course.description || '',
      syllabusText: Array.isArray(course.syllabus) ? course.syllabus.join('\n') : (course.syllabus || '')
    });
    setNewCourseModalOpen(true);
  };

  const handleSaveCourse = (e) => {
    e.preventDefault();
    if (!courseForm.title.trim()) return;

    const syllabusArray = courseForm.syllabusText
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);

    const tagColors = {
      'Foundation': 'badge-blue',
      'Judicial Bench': 'badge-emerald',
      'Central Govt': 'badge-amber',
      'Govt Diplomas': 'badge-purple',
      'State Exams': 'badge-rose'
    };

    if (editingCourse) {
      const updated = {
        ...editingCourse,
        title: courseForm.title.trim(),
        category: courseForm.category,
        badge: courseForm.badge.trim() || courseForm.category,
        tagColor: tagColors[courseForm.category] || 'badge-blue',
        speedTarget: courseForm.speedTarget.trim() || '80 WPM',
        duration: courseForm.duration.trim() || '3 Months',
        fee: courseForm.fee.trim() || '₹499 / Month',
        mode: courseForm.mode.trim() || 'Online Live Google Meet',
        popular: !!courseForm.popular,
        description: courseForm.description.trim(),
        syllabus: syllabusArray.length > 0 ? syllabusArray : ['Complete official curriculum & exam speed tests']
      };

      if (onUpdateCourse) {
        onUpdateCourse(updated);
      } else {
        setLocalCourses(prev => prev.map(c => c.id === updated.id ? updated : c));
      }
    } else {
      const newCourse = {
        id: `course-${Date.now()}`,
        title: courseForm.title.trim(),
        category: courseForm.category,
        badge: courseForm.badge.trim() || courseForm.category,
        tagColor: tagColors[courseForm.category] || 'badge-blue',
        speedTarget: courseForm.speedTarget.trim() || '80 WPM',
        duration: courseForm.duration.trim() || '3 Months',
        fee: courseForm.fee.trim() || '₹499 / Month',
        mode: courseForm.mode.trim() || 'Online Live Google Meet',
        popular: !!courseForm.popular,
        description: courseForm.description.trim(),
        syllabus: syllabusArray.length > 0 ? syllabusArray : ['Complete official curriculum & exam speed tests']
      };

      if (onAddCourse) {
        onAddCourse(newCourse);
      } else {
        setLocalCourses(prev => [newCourse, ...prev]);
      }
    }

    setNewCourseModalOpen(false);
    setEditingCourse(null);
  };

  const handleDeleteCourseClick = async (courseId, courseTitle) => {
    const confirmed = await showEditorialConfirm({
      title: 'Delete Course Batch',
      subtitle: 'Catalog visibility update',
      message: `Are you sure you want to delete the course "${courseTitle}" from the public catalog?`,
      confirmLabel: 'Delete Course',
      cancelLabel: 'Cancel',
      variant: 'danger'
    });
    if (confirmed) {
      if (onDeleteCourse) {
        onDeleteCourse(courseId);
      } else {
        setLocalCourses(prev => prev.filter(c => c.id !== courseId));
      }
      showEditorialToast({
        title: 'Course Removed',
        message: `"${courseTitle}" removed from the catalog.`,
        variant: 'success'
      });
    }
  };

  const filteredCoursesList = coursesList.filter(course => {
    if (courseFilterCategory !== 'All' && course.category !== courseFilterCategory) {
      return false;
    }
    if (courseSearchQuery.trim()) {
      const q = courseSearchQuery.toLowerCase();
      const matchTitle = (course.title || '').toLowerCase().includes(q);
      const matchCat = (course.category || '').toLowerCase().includes(q);
      const matchSpeed = (course.speedTarget || '').toLowerCase().includes(q);
      const matchDesc = (course.description || '').toLowerCase().includes(q);
      return matchTitle || matchCat || matchSpeed || matchDesc;
    }
    return true;
  });
  
  // Live Announcement broadcast state
  const [broadcastNoticeText, setBroadcastNoticeText] = useState('');
  const [activeBroadcastNotice, setActiveBroadcastNotice] = useState(() => {
    try {
      return localStorage.getItem('shorthand_live_announcement') || '';
    } catch {
      return '';
    }
  });
  const [isBroadcastingNotice, setIsBroadcastingNotice] = useState(false);

  const handlePostNotice = (e) => {
    e.preventDefault();
    if (!broadcastNoticeText.trim()) return;
    try {
      localStorage.setItem('shorthand_live_announcement', broadcastNoticeText.trim());
    } catch {}
    setActiveBroadcastNotice(broadcastNoticeText.trim());
    setBroadcastNoticeText('');
    setIsBroadcastingNotice(false);
    showEditorialToast({
      title: 'Notice Broadcasted',
      message: 'All online students will see this banner immediately.',
      variant: 'success'
    });
  };

  const handleClearNotice = () => {
    try {
      localStorage.removeItem('shorthand_live_announcement');
    } catch {}
    setActiveBroadcastNotice('');
  };

  const handleCopyClassInvite = (item) => {
    const meetCode = item.meetCode || item.zoomMeetingId || 'stenoplus-live';
    const directUrl = item.meetUrl || item.googleMeetUrl || (item.zoomDirectUrl?.includes('meet.google') ? item.zoomDirectUrl : (meetCode ? `https://meet.google.com/${meetCode}` : 'https://meet.google.com/new'));
    const inviteText = `🏛️ GAYA SHORTHAND CLASSES — LIVE GOOGLE MEET CLASS INVITE\n\n` +
      `Batch: ${item.title}\n` +
      `Timing: ${item.time} (${item.shift})\n` +
      `Speed: ${item.speed} | Faculty: ${item.instructor} (${item.roomNo})\n` +
      `Topic Today: ${item.todayTopic}\n\n` +
      `Google Meet Code: ${meetCode}\n` +
      `Join Direct Link: ${directUrl}`;
    navigator.clipboard?.writeText(inviteText).catch(() => {});
    setCopiedClassId(item.id);
    setTimeout(() => setCopiedClassId(null), 2500);
  };

  const handleQuickStartLive = () => {
    const existing = (onlineClasses || []).find(c => c.shift === 'Special Live Sprint' || c.id.startsWith('class-quick'));
    if (existing) {
      if (onToggleLiveOnlineClass && !existing.isLive) {
        onToggleLiveOnlineClass(existing.id);
      }
      showEditorialToast({
        title: 'Broadcast Already Active',
        message: `Live broadcast session "${existing.title}" is already on air.`,
        variant: 'warning'
      });
      return;
    }
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const cleanId = '84291042281';
    const quickBatch = {
      id: `class-quick-${Date.now()}`,
      title: `Special Impromptu Live Dictation Sprint (${timeNow})`,
      shift: 'Special Live Sprint',
      time: `${timeNow} – Live Now`,
      instructor: 'Shadab Sir',
      instructorRole: 'Head Faculty • 12 Years Experience',
      speed: '80 - 100 WPM Dynamic',
      attendees: 1,
      isLive: true,
      tag: '🔴 GOOGLE MEET LIVE CALL ACTIVE',
      badgeClass: 'badge-live',
      meetUrl: 'https://meet.google.com/new',
      meetCode: 'stenoplus-live',
      googleMeetUrl: 'https://meet.google.com/new',
      zoomMeetingId: 'stenoplus-live',
      zoomPasscode: 'OPEN',
      zoomDirectUrl: 'https://meet.google.com/new',
      zoomAppUrl: 'https://meet.google.com/new',
      zoomWebUrl: 'https://meet.google.com/new',
      description: 'Impromptu high-speed dictation test broadcasted live on Google Meet. Real-time stroke feedback and immediate typing transcription.',
      todayTopic: 'Live Parliamentary & Judicial Mixed Rapid Test',
      passageSnippet: 'Mr. Chairman Sir, we rise today to examine the emergent fiscal provisions outlined in the statutory report...',
      roomNo: 'Google Meet Room #01 (Studio Live)'
    };
    if (onCreateOnlineClass) onCreateOnlineClass(quickBatch);
    showEditorialToast({
      title: 'Live Broadcast Started',
      message: 'Impromptu Live Class created and launched on air. Students can join right now.',
      variant: 'success'
    });
  };

  const handleSaveEditClass = (e) => {
    e.preventDefault();
    if (!editingClass) return;
    if (onUpdateOnlineClass) {
      onUpdateOnlineClass(editingClass);
    }
    setEditingClass(null);
    showEditorialToast({
      title: 'Class Updated',
      message: 'Class details successfully updated and synced with students.',
      variant: 'success'
    });
  };

  const filteredOnlineClasses = (onlineClasses || []).filter((batch) => {
    if (!batch) return false;
    const isLive = batch.status === 'live' || Boolean(batch.isLive);
    const isCompleted = batch.status === 'completed';
    const isCancelled = batch.status === 'cancelled';
    const isUpcoming = !isLive && !isCompleted && !isCancelled;

    if (classFilterStatus === 'live' && !isLive) return false;
    if (classFilterStatus === 'upcoming' && !isUpcoming) return false;
    if (classFilterStatus === 'completed' && !isCompleted) return false;
    if (classFilterStatus === 'cancelled' && !isCancelled) return false;

    if (classSearchQuery.trim()) {
      const q = classSearchQuery.toLowerCase();
      return (
        (batch.title && batch.title.toLowerCase().includes(q)) ||
        (batch.courseName && batch.courseName.toLowerCase().includes(q)) ||
        (batch.shift && batch.shift.toLowerCase().includes(q)) ||
        (batch.todayTopic && batch.todayTopic.toLowerCase().includes(q)) ||
        (batch.speed && batch.speed.toLowerCase().includes(q)) ||
        (batch.instructor && batch.instructor.toLowerCase().includes(q)) ||
        (batch.meetCode && batch.meetCode.toLowerCase().includes(q))
      );
    }
    return true;
  });

  // New Pure Text Typing Test Form
  const [typingTitle, setTypingTitle] = useState('');
  const [typingAuthority, setTypingAuthority] = useState('Patna High Court');
  const [typingCategory, setTypingCategory] = useState('Judicial Precedent');
  const [typingLanguage, setTypingLanguage] = useState('English');
  const [typingTargetSpeed, setTypingTargetSpeed] = useState('35 WPM');
  const [typingDuration, setTypingDuration] = useState('10 Mins');
  const [typingDifficulty, setTypingDifficulty] = useState('Medium');
  const [typingPassage, setTypingPassage] = useState('');
  const [typingWords, setTypingWords] = useState(0);
  const [typingFileName, setTypingFileName] = useState('');

  // New Test Form - Metadata
  const [testTitle, setTestTitle] = useState('');
  const [testCategory, setTestCategory] = useState('SSC Steno Grade C & D');
  const [testSpeed, setTestSpeed] = useState('80 WPM');
  const [testLanguage, setTestLanguage] = useState('English');
  const [testWords, setTestWords] = useState(420);
  const [testPassage, setTestPassage] = useState('');

  // Audio Upload & Recording States
  const [audioSourceType, setAudioSourceType] = useState('upload'); // 'upload' | 'sample' | 'record'
  const [audioFile, setAudioFile] = useState(null);
  const [audioFileName, setAudioFileName] = useState('');
  const [audioFileSize, setAudioFileSize] = useState('');
  const [audioDuration, setAudioDuration] = useState(300);
  const [audioUrl, setAudioUrl] = useState('/assets/sample-dictation.mp3');
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [transcriptFileName, setTranscriptFileName] = useState('');

  const audioPlayerRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const recordingTimerRef = useRef(null);
  const recordingSecondsRef = useRef(0);

  // Clean up audio on unmount or modal close
  useEffect(() => {
    return () => {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.stream) {
        mediaRecorderRef.current.stream.getTracks().forEach(t => t.stop());
      }
    };
  }, []);

  const formatDuration = (totalSec) => {
    if (!totalSec || isNaN(totalSec)) return '00:00';
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const updatePassage = (text) => {
    setTestPassage(text);
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    setTestWords(words);
  };

  const handleAudioFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setAudioFile(file);
      setAudioFileName(file.name);
      setAudioFileSize((file.size / (1024 * 1024)).toFixed(2) + ' MB');
      const localUrl = URL.createObjectURL(file);
      setAudioUrl(localUrl);

      const tempAudio = new Audio(localUrl);
      tempAudio.onloadedmetadata = () => {
        if (tempAudio.duration && !isNaN(tempAudio.duration)) {
          setAudioDuration(Math.round(tempAudio.duration));
        }
      };

      // Asynchronously upload to server storage for permanent persistence across devices
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const res = await api.admin.uploadAudio({
            fileName: file.name,
            data: reader.result
          });
          if (res?.url) {
            setAudioUrl(res.url);
          }
        } catch (err) {
          console.warn('Backend audio storage fallback to local blob:', err);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTranscriptFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setTranscriptFileName(file.name);
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target.result;
        if (typeof content === 'string') {
          updatePassage(content);
        }
      };
      reader.readAsText(file);
    }
  };

  const toggleAudioPreview = () => {
    if (!audioPlayerRef.current) return;
    if (isPlayingPreview) {
      audioPlayerRef.current.pause();
      setIsPlayingPreview(false);
    } else {
      audioPlayerRef.current.play().then(() => {
        setIsPlayingPreview(true);
      }).catch((err) => {
        console.warn('Audio play error', err);
        setIsPlayingPreview(false);
      });
    }
  };

  const handleAudioEnded = () => {
    setIsPlayingPreview(false);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      const chunks = [];
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/mp3' });
        setRecordedBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        setAudioFileName(`Faculty_Live_Dictation_${Date.now()}.mp3`);
        setAudioFileSize((blob.size / (1024 * 1024)).toFixed(2) + ' MB');
        setAudioDuration(recordingSecondsRef.current || 30);
      };
      mediaRecorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);
      recordingSecondsRef.current = 0;
      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds(s => {
          const next = s + 1;
          recordingSecondsRef.current = next;
          return next;
        });
      }, 1000);
    } catch (err) {
      showEditorialToast({
        title: 'Microphone Unavailable',
        message: "Microphone permission was not granted or microphone not detected. You can use 'Upload Audio' or 'Pre-Recorded Sample' instead.",
        variant: 'warning'
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      if (mediaRecorderRef.current.stream) {
        mediaRecorderRef.current.stream.getTracks().forEach(t => t.stop());
      }
      setIsRecording(false);
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    }
  };

  // Handlers
  const handleCreateTest = async (e) => {
    e.preventDefault();
    if (!testTitle.trim() || !testPassage.trim()) {
      showEditorialToast({
        title: 'Missing Test Details',
        message: 'Please provide both a Dictation Title and Master Benchmark Passage.',
        variant: 'warning'
      });
      return;
    }

    const finalAudioUrl = audioUrl || "/assets/sample-dictation.mp3";
    const finalDuration = audioDuration || Math.round((testWords / (parseInt(testSpeed) || 80)) * 60) || 300;

    const payload = {
      title: testTitle.trim(),
      category: testCategory,
      speed: testSpeed,
      speedStr: testSpeed,
      speedWpm: parseInt(testSpeed) || 80,
      language: testLanguage,
      duration: `${Math.ceil(finalDuration / 60)} Mins`,
      typingDurationMins: Number(testTypingDurationMins) || 10,
      totalWords: Number(testWords) || 400,
      audioUrl: finalAudioUrl,
      audioDuration: finalDuration,
      attempts: 0,
      passageText: testPassage.trim(),
      audioFileName: audioFileName || 'calibrated-dictation.mp3',
      isPublished: Number(testIsPublished)
    };

    let createdId = Date.now();
    try {
      const res = await api.tests.create(payload);
      if (res?.test?.id) createdId = res.test.id;
    } catch (err) {
      console.warn('API test creation fallback to local state:', err);
    }

    const newTest = {
      ...payload,
      id: createdId
    };

    if (onAddStenoTest) {
      onAddStenoTest(newTest);
    } else {
      setLocalTests((prev) => [newTest, ...prev]);
    }

    setNewTestModalOpen(false);
    setTestTitle('');
    setTestPassage('');
    setAudioFile(null);
    setAudioFileName('');
    setAudioUrl('/assets/sample-dictation.mp3');
    setRecordedBlob(null);
    setIsPlayingPreview(false);
    setTranscriptFileName('');
    showEditorialToast({
      title: 'Dictation Test Configured',
      message: `Test "${newTest.title}" with audio track and master transcript is now live in the Audio Dictation Vault.`,
      variant: 'success'
    });
  };

  const handleOpenEditTest = (testItem) => {
    setEditingTest(testItem);
    setEditTestTitle(testItem.title || '');
    setEditTestCategory(testItem.category || 'SSC Steno Grade C & D');
    setEditTestSpeed(testItem.speed || '80 WPM');
    setEditTestLanguage(testItem.language || 'English');
    setEditTestWords(testItem.totalWords || 400);
    setEditTestAudioUrl(testItem.audioUrl || '/assets/sample-dictation.mp3');
    setEditTestAudioDuration(testItem.audioDuration || 300);
    setEditTestTypingDurationMins(testItem.typingDurationMins || 10);
    setEditTestPassage(testItem.passageText || '');
    setEditTestIsPublished(testItem.isPublished ?? 1);
  };

  const handleUpdateTest = async (e) => {
    e.preventDefault();
    if (!editingTest) return;

    const payload = {
      title: editTestTitle.trim(),
      category: editTestCategory,
      speedWpm: parseInt(editTestSpeed) || 80,
      speedStr: editTestSpeed,
      language: editTestLanguage,
      totalWords: Number(editTestWords) || 400,
      audioUrl: editTestAudioUrl,
      audioDuration: editTestAudioDuration,
      typingDurationMins: Number(editTestTypingDurationMins) || 10,
      passageText: editTestPassage.trim(),
      isPublished: Number(editTestIsPublished)
    };

    try {
      await api.tests.update(editingTest.id, payload);
    } catch (err) {
      console.warn('API test update fallback to local:', err);
    }

    const updated = {
      ...editingTest,
      ...payload,
      speed: editTestSpeed,
      duration: `${Math.ceil(editTestAudioDuration / 60)} Mins`
    };

    if (onUpdateStenoTest) {
      onUpdateStenoTest(editingTest.id, updated);
    } else {
      setLocalTests(prev => prev.map(t => t.id === editingTest.id ? updated : t));
    }

    setEditingTest(null);
    showEditorialToast({
      title: 'Dictation Test Updated',
      message: `Dictation test "${payload.title}" updated successfully.`,
      variant: 'success'
    });
  };

  const handleTogglePublish = async (testItem) => {
    const currentStatus = testItem.isPublished ?? 1;
    const newStatus = currentStatus === 1 ? 0 : 1;

    try {
      await api.tests.togglePublish(testItem.id);
    } catch (err) {
      console.warn('API toggle publish fallback to local:', err);
    }

    const updated = { ...testItem, isPublished: newStatus };

    if (onUpdateStenoTest) {
      onUpdateStenoTest(testItem.id, updated);
    } else {
      setLocalTests(prev => prev.map(t => t.id === testItem.id ? updated : t));
    }
  };

  const handleDeleteTest = async (id, title) => {
    const confirmed = await showEditorialConfirm({
      title: 'Delete Dictation Test',
      subtitle: 'Permanent vault removal',
      message: `Are you sure you want to permanently delete dictation test "${title}" and all its attempt records?`,
      confirmLabel: 'Delete Test',
      cancelLabel: 'Cancel',
      variant: 'danger'
    });
    if (confirmed) {
      try {
        await api.tests.delete(id);
      } catch (err) {
        console.warn('API test delete fallback to local:', err);
      }
      if (onDeleteStenoTest) {
        onDeleteStenoTest(id);
      } else {
        setLocalTests(prev => prev.filter(t => t.id !== id));
      }
      showEditorialToast({
        title: 'Dictation Test Deleted',
        message: `"${title}" has been removed from the vault.`,
        variant: 'success'
      });
    }
  };

  const handleOpenAttempts = async (testItem) => {
    setViewingAttemptsTest(testItem);
    setIsLoadingAttempts(true);
    setTestAttemptsList([]);

    try {
      const res = await api.tests.getAttempts(testItem.id);
      if (res.success && res.attempts) {
        setTestAttemptsList(res.attempts);
      }
    } catch (err) {
      console.warn('Failed to fetch attempts from API:', err);
      setTestAttemptsList([]);
    } finally {
      setIsLoadingAttempts(false);
    }
  };

  const handleCreateStudent = (e) => {
    e.preventDefault();
    if (!studentName.trim() || !studentEmail.trim()) return;

    const newStudent = {
      id: Date.now(),
      name: studentName,
      rollNo: studentRoll,
      email: studentEmail,
      targetExam: studentExam,
      plan: studentPlan,
      speed: 70,
      accuracy: 90,
      daysRemaining: studentPlan.includes('12') ? 365 : studentPlan.includes('6') ? 180 : 30,
      status: "Active"
    };

    setStudents([newStudent, ...students]);
    setNewStudentModalOpen(false);
    setStudentName('');
    setStudentEmail('');
    showEditorialToast({
      title: 'Candidate Enrolled',
      message: `Candidate "${newStudent.name}" enrolled successfully with Roll No ${newStudent.rollNo}.`,
      variant: 'success'
    });
  };

  const toggleStudentStatus = async (id) => {
    try {
      const res = await api.admin.toggleStudentStatus(id);
      setStudents(students.map(s => s.id === id ? { ...s, status: res.status } : s));
    } catch {
      setStudents(students.map(s => s.id === id ? { ...s, status: s.status === 'Active' ? 'Suspended' : 'Active' } : s));
    }
  };

  const extendStudentPlan = async (id) => {
    try {
      const res = await api.admin.extendStudentPass(id, 30);
      setStudents(students.map(s => {
        if (s.id === id) {
          return { ...s, daysRemaining: (s.daysRemaining || 0) + 30, status: 'Active' };
        }
        return s;
      }));
      showEditorialToast({
        title: 'Validity Extended',
        message: res.message || 'Candidate subscription extended by +30 Days.',
        variant: 'success'
      });
    } catch (e) {
      showEditorialToast({
        title: 'Extension Failed',
        message: `Failed to extend plan: ${e.message}`,
        variant: 'warning'
      });
    }
  };

  const resetStudentPassword = async (id, name) => {
    const customPass = prompt(`Set new password for ${name} (or leave blank to auto-generate):`, "");
    if (customPass === null) return;
    try {
      const res = await api.admin.resetStudentPassword(id, customPass.trim() || undefined);
      showEditorialToast({
        title: 'Password Reset',
        message: `Password for ${name} set to ${res.tempPassword || customPass}. Share this directly with the candidate.`,
        variant: 'success'
      });
    } catch (e) {
      showEditorialToast({
        title: 'Password Reset Failed',
        message: `Failed to reset password: ${e.message}`,
        variant: 'warning'
      });
    }
  };

  const deleteStudent = async (id, name) => {
    const confirmed = await showEditorialConfirm({
      title: 'Remove Candidate',
      subtitle: 'Permanent account & history deletion',
      message: `Are you sure you want to permanently remove candidate "${name}"?\n\nThis will delete all their records, test attempts, and enrollment history. This action cannot be undone.`,
      confirmLabel: 'Remove Candidate',
      cancelLabel: 'Keep Candidate',
      variant: 'danger'
    });
    if (!confirmed) {
      return;
    }
    try {
      const res = await api.admin.deleteStudent(id);
      setStudents(prev => prev.filter(s => s.id !== id));
      setBackendStats(prev => prev ? {
        ...prev,
        totalStudents: Math.max(0, (prev.totalStudents || 0) - 1),
        activeSubscriptions: Math.max(0, (prev.activeSubscriptions || 0) - 1)
      } : null);
      showEditorialToast({
        title: 'Candidate Removed',
        message: res?.message || `Candidate "${name}" removed successfully.`,
        variant: 'success'
      });
    } catch (e) {
      setStudents(prev => prev.filter(s => s.id !== id));
      setBackendStats(prev => prev ? {
        ...prev,
        totalStudents: Math.max(0, (prev.totalStudents || 0) - 1)
      } : null);
      showEditorialToast({
        title: 'Candidate Removed',
        message: `Candidate "${name}" removed from candidate roster.`,
        variant: 'warning'
      });
    }
  };

  const deleteTest = async (id) => {
    const confirmed = await showEditorialConfirm({
      title: 'Remove Dictation Test',
      subtitle: 'Active vault update',
      message: 'Are you sure you want to remove this dictation test from the active vault?',
      confirmLabel: 'Remove Test',
      cancelLabel: 'Cancel',
      variant: 'danger'
    });
    if (confirmed) {
      if (onDeleteStenoTest) {
        onDeleteStenoTest(id);
      } else {
        setLocalTests((prev) => prev.filter(t => t.id !== id));
      }
      showEditorialToast({
        title: 'Test Removed',
        message: 'Dictation test removed from the active vault.',
        variant: 'success'
      });
    }
  };

  const updateTypingPassage = (text) => {
    setTypingPassage(text);
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    setTypingWords(words);
  };

  const handleTypingFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setTypingFileName(file.name);
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target.result;
        if (typeof content === 'string') {
          updateTypingPassage(content);
          if (!typingTitle.trim()) {
            const cleanName = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
            setTypingTitle(cleanName);
          }
        }
      };
      reader.readAsText(file);
    }
  };

  const handleCreateTypingTest = (e) => {
    e.preventDefault();
    if (!typingTitle.trim() || !typingPassage.trim()) {
      showEditorialToast({
        title: 'Missing Exercise Details',
        message: 'Please provide both an Exercise Title and Master Benchmark Passage text.',
        variant: 'warning'
      });
      return;
    }

    const calculatedWords = typingWords || (typingPassage.trim() ? typingPassage.trim().split(/\s+/).length : 350);
    const difficultyDots = typingDifficulty === 'Easy' ? 1 : typingDifficulty === 'Medium' ? 2 : 3;

    const newExercise = {
      id: Date.now(),
      name: typingTitle,
      language: typingLanguage,
      words: calculatedWords,
      time: typingDuration,
      difficulty: typingDifficulty,
      difficultyDots,
      authority: typingAuthority,
      category: typingCategory,
      targetSpeed: typingTargetSpeed,
      avgAccuracy: "96.5%",
      completedCount: 0,
      passageText: typingPassage
    };

    if (onAddTypingTest) {
      onAddTypingTest(newExercise);
    } else {
      setLocalTypingTests((prev) => [newExercise, ...prev]);
    }
    setNewTypingModalOpen(false);
    
    // Reset form
    setTypingTitle('');
    setTypingPassage('');
    setTypingWords(0);
    setTypingFileName('');
    setVaultViewMode('typing');

    showEditorialToast({
      title: 'Typing Exercise Published',
      message: `Text-Only Typing Exercise "${newExercise.name}" has been published to the Typing Studio.`,
      variant: 'success'
    });
  };

  const deleteTypingTest = async (id) => {
    const confirmed = await showEditorialConfirm({
      title: 'Delete Typing Exercise',
      subtitle: 'Typing Studio vault update',
      message: 'Are you sure you want to delete this text typing exercise?',
      confirmLabel: 'Delete Exercise',
      cancelLabel: 'Cancel',
      variant: 'danger'
    });
    if (confirmed) {
      if (onDeleteTypingTest) {
        onDeleteTypingTest(id);
      } else {
        setLocalTypingTests((prev) => prev.filter(t => t.id !== id));
      }
      showEditorialToast({
        title: 'Exercise Deleted',
        message: 'Text typing exercise has been deleted.',
        variant: 'success'
      });
    }
  };

  const loadSampleTypingPassage = (type) => {
    if (type === 'court') {
      const sample = `In the High Court of Judicature at Patna. Criminal Appeal No. 748 of 2024. The present appeal has been preferred against the judgment of conviction and order of sentence rendered by the learned Sessions Judge in Sessions Trial No. 112 of 2021, whereby the sole appellant has been convicted under Section 302 of the Indian Penal Code and sentenced to undergo rigorous imprisonment for life along with fine of ten thousand rupees. The prosecution case, as unfolded by the first informant in the fardbeyan recorded by the Station House Officer, is that on the date of occurrence at around 6:30 PM, the deceased was returning from the weekly village market. Near the irrigation canal culvert, the appellant armed with an iron rod intercepted the victim and inflicted fatal blow on his vital organs. The learned counsel appearing for the appellant has vigorously argued that there was no independent corroboration of the testimony of interested witnesses, and forensic recovery of weapon remains doubtful. We have carefully scrutinized the depositions of all prosecution witnesses and the medical autopsy report. In our considered opinion, the chain of circumstances points unerringly towards the guilt of the accused without reasonable doubt.`;
      updateTypingPassage(sample);
      setTypingTitle('Patna High Court Criminal Appeal Judgment');
      setTypingAuthority('Patna High Court');
      setTypingCategory('Judicial Precedent');
    } else if (type === 'ssc') {
      const sample = `Government of India, Staff Selection Commission. Recruitment to the post of Lower Division Clerk, Junior Secretariat Assistant and Data Entry Operators. In accordance with the executive guidelines and civil service examination regulations, the skill test shall be conducted on computer keyboards with standard QWERTY layout. The typing speed test of 35 words per minute in English or 30 words per minute in Hindi corresponds to approximately 10,500 key depressions per hour or 9,000 key depressions per hour respectively on the basis of average 5 key depressions for each word. Candidates must maintain strict posture and focus on the display monitor. Any deliberate alteration of the text software or unauthorized keystrokes will lead to immediate disqualification. The evaluation will account for total words typed, half mistakes, and full mistakes in accordance with the published examination scheme.`;
      updateTypingPassage(sample);
      setTypingTitle('SSC Tier-II Official Secretariat Memorandum');
      setTypingAuthority('SSC CGL / CHSL Tier-II');
      setTypingCategory('Official Memorandum');
    } else if (type === 'hindi') {
      const sample = `उच्च न्यायालय पटना। सिविल अपील संख्या ४५२। प्रस्तुत अपील विद्वान अधीनस्थ न्यायालय के निर्णय के विरुद्ध दाखिल की गई है। वादी ने अपने वाद पत्र में यह अभिकथन किया था कि विवादित भूमि पर उसका पैतृक अधिकार रहा है और प्रतिवादीगण बिना किसी वैध अधिकार के उस पर अतिक्रमण करने का प्रयास कर रहे हैं। दोनों पक्षों के साक्ष्यों का सम्यक अनुशीलन करने के पश्चात यह न्यायालय इस निष्कर्ष पर पहुंचता है कि प्रार्थी का स्वत्व पूर्ण रूप से सिद्ध होता है। अतः यह अपील स्वीकार की जाती है तथा वाद डिक्री किया जाता है।`;
      updateTypingPassage(sample);
      setTypingTitle('पटना उच्च न्यायालय - सिविल अपील निर्णय (हिंदी)');
      setTypingAuthority('Patna High Court');
      setTypingCategory('Judicial Precedent');
      setTypingLanguage('Hindi (Mangal)');
    }
  };

  // Quick Student Counts
  const countAll = students.length;
  const countActive = students.filter(s => s.status === 'Active' && s.daysRemaining > 0).length;
  const countExpiring = students.filter(s => s.daysRemaining > 0 && s.daysRemaining <= 30).length;
  const countExpired = students.filter(s => s.daysRemaining === 0 || s.status !== 'Active').length;

  // Filtered Students
  const filteredStudents = students.filter(s => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q || 
      s.name.toLowerCase().includes(q) ||
      s.rollNo.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      s.targetExam.toLowerCase().includes(q);
    const matchesPlan = filterPlan === 'All' || s.plan.includes(filterPlan);
    const matchesStatus = statusFilter === 'All' ||
      (statusFilter === 'Active' && s.status === 'Active' && s.daysRemaining > 0) ||
      (statusFilter === 'Expiring' && s.daysRemaining > 0 && s.daysRemaining <= 30) ||
      (statusFilter === 'Expired' && (s.daysRemaining === 0 || s.status !== 'Active'));
    return matchesSearch && matchesPlan && matchesStatus;
  });

  // Reset candidate page when filters change
  useEffect(() => {
    setCandidatePage(1);
  }, [searchQuery, filterPlan, statusFilter]);

  const candidateTotalPages = Math.ceil(filteredStudents.length / candidatePageSize) || 1;
  const safeCandidatePage = Math.max(1, Math.min(candidatePage, candidateTotalPages));
  const candidateStartIndex = (safeCandidatePage - 1) * candidatePageSize;
  const candidateEndIndex = Math.min(candidateStartIndex + candidatePageSize, filteredStudents.length);
  const paginatedStudents = useMemo(() => {
    return filteredStudents.slice(candidateStartIndex, candidateEndIndex);
  }, [filteredStudents, candidateStartIndex, candidateEndIndex]);

  const txnTotalPages = Math.ceil(transactions.length / txnPageSize) || 1;
  const safeTxnPage = Math.max(1, Math.min(txnPage, txnTotalPages));
  const txnStartIndex = (safeTxnPage - 1) * txnPageSize;
  const txnEndIndex = Math.min(txnStartIndex + txnPageSize, transactions.length);
  const paginatedTransactions = useMemo(() => {
    return transactions.slice(txnStartIndex, txnEndIndex);
  }, [transactions, txnStartIndex, txnEndIndex]);

  const getPassBadgeClass = (plan) => {
    if (!plan || plan.includes('No Active')) return 'pass-default';
    if (plan.includes('12-Month') || plan.includes('12 Month') || plan.includes('Annual')) return 'pass-annual';
    if (plan.includes('6-Month') || plan.includes('6 Month') || plan.includes('Scholar')) return 'pass-scholar';
    if (plan.includes('Monthly')) return 'pass-monthly';
    if (plan.includes('1-Day') || plan.includes('1 Day') || plan.includes('Sprint')) return 'pass-sprint';
    return 'pass-default';
  };

  const formatPassName = (plan) => {
    if (!plan || plan === 'No Active Plan' || plan.includes('No Active')) return 'No Active Plan';
    if (plan.includes('12 Month') || plan.includes('12-Month') || plan.includes('Annual')) return '12-Mo Pro';
    if (plan.includes('6 Month') || plan.includes('6-Month') || plan.includes('Scholar')) return '6-Mo Scholar';
    if (plan.includes('Monthly') || plan.includes('Test Series')) return 'Monthly Pass';
    if (plan.includes('1 Day') || plan.includes('1-Day') || plan.includes('Sprint')) return '1-Day Sprint';
    return plan.length > 16 ? `${plan.slice(0, 14)}...` : plan;
  };

  const formatExamName = (exam) => {
    if (!exam) return 'General';
    if (exam.includes('Patna High Court & SSC')) return 'Patna HC & SSC';
    if (exam.includes('Patna High Court')) return 'Patna HC';
    if (exam.includes('SSC Steno Grade')) return exam.replace('SSC Steno Grade', 'SSC Gr.');
    if (exam.includes('Jharkhand High Court')) return 'Jharkhand HC';
    return exam;
  };

  // SECURITY CLEARANCE GATE
  if (!isAdminAuthenticated) {
    return (
      <div className="admin-lock-screen-wrapper">
        <div className="admin-lock-card">
          <div className="admin-lock-shield-badge">
            <Lock size={26} color="#FFFFFF" strokeWidth={2.2} />
          </div>

          <div className="admin-lock-header">
            <div className="badge-restricted-pill">
              <ShieldAlert size={12} />
              <span>Restricted Administration Clearance</span>
            </div>
            <h2>Director & Faculty Console</h2>
            <p>
              This portal manages confidential student admissions, exam question repositories, and financial records for Gaya Shorthand Classes.
            </p>
          </div>

          {/* Continue with Google Primary Clearance */}
          <div style={{ marginBottom: '1.25rem' }}>
            <button
              type="button"
              className="btn-continue-google"
              onClick={() => handleGoogleAdminLogin()}
              disabled={isVerifying}
              title="Authenticate and unlock Faculty Admin Console directly with Google"
            >
              <GoogleIcon />
              <span>Continue with Google</span>
            </button>

            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '0.5rem' }}>
              <button
                type="button"
                onClick={() => setShowGoogleChooser(true)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  fontSize: '0.76rem',
                  color: '#475569',
                  textDecoration: 'underline',
                  cursor: 'pointer'
                }}
              >
                Sign in with another Google Email →
              </button>
            </div>
          </div>

          <div className="google-auth-divider">
            <span>OR ENTER MASTER PIN</span>
          </div>

          <form onSubmit={handlePasscodeSubmit} className="admin-lock-form">
            <label className="admin-lock-label" htmlFor="admin-pin-input">
              Faculty Master Passcode / PIN
            </label>
            <div className="admin-input-group">
              <Key size={16} className="input-icon-left" />
              <input
                id="admin-pin-input"
                type={showPasscode ? 'text' : 'password'}
                value={passcode}
                onChange={(e) => { setPasscode(e.target.value); setPasscodeError(''); }}
                placeholder="Enter Director Passcode..."
                className={`admin-passcode-input ${passcodeError ? 'input-error' : ''}`}
                autoFocus
              />
              <button
                type="button"
                className="input-eye-btn"
                onClick={() => setShowPasscode(!showPasscode)}
                tabIndex={-1}
                aria-label="Toggle password visibility"
              >
                {showPasscode ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {passcodeError && (
              <div className="admin-passcode-error">
                <AlertCircle size={14} />
                <span>{passcodeError}</span>
              </div>
            )}

            {import.meta.env.DEV && (
              <div className="admin-pin-hint-card" style={{ backgroundColor: '#FAF7F2', borderColor: '#E8DFD3' }}>
                <span className="hint-label" style={{ color: '#594A4D' }}>Faculty Demo Passcode:</span>
                <code className="hint-code" style={{ backgroundColor: '#EFE7DC', color: '#231418', cursor: 'pointer' }} onClick={() => setPasscode('8080')}>8080</code>
              </div>
            )}

            <div className="admin-lock-actions">
              <button 
                type="button" 
                className="btn btn-secondary w-full"
                onClick={() => {
                  if (onLogout) onLogout();
                  else setCurrentTab('landing');
                }}
                style={{ borderRadius: '9999px' }}
              >
                <ArrowLeft size={15} />
                <span>Return to Homepage</span>
              </button>
              <button 
                type="submit" 
                className="btn btn-primary w-full"
                disabled={!passcode.trim() || isVerifying}
                style={{ borderRadius: '9999px', backgroundColor: '#231418', borderColor: '#231418', color: '#FAF6F0' }}
              >
                {isVerifying ? (
                  <span>Verifying...</span>
                ) : (
                  <>
                    <ShieldCheck size={16} />
                    <span>Authorize & Enter</span>
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="admin-lock-footer-info">
            <span>© Gaya Shorthand Classes • Protected Academic Network</span>
          </div>
        </div>

        {/* Modal: Google Account Chooser for Admin Clearance */}
        {showGoogleChooser && (
          <div className="google-account-chooser-modal" onClick={() => setShowGoogleChooser(false)}>
            <div className="google-account-chooser-card" onClick={(e) => e.stopPropagation()}>
              <div className="google-chooser-header">
                <GoogleIcon />
                <div>
                  <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#0F172A' }}>
                    Choose Google Clearance Account
                  </h4>
                  <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: '#64748B' }}>
                    Gaya Shorthand Classes Academic Director Access
                  </p>
                </div>
              </div>

              {/* Preset 1: Director Primary Account */}
              <div 
                className="google-account-item"
                onClick={() => handleGoogleAdminLogin('stenoplus.in@gmail.com', 'Shadab Sir (Director)')}
              >
                <div className="google-account-avatar" style={{ background: '#0F172A' }}>
                  SP
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#0F172A' }}>
                    Shadab Sir (Director)
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
                    stenoplus.in@gmail.com • Verified Faculty Lead & Host
                  </div>
                </div>
                <ShieldCheck size={16} color="#059669" />
              </div>

              {/* Option 2: Custom Google / Gmail Account */}
              <div style={{ marginTop: '1rem', padding: '0.9rem', background: '#F8FAFC', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                <span style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: '0.4rem' }}>
                  Use Your Custom Google / Gmail Account:
                </span>
                <input 
                  type="email"
                  className="field-input"
                  placeholder="e.g. director.shorthand@gmail.com"
                  value={googleCustomEmail}
                  onChange={(e) => setGoogleCustomEmail(e.target.value)}
                  style={{ marginBottom: '0.5rem', background: '#FFFFFF' }}
                />
                <input 
                  type="text"
                  className="field-input"
                  placeholder="Your Full Name (e.g. Shadab Khan)"
                  value={googleCustomName}
                  onChange={(e) => setGoogleCustomName(e.target.value)}
                  style={{ marginBottom: '0.65rem', background: '#FFFFFF' }}
                />
                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    style={{ padding: '0.4rem 0.8rem', fontSize: '0.78rem' }}
                    onClick={() => setShowGoogleChooser(false)}
                  >
                    Cancel
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-primary" 
                    style={{ padding: '0.45rem 1rem', fontSize: '0.78rem', background: '#231418', borderColor: '#231418', color: '#FAF6F0', borderRadius: '9999px' }}
                    disabled={!googleCustomEmail.includes('@') || isVerifying}
                    onClick={() => handleGoogleAdminLogin(googleCustomEmail.trim(), googleCustomName.trim() || 'Faculty Director')}
                  >
                    {isVerifying ? 'Authorizing...' : 'Authorize as Director'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="admin-portal-wrapper">
      
      {/* Top Admin Navigation Header — Clean Warm Cream Floating Bar */}
      <div className="sticky top-3 z-30 max-w-7xl mx-auto px-6 mb-5 w-full box-border" style={{ position: 'sticky', top: '12px', zIndex: 30, maxWidth: '1280px', margin: '0 auto 20px', padding: '0 24px', width: '100%', boxSizing: 'border-box' }}>
        <header 
          className="h-14 bg-[#FFFFFF]/95 backdrop-blur-md border border-[#E5DBD0] rounded-full px-4 sm:px-5 flex items-center justify-between gap-4 shadow-[0_6px_24px_rgba(35,20,24,0.06)] w-full"
          style={{
            height: '56px',
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            border: '1px solid #E5DBD0',
            borderRadius: '9999px',
            padding: '0 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            boxShadow: '0 6px 24px rgba(35, 20, 24, 0.06)',
            boxSizing: 'border-box',
            width: '100%'
          }}
        >
          {/* Left Brand & Role (Single Crisp Line) */}
          <div className="flex items-center gap-3 min-w-0" style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
            <img 
              src="/assets/logo-big-s.png" 
              alt="Shorthand Plus" 
              className="w-7 h-7 object-contain shrink-0"
              style={{
                width: '28px',
                height: '28px',
                objectFit: 'contain',
                flexShrink: 0
              }}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <span 
              className="text-sm font-bold tracking-tight text-[#231418] whitespace-nowrap font-sans"
              style={{
                fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
                fontSize: '14px',
                fontWeight: 700,
                letterSpacing: '-0.01em',
                color: '#231418',
                whiteSpace: 'nowrap'
              }}
            >
              SHORTHAND PLUS
            </span>

            <span className="hidden sm:block h-4 w-px bg-[#E0D5C7]" style={{ height: '16px', width: '1px', backgroundColor: '#E0D5C7', flexShrink: 0 }} />

            <span 
              className="hidden sm:inline text-xs font-medium text-[#594A4D] whitespace-nowrap font-sans"
              style={{
                fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
                fontSize: '12px',
                fontWeight: 500,
                color: '#594A4D',
                whiteSpace: 'nowrap'
              }}
            >
              Director Console
            </span>

            <span 
              className="hidden md:inline-flex items-center gap-1.5 bg-[#EFE7DC] text-[#594A4D] text-[10px] font-semibold uppercase tracking-[0.12em] px-2.5 py-0.5 rounded-full"
              style={{
                backgroundColor: '#EFE7DC',
                color: '#594A4D',
                fontSize: '10px',
                fontWeight: 600,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                padding: '2px 10px',
                borderRadius: '9999px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <span 
                style={{ 
                  width: '5px', 
                  height: '5px', 
                  borderRadius: '50%', 
                  backgroundColor: '#1F6B48', 
                  display: 'inline-block',
                  flexShrink: 0
                }} 
              />
              <span>Super Admin</span>
            </span>
          </div>

          {/* Right Action Controls (Clean, Compact & Aligned) */}
          <div className="flex items-center gap-2 shrink-0" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
            <button 
              type="button"
              onClick={() => setCurrentTab('online-classes')}
              className="text-xs font-medium text-[#594A4D] hover:text-[#231418] px-3 py-1.5 rounded-full hover:bg-[#EFE7DC]/70 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap font-sans"
              style={{
                fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
                fontSize: '12px',
                fontWeight: 500,
                color: '#594A4D',
                backgroundColor: 'transparent',
                border: 'none',
                padding: '6px 12px',
                borderRadius: '9999px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                whiteSpace: 'nowrap',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(239, 231, 220, 0.7)';
                e.currentTarget.style.color = '#231418';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = '#594A4D';
              }}
              title="Open Candidate Portal"
            >
              <span>Candidate Portal</span>
            </button>

            <span className="h-4 w-px bg-[#E5DBD0]" style={{ height: '16px', width: '1px', backgroundColor: '#E5DBD0', flexShrink: 0 }} />

            {/* 2. Lock Button */}
            <button 
              type="button"
              className="bg-[#FBF8F3] hover:bg-[#EFE7DC] border border-[#E0D5C7] text-[#231418] px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap font-sans"
              onClick={handleLockConsole}
              style={{
                fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
                backgroundColor: '#FBF8F3',
                border: '1px solid #E0D5C7',
                color: '#231418',
                padding: '6px 14px',
                borderRadius: '9999px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                whiteSpace: 'nowrap',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#EFE7DC';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#FBF8F3';
              }}
              title="Lock Console & Clear Clearance Session"
            >
              <Lock size={13} />
              <span>Lock</span>
            </button>

            {/* 3. Sign Out Button */}
            {onLogout && (
              <button 
                type="button"
                className="bg-[#231418] hover:bg-[#991B1B] text-[#FAF6F0] px-4 py-1.5 rounded-full text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap font-sans"
                onClick={onLogout}
                style={{
                  fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
                  backgroundColor: '#231418',
                  border: '1px solid #231418',
                  color: '#FAF6F0',
                  padding: '6px 16px',
                  borderRadius: '9999px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#991B1B';
                  e.currentTarget.style.borderColor = '#991B1B';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#231418';
                  e.currentTarget.style.borderColor = '#231418';
                }}
                title="Sign Out to Homepage"
              >
                <LogOut size={13} />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </header>
      </div>

      {/* Main Admin Body */}
      <div className="admin-body-container">
        
        {/* KPI Summary Cards: Total Students, Total Audio Tests, Total Typing Tests */}
        <div className="admin-kpi-grid">
          <div 
            className="saas-card admin-kpi-card bg-white border border-[#E8DFD3] rounded-2xl px-5 py-4 flex items-center gap-4 shadow-[0_4px_16px_rgba(35,20,24,0.03)]"
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E8DFD3',
              borderRadius: '16px',
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              boxShadow: '0 4px 16px rgba(35, 20, 24, 0.03)',
              boxSizing: 'border-box'
            }}
          >
            <div 
              className="kpi-icon-wrap w-11 h-11 rounded-full bg-[#EFE7DC] text-[#991B1B] flex items-center justify-center shrink-0"
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                backgroundColor: '#EFE7DC',
                color: '#991B1B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <Users size={20} color="#991B1B" />
            </div>
            <div className="kpi-info-col" style={{ display: 'flex', flexDirection: 'column' }}>
              <span 
                className="kpi-label-text font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8A7B7E]"
                style={{
                  fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
                  fontSize: '10px',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.14em',
                  color: '#8A7B7E'
                }}
              >
                Total Students
              </span>
              <div 
                className="kpi-val-number font-sans font-bold text-2xl sm:text-[1.75rem] tracking-[-0.02em] leading-none text-[#231418] tabular-nums mt-1"
                style={{
                  fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
                  fontSize: 'clamp(1.5rem, 2vw, 1.75rem)',
                  fontWeight: 700,
                  letterSpacing: '-0.02em',
                  lineHeight: 1,
                  color: '#231418',
                  fontVariantNumeric: 'tabular-nums',
                  marginTop: '4px'
                }}
              >
                {backendStats?.totalStudents ?? students.length}
              </div>
              <span 
                className="kpi-trend font-sans text-xs font-medium text-[#1F6B48] mt-1.5"
                style={{
                  fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
                  fontSize: '12px',
                  fontWeight: 500,
                  color: '#1F6B48',
                  marginTop: '6px'
                }}
              >
                {backendStats?.activeSubscriptions ?? students.filter(s => s.status === 'Active' || s.status === 'active').length} Active Enrolled
              </span>
            </div>
          </div>

          <div 
            className="saas-card admin-kpi-card bg-white border border-[#E8DFD3] rounded-2xl px-5 py-4 flex items-center gap-4 shadow-[0_4px_16px_rgba(35,20,24,0.03)]"
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E8DFD3',
              borderRadius: '16px',
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              boxShadow: '0 4px 16px rgba(35, 20, 24, 0.03)',
              boxSizing: 'border-box'
            }}
          >
            <div 
              className="kpi-icon-wrap w-11 h-11 rounded-full bg-[#EFE7DC] text-[#991B1B] flex items-center justify-center shrink-0"
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                backgroundColor: '#EFE7DC',
                color: '#991B1B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <Headphones size={20} color="#991B1B" />
            </div>
            <div className="kpi-info-col" style={{ display: 'flex', flexDirection: 'column' }}>
              <span 
                className="kpi-label-text font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8A7B7E]"
                style={{
                  fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
                  fontSize: '10px',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.14em',
                  color: '#8A7B7E'
                }}
              >
                Total Audio Tests
              </span>
              <div 
                className="kpi-val-number font-sans font-bold text-2xl sm:text-[1.75rem] tracking-[-0.02em] leading-none text-[#231418] tabular-nums mt-1"
                style={{
                  fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
                  fontSize: 'clamp(1.5rem, 2vw, 1.75rem)',
                  fontWeight: 700,
                  letterSpacing: '-0.02em',
                  lineHeight: 1,
                  color: '#231418',
                  fontVariantNumeric: 'tabular-nums',
                  marginTop: '4px'
                }}
              >
                {backendStats?.totalAudioTests ?? tests.length} Tests
              </div>
              <span 
                className="kpi-trend font-sans text-xs font-medium text-[#594A4D] mt-1.5"
                style={{
                  fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
                  fontSize: '12px',
                  fontWeight: 500,
                  color: '#594A4D',
                  marginTop: '6px'
                }}
              >
                {tests.map(t => t.speed || t.speed_str).filter(Boolean).slice(0, 3).join(', ') || '80, 100 WPM'} Active Audio
              </span>
            </div>
          </div>

          <div 
            className="saas-card admin-kpi-card bg-white border border-[#E8DFD3] rounded-2xl px-5 py-4 flex items-center gap-4 shadow-[0_4px_16px_rgba(35,20,24,0.03)]"
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E8DFD3',
              borderRadius: '16px',
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              boxShadow: '0 4px 16px rgba(35, 20, 24, 0.03)',
              boxSizing: 'border-box'
            }}
          >
            <div 
              className="kpi-icon-wrap w-11 h-11 rounded-full bg-[#EFE7DC] text-[#991B1B] flex items-center justify-center shrink-0"
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                backgroundColor: '#EFE7DC',
                color: '#991B1B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <Keyboard size={20} color="#991B1B" />
            </div>
            <div className="kpi-info-col" style={{ display: 'flex', flexDirection: 'column' }}>
              <span 
                className="kpi-label-text font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8A7B7E]"
                style={{
                  fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
                  fontSize: '10px',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.14em',
                  color: '#8A7B7E'
                }}
              >
                Total Typing Tests
              </span>
              <div 
                className="kpi-val-number font-sans font-bold text-2xl sm:text-[1.75rem] tracking-[-0.02em] leading-none text-[#231418] tabular-nums mt-1"
                style={{
                  fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
                  fontSize: 'clamp(1.5rem, 2vw, 1.75rem)',
                  fontWeight: 700,
                  letterSpacing: '-0.02em',
                  lineHeight: 1,
                  color: '#231418',
                  fontVariantNumeric: 'tabular-nums',
                  marginTop: '4px'
                }}
              >
                {backendStats?.totalTypingTests ?? typingTests.length} Tests
              </div>
              <span 
                className="kpi-trend font-sans text-xs font-medium text-[#594A4D] mt-1.5"
                style={{
                  fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
                  fontSize: '12px',
                  fontWeight: 500,
                  color: '#594A4D',
                  marginTop: '6px'
                }}
              >
                {typingTests.map(t => (t.language && t.language.includes('Hindi')) ? 'Hindi' : 'English').filter((v, i, a) => a.indexOf(v) === i).join(' & ')} Practice Sets
              </span>
            </div>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="admin-tabs-nav-bar">
          <button 
            type="button"
            className={`admin-nav-tab ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <LayoutDashboard size={15} />
            <span>Candidates</span>
            <span className="admin-tab-count-pill">{students.length}</span>
          </button>
          <button 
            type="button"
            className={`admin-nav-tab ${activeTab === 'classes' ? 'active' : ''}`}
            onClick={() => setActiveTab('classes')}
          >
            <Video size={15} />
            <span>Live Classes</span>
            <span className="admin-tab-count-pill font-mono">
              {onlineClasses.filter(c => c.isLive).length > 0 ? `${onlineClasses.filter(c => c.isLive).length} Live` : onlineClasses.length}
            </span>
          </button>
          <button 
            type="button"
            className={`admin-nav-tab ${activeTab === 'courses' ? 'active' : ''}`}
            onClick={() => setActiveTab('courses')}
          >
            <GraduationCap size={15} />
            <span>Courses</span>
            <span className="admin-tab-count-pill font-mono">{coursesList.length}</span>
          </button>
          <button 
            type="button"
            className={`admin-nav-tab ${activeTab === 'tests' ? 'active' : ''}`}
            onClick={() => setActiveTab('tests')}
          >
            <Headphones size={15} />
            <span>Test Vault</span>
            <span className="admin-tab-count-pill">{tests.length + typingTests.length}</span>
          </button>
          <button 
            type="button"
            className={`admin-nav-tab ${activeTab === 'finance' ? 'active' : ''}`}
            onClick={() => setActiveTab('finance')}
          >
            <CreditCard size={15} />
            <span>Transactions</span>
            <span className="admin-tab-count-pill">UPI</span>
          </button>
          <button 
            type="button"
            className={`admin-nav-tab ${activeTab === 'announcements' ? 'active' : ''}`}
            onClick={() => setActiveTab('announcements')}
          >
            <Bell size={15} />
            <span>Notices &amp; Diplomas</span>
            <span className="admin-tab-count-pill">Govt</span>
          </button>
        </div>

        {/* TAB 1: Candidate Registry (Default) */}
        {activeTab === 'overview' && (
          <div className="saas-card admin-content-card">
            <div className="table-header-control-row">
              <div className="search-filter-pair">
                <div className="admin-search-box" style={{ borderRadius: '10px' }}>
                  <Search size={15} style={{ color: '#7A675E', flexShrink: 0 }} />
                  <input 
                    type="text"
                    placeholder="Search candidate by name, roll no, email, exam..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && <button onClick={() => setSearchQuery('')} className="clear-btn">×</button>}
                </div>
                <EditorialSelect
                  value={filterPlan}
                  onChange={(val) => setFilterPlan(val)}
                  options={[
                    { value: 'All', label: 'All Subscription Plans' },
                    { value: '12-Month', label: '12-Month Annual' },
                    { value: '6-Month', label: '6-Month Scholar' },
                    { value: 'Monthly', label: 'Monthly Pass' },
                    { value: '1-Day', label: '1-Day Sprint' }
                  ]}
                />
              </div>

              <div className="admin-header-actions-right" style={{ display: 'flex', gap: '0.65rem' }}>
                <button
                  type="button"
                  onClick={() => {
                    api.admin.downloadResultsCsv().catch((err) => {
                      showEditorialToast({
                        title: 'CSV Export Failed',
                        message: err.message || 'Please log in as Director to export CSV.',
                        variant: 'warning'
                      });
                    });
                  }}
                  className="btn-add-candidate-glow"
                  style={{ 
                    backgroundColor: '#231418', 
                    color: '#FAF6F0', 
                    border: '1px solid #231418', 
                    borderRadius: '9999px',
                    padding: '8px 18px',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    gap: '6px',
                    transition: 'all 0.15s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#3A2228'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#231418'}
                  title="Download complete examination results register as CSV"
                >
                  <Download size={14} />
                  <span>Export Results (CSV)</span>
                </button>
              </div>
            </div>

            {/* Quick Status Chips Bar */}
            <div className="admin-status-chips-bar">
              <div className="chips-group">
                <button 
                  type="button"
                  className={`status-chip-btn ${statusFilter === 'All' ? 'active' : ''}`}
                  onClick={() => setStatusFilter('All')}
                >
                  <span>All Aspirants</span>
                  <span className="chip-count">{countAll}</span>
                </button>
                <button 
                  type="button"
                  className={`status-chip-btn chip-active-state ${statusFilter === 'Active' ? 'active' : ''}`}
                  onClick={() => setStatusFilter('Active')}
                >
                  <span className="chip-dot dot-emerald" />
                  <span>Active</span>
                  <span className="chip-count">{countActive}</span>
                </button>
                <button 
                  type="button"
                  className={`status-chip-btn chip-expiring-state ${statusFilter === 'Expiring' ? 'active' : ''}`}
                  onClick={() => setStatusFilter('Expiring')}
                >
                  <span className="chip-dot dot-amber" />
                  <span>Expiring Soon (≤30d)</span>
                  <span className="chip-count">{countExpiring}</span>
                </button>
                <button 
                  type="button"
                  className={`status-chip-btn chip-expired-state ${statusFilter === 'Expired' ? 'active' : ''}`}
                  onClick={() => setStatusFilter('Expired')}
                >
                  <span className="chip-dot dot-rose" />
                  <span>Expired / Suspended</span>
                  <span className="chip-count">{countExpired}</span>
                </button>
              </div>

              <div className="filter-result-pill font-mono">
                <span>Showing <strong>{filteredStudents.length === 0 ? 0 : candidateStartIndex + 1}–{candidateEndIndex}</strong> of <strong>{filteredStudents.length}</strong> Candidates</span>
              </div>
            </div>

            <div className="table-responsive">
              <table className="corporate-table candidate-registry-table">
                <thead>
                  <tr>
                    <th>
                      <div className="th-content">
                        <Users size={13} />
                        <span>Candidate</span>
                      </div>
                    </th>
                    <th>
                      <div className="th-content">
                        <Key size={13} />
                        <span>Roll No</span>
                      </div>
                    </th>
                    <th>
                      <div className="th-content">
                        <Award size={13} />
                        <span>Target Exam</span>
                      </div>
                    </th>
                    <th>
                      <div className="th-content">
                        <CreditCard size={13} />
                        <span>Pass Plan</span>
                      </div>
                    </th>
                    <th>
                      <div className="th-content">
                        <Clock size={13} />
                        <span>Validity</span>
                      </div>
                    </th>
                    <th>
                      <div className="th-content">
                        <Gauge size={13} />
                        <span>Speed</span>
                      </div>
                    </th>
                    <th>
                      <div className="th-content">
                        <Activity size={13} />
                        <span>Status</span>
                      </div>
                    </th>
                    <th style={{ textAlign: 'right' }}>
                      <div className="th-content" style={{ justifyContent: 'flex-end' }}>
                        <span>Actions</span>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="empty-table-cell">
                        <div className="empty-state-box">
                          <AlertCircle size={32} className="text-muted" />
                          <h4>No matching candidates found</h4>
                          <p>Try refining your search keyword or clearing filters.</p>
                          <button 
                            className="btn btn-secondary btn-sm"
                            onClick={() => { setSearchQuery(''); setFilterPlan('All'); setStatusFilter('All'); }}
                          >
                            Reset All Filters
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    paginatedStudents.map((s) => (
                      <tr key={`stud-${s.id}`}>
                        <td>
                          <div className="admin-user-cell">
                            <div className="admin-avatar-bubble">
                              {s.name.charAt(0)}
                            </div>
                            <div className="admin-user-info">
                              <span className="admin-user-fullname" title={s.name}>{s.name}</span>
                              <span className="admin-user-email-text" title={s.email}>
                                <Mail size={11} className="admin-inline-mail-icon" />
                                <span className="admin-email-text">{s.email}</span>
                              </span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="admin-roll-capsule">
                            {s.rollNo}
                          </span>
                        </td>
                        <td>
                          <span className="admin-exam-capsule" title={s.targetExam}>
                            {formatExamName(s.targetExam)}
                          </span>
                        </td>
                        <td>
                          <span className={`admin-pass-chip ${getPassBadgeClass(s.plan)}`} title={s.plan}>
                            <Crown size={12} />
                            <span>{formatPassName(s.plan)}</span>
                          </span>
                        </td>
                        <td>
                          <div className="admin-validity-widget">
                            <div className="validity-text-row">
                              <span className={`validity-days-badge ${s.daysRemaining === 0 ? 'badge-expired' : s.daysRemaining <= 10 ? 'badge-urgent' : s.daysRemaining <= 30 ? 'badge-warning' : 'badge-good'}`}>
                                {s.daysRemaining === 0 ? 'Expired' : `${s.daysRemaining}d left`}
                              </span>
                            </div>
                            {s.daysRemaining > 0 && (
                              <div className="admin-validity-track">
                                <div 
                                  className={`admin-validity-progress ${s.daysRemaining <= 10 ? 'prog-red' : s.daysRemaining <= 30 ? 'prog-amber' : 'prog-green'}`} 
                                  style={{ width: `${Math.min(100, Math.round((s.daysRemaining / 365) * 100))}%` }} 
                                />
                              </div>
                            )}
                          </div>
                        </td>
                        <td>
                          <div className="admin-speed-widget">
                            <div className="speed-main-val">
                              <Gauge size={12} style={{ color: '#d97706' }} />
                              <span className="speed-number">{s.speed}</span>
                              <span className="speed-unit">WPM</span>
                            </div>
                            <span className="accuracy-subval">{s.accuracy}%</span>
                          </div>
                        </td>
                        <td>
                          <span className={`admin-status-indicator ${s.status === 'Active' && s.daysRemaining > 0 ? 'is-active' : 'is-inactive'}`}>
                            <span className="pulse-dot" />
                            <span>{s.daysRemaining === 0 ? 'Expired' : s.status}</span>
                          </span>
                        </td>
                        <td>
                          <div className="admin-actions-cluster">
                            <button 
                              className="admin-btn-action btn-extend"
                              onClick={() => extendStudentPlan(s.id)}
                              title="Extend validity +30 days (Saved to Database)"
                              style={{ 
                                padding: '5px 10px', 
                                fontSize: '11.5px', 
                                borderRadius: '9999px',
                                backgroundColor: '#F4EFE7',
                                color: '#594A4D',
                                border: '1px solid #E5DBD0',
                                whiteSpace: 'nowrap'
                              }}
                            >
                              <Clock size={11} />
                              <span>+30d</span>
                            </button>
                            <button 
                              className="admin-btn-action"
                              onClick={() => resetStudentPassword(s.id, s.name)}
                              title="Reset student password"
                              style={{ 
                                backgroundColor: '#FFFFFF', 
                                color: '#594A4D', 
                                border: '1px solid #DFD4C6', 
                                borderRadius: '9999px',
                                padding: '5px 10px', 
                                fontSize: '11.5px',
                                whiteSpace: 'nowrap'
                              }}
                            >
                              <Key size={11} />
                              <span>Reset</span>
                            </button>
                            <button 
                              className={`admin-btn-action ${s.status === 'Active' && s.daysRemaining > 0 ? 'btn-suspend' : 'btn-activate'}`}
                              onClick={() => toggleStudentStatus(s.id)}
                              title={s.status === 'Active' ? 'Suspend candidate account' : 'Activate candidate account'}
                              style={{ 
                                padding: '5px 10px', 
                                fontSize: '11.5px', 
                                borderRadius: '9999px',
                                backgroundColor: s.status === 'Active' && s.daysRemaining > 0 ? '#FCEEEE' : '#EBF5EF',
                                color: s.status === 'Active' && s.daysRemaining > 0 ? '#991B1B' : '#1F6B48',
                                border: `1px solid ${s.status === 'Active' && s.daysRemaining > 0 ? '#EED2D2' : '#CBE3D4'}`,
                                whiteSpace: 'nowrap'
                              }}
                            >
                              {s.status === 'Active' && s.daysRemaining > 0 ? 'Suspend' : 'Activate'}
                            </button>
                            <button 
                              type="button"
                              className="admin-btn-action btn-delete"
                              onClick={() => deleteStudent(s.id, s.name)}
                              title={`Permanently remove ${s.name} from portal`}
                              style={{ borderRadius: '9999px', padding: '5px 7px' }}
                            >
                              <Trash2 size={11} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Candidate Pagination Controls */}
            {filteredStudents.length > 0 && (
              <div 
                className="admin-table-pagination" 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  padding: '14px 24px',
                  marginTop: 0,
                  background: '#FFFFFF',
                  borderRadius: '0 0 16px 16px',
                  border: 'none',
                  borderTop: '1px solid #EFEAE2'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '12.5px', color: '#7A675E' }}>
                  <span>
                    Showing <strong style={{ color: '#231418' }}>{candidateStartIndex + 1}–{candidateEndIndex}</strong> of <strong style={{ color: '#231418' }}>{filteredStudents.length}</strong> candidates
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '12px', color: '#7A675E' }}>Rows per page:</span>
                    <EditorialSelect
                      value={candidatePageSize}
                      onChange={(val) => {
                        setCandidatePageSize(Number(val));
                        setCandidatePage(1);
                      }}
                      menuMinWidth="84px"
                      placement="up"
                      options={[
                        { value: 10, label: '10' },
                        { value: 20, label: '20' },
                        { value: 50, label: '50' }
                      ]}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <button
                    type="button"
                    onClick={() => setCandidatePage(prev => Math.max(prev - 1, 1))}
                    disabled={candidatePage <= 1}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '0.4rem 0.85rem',
                      borderRadius: '9999px',
                      border: '1px solid #E0D5C7',
                      background: candidatePage <= 1 ? '#F4EFE7' : '#FFFFFF',
                      color: candidatePage <= 1 ? '#8A7B7E' : '#231418',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: candidatePage <= 1 ? 'not-allowed' : 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <ChevronLeft size={14} />
                    <span>Previous</span>
                  </button>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {Array.from({ length: candidateTotalPages }, (_, i) => i + 1)
                      .filter(p => p === 1 || p === candidateTotalPages || Math.abs(p - candidatePage) <= 1)
                      .reduce((acc, p, idx, arr) => {
                        if (idx > 0 && p - arr[idx - 1] > 1) {
                          acc.push(-1);
                        }
                        acc.push(p);
                        return acc;
                      }, [])
                      .map((p, idx) => {
                        if (p === -1) {
                          return <span key={`ellipsis-${idx}`} style={{ padding: '0 4px', color: '#8A7B7E', fontSize: '0.82rem' }}>...</span>;
                        }
                        const isActive = p === candidatePage;
                        return (
                          <button
                            key={`cand-page-${p}`}
                            type="button"
                            onClick={() => setCandidatePage(p)}
                            style={{
                              minWidth: '32px',
                              height: '32px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              borderRadius: '9999px',
                              border: isActive ? '1px solid #231418' : '1px solid #E0D5C7',
                              background: isActive ? '#231418' : '#FFFFFF',
                              color: isActive ? '#FAF6F0' : '#231418',
                              fontSize: '0.82rem',
                              fontWeight: isActive ? 700 : 500,
                              cursor: 'pointer',
                              transition: 'all 0.15s ease'
                            }}
                          >
                            {p}
                          </button>
                        );
                      })
                    }
                  </div>

                  <button
                    type="button"
                    onClick={() => setCandidatePage(prev => Math.min(prev + 1, candidateTotalPages))}
                    disabled={candidatePage >= candidateTotalPages}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '0.4rem 0.85rem',
                      borderRadius: '9999px',
                      border: '1px solid #E0D5C7',
                      background: candidatePage >= candidateTotalPages ? '#F4EFE7' : '#FFFFFF',
                      color: candidatePage >= candidateTotalPages ? '#8A7B7E' : '#231418',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: candidatePage >= candidateTotalPages ? 'not-allowed' : 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <span>Next</span>
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Dictation & Test Vault Manager */}
        {activeTab === 'tests' && (
          <div className="saas-card admin-content-card">
            {/* Vault Type Sub-navigation Toggle */}
            <div style={{ padding: '20px 24px 0 24px' }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '4px',
                  backgroundColor: '#FAF7F2',
                  border: '1px solid #E8DFD3',
                  borderRadius: '9999px'
                }}
              >
                <button
                  type="button"
                  onClick={() => setVaultViewMode('audio')}
                  style={{
                    position: 'relative',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '7px 16px',
                    borderRadius: '9999px',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    backgroundColor: 'transparent',
                    color: vaultViewMode === 'audio' ? '#FAF6F0' : '#594A4D',
                    transition: 'color 0.2s ease'
                  }}
                >
                  {vaultViewMode === 'audio' && (
                    <motion.span
                      layoutId="vault-subnav-active-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                      style={{
                        position: 'absolute',
                        inset: 0,
                        borderRadius: '9999px',
                        backgroundColor: '#231418',
                        zIndex: 0
                      }}
                    />
                  )}
                  <Headphones size={14} style={{ position: 'relative', zIndex: 1 }} />
                  <span style={{ position: 'relative', zIndex: 1 }}>Audio Dictations (Shorthand)</span>
                  <span
                    style={{
                      position: 'relative',
                      zIndex: 1,
                      fontSize: '11px',
                      fontWeight: 700,
                      padding: '1px 8px',
                      borderRadius: '9999px',
                      backgroundColor: vaultViewMode === 'audio' ? '#991B1B' : '#EFE7DC',
                      color: vaultViewMode === 'audio' ? '#FFFFFF' : '#594A4D',
                      transition: 'background-color 0.2s ease, color 0.2s ease'
                    }}
                  >
                    {tests.length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setVaultViewMode('typing')}
                  style={{
                    position: 'relative',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '7px 16px',
                    borderRadius: '9999px',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    backgroundColor: 'transparent',
                    color: vaultViewMode === 'typing' ? '#FAF6F0' : '#594A4D',
                    transition: 'color 0.2s ease'
                  }}
                >
                  {vaultViewMode === 'typing' && (
                    <motion.span
                      layoutId="vault-subnav-active-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                      style={{
                        position: 'absolute',
                        inset: 0,
                        borderRadius: '9999px',
                        backgroundColor: '#231418',
                        zIndex: 0
                      }}
                    />
                  )}
                  <Keyboard size={14} style={{ position: 'relative', zIndex: 1 }} />
                  <span style={{ position: 'relative', zIndex: 1 }}>Typing Exercises (Text Only)</span>
                  <span
                    style={{
                      position: 'relative',
                      zIndex: 1,
                      fontSize: '11px',
                      fontWeight: 700,
                      padding: '1px 8px',
                      borderRadius: '9999px',
                      backgroundColor: vaultViewMode === 'typing' ? '#991B1B' : '#EFE7DC',
                      color: vaultViewMode === 'typing' ? '#FFFFFF' : '#594A4D',
                      transition: 'background-color 0.2s ease, color 0.2s ease'
                    }}
                  >
                    {typingTests.length}
                  </span>
                </button>
              </div>
            </div>

            {vaultViewMode === 'audio' ? (
              <>
                <div className="table-header-control-row">
                  <div>
                    <h3 className="section-title-sm">Official Studio Audio Dictation Library</h3>
                    <p className="section-sub-sm">Calibrated speeds (80, 100, 120, 140 WPM) with 5-min reading rooms & master transcripts.</p>
                  </div>
                  <button 
                    className="btn btn-primary btn-sm"
                    onClick={() => setNewTestModalOpen(true)}
                  >
                    <Plus size={15} />
                    <span>Upload New Audio Dictation</span>
                  </button>
                </div>

                <div className="table-responsive">
                  <table className="corporate-table">
                    <thead>
                      <tr>
                        <th><div className="th-content"><Headphones size={13} /><span>Dictation Title</span></div></th>
                        <th><div className="th-content"><Award size={13} /><span>Category</span></div></th>
                        <th><div className="th-content"><Gauge size={13} /><span>Speed</span></div></th>
                        <th><div className="th-content"><Globe size={13} /><span>Language</span></div></th>
                        <th><div className="th-content"><Clock size={13} /><span>Words & Typing Duration</span></div></th>
                        <th><div className="th-content"><span>Status</span></div></th>
                        <th style={{ textAlign: 'right' }}><div className="th-content" style={{ justifyContent: 'flex-end' }}><span>Action</span></div></th>
                      </tr>
                    </thead>
                    <tbody>
                      {tests.map((t) => (
                        <tr key={`steno-test-${t.id}`}>
                          <td>
                            <div className="admin-dictation-cell">
                              <div className="dictation-audio-bubble">
                                <Headphones size={14} className="text-royal-blue" />
                              </div>
                              <div className="dictation-meta">
                                <span className="dictation-title-text">{t.title}</span>
                                <span className="dictation-id-sub">Ref Code: #{t.id}</span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="admin-exam-capsule">
                              {t.category}
                            </span>
                          </td>
                          <td>
                            <span className="admin-speed-badge font-mono">
                              {t.speed}
                            </span>
                          </td>
                          <td>
                            <span className="admin-lang-pill">
                              {t.language}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                              <strong className="font-mono text-xs" style={{ color: '#231418' }}>{t.totalWords || 450} Words</strong>
                              <span style={{ fontSize: '0.7rem', color: '#1F6B48', fontWeight: 700 }}>
                                {t.typingDurationMins || 10} Mins Typing
                              </span>
                            </div>
                          </td>
                          <td>
                            <button
                              type="button"
                              onClick={() => handleTogglePublish(t)}
                              style={{
                                background: (t.isPublished ?? 1) === 1 ? '#EBF5EF' : '#FAF7F2',
                                color: (t.isPublished ?? 1) === 1 ? '#1F6B48' : '#594A4D',
                                border: (t.isPublished ?? 1) === 1 ? '1px solid #CBE3D4' : '1px solid #E0D5C7',
                                padding: '3px 10px',
                                borderRadius: '9999px',
                                fontSize: '0.72rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px'
                              }}
                              title={(t.isPublished ?? 1) === 1 ? "Published to students. Click to unpublish." : "Unpublished draft. Click to publish."}
                            >
                              <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: (t.isPublished ?? 1) === 1 ? '#1F6B48' : '#8A7B7E' }} />
                              <span>{(t.isPublished ?? 1) === 1 ? 'Published' : 'Draft'}</span>
                            </button>
                          </td>
                          <td>
                            <div className="admin-actions-cluster">
                              <button 
                                className="admin-btn-action btn-preview"
                                onClick={() => onStartTest(t.id)}
                                title="Launch dictation test simulation"
                                style={{ borderRadius: '9999px', padding: '0 10px' }}
                              >
                                <Play size={12} />
                                <span>Preview</span>
                              </button>
                              <button 
                                type="button"
                                className="admin-btn-action"
                                onClick={() => handleOpenAttempts(t)}
                                title="View candidate attempts and results"
                                style={{ background: '#FAF7F2', border: '1px solid #DFD4C6', color: '#231418', display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', borderRadius: '9999px', fontSize: '0.74rem', fontWeight: 600, cursor: 'pointer' }}
                              >
                                <Users size={12} />
                                <span>Attempts</span>
                              </button>
                              <button 
                                type="button"
                                className="admin-btn-action"
                                onClick={() => handleOpenEditTest(t)}
                                title="Edit test information and duration"
                                style={{ background: '#FFFFFF', border: '1px solid #DFD4C6', color: '#231418', display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', borderRadius: '9999px', fontSize: '0.74rem', fontWeight: 600, cursor: 'pointer' }}
                              >
                                <Edit3 size={12} />
                                <span>Edit</span>
                              </button>
                              <button 
                                type="button"
                                className="admin-btn-action btn-delete"
                                onClick={() => handleDeleteTest(t.id, t.title)}
                                title="Delete dictation from vault with confirmation"
                                style={{ borderRadius: '9999px' }}
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <>
                <div className="table-header-control-row">
                  <div>
                    <h3 className="section-title-sm">Official Text-Only Typing Exercise Library</h3>
                    <p className="section-sub-sm">Pure text benchmark passages for Court, SSC & Clerical on-screen typing speed drills (No audio required).</p>
                  </div>
                  <button 
                    className="btn btn-primary btn-sm"
                    onClick={() => setNewTypingModalOpen(true)}
                    style={{ backgroundColor: '#231418', color: '#FAF6F0', borderColor: '#231418', borderRadius: '9999px', display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontWeight: '600', padding: '8px 18px' }}
                  >
                    <Keyboard size={14} />
                    <span>Upload New Text Typing Test</span>
                  </button>
                </div>

                <div className="table-responsive">
                  <table className="corporate-table">
                    <thead>
                      <tr>
                        <th><div className="th-content"><Keyboard size={13} /><span>Exercise Name</span></div></th>
                        <th><div className="th-content"><Award size={13} /><span>Target Authority</span></div></th>
                        <th><div className="th-content"><Gauge size={13} /><span>Target Speed</span></div></th>
                        <th><div className="th-content"><Globe size={13} /><span>Language</span></div></th>
                        <th><div className="th-content"><Clock size={13} /><span>Duration</span></div></th>
                        <th><div className="th-content"><FileText size={13} /><span>Words</span></div></th>
                        <th><div className="th-content"><span>Passage Excerpt</span></div></th>
                        <th style={{ textAlign: 'right' }}><div className="th-content" style={{ justifyContent: 'flex-end' }}><span>Action</span></div></th>
                      </tr>
                    </thead>
                    <tbody>
                      {typingTests.map((t) => (
                        <tr key={`typing-test-${t.id}`}>
                          <td>
                            <div className="admin-dictation-cell">
                              <div className="dictation-audio-bubble" style={{ background: '#EFE7DC', borderColor: '#E0D5C7' }}>
                                <Keyboard size={14} style={{ color: '#991B1B' }} />
                              </div>
                              <div className="dictation-meta">
                                <span className="dictation-title-text">{t.name}</span>
                                <span className="dictation-id-sub">Ref ID: #{t.id} • {t.category || 'General Drill'}</span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="admin-exam-capsule">
                              {t.authority || 'High Court / SSC'}
                            </span>
                          </td>
                          <td>
                            <span className="admin-speed-badge font-mono" style={{ background: '#EBF5EF', color: '#1F6B48', borderColor: '#CBE3D4' }}>
                              {t.targetSpeed || '35 WPM'}
                            </span>
                          </td>
                          <td>
                            <span className="admin-lang-pill">
                              {t.language}
                            </span>
                          </td>
                          <td className="font-mono text-slate-600 font-semibold">{t.time}</td>
                          <td className="font-mono font-bold text-slate-700">{t.words}</td>
                          <td>
                            <span className="dictation-excerpt-text" title={t.passageText}>
                              {t.passageText ? t.passageText.slice(0, 80) + '...' : 'No excerpt'}
                            </span>
                          </td>
                          <td>
                            <div className="admin-actions-cluster">
                              <button 
                                className="admin-btn-action btn-preview"
                                onClick={() => {
                                  if (onStartTypingTest) {
                                    onStartTypingTest(t);
                                  } else {
                                    showEditorialToast({
                                      title: 'Typing Preview',
                                      message: 'Previewing test in typing view.',
                                      variant: 'success'
                                    });
                                  }
                                }}
                                title="Launch test in Typing Studio"
                              >
                                <Play size={12} />
                                <span>Preview</span>
                              </button>
                              <button 
                                className="admin-btn-action btn-delete"
                                onClick={() => deleteTypingTest(t.id)}
                                title="Delete exercise from vault"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 3: Subscription & Revenue Logs */}
        {activeTab === 'finance' && (
          <div className="saas-card admin-content-card">
            <div className="table-header-control-row">
              <div>
                <h3 className="section-title-sm">Subscription Pass Transactions & UPI Logs</h3>
                <p className="section-sub-sm">All payments processed via UPI QR and direct gateway with instant activation.</p>
              </div>
              <div className="stat-pill-highlight font-mono">
                <span>Total Revenue: </span>
                <strong>₹{totalRevenue.toLocaleString('en-IN')}</strong>
              </div>
            </div>

            <div className="table-responsive">
              <table className="corporate-table">
                <thead>
                  <tr>
                    <th><div className="th-content"><Key size={13} /><span>Txn ID</span></div></th>
                    <th><div className="th-content"><Users size={13} /><span>Candidate</span></div></th>
                    <th><div className="th-content"><span>Roll No</span></div></th>
                    <th><div className="th-content"><CreditCard size={13} /><span>Plan Activated</span></div></th>
                    <th><div className="th-content"><span>Amount</span></div></th>
                    <th><div className="th-content"><span>Payment Channel</span></div></th>
                    <th><div className="th-content"><Clock size={13} /><span>Date & Time</span></div></th>
                    <th><div className="th-content"><CheckCircle2 size={13} /><span>Verification</span></div></th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="empty-table-cell">
                        <div className="empty-state-box">
                          <CreditCard size={28} className="text-muted" />
                          <h4>No payment transactions yet</h4>
                          <p>Completed UPI and Razorpay pass purchases will appear here automatically.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    paginatedTransactions.map((t) => (
                      <tr key={`txn-${t.id}`}>
                        <td><span className="admin-roll-capsule font-mono">{t.id}</span></td>
                        <td>
                          <div className="admin-user-cell">
                            <div className="admin-avatar-bubble avatar-sm">
                              {(t.student || 'C').charAt(0)}
                            </div>
                            <span className="admin-user-fullname">{t.student}</span>
                          </div>
                        </td>
                        <td><span className="admin-roll-capsule">{t.rollNo}</span></td>
                        <td>
                          <span className={`admin-pass-chip ${getPassBadgeClass(t.plan)}`}>
                            <Crown size={11} />
                            <span>{t.plan}</span>
                          </span>
                        </td>
                        <td><span className="admin-revenue-amount font-mono">₹{t.amount}</span></td>
                        <td><span className="admin-exam-capsule">{t.mode}</span></td>
                        <td><span className="admin-date-text font-mono">{t.date}</span></td>
                        <td>
                          <span className="admin-status-indicator is-active">
                            <CheckCircle2 size={13} />
                            <span>{t.status}</span>
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Transactions Pagination Controls */}
            {transactions.length > 0 && (
              <div 
                className="admin-table-pagination" 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  padding: '14px 24px',
                  marginTop: 0,
                  background: '#FFFFFF',
                  borderRadius: '0 0 16px 16px',
                  border: 'none',
                  borderTop: '1px solid #EFEAE2'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '12.5px', color: '#7A675E' }}>
                  <span>
                    Showing <strong style={{ color: '#231418' }}>{txnStartIndex + 1}–{txnEndIndex}</strong> of <strong style={{ color: '#231418' }}>{transactions.length}</strong> transactions
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '12px', color: '#7A675E' }}>Rows per page:</span>
                    <EditorialSelect
                      value={txnPageSize}
                      onChange={(val) => {
                        setTxnPageSize(Number(val));
                        setTxnPage(1);
                      }}
                      menuMinWidth="84px"
                      placement="up"
                      options={[
                        { value: 10, label: '10' },
                        { value: 20, label: '20' },
                        { value: 50, label: '50' }
                      ]}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <button
                    type="button"
                    onClick={() => setTxnPage(prev => Math.max(prev - 1, 1))}
                    disabled={txnPage <= 1}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '0.4rem 0.85rem',
                      borderRadius: '9999px',
                      border: '1px solid #E0D5C7',
                      background: txnPage <= 1 ? '#F4EFE7' : '#FFFFFF',
                      color: txnPage <= 1 ? '#8A7B7E' : '#231418',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: txnPage <= 1 ? 'not-allowed' : 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <ChevronLeft size={14} />
                    <span>Previous</span>
                  </button>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {Array.from({ length: txnTotalPages }, (_, i) => i + 1)
                      .filter(p => p === 1 || p === txnTotalPages || Math.abs(p - txnPage) <= 1)
                      .reduce((acc, p, idx, arr) => {
                        if (idx > 0 && p - arr[idx - 1] > 1) {
                          acc.push(-1);
                        }
                        acc.push(p);
                        return acc;
                      }, [])
                      .map((p, idx) => {
                        if (p === -1) {
                          return <span key={`ellipsis-txn-${idx}`} style={{ padding: '0 4px', color: '#8A7B7E', fontSize: '0.82rem' }}>...</span>;
                        }
                        const isActive = p === txnPage;
                        return (
                          <button
                            key={`txn-page-${p}`}
                            type="button"
                            onClick={() => setTxnPage(p)}
                            style={{
                              minWidth: '32px',
                              height: '32px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              borderRadius: '9999px',
                              border: isActive ? '1px solid #231418' : '1px solid #E0D5C7',
                              background: isActive ? '#231418' : '#FFFFFF',
                              color: isActive ? '#FAF6F0' : '#231418',
                              fontSize: '0.82rem',
                              fontWeight: isActive ? 700 : 500,
                              cursor: 'pointer',
                              transition: 'all 0.15s ease'
                            }}
                          >
                            {p}
                          </button>
                        );
                      })
                    }
                  </div>

                  <button
                    type="button"
                    onClick={() => setTxnPage(prev => Math.min(prev + 1, txnTotalPages))}
                    disabled={txnPage >= txnTotalPages}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '0.4rem 0.85rem',
                      borderRadius: '9999px',
                      border: '1px solid #E0D5C7',
                      background: txnPage >= txnTotalPages ? '#F4EFE7' : '#FFFFFF',
                      color: txnPage >= txnTotalPages ? '#8A7B7E' : '#231418',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: txnPage >= txnTotalPages ? 'not-allowed' : 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <span>Next</span>
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

                {/* TAB 4: Announcements & Diplomas */}
        {activeTab === 'announcements' && (
          <div className="saas-card" style={{ padding: '1.75rem 2rem', borderRadius: '16px', border: '1px solid #E8DFD3', boxSizing: 'border-box' }}>
            
            {/* Header Control Row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid #EDE5DA', paddingBottom: '1.25rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <Megaphone size={18} color="#991B1B" />
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#231418', margin: 0, letterSpacing: '-0.015em' }}>
                    Recruitment Bulletin & Govt Diploma Issuance
                  </h3>
                </div>
                <p style={{ fontSize: '0.86rem', color: '#594A4D', margin: 0 }}>
                  Publish real-time exam notifications, court vacancy alerts, and manage student DCA, ADCA & speed certificates.
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                <button 
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setNewAlertModalOpen(true)}
                  style={{ background: '#231418', borderColor: '#231418', color: '#FAF6F0', display: 'inline-flex', alignItems: 'center', gap: '6px', borderRadius: '9999px', padding: '8px 18px', fontWeight: 600, fontSize: '12px', cursor: 'pointer' }}
                >
                  <Plus size={14} />
                  <span>Publish New Exam Alert</span>
                </button>
                <button 
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setNewDiplomaModalOpen(true)}
                  style={{ background: '#FFFFFF', border: '1px solid #DFD4C6', color: '#231418', display: 'inline-flex', alignItems: 'center', gap: '6px', borderRadius: '9999px', padding: '8px 16px', fontWeight: 600, fontSize: '12px', cursor: 'pointer' }}
                >
                  <Award size={14} color="#991B1B" />
                  <span>Issue Student Diploma</span>
                </button>
              </div>
            </div>

            {/* Top 3 Metric Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.15rem', marginBottom: '1.5rem' }}>
              
              <div style={{ background: '#FAF7F2', border: '1px solid #E8DFD3', borderRadius: '14px', padding: '1.15rem 1.35rem', display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '9999px', background: '#EFE7DC', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <GraduationCap size={20} color="#991B1B" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '2px' }}>
                    <h4 style={{ fontSize: '1.65rem', fontWeight: 700, color: '#231418', margin: 0, fontVariantNumeric: 'tabular-nums' }}>
                      {diplomas.filter(d => d.program?.includes('DCA') && !d.program?.includes('ADCA')).length || 1}
                    </h4>
                    <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#1F6B48', background: '#EBF5EF', border: '1px solid #CBE3D4', padding: '2px 9px', borderRadius: '9999px' }}>
                      Govt Recognized
                    </span>
                  </div>
                  <p style={{ fontSize: '0.84rem', fontWeight: 600, color: '#231418', margin: '0 0 2px' }}>DCA Diplomas Issued</p>
                  <span style={{ fontSize: '0.75rem', color: '#8A7B7E' }}>6-Month Fundamental Computer Syllabus</span>
                </div>
              </div>

              <div style={{ background: '#FAF7F2', border: '1px solid #E8DFD3', borderRadius: '14px', padding: '1.15rem 1.35rem', display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '9999px', background: '#EFE7DC', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Award size={20} color="#991B1B" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '2px' }}>
                    <h4 style={{ fontSize: '1.65rem', fontWeight: 700, color: '#231418', margin: 0, fontVariantNumeric: 'tabular-nums' }}>
                      {diplomas.filter(d => d.program?.includes('ADCA')).length || 1}
                    </h4>
                    <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#594A4D', background: '#EFE7DC', border: '1px solid #DFD4C6', padding: '2px 9px', borderRadius: '9999px' }}>
                      ISO 9001 Valid
                    </span>
                  </div>
                  <p style={{ fontSize: '0.84rem', fontWeight: 600, color: '#231418', margin: '0 0 2px' }}>ADCA Diplomas Issued</p>
                  <span style={{ fontSize: '0.75rem', color: '#8A7B7E' }}>1-Year Advance Applications & Tally Prime</span>
                </div>
              </div>

              <div style={{ background: '#FAF7F2', border: '1px solid #E8DFD3', borderRadius: '14px', padding: '1.15rem 1.35rem', display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '9999px', background: '#EFE7DC', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <ShieldCheck size={20} color="#991B1B" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '2px' }}>
                    <h4 style={{ fontSize: '1.65rem', fontWeight: 700, color: '#231418', margin: 0, fontVariantNumeric: 'tabular-nums' }}>
                      {diplomas.filter(d => d.program?.includes('Speed') || d.program?.includes('Shorthand')).length || diplomas.length}
                    </h4>
                    <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#1F6B48', background: '#EBF5EF', border: '1px solid #CBE3D4', padding: '2px 9px', borderRadius: '9999px' }}>
                      SSC / Court Calibrated
                    </span>
                  </div>
                  <p style={{ fontSize: '0.84rem', fontWeight: 600, color: '#231418', margin: '0 0 2px' }}>Shorthand Speed Certificates</p>
                  <span style={{ fontSize: '0.75rem', color: '#8A7B7E' }}>50–140 WPM Graded Pitman Benchmarks</span>
                </div>
              </div>

            </div>

            {/* Sub-Navigation & Filter Bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem', background: '#FAF7F2', padding: '0.75rem 1rem', borderRadius: '14px', border: '1px solid #EDE5DA' }}>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setBulletinSubTab('alerts')}
                  style={{
                    padding: '6px 16px',
                    borderRadius: '9999px',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    border: bulletinSubTab === 'alerts' ? '1px solid #231418' : '1px solid #E0D5C7',
                    background: bulletinSubTab === 'alerts' ? '#231418' : '#FFFFFF',
                    color: bulletinSubTab === 'alerts' ? '#FAF6F0' : '#594A4D',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <Megaphone size={13} />
                  <span>Active Recruitment Bulletins ({examAlerts.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setBulletinSubTab('diplomas')}
                  style={{
                    padding: '6px 16px',
                    borderRadius: '9999px',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    border: bulletinSubTab === 'diplomas' ? '1px solid #231418' : '1px solid #E0D5C7',
                    background: bulletinSubTab === 'diplomas' ? '#231418' : '#FFFFFF',
                    color: bulletinSubTab === 'diplomas' ? '#FAF6F0' : '#594A4D',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <GraduationCap size={13} />
                  <span>Issued Diplomas & Certificates ({diplomas.length})</span>
                </button>
              </div>

              <div style={{ position: 'relative', width: '280px' }}>
                <Search size={13} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#8A7B7E' }} />
                <input
                  type="text"
                  placeholder={bulletinSubTab === 'alerts' ? "Search alerts by exam, dept..." : "Search by student name, roll no..."}
                  value={bulletinSearch}
                  onChange={(e) => setBulletinSearch(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '7px 14px 7px 34px',
                    fontSize: '12px',
                    borderRadius: '9999px',
                    border: '1px solid #DFD4C6',
                    background: '#FFFFFF',
                    color: '#231418',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

            </div>

            {/* TAB CONTENT A: Recruitment Alerts */}
            {bulletinSubTab === 'alerts' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.15rem' }}>
                {filteredAlerts.map((alert) => (
                  <div 
                    key={alert.id}
                    style={{
                      background: '#FFFFFF',
                      border: '1px solid #E8DFD3',
                      borderRadius: '16px',
                      padding: '1.25rem',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      boxShadow: '0 4px 14px rgba(35,20,24,0.03)',
                      transition: 'transform 0.15s ease'
                    }}
                  >
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '10px' }}>
                        <span style={{ fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#991B1B', lineHeight: 1.35 }}>
                          {alert.dept}
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                          {alert.urgent && (
                            <span style={{ fontSize: '10px', fontWeight: 700, color: '#991B1B', background: '#FCEEEE', border: '1px solid #EED2D2', padding: '2px 8px', borderRadius: '9999px', whiteSpace: 'nowrap' }}>
                              Urgent
                            </span>
                          )}
                          <span style={{ 
                            fontSize: '10.5px', 
                            fontWeight: 700, 
                            color: alert.status === 'Live & Broadcasted' ? '#1F6B48' : '#594A4D', 
                            background: alert.status === 'Live & Broadcasted' ? '#EBF5EF' : '#EFE7DC', 
                            border: alert.status === 'Live & Broadcasted' ? '1px solid #CBE3D4' : '1px solid #E0D5C7',
                            padding: '2px 9px', 
                            borderRadius: '9999px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            whiteSpace: 'nowrap'
                          }}>
                            {alert.status === 'Live & Broadcasted' && (
                              <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#1F6B48', display: 'inline-block', flexShrink: 0 }} />
                            )}
                            {alert.status}
                          </span>
                        </div>
                      </div>

                      <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#231418', margin: '0 0 12px', lineHeight: 1.35 }}>
                        {alert.title}
                      </h4>

                      <div style={{ background: '#FAF7F2', borderRadius: '12px', padding: '10px 12px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginTop: 'auto', marginBottom: '1rem', border: '1px solid #EDE5DA', minHeight: '64px', alignItems: 'start' }}>
                        <div>
                          <span style={{ display: 'block', fontSize: '10px', color: '#8A7B7E', textTransform: 'uppercase', fontWeight: 600 }}>Vacancies</span>
                          <strong style={{ fontSize: '0.82rem', color: '#231418' }}>{alert.posts}</strong>
                        </div>
                        <div>
                          <span style={{ display: 'block', fontSize: '10px', color: '#8A7B7E', textTransform: 'uppercase', fontWeight: 600 }}>Speed Req</span>
                          <strong style={{ fontSize: '0.82rem', color: '#991B1B' }}>{alert.speedReq}</strong>
                        </div>
                        <div>
                          <span style={{ display: 'block', fontSize: '10px', color: '#8A7B7E', textTransform: 'uppercase', fontWeight: 600 }}>Deadline</span>
                          <strong style={{ fontSize: '0.82rem', color: '#231418' }}>{alert.deadline}</strong>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '10px', borderTop: '1px solid #EDE5DA' }}>
                      <a 
                        href={alert.link} 
                        target="_blank" 
                        rel="noreferrer"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 600, color: '#231418', textDecoration: 'none' }}
                      >
                        <span>Official Notice</span>
                        <ExternalLink size={12} />
                      </a>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <button
                          type="button"
                          onClick={() => handleToggleAlertLive(alert.id)}
                          style={{
                            padding: '5px 12px',
                            borderRadius: '9999px',
                            fontSize: '11.5px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            border: '1px solid #231418',
                            background: alert.status === 'Live & Broadcasted' ? '#FFFFFF' : '#231418',
                            color: alert.status === 'Live & Broadcasted' ? '#231418' : '#FAF6F0'
                          }}
                        >
                          {alert.status === 'Live & Broadcasted' ? 'Pause' : 'Broadcast'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteAlert(alert.id)}
                          style={{
                            padding: '5px 9px',
                            borderRadius: '9999px',
                            border: '1px solid #EED2D2',
                            background: '#FCEEEE',
                            color: '#991B1B',
                            cursor: 'pointer'
                          }}
                          title="Delete alert"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>

                  </div>
                ))}
              </div>
            )}

            {/* TAB CONTENT B: Issued Diplomas Table */}
            {bulletinSubTab === 'diplomas' && (
              <div className="table-responsive">
                <table className="corporate-table">
                  <thead>
                    <tr>
                      <th>
                        <div className="th-content">
                          <Key size={13} />
                          <span>Cert ID / Roll No</span>
                        </div>
                      </th>
                      <th>
                        <div className="th-content">
                          <Users size={13} />
                          <span>Candidate Name</span>
                        </div>
                      </th>
                      <th>
                        <div className="th-content">
                          <Award size={13} />
                          <span>Program & Course</span>
                        </div>
                      </th>
                      <th>
                        <div className="th-content">
                          <ShieldCheck size={13} />
                          <span>Grade & Benchmark</span>
                        </div>
                      </th>
                      <th>
                        <div className="th-content">
                          <Calendar size={13} />
                          <span>Issue Date</span>
                        </div>
                      </th>
                      <th>
                        <div className="th-content">
                          <CheckCircle2 size={13} />
                          <span>Dispatch Status</span>
                        </div>
                      </th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDiplomas.length === 0 ? (
                      <tr>
                        <td colSpan="7" style={{ textAlign: 'center', padding: '3.5rem 1.5rem', color: '#8A7B7E' }}>
                          <GraduationCap size={36} style={{ margin: '0 auto 0.5rem', opacity: 0.4, color: '#991B1B' }} />
                          <div style={{ fontWeight: 700, color: '#231418', fontSize: '0.94rem' }}>No Issued Diplomas or Certificates</div>
                          <p style={{ fontSize: '0.8rem', margin: '6px auto 0', color: '#8A7B7E', maxWidth: '440px' }}>
                            When candidates complete their certified stenography and typing programs, click "Issue New Diploma" above to generate a verified credential.
                          </p>
                        </td>
                      </tr>
                    ) : (
                      filteredDiplomas.map((dip) => (
                      <tr key={dip.id}>
                        <td>
                          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, color: '#231418' }}>{dip.id}</span>
                          <span style={{ display: 'block', fontSize: '0.74rem', color: '#8A7B7E' }}>{dip.rollNo}</span>
                        </td>
                        <td>
                          <strong style={{ color: '#231418', fontSize: '0.88rem' }}>{dip.studentName}</strong>
                          <span style={{ display: 'block', fontSize: '0.72rem', color: '#8A7B7E' }}>Signed: {dip.authBy}</span>
                        </td>
                        <td>
                          <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#594A4D' }}>{dip.program}</span>
                        </td>
                        <td>
                          <span style={{ 
                            fontSize: '11px', 
                            fontWeight: 700, 
                            color: dip.grade.includes('A+') ? '#1F6B48' : '#231418',
                            background: dip.grade.includes('A+') ? '#EBF5EF' : '#EFE7DC',
                            border: dip.grade.includes('A+') ? '1px solid #CBE3D4' : '1px solid #DFD4C6',
                            padding: '3px 9px',
                            borderRadius: '9999px'
                          }}>
                            {dip.grade}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontSize: '0.82rem', color: '#594A4D' }}>{dip.issueDate}</span>
                        </td>
                        <td>
                          <span style={{ 
                            fontSize: '11px', 
                            fontWeight: 700, 
                            color: dip.dispatchStatus.includes('Verified') ? '#1F6B48' : '#9A5B13',
                            background: dip.dispatchStatus.includes('Verified') ? '#EBF5EF' : '#FDF5E7',
                            border: dip.dispatchStatus.includes('Verified') ? '1px solid #CBE3D4' : '1px solid #EFDAB6',
                            padding: '3px 9px',
                            borderRadius: '9999px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px'
                          }}>
                            <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: dip.dispatchStatus.includes('Verified') ? '#1F6B48' : '#9A5B13' }} />
                            {dip.dispatchStatus}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            <button
                              type="button"
                              onClick={() => handleDownloadDiploma(dip)}
                              style={{
                                padding: '5px 12px',
                                borderRadius: '9999px',
                                border: '1px solid #DFD4C6',
                                background: '#FFFFFF',
                                color: '#231418',
                                fontSize: '11.5px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px'
                              }}
                              title="Download verified diploma certificate"
                            >
                              <Download size={12} />
                              <span>Certificate</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteDiploma(dip.id)}
                              style={{
                                padding: '5px 9px',
                                borderRadius: '9999px',
                                border: '1px solid #EED2D2',
                                background: '#FCEEEE',
                                color: '#991B1B',
                                cursor: 'pointer'
                              }}
                              title="Delete record"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                  </tbody>
                </table>
              </div>
            )}

          </div>
        )}


        {/* TAB 5: Live Online Classes & Google Meet Broadcast Schedule Console */}
        {activeTab === 'classes' && (
          <div style={{ width: '100%', paddingBottom: '3rem' }}>

            {/* 1. Single-Row Action Header */}
            <div style={{ marginTop: '24px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px', width: '100%' }}>
              {/* Left */}
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#231418', margin: 0 }}>
                  Live Google Meet Schedule
                </h3>
                <div style={{ fontSize: '12px', color: '#8A7B7E', marginTop: '2px' }}>
                  {onlineClasses.length} daily batches · Host: stenoplus.in@gmail.com
                </div>
              </div>

              {/* Right */}
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
                <button
                  type="button"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '9999px', padding: '8px 16px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}
                  onClick={() => setIsBroadcastingNotice(!isBroadcastingNotice)}
                  title="Compose or edit instant student alert"
                >
                  <Megaphone size={13} color="#9A5B13" />
                  <span>{isBroadcastingNotice ? 'Close Notice Form' : 'Broadcast Notice'}</span>
                </button>

                <button
                  type="button"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#FCEEEE', color: '#991B1B', border: '1px solid #EED2D2', borderRadius: '9999px', padding: '8px 16px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}
                  onClick={handleQuickStartLive}
                  title="Instantly launch an impromptu live broadcast on Google Meet"
                >
                  <Zap size={13} color="#991B1B" />
                  <span>Instant Live</span>
                </button>

                <button
                  type="button"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#231418', color: '#FAF6F0', border: '1px solid #231418', borderRadius: '9999px', padding: '8px 18px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}
                  onClick={() => {
                    loadClassTemplate('ssc80');
                    setNewClassModalOpen(true);
                  }}
                  title="Schedule a new live class batch"
                >
                  <Plus size={14} color="#FAF6F0" />
                  <span>+ Schedule Class</span>
                </button>
              </div>
            </div>

            {/* Broadcast Live Notice Composer (Expandable) */}
            {isBroadcastingNotice && (
              <form
                onSubmit={handlePostNotice}
                style={{ marginTop: '16px', backgroundColor: '#FDF5E7', border: '1px solid #EFDAB6', borderRadius: '16px', padding: '16px 20px', transition: 'all 0.15s ease', width: '100%', boxSizing: 'border-box' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Megaphone size={15} color="#9A5B13" />
                    <span style={{ fontWeight: 700, fontSize: '13px', color: '#9A5B13' }}>
                      Broadcast Instant Notice to All Student Dashboards
                    </span>
                  </div>
                  <button
                    type="button"
                    style={{ background: 'transparent', border: 'none', color: '#9A5B13', cursor: 'pointer', padding: '4px' }}
                    onClick={() => setIsBroadcastingNotice(false)}
                  >
                    <X size={15} />
                  </button>
                </div>
                <div>
                  <input
                    type="text"
                    style={{ width: '100%', backgroundColor: '#FFFFFF', border: '1px solid #EFDAB6', borderRadius: '9999px', padding: '10px 18px', fontSize: '13px', color: '#231418', outline: 'none', boxSizing: 'border-box' }}
                    placeholder="e.g. 📢 Attention Aspirants: SSC 80 WPM Parliamentary dictation begins in 5 mins. Keep shorthand pads ready!"
                    value={broadcastNoticeText}
                    onChange={(e) => setBroadcastNoticeText(e.target.value)}
                    required
                  />
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '12px', flexWrap: 'wrap', gap: '8px' }}>
                    <span style={{ fontSize: '11px', color: '#8A7B7E' }}>
                      Push banner directly to active student portals
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <button
                        type="button"
                        style={{ padding: '6px 14px', borderRadius: '9999px', fontSize: '12px', fontWeight: 500, color: '#594A4D', background: 'transparent', border: 'none', cursor: 'pointer' }}
                        onClick={() => setIsBroadcastingNotice(false)}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        style={{ backgroundColor: '#9A5B13', color: '#FFFFFF', padding: '6px 16px', borderRadius: '9999px', fontSize: '12px', fontWeight: 600, border: 'none', cursor: 'pointer' }}
                      >
                        Publish Notice
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            )}

            {/* 2. Active Live Notice Bar (When Active) */}
            {activeBroadcastNotice && (
              <div style={{ marginTop: '16px', backgroundColor: '#FCEEEE', border: '1px solid #EED2D2', borderRadius: '14px', padding: '10px 16px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px', width: '100%', boxSizing: 'border-box' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: 0 }}>
                  <span style={{ backgroundColor: '#991B1B', color: '#FFFFFF', borderRadius: '9999px', padding: '3px 10px', fontSize: '10px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
                    LIVE NOTICE
                  </span>
                  <p style={{ fontSize: '12px', fontWeight: 500, color: '#231418', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {activeBroadcastNotice}
                  </p>
                </div>
                <button
                  type="button"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: '#FFFFFF', color: '#594A4D', border: '1px solid #E5DBD0', borderRadius: '9999px', padding: '5px 14px', fontSize: '11px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}
                  onClick={handleClearNotice}
                  title="Clear active notice for students"
                >
                  <Trash2 size={11} />
                  <span>Clear</span>
                </button>
              </div>
            )}

            {/* 3. Single-Layer Schedule Card (Horizontal Broadcast Agenda) */}
            <div style={{ marginTop: '20px', backgroundColor: '#FFFFFF', border: '1px solid #E8DFD3', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 6px 24px rgba(35, 20, 24, 0.04)', width: '100%', boxSizing: 'border-box' }}>

              {/* Top Filter & Search Toolbar */}
              <div style={{ padding: '16px 28px', backgroundColor: '#FAF7F2', borderBottom: '1px solid #EDE5DA', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '14px' }}>
                {/* Left Status Pills */}
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
                  <button
                    type="button"
                    style={classFilterStatus === 'all'
                      ? { backgroundColor: '#231418', color: '#FAF6F0', border: '1px solid #231418', borderRadius: '9999px', padding: '6px 14px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }
                      : { backgroundColor: '#FFFFFF', color: '#594A4D', border: '1px solid #E5DBD0', borderRadius: '9999px', padding: '6px 14px', fontSize: '12px', fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap' }
                    }
                    onClick={() => setClassFilterStatus('all')}
                  >
                    <span>All {onlineClasses.length}</span>
                  </button>

                  <button
                    type="button"
                    style={classFilterStatus === 'live'
                      ? { backgroundColor: '#231418', color: '#FAF6F0', border: '1px solid #231418', borderRadius: '9999px', padding: '6px 14px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: '6px' }
                      : { backgroundColor: '#FFFFFF', color: '#594A4D', border: '1px solid #E5DBD0', borderRadius: '9999px', padding: '6px 14px', fontSize: '12px', fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: '6px' }
                    }
                    onClick={() => setClassFilterStatus('live')}
                  >
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: classFilterStatus === 'live' ? '#FAF6F0' : '#991B1B' }} />
                    <span>Live Now</span>
                    <span style={{ fontSize: '10px', opacity: 0.8, fontFamily: "'JetBrains Mono', monospace" }}>
                      ({onlineClasses.filter(c => c.status === 'live' || c.isLive).length})
                    </span>
                  </button>

                  <button
                    type="button"
                    style={classFilterStatus === 'upcoming'
                      ? { backgroundColor: '#231418', color: '#FAF6F0', border: '1px solid #231418', borderRadius: '9999px', padding: '6px 14px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: '6px' }
                      : { backgroundColor: '#FFFFFF', color: '#594A4D', border: '1px solid #E5DBD0', borderRadius: '9999px', padding: '6px 14px', fontSize: '12px', fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: '6px' }
                    }
                    onClick={() => setClassFilterStatus('upcoming')}
                  >
                    <span>Upcoming</span>
                    <span style={{ fontSize: '10px', opacity: 0.8, fontFamily: "'JetBrains Mono', monospace" }}>
                      ({onlineClasses.filter(c => c.status === 'upcoming' || (!c.isLive && c.status !== 'completed' && c.status !== 'cancelled')).length})
                    </span>
                  </button>

                  <button
                    type="button"
                    style={classFilterStatus === 'completed'
                      ? { backgroundColor: '#231418', color: '#FAF6F0', border: '1px solid #231418', borderRadius: '9999px', padding: '6px 14px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: '6px' }
                      : { backgroundColor: '#FFFFFF', color: '#594A4D', border: '1px solid #E5DBD0', borderRadius: '9999px', padding: '6px 14px', fontSize: '12px', fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: '6px' }
                    }
                    onClick={() => setClassFilterStatus('completed')}
                  >
                    <span>Completed</span>
                    <span style={{ fontSize: '10px', opacity: 0.8, fontFamily: "'JetBrains Mono', monospace" }}>
                      ({onlineClasses.filter(c => c.status === 'completed').length})
                    </span>
                  </button>

                  <button
                    type="button"
                    style={classFilterStatus === 'cancelled'
                      ? { backgroundColor: '#231418', color: '#FAF6F0', border: '1px solid #231418', borderRadius: '9999px', padding: '6px 14px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: '6px' }
                      : { backgroundColor: '#FFFFFF', color: '#594A4D', border: '1px solid #E5DBD0', borderRadius: '9999px', padding: '6px 14px', fontSize: '12px', fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: '6px' }
                    }
                    onClick={() => setClassFilterStatus('cancelled')}
                  >
                    <span>Cancelled</span>
                    <span style={{ fontSize: '10px', opacity: 0.8, fontFamily: "'JetBrains Mono', monospace" }}>
                      ({onlineClasses.filter(c => c.status === 'cancelled').length})
                    </span>
                  </button>
                </div>

                {/* Right Search Input */}
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Search size={13} color="#8A7B7E" style={{ position: 'absolute', left: '12px', pointerEvents: 'none' }} />
                  <input
                    type="text"
                    placeholder="Search batch, topic, speed..."
                    value={classSearchQuery}
                    onChange={(e) => setClassSearchQuery(e.target.value)}
                    style={{ backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '9999px', padding: '7px 16px 7px 32px', fontSize: '12px', width: '270px', outline: 'none' }}
                  />
                  {classSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setClassSearchQuery('')}
                      style={{ position: 'absolute', right: '10px', background: 'transparent', border: 'none', cursor: 'pointer', color: '#8A7B7E', padding: 0 }}
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              </div>

              {/* Horizontal Agenda List */}
              <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                {filteredOnlineClasses.length === 0 ? (
                  <div style={{ padding: '36px 28px', textAlign: 'center', fontSize: '12.5px', color: '#8A7B7E' }}>
                    No classes found matching the selected filter or search query.
                  </div>
                ) : (
                  filteredOnlineClasses.map((item, index) => {
                    const isLive = item.isLive || item.status === 'live';
                    const isCompleted = item.status === 'completed';
                    const isCancelled = item.status === 'cancelled';
                    const isLast = index === filteredOnlineClasses.length - 1;
                    const meetCode = item.meetCode || item.zoomMeetingId || 'stenoplus-live';

                    // Format time string cleanly without duplicate (60m)
                    const baseTime = item.time || item.startTime || '8:30 AM';
                    const displayTime = (baseTime.includes('(') || !item.durationMins)
                      ? baseTime
                      : `${baseTime} (${item.durationMins}m)`;

                    return (
                      <div
                        key={item.id}
                        style={{
                          padding: '22px 28px',
                          borderBottom: isLast ? 'none' : '1px solid #EDE5DA',
                          backgroundColor: isLive ? '#FFFDFB' : '#FFFFFF',
                          display: 'flex',
                          flexWrap: 'wrap',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '24px',
                          width: '100%',
                          boxSizing: 'border-box'
                        }}
                      >
                        {/* Zone 1: Left Time & Status Rail */}
                        <div style={{ width: '155px', flexShrink: 0 }}>
                          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '13.5px', fontWeight: 700, color: '#231418', whiteSpace: 'nowrap' }}>
                            {displayTime}
                          </div>
                          <div style={{ marginTop: '6px' }}>
                            {isLive ? (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', borderRadius: '9999px', padding: '4px 11px', fontSize: '10.5px', fontWeight: 700, letterSpacing: '0.06em', whiteSpace: 'nowrap', backgroundColor: '#FCEEEE', color: '#991B1B', border: '1px solid #EED2D2' }}>
                                <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: '#991B1B' }} />
                                <span>LIVE ON-AIR</span>
                              </span>
                            ) : isCompleted ? (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', borderRadius: '9999px', padding: '4px 11px', fontSize: '10.5px', fontWeight: 700, letterSpacing: '0.06em', whiteSpace: 'nowrap', backgroundColor: '#EFE7DC', color: '#594A4D', border: '1px solid #E0D5C7' }}>
                                <span>COMPLETED</span>
                              </span>
                            ) : isCancelled ? (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', borderRadius: '9999px', padding: '4px 11px', fontSize: '10.5px', fontWeight: 700, letterSpacing: '0.06em', whiteSpace: 'nowrap', backgroundColor: '#FCEEEE', color: '#991B1B', border: '1px solid #EED2D2' }}>
                                <span>CANCELLED</span>
                              </span>
                            ) : (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', borderRadius: '9999px', padding: '4px 11px', fontSize: '10.5px', fontWeight: 700, letterSpacing: '0.06em', whiteSpace: 'nowrap', backgroundColor: '#FDF5E7', color: '#9A5B13', border: '1px solid #EFDAB6' }}>
                                <span>SCHEDULED</span>
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Zone 2: Spacious Center Batch & Metadata Block */}
                        <div style={{ flex: '1 1 360px', minWidth: 0 }}>
                          <div style={{ fontSize: '15.5px', fontWeight: 700, color: '#231418', lineHeight: 1.35 }}>
                            {item.title}
                          </div>
                          <div style={{ fontSize: '13px', color: '#594A4D', marginTop: '3px', lineHeight: 1.4 }} title={item.todayTopic}>
                            {item.todayTopic || 'General Speed Dictation & Outline Feedback'}
                          </div>

                          {/* Inline Metadata Strip */}
                          <div style={{ marginTop: '10px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
                            <span style={{ backgroundColor: '#EFE7DC', color: '#231418', borderRadius: '9999px', padding: '4px 12px', fontSize: '12px', fontWeight: 600, whiteSpace: 'nowrap' }}>
                              {item.speed || '80 WPM Standard'}
                            </span>
                            <span style={{ fontSize: '12px', color: '#8A7B7E', whiteSpace: 'nowrap' }}>
                              {item.roomNo || 'Studio Live'} · {item.attendees || 1} learners
                            </span>
                            <div
                              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#FBF8F3', border: '1px solid #E5DBD0', borderRadius: '9999px', padding: '4px 12px', fontFamily: "'JetBrains Mono', monospace", fontSize: '12px', fontWeight: 600, color: '#231418', cursor: 'pointer', whiteSpace: 'nowrap' }}
                              onClick={() => {
                                navigator.clipboard?.writeText(meetCode).catch(() => {});
                                setCopiedClassId(`code-${item.id}`);
                                setTimeout(() => setCopiedClassId(null), 2000);
                              }}
                              title="Click to copy Meet Code"
                            >
                              <span>{meetCode}</span>
                              {copiedClassId === `code-${item.id}` ? (
                                <Check size={12} color="#1F6B48" />
                              ) : (
                                <Copy size={12} color="#8A7B7E" />
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Zone 3: Right-Aligned Action Pills */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '10px', flexShrink: 0, whiteSpace: 'nowrap' }}>
                          {isLive ? (
                            <>
                              <button
                                type="button"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#991B1B', color: '#FFFFFF', borderRadius: '9999px', padding: '8px 16px', fontSize: '12.5px', fontWeight: 600, border: 'none', cursor: 'pointer', whiteSpace: 'nowrap' }}
                                onClick={() => {
                                  const targetUrl = item.meetUrl || item.googleMeetUrl || (item.meetCode ? `https://meet.google.com/${item.meetCode}` : 'https://meet.google.com/new');
                                  window.open(targetUrl, '_blank');
                                }}
                                title="Enter Google Meet as Host"
                              >
                                <Video size={14} color="#FFFFFF" />
                                <span>Conduct Live</span>
                                <ExternalLink size={12} color="#FFFFFF" />
                              </button>

                              <button
                                type="button"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#231418', color: '#FAF6F0', borderRadius: '9999px', padding: '8px 16px', fontSize: '12.5px', fontWeight: 600, border: 'none', cursor: 'pointer', whiteSpace: 'nowrap' }}
                                onClick={() => handleCompleteClassAction(item.id)}
                                title="Finish and complete this session"
                              >
                                <CheckCircle2 size={13} color="#1F6B48" />
                                <span>Complete</span>
                              </button>

                              <button
                                type="button"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', backgroundColor: '#FCEEEE', color: '#991B1B', border: '1px solid #EED2D2', borderRadius: '9999px', padding: '8px 14px', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}
                                onClick={() => {
                                  setCancelModalClass(item);
                                  setCancelReasonText('');
                                }}
                                title="Cancel class"
                              >
                                <span>Cancel</span>
                              </button>
                            </>
                          ) : isCompleted ? (
                            <button
                              type="button"
                              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#FFFFFF', color: '#594A4D', border: '1px solid #DFD4C6', borderRadius: '9999px', padding: '8px 16px', fontSize: '12.5px', fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap' }}
                              onClick={() => setEditingClass({ ...item })}
                              title="Edit class record"
                            >
                              <Edit3 size={13} />
                              <span>Edit Record</span>
                            </button>
                          ) : isCancelled ? (
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                              <span style={{ fontSize: '12.5px', color: '#8A7B7E', fontStyle: 'italic' }}>
                                Cancelled
                              </span>
                              <button
                                type="button"
                                style={{ background: 'transparent', border: 'none', color: '#8A7B7E', cursor: 'pointer', padding: '4px', borderRadius: '9999px' }}
                                onClick={async () => {
                                  const confirmed = await showEditorialConfirm({
                                    title: 'Delete Cancelled Class',
                                    subtitle: 'Schedule history cleanup',
                                    message: `Delete cancelled class "${item.title}"?`,
                                    confirmLabel: 'Delete Class',
                                    cancelLabel: 'Cancel',
                                    variant: 'danger'
                                  });
                                  if (confirmed) {
                                    if (onDeleteOnlineClass) onDeleteOnlineClass(item.id);
                                    showEditorialToast({
                                      title: 'Class Deleted',
                                      message: `"${item.title}" removed from schedule history.`,
                                      variant: 'success'
                                    });
                                  }
                                }}
                                title="Delete Class"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          ) : (
                            <>
                              <button
                                type="button"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#231418', color: '#FAF6F0', borderRadius: '9999px', padding: '8px 16px', fontSize: '12.5px', fontWeight: 600, border: 'none', cursor: 'pointer', whiteSpace: 'nowrap' }}
                                onClick={() => handleStartClassAction(item)}
                                title="Start session and open Google Meet"
                              >
                                <Play size={12} fill="currentColor" />
                                <span>Start Class</span>
                              </button>

                              <button
                                type="button"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '9999px', padding: '8px 15px', fontSize: '12.5px', fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap' }}
                                onClick={() => setEditingClass({ ...item })}
                                title="Edit schedule or details"
                              >
                                <Edit3 size={13} />
                                <span>Edit</span>
                              </button>

                              <button
                                type="button"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', backgroundColor: '#FCEEEE', color: '#991B1B', border: '1px solid #EED2D2', borderRadius: '9999px', padding: '8px 14px', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}
                                onClick={() => {
                                  setCancelModalClass(item);
                                  setCancelReasonText('');
                                }}
                                title="Cancel class"
                              >
                                <span>Cancel</span>
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

          </div>
        )}

        {/* TAB: Course Catalog & Examination Batches Management */}
        {activeTab === 'courses' && (
          <div style={{ width: '100%', paddingBottom: '3rem' }}>

            {/* 1. Single-Row Action Header */}
            <div style={{ marginTop: '24px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px', width: '100%' }}>
              {/* Left */}
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#231418', margin: 0 }}>
                  Academy Courses & Examination Batches
                </h3>
                <div style={{ fontSize: '12px', color: '#8A7B7E', marginTop: '3px' }}>
                  {coursesList.length} Active Published Programs · Changes sync live to /courses
                </div>
              </div>

              {/* Right */}
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
                <button 
                  type="button"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '9999px', padding: '8px 16px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}
                  onClick={() => setCurrentTab('courses')}
                  title="View how candidates see the course page"
                >
                  <Eye size={13} color="#231418" />
                  <span>View Public Page</span>
                  <ExternalLink size={11} color="#8A7B7E" />
                </button>

                <button 
                  type="button"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#231418', color: '#FAF6F0', border: '1px solid #231418', borderRadius: '9999px', padding: '8px 18px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}
                  onClick={handleOpenAddCourse}
                  title="Create and configure a new course batch"
                >
                  <Plus size={14} color="#FAF6F0" />
                  <span>+ Add New Course</span>
                </button>
              </div>
            </div>

            {/* 2. Single-Layer Course Directory Card */}
            <div style={{ marginTop: '20px', backgroundColor: '#FFFFFF', border: '1px solid #E8DFD3', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 6px 24px rgba(35, 20, 24, 0.04)', width: '100%', boxSizing: 'border-box' }}>

              {/* Top Filter & Search Toolbar */}
              <div style={{ padding: '16px 24px', backgroundColor: '#FAF7F2', borderBottom: '1px solid #EDE5DA', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                {/* Left: Search input + Category dropdown */}
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <Search size={13} color="#8A7B7E" style={{ position: 'absolute', left: '12px', pointerEvents: 'none' }} />
                    <input 
                      type="text" 
                      placeholder="Search courses by name, target..."
                      value={courseSearchQuery}
                      onChange={(e) => setCourseSearchQuery(e.target.value)}
                      style={{ backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '9999px', padding: '7px 16px 7px 32px', fontSize: '12px', width: '250px', outline: 'none' }}
                    />
                    {courseSearchQuery && (
                      <button 
                        type="button" 
                        onClick={() => setCourseSearchQuery('')} 
                        style={{ position: 'absolute', right: '10px', background: 'none', border: 'none', cursor: 'pointer', color: '#8A7B7E', padding: 0 }}
                      >
                        <X size={12} />
                      </button>
                    )}
                  </div>

                  <EditorialSelect
                    value={courseFilterCategory}
                    onChange={setCourseFilterCategory}
                    menuMinWidth="230px"
                    options={[
                      { value: 'All', label: 'All Categories' },
                      { value: 'Foundation', label: 'Foundation (Pitman)' },
                      { value: 'Judicial Bench', label: 'Judicial Bench (Court)' },
                      { value: 'Central Govt', label: 'Central Govt (SSC)' },
                      { value: 'Typing Lab', label: 'Typing Lab (English & Hindi)' },
                      { value: 'Govt Diplomas', label: 'Govt Diplomas (DCA/ADCA)' },
                      { value: 'State Exams', label: 'State & Police Exams' }
                    ]}
                  />
                </div>

                {/* Right: Count */}
                <div style={{ fontSize: '12px', fontWeight: 500, color: '#8A7B7E', whiteSpace: 'nowrap' }}>
                  Showing {filteredCoursesList.length} of {coursesList.length} courses
                </div>
              </div>

              {/* Course Rows List */}
              <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                {filteredCoursesList.length === 0 ? (
                  <div style={{ padding: '36px 24px', textAlign: 'center', fontSize: '12.5px', color: '#8A7B7E' }}>
                    No courses found matching the search or category filter.
                  </div>
                ) : (
                  filteredCoursesList.map((course, index) => {
                    const isLast = index === filteredCoursesList.length - 1;

                    // Clean fee and billing label split
                    const rawFee = course.fee || (course.price != null ? `₹${course.price.toLocaleString('en-IN')}` : '₹3,500');
                    let feeValue = rawFee;
                    let billingCycle = course.duration ? `${course.duration} Pass` : 'Complete Program';
                    if (rawFee.includes('(')) {
                      const parts = rawFee.split('(');
                      feeValue = parts[0].trim();
                      billingCycle = parts[1].replace(')', '').trim();
                    } else if (rawFee.toLowerCase().includes('/ month')) {
                      feeValue = rawFee.replace(/\/ month/i, '').trim();
                      billingCycle = 'Per Month';
                    } else if (course.duration) {
                      billingCycle = course.duration;
                    }

                    return (
                      <div
                        key={course.id}
                        style={{
                          padding: '18px 24px',
                          borderBottom: isLast ? 'none' : '1px solid #EDE5DA',
                          backgroundColor: '#FFFFFF',
                          display: 'flex',
                          flexWrap: 'wrap',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '20px',
                          width: '100%',
                          boxSizing: 'border-box'
                        }}
                      >
                        {/* Zone 1 — Program Title, Summary & Editorial Tags */}
                        <div style={{ flex: '1 1 320px', minWidth: 0 }}>
                          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                            <span style={{ backgroundColor: '#EFE7DC', color: '#594A4D', borderRadius: '9999px', padding: '2px 10px', fontSize: '10.5px', fontWeight: 600, whiteSpace: 'nowrap' }}>
                              {course.badge || course.category}
                            </span>
                            {course.popular && (
                              <span style={{ backgroundColor: '#FCEEEE', color: '#991B1B', border: '1px solid #EED2D2', borderRadius: '9999px', padding: '2px 10px', fontSize: '10px', fontWeight: 700, letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>
                                ★ FLAGSHIP BATCH
                              </span>
                            )}
                          </div>

                          <div style={{ fontSize: '15px', fontWeight: 700, color: '#231418', lineHeight: 1.35 }}>
                            {course.title}
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '3px' }}>
                            <p style={{ fontSize: '12.5px', color: '#594A4D', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '520px' }} title={course.description}>
                              {course.description}
                            </p>
                            {Array.isArray(course.syllabus) && course.syllabus.length > 0 && (
                              <span style={{ fontSize: '11px', color: '#8A7B7E', whiteSpace: 'nowrap', flexShrink: 0 }}>
                                · {course.syllabus.length} topics
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Zone 2 — Speed, Duration & Delivery Mode */}
                        <div style={{ flex: '0 1 250px', minWidth: '210px', maxWidth: '260px', overflow: 'hidden' }}>
                          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '12px', fontWeight: 700, color: '#231418', lineHeight: 1.35, wordBreak: 'break-word' }}>
                            {course.speedTarget || '80 – 100 WPM'} {course.duration ? `· ${course.duration}` : ''}
                          </div>
                          <div style={{ fontSize: '11.5px', color: '#8A7B7E', marginTop: '3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={course.mode}>
                            {course.mode || 'Classroom + Online Audio Lab'}
                          </div>
                        </div>

                        {/* Zone 3 — Fee */}
                        <div style={{ flex: '0 0 auto', minWidth: '125px', maxWidth: '165px', textAlign: 'right' }}>
                          <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#231418', fontVariantNumeric: 'tabular-nums', lineHeight: 1.25 }}>
                            {feeValue}
                          </div>
                          <div style={{ fontSize: '11px', color: '#8A7B7E', marginTop: '2px', lineHeight: 1.25 }}>
                            {billingCycle}
                          </div>
                        </div>

                        {/* Zone 4 — Right-Aligned Action Pills */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px', flexShrink: 0, whiteSpace: 'nowrap' }}>
                          <button 
                            type="button"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', backgroundColor: '#231418', color: '#FAF6F0', border: 'none', borderRadius: '9999px', padding: '7px 15px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}
                            onClick={() => handleOpenEditCourse(course)}
                            title="Edit course details, fee or syllabus"
                          >
                            <Edit3 size={13} />
                            <span>Edit</span>
                          </button>

                          <button 
                            type="button"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '9999px', padding: '7px 14px', fontSize: '12px', fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap' }}
                            onClick={() => setCurrentTab('courses')}
                            title="Preview on public course catalog page"
                          >
                            <span>Preview</span>
                            <ArrowRight size={12} />
                          </button>

                          <button 
                            type="button"
                            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FCEEEE', color: '#991B1B', border: '1px solid #EED2D2', borderRadius: '9999px', width: '32px', height: '32px', cursor: 'pointer', flexShrink: 0, padding: 0 }}
                            onClick={() => handleDeleteCourseClick(course.id, course.title)}
                            title="Delete course from catalog"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

          </div>
        )}
      </div>

      {/* MODAL 1: Upload New Dictation Test */}
      {newTestModalOpen && (
        <div className="modal-backdrop">
          <div className="saas-card modal-window admin-modal-wide">
            {/* Hidden audio element for preview playback */}
            <audio 
              ref={audioPlayerRef} 
              src={audioUrl} 
              onEnded={handleAudioEnded}
              style={{ display: 'none' }}
            />

            <div className="modal-header">
              <div className="modal-title-wrap">
                <div className="modal-icon-squircle bg-amber-50">
                  <Headphones size={22} className="text-amber-700" />
                </div>
                <div>
                  <h3 className="modal-main-title">Upload New Studio Dictation Audio Test</h3>
                  <p className="modal-sub-title">Calibrate voice audio recording with master shorthand transcript for automated diff evaluation</p>
                </div>
              </div>
              <button 
                type="button" 
                className="modal-close-btn" 
                onClick={() => {
                  if (isPlayingPreview && audioPlayerRef.current) audioPlayerRef.current.pause();
                  setIsPlayingPreview(false);
                  stopRecording();
                  setNewTestModalOpen(false);
                }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateTest} className="admin-modal-form-wrapper">
              <div className="admin-modal-scrollable-body">
                {/* Dictation Title */}
              <div className="form-group-field">
                <label className="field-label">Dictation Test Title</label>
                <input 
                  type="text"
                  className="field-input"
                  placeholder="e.g. Patna High Court Bench Judgment - Criminal Appeal 419"
                  value={testTitle}
                  onChange={(e) => setTestTitle(e.target.value)}
                  required
                />
              </div>

              {/* Category & Speed */}
              <div className="grid-2-fields">
                <div className="form-group-field">
                  <label className="field-label">Target Examination Category</label>
                  <CustomSelect 
                    value={testCategory}
                    onChange={(val) => setTestCategory(val)}
                    options={[
                      { value: 'SSC Steno Grade C & D', label: 'SSC Steno Grade C & D' },
                      { value: 'Patna High Court', label: 'Patna High Court' },
                      { value: 'Jharkhand High Court', label: 'Jharkhand High Court' },
                      { value: 'Parliament Reporter', label: 'Parliament Reporter' },
                      { value: 'Civil Court Series', label: 'Civil Court Series' }
                    ]}
                  />
                </div>

                <div className="form-group-field">
                  <label className="field-label">Paced Dictation Speed</label>
                  <CustomSelect 
                    value={testSpeed}
                    onChange={(val) => setTestSpeed(val)}
                    options={[
                      { value: '80 WPM', label: '80 WPM (Standard SSC Grade D)' },
                      { value: '100 WPM', label: '100 WPM (High Court / SSC Grade C)' },
                      { value: '120 WPM', label: '120 WPM (Parliament / High Speed)' },
                      { value: '140 WPM', label: '140 WPM (Senior Assembly Reporter)' }
                    ]}
                  />
                </div>
              </div>

              {/* Language & Words Count */}
              <div className="grid-2-fields">
                <div className="form-group-field">
                  <label className="field-label">Language & Font Mode</label>
                  <CustomSelect 
                    value={testLanguage}
                    onChange={(val) => setTestLanguage(val)}
                    options={[
                      { value: 'English', label: 'English' },
                      { value: 'Hindi (Kruti Dev)', label: 'Hindi (Kruti Dev 010)' },
                      { value: 'Hindi (Mangal)', label: 'Hindi (Unicode Mangal)' }
                    ]}
                  />
                </div>

                <div className="form-group-field">
                  <label className="field-label">Total Words Count (Auto-calculated)</label>
                  <input 
                    type="number"
                    className="field-input font-mono"
                    value={testWords}
                    onChange={(e) => setTestWords(Number(e.target.value) || 0)}
                    required
                  />
                </div>
              </div>

              {/* Fixed Typing Duration & Publish Status */}
              <div className="grid-2-fields">
                <div className="form-group-field">
                  <label className="field-label">Fixed Typing Duration (Stage 2)</label>
                  <CustomSelect 
                    value={String(testTypingDurationMins)}
                    onChange={(val) => setTestTypingDurationMins(Number(val))}
                    options={[
                      { value: '5', label: '5 Minutes' },
                      { value: '10', label: '10 Minutes (Standard Exam)' },
                      { value: '15', label: '15 Minutes' },
                      { value: '20', label: '20 Minutes' },
                      { value: '30', label: '30 Minutes' }
                    ]}
                  />
                </div>

                <div className="form-group-field">
                  <label className="field-label">Initial Publish Status</label>
                  <CustomSelect 
                    value={String(testIsPublished)}
                    onChange={(val) => setTestIsPublished(Number(val))}
                    options={[
                      { value: '1', label: 'Published (Active for Candidates)' },
                      { value: '0', label: 'Draft / Unpublished (Hidden)' }
                    ]}
                  />
                </div>
              </div>

              {/* ============================================================== */}
              {/* SECTION 1: STUDIO AUDIO DICTATION TRACK (UPLOAD & RECORDER)    */}
              {/* ============================================================== */}
              <div className="dictation-section-block">
                <div className="section-block-header">
                  <div className="header-left">
                    <span className="section-step-num">Step 1</span>
                    <div>
                      <h4 className="section-block-title">Studio Audio Dictation Track</h4>
                      <p className="section-block-desc">Provide calibrated voice dictation recorded at the selected speed.</p>
                    </div>
                  </div>

                  {/* Mode Selector */}
                  <div className="audio-source-pills">
                    <button
                      type="button"
                      className={`audio-mode-btn ${audioSourceType === 'upload' ? 'active' : ''}`}
                      onClick={() => setAudioSourceType('upload')}
                    >
                      <UploadCloud size={14} />
                      <span>Upload File</span>
                    </button>
                    <button
                      type="button"
                      className={`audio-mode-btn ${audioSourceType === 'sample' ? 'active' : ''}`}
                      onClick={() => {
                        setAudioSourceType('sample');
                        setAudioUrl('/assets/sample-dictation.mp3');
                        setAudioFileName('Studio_Calibrated_Dictation_Sample.mp3');
                        setAudioFileSize('3.4 MB');
                        setAudioDuration(300);
                      }}
                    >
                      <Music size={14} />
                      <span>Studio Sample</span>
                    </button>
                    <button
                      type="button"
                      className={`audio-mode-btn ${audioSourceType === 'record' ? 'active' : ''}`}
                      onClick={() => setAudioSourceType('record')}
                    >
                      <Mic size={14} />
                      <span>Record Mic</span>
                    </button>
                  </div>
                </div>

                {/* Audio Mode 1: File Upload Dropzone */}
                {audioSourceType === 'upload' && (
                  <div className="audio-upload-container">
                    {!audioFile ? (
                      <label className="audio-dropzone" htmlFor="dictation-audio-file-input">
                        <input
                          id="dictation-audio-file-input"
                          type="file"
                          accept="audio/mp3,audio/wav,audio/m4a,audio/ogg,audio/aac,audio/*"
                          style={{ display: 'none' }}
                          onChange={handleAudioFileUpload}
                        />
                        <div className="dropzone-content">
                          <div className="dropzone-icon-circle">
                            <UploadCloud size={24} className="text-royal-blue" />
                          </div>
                          <div className="dropzone-text">
                            <strong>Click to browse or drag & drop audio dictation file</strong>
                            <span>Supports MP3, WAV, M4A, OGG, AAC up to 50MB</span>
                          </div>
                          <span className="btn-browse-chip">Select Audio File</span>
                        </div>
                      </label>
                    ) : (
                      <div className="audio-loaded-card">
                        <div className="audio-file-meta-row">
                          <div className="meta-left">
                            <div className="audio-file-icon-box">
                              <Music size={18} />
                            </div>
                            <div className="audio-file-info">
                              <span className="file-name">{audioFileName}</span>
                              <span className="file-sub">{audioFileSize} • {formatDuration(audioDuration)} duration</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="btn-replace-audio"
                            onClick={() => {
                              if (isPlayingPreview && audioPlayerRef.current) audioPlayerRef.current.pause();
                              setAudioFile(null);
                              setAudioUrl('');
                              setIsPlayingPreview(false);
                            }}
                          >
                            <Trash2 size={13} />
                            <span>Remove Audio</span>
                          </button>
                        </div>

                        {/* Interactive Player Preview */}
                        <div className="audio-player-preview-deck">
                          <button
                            type="button"
                            className="btn-play-preview"
                            onClick={toggleAudioPreview}
                          >
                            {isPlayingPreview ? <Pause size={15} /> : <Play size={15} />}
                            <span>{isPlayingPreview ? 'Pause Audio' : 'Test Audio Playback'}</span>
                          </button>

                          <div className="audio-waveform-bars">
                            {[40, 75, 95, 60, 85, 45, 90, 70, 55, 80, 100, 65, 50, 85, 95, 60, 45, 75, 85, 40].map((h, i) => (
                              <span 
                                key={i} 
                                className={`wave-bar ${isPlayingPreview ? 'wave-animated' : ''}`}
                                style={{ height: `${h}%`, animationDelay: `${i * 0.05}s` }}
                              />
                            ))}
                          </div>

                          <span className="audio-duration-tag font-mono">
                            {formatDuration(audioDuration)}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Audio Mode 2: Studio Preset Sample */}
                {audioSourceType === 'sample' && (
                  <div className="audio-loaded-card sample-accent">
                    <div className="audio-file-meta-row">
                      <div className="meta-left">
                        <div className="audio-file-icon-box sample-icon">
                          <Headphones size={18} />
                        </div>
                        <div className="audio-file-info">
                          <span className="file-name">Official Studio Calibrated Dictation (High Court Standard)</span>
                          <span className="file-sub">3.4 MB • 05:00 Mins • Calibrated at exactly {testSpeed}</span>
                        </div>
                      </div>
                      <span className="badge-preset-verified">Studio Verified</span>
                    </div>

                    <div className="audio-player-preview-deck">
                      <button
                        type="button"
                        className="btn-play-preview"
                        onClick={toggleAudioPreview}
                      >
                        {isPlayingPreview ? <Pause size={15} /> : <Play size={15} />}
                        <span>{isPlayingPreview ? 'Pause Audio' : 'Play Sample Audio'}</span>
                      </button>

                      <div className="audio-waveform-bars">
                        {[50, 80, 60, 90, 70, 85, 40, 95, 65, 80, 75, 90, 60, 85, 100, 70, 55, 65, 80, 50].map((h, i) => (
                          <span 
                            key={i} 
                            className={`wave-bar ${isPlayingPreview ? 'wave-animated' : ''}`}
                            style={{ height: `${h}%`, animationDelay: `${i * 0.05}s` }}
                          />
                        ))}
                      </div>

                      <span className="audio-duration-tag font-mono">
                        05:00
                      </span>
                    </div>
                  </div>
                )}

                {/* Audio Mode 3: Live Microphone Recording */}
                {audioSourceType === 'record' && (
                  <div className="audio-record-box">
                    <div className="record-status-row">
                      <div className="record-mic-indicator">
                        <div className={`record-pulse-ring ${isRecording ? 'recording-live' : ''}`}>
                          <Mic size={22} className={isRecording ? 'text-rose' : 'text-slate-600'} />
                        </div>
                        <div>
                          <strong>{isRecording ? 'Recording Live Dictation...' : recordedBlob ? 'Dictation Captured' : 'Ready to Record Voice Dictation'}</strong>
                          <p className="record-help-sub">
                            {isRecording 
                              ? 'Speak clearly into your microphone at calibrated speed. Click stop when finished.' 
                              : recordedBlob 
                                ? 'Your audio has been captured. You can test playback below or record again.' 
                                : 'Faculty can dictate directly from the browser without needing separate audio software.'}
                          </p>
                        </div>
                      </div>

                      <div className="record-timer-badge font-mono">
                        {formatDuration(recordingSeconds)}
                      </div>
                    </div>

                    <div className="record-controls-row">
                      {!isRecording ? (
                        <button
                          type="button"
                          className="btn-start-record"
                          onClick={startRecording}
                        >
                          <div className="rec-dot" />
                          <span>{recordedBlob ? 'Re-Record Dictation' : 'Start Recording'}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn-stop-record"
                          onClick={stopRecording}
                        >
                          <Square size={14} />
                          <span>Stop & Save Recording</span>
                        </button>
                      )}

                      {recordedBlob && !isRecording && (
                        <button
                          type="button"
                          className="btn-play-preview"
                          onClick={toggleAudioPreview}
                        >
                          {isPlayingPreview ? <Pause size={14} /> : <Play size={14} />}
                          <span>{isPlayingPreview ? 'Pause' : 'Test Recording'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* ============================================================== */}
              {/* SECTION 2: MASTER BENCHMARK PASSAGE (TEXT & FILE UPLOAD)       */}
              {/* ============================================================== */}
              <div className="dictation-section-block">
                <div className="section-block-header">
                  <div className="header-left">
                    <span className="section-step-num">Step 2</span>
                    <div>
                      <h4 className="section-block-title">Master Benchmark Transcript Passage</h4>
                      <p className="section-block-desc">
                        The official text against which student submissions are evaluated character-by-character.
                      </p>
                    </div>
                  </div>

                  {/* Text Upload & Quick Actions */}
                  <div className="transcript-actions-bar">
                    <label className="btn-upload-text-file" htmlFor="transcript-text-file-input">
                      <input 
                        id="transcript-text-file-input"
                        type="file"
                        accept=".txt,.doc,.docx,.rtf"
                        style={{ display: 'none' }}
                        onChange={handleTranscriptFileUpload}
                      />
                      <FileText size={13} />
                      <span>{transcriptFileName ? `Uploaded: ${transcriptFileName}` : 'Upload Text File (.txt)'}</span>
                    </label>

                    <button
                      type="button"
                      className="btn-paste-sample"
                      onClick={() => {
                        const samplePassage = "The learned counsel appearing on behalf of the appellant has vehemently contended that the High Court has committed a grave error of law in not appreciating the evidence of the prosecution witnesses in its proper perspective. It has been submitted that there are material contradictions and omissions in the statements of the witnesses which go to the root of the matter and shake the very foundation of the prosecution case. The prosecution has utterly failed to prove the guilt of the accused beyond all reasonable doubt. Having heard the learned advocates on both sides and upon perusal of the record, this Court is of the considered opinion that the findings recorded by the courts below suffer from no legal infirmity.";
                        updatePassage(samplePassage);
                        setTranscriptFileName('Standard_HighCourt_Sample_Passage.txt');
                      }}
                    >
                      <Sparkles size={13} />
                      <span>Insert Sample Passage</span>
                    </button>
                  </div>
                </div>

                <div className="transcript-editor-wrap">
                  <textarea 
                    className="field-input font-mono transcript-textarea"
                    rows={6}
                    placeholder="Type or paste the official dictation passage here, or click 'Upload Text File' above..."
                    value={testPassage}
                    onChange={(e) => updatePassage(e.target.value)}
                    required
                  />

                  {/* Live Word & Calibration Stats Footer */}
                  <div className="transcript-stats-strip">
                    <div className="stats-left">
                      <span className="word-count-badge">
                        Words: <strong className="font-mono">{testWords}</strong>
                      </span>
                      <span className="speed-pacing-badge">
                        Pacing: <strong className="font-mono">{testSpeed}</strong>
                      </span>
                      <span className="estimated-time-badge">
                        Est. Dictation Time: <strong className="font-mono">{formatDuration(Math.round((testWords / (parseInt(testSpeed) || 80)) * 60))}</strong>
                      </span>
                    </div>
                    {testPassage.trim() && (
                      <span className="badge-transcript-ready">
                        <CheckCircle2 size={12} />
                        <span>Passage Ready</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Synchronization Verification Strip */}
              <div className="dictation-sync-verify-strip">
                <div className="sync-col">
                  <span className="sync-label">Audio Track</span>
                  <span className={`sync-status ${audioUrl ? 'is-ready' : 'is-missing'}`}>
                    {audioUrl ? `✓ ${audioFileName || 'Audio Track Loaded'}` : '⚠ Audio Required'}
                  </span>
                </div>
                <div className="sync-divider" />
                <div className="sync-col">
                  <span className="sync-label">Benchmark Transcript</span>
                  <span className={`sync-status ${testPassage.trim() ? 'is-ready' : 'is-missing'}`}>
                    {testPassage.trim() ? `✓ ${testWords} Words Verified` : '⚠ Transcript Required'}
                  </span>
                </div>
                <div className="sync-divider" />
                <div className="sync-col">
                  <span className="sync-label">Calculated Pacing</span>
                  <span className="sync-status is-ready font-mono">
                    {testSpeed} ({testLanguage})
                  </span>
                </div>
              </div>

              </div>

              {/* Sticky Footer Actions - Always Pinned & Visible */}
              <div className="admin-modal-footer-sticky">
                <span className="footer-hint-text">
                  <ShieldCheck size={14} className="text-royal-blue" />
                  <span>Audio track synced with master transcript for automated diff evaluation</span>
                </span>

                <div className="admin-modal-footer-actions">
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    onClick={() => {
                      if (isPlayingPreview && audioPlayerRef.current) audioPlayerRef.current.pause();
                      setIsPlayingPreview(false);
                      stopRecording();
                      setNewTestModalOpen(false);
                    }}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary btn-publish-glow">
                    <UploadCloud size={16} />
                    <span>Publish Dictation to Audio Vault</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Add / Enroll Candidate */}
      {newStudentModalOpen && (
        <div className="modal-backdrop">
          <div className="saas-card modal-window">
            <div className="modal-header">
              <div className="modal-title-wrap">
                <Users size={20} className="text-stone-800" />
                <h3>Manual Student Enrollment & Pass Assignment</h3>
              </div>
              <button className="modal-close-btn" onClick={() => setNewStudentModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateStudent} className="modal-form-body">
              <div className="form-group-field">
                <label className="field-label">Candidate Full Name</label>
                <input 
                  type="text"
                  className="field-input"
                  placeholder="e.g. Ramesh Kumar"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  required
                />
              </div>

              <div className="grid-2-fields">
                <div className="form-group-field">
                  <label className="field-label">Email Address</label>
                  <input 
                    type="email"
                    className="field-input"
                    placeholder="student@gmail.com"
                    value={studentEmail}
                    onChange={(e) => setStudentEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group-field">
                  <label className="field-label">Generated Roll Number</label>
                  <input 
                    type="text"
                    className="field-input font-mono"
                    value={studentRoll}
                    onChange={(e) => setStudentRoll(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="grid-2-fields">
                <div className="form-group-field">
                  <label className="field-label">Subscription Pass</label>
                  <CustomSelect 
                    value={studentPlan}
                    onChange={(val) => setStudentPlan(val)}
                    options={[
                      { value: '12-Month Pro Active', label: '12-Month Annual Career Master' },
                      { value: '6-Month Scholar', label: '6-Month Pro Scholar' },
                      { value: 'Monthly Test Series', label: 'Monthly Test Series' },
                      { value: '1-Day Skill Sprint', label: '1-Day Skill Sprint' }
                    ]}
                  />
                </div>

                <div className="form-group-field">
                  <label className="field-label">Target Examination</label>
                  <CustomSelect 
                    value={studentExam}
                    onChange={(val) => setStudentExam(val)}
                    options={[
                      { value: 'SSC Steno Grade C & D', label: 'SSC Steno Grade C & D' },
                      { value: 'Patna High Court', label: 'Patna High Court' },
                      { value: 'Jharkhand High Court', label: 'Jharkhand High Court' },
                      { value: 'Parliament Reporter', label: 'Parliament Reporter' }
                    ]}
                  />
                </div>
              </div>

              <div className="modal-footer-btns">
                <button type="button" className="btn btn-secondary" onClick={() => setNewStudentModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  <span>Activate & Enroll Candidate</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: Upload Pure Text-Only Typing Exercise */}
      {newTypingModalOpen && (
        <div className="modal-backdrop">
          <div className="saas-card modal-window admin-modal-wide">
            <div className="modal-header">
              <div className="modal-title-wrap">
                <div className="modal-icon-squircle" style={{ background: '#ecfdf5', borderColor: '#a7f3d0' }}>
                  <Keyboard size={22} style={{ color: '#059669' }} />
                </div>
                <div>
                  <h3 className="modal-main-title">Upload Pure Text Typing Exercise (No Audio)</h3>
                  <p className="modal-sub-title">Direct benchmark passage for Court, SSC & Clerical on-screen typing speed evaluation</p>
                </div>
              </div>
              <button 
                type="button" 
                className="modal-close-btn" 
                onClick={() => setNewTypingModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateTypingTest} className="admin-modal-form-wrapper">
              <div className="admin-modal-scrollable-body">
                {/* Row 1: Title & Target Authority */}
                <div className="grid-2-fields">
                  <div className="form-group-field">
                    <label className="field-label">Exercise Name / Title *</label>
                    <input 
                      type="text" 
                      className="field-input"
                      placeholder="e.g. Exercise 85 - Patna High Court Civil Jurisdiction Appeal"
                      value={typingTitle}
                      onChange={(e) => setTypingTitle(e.target.value)}
                      required
                    />
                    <span className="field-hint">A clear title indicating the test source or exercise series.</span>
                  </div>

                  <div className="form-group-field">
                    <label className="field-label">Target Examination Authority</label>
                    <CustomSelect 
                      value={typingAuthority}
                      onChange={(val) => setTypingAuthority(val)}
                      options={[
                        { value: 'Patna High Court', label: 'Patna High Court / Bihar Civil Court' },
                        { value: 'SSC CGL / CHSL Tier-II', label: 'SSC CGL / CHSL / Steno Tier-II' },
                        { value: 'Allahabad High Court', label: 'Allahabad High Court / RO / ARO' },
                        { value: 'Jharkhand High Court', label: 'Jharkhand High Court / Civil Court' },
                        { value: 'Delhi High Court / DSSSB', label: 'Delhi High Court / DSSSB' },
                        { value: 'RRB NTPC Typing', label: 'Railway RRB NTPC Junior Accounts' },
                        { value: 'Civil Court Clerk / Reader', label: 'District & Sessions Civil Court' }
                      ]}
                    />
                  </div>
                </div>

                {/* Row 2: Category & Language */}
                <div className="grid-2-fields">
                  <div className="form-group-field">
                    <label className="field-label">Passage Genre / Category</label>
                    <CustomSelect 
                      value={typingCategory}
                      onChange={(val) => setTypingCategory(val)}
                      options={[
                        { value: 'Judicial Precedent', label: 'Judicial Precedent & Case Law' },
                        { value: 'Official Memorandum', label: 'Official Memorandum & Order' },
                        { value: 'Editorial / Parliamentary', label: 'Editorial & Parliamentary' },
                        { value: 'Civil Law & Affidavit', label: 'Civil Law & Affidavit' },
                        { value: 'General Speed Drill', label: 'General Speed Drill' }
                      ]}
                    />
                  </div>

                  <div className="form-group-field">
                    <label className="field-label">Language & Font System</label>
                    <CustomSelect 
                      value={typingLanguage}
                      onChange={(val) => setTypingLanguage(val)}
                      options={[
                        { value: 'English', label: 'English (Standard QWERTY)' },
                        { value: 'Hindi (Kruti Dev)', label: 'Hindi (Kruti Dev 010)' },
                        { value: 'Hindi (Mangal)', label: 'Hindi (Mangal Remington GAIL)' }
                      ]}
                    />
                  </div>
                </div>

                {/* Row 3: Target Speed, Duration & Difficulty in 1 clean 3-col row! */}
                <div className="grid-3-fields">
                  <div className="form-group-field">
                    <label className="field-label">Benchmark Speed</label>
                    <CustomSelect 
                      value={typingTargetSpeed}
                      onChange={(val) => setTypingTargetSpeed(val)}
                      options={[
                        { value: '30 WPM', label: '30 WPM (SSC Tier-II Standard)' },
                        { value: '35 WPM', label: '35 WPM (High Court Standard)' },
                        { value: '40 WPM', label: '40 WPM (Senior Clerk / Steno)' },
                        { value: '45 WPM', label: '45 WPM (Court Reader / Reporter)' },
                        { value: '50 WPM', label: '50 WPM (Master Speed)' }
                      ]}
                    />
                  </div>

                  <div className="form-group-field">
                    <label className="field-label">Test Duration</label>
                    <CustomSelect 
                      value={typingDuration}
                      onChange={(val) => setTypingDuration(val)}
                      options={[
                        { value: '10 Mins', label: '10 Mins (Official Exam Benchmark)' },
                        { value: '5 Mins', label: '5 Mins (Quick Speed Drill)' },
                        { value: '15 Mins', label: '15 Mins (Endurance Stamina)' }
                      ]}
                    />
                  </div>

                  <div className="form-group-field">
                    <label className="field-label">Difficulty Grading</label>
                    <CustomSelect 
                      value={typingDifficulty}
                      onChange={(val) => setTypingDifficulty(val)}
                      options={[
                        { value: 'Easy', label: 'Easy (Simple Vocabulary & Common Words)' },
                        { value: 'Medium', label: 'Medium (Legal & Official Standard)' },
                        { value: 'Hard', label: 'Hard (Complex Terminology & Numbers)' }
                      ]}
                    />
                  </div>
                </div>

                {/* Master Benchmark Passage Section */}
                <div className="dictation-section-block" style={{ background: '#FFFFFF', borderColor: '#e2e8f0' }}>
                  <div className="section-block-header">
                    <div className="header-left">
                      <span className="section-step-num" style={{ background: '#059669' }}>Text Input</span>
                      <div>
                        <h4 className="section-block-title">Master Benchmark Text Passage *</h4>
                        <p className="section-block-desc">
                          Aspirants will see and type this exact text in the Typing Studio with live WPM & accuracy scoring.
                        </p>
                      </div>
                    </div>

                    <div className="transcript-actions-bar">
                      <label className="btn-upload-text-file" style={{ background: '#ecfdf5', color: '#047857', borderColor: '#a7f3d0' }}>
                        <UploadCloud size={13} />
                        <span>{typingFileName ? `File: ${typingFileName}` : 'Upload .TXT File'}</span>
                        <input 
                          type="file" 
                          accept=".txt" 
                          onChange={handleTypingFileUpload}
                          style={{ display: 'none' }} 
                        />
                      </label>

                      <button 
                        type="button" 
                        className="btn-paste-sample"
                        onClick={() => loadSampleTypingPassage('court')}
                        title="Load sample High Court judgment passage"
                      >
                        <Sparkles size={12} />
                        <span>Court Judgment</span>
                      </button>

                      <button 
                        type="button" 
                        className="btn-paste-sample"
                        onClick={() => loadSampleTypingPassage('ssc')}
                        title="Load sample SSC Tier-II office memorandum"
                      >
                        <Sparkles size={12} />
                        <span>SSC Memo</span>
                      </button>

                      <button 
                        type="button" 
                        className="btn-paste-sample"
                        onClick={() => loadSampleTypingPassage('hindi')}
                        title="Load sample Hindi passage"
                      >
                        <Sparkles size={12} />
                        <span>Hindi Legal</span>
                      </button>

                      {typingPassage && (
                        <button
                          type="button"
                          className="btn-replace-audio"
                          onClick={() => {
                            updateTypingPassage('');
                            setTypingFileName('');
                          }}
                          title="Clear passage text"
                        >
                          <Trash2 size={12} />
                          <span>Clear</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="transcript-editor-wrap">
                    <textarea 
                      className="transcript-textarea"
                      placeholder="Paste or type the official exam passage here, or click 'Upload .TXT File' above. Supports English, Hindi Kruti Dev, or Unicode Mangal font..."
                      rows={5}
                      style={{ minHeight: '120px' }}
                      value={typingPassage}
                      onChange={(e) => updateTypingPassage(e.target.value)}
                      required
                    />

                    <div className="transcript-stats-strip">
                      <div className="stats-left">
                        <span>Total Words: <strong style={{ color: typingWords > 0 ? '#047857' : '#0F172A' }}>{typingWords} words</strong></span>
                        <span>Total Characters: <strong>{typingPassage.length} chars</strong></span>
                        <span>Target Speed: <strong style={{ color: '#059669' }}>{typingTargetSpeed}</strong></span>
                        <span>Duration: <strong>{typingDuration}</strong></span>
                      </div>
                      <div>
                        {typingPassage.trim() ? (
                          <span className="badge-transcript-ready">
                            <CheckCircle2 size={13} />
                            <span>Passage Calibrated & Ready</span>
                          </span>
                        ) : (
                          <span className="text-amber font-mono" style={{ fontSize: '0.76rem' }}>
                            * Paste or upload passage text to proceed
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Ready Banner */}
                <div className="dictation-sync-verify-strip" style={{ background: '#ecfdf5', borderColor: '#a7f3d0' }}>
                  <div className="sync-col">
                    <span className="sync-label" style={{ color: '#065f46' }}>Exercise Mode</span>
                    <span className="sync-status is-ready" style={{ color: '#059669' }}>
                      ⌨️ Pure Text Typing Drill (No Audio)
                    </span>
                  </div>
                  <div className="sync-divider" style={{ background: '#a7f3d0' }} />
                  <div className="sync-col">
                    <span className="sync-label" style={{ color: '#065f46' }}>Target Exam</span>
                    <span className="sync-status is-ready font-mono" style={{ color: '#059669' }}>
                      {typingAuthority}
                    </span>
                  </div>
                  <div className="sync-divider" style={{ background: '#a7f3d0' }} />
                  <div className="sync-col">
                    <span className="sync-label" style={{ color: '#065f46' }}>Calculated Words</span>
                    <span className="sync-status is-ready font-mono" style={{ color: '#059669' }}>
                      {typingWords} Words ({typingLanguage}) • {typingDifficulty}
                    </span>
                  </div>
                </div>
              </div>

              {/* Sticky Footer Actions - Always Pinned & Visible */}
              <div className="admin-modal-footer-sticky">
                <span className="footer-hint-text">
                  <ShieldCheck size={14} style={{ color: '#059669' }} />
                  <span>Pure text typing drill • No audio playback required • Evaluated live</span>
                </span>

                <div className="admin-modal-footer-actions">
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    onClick={() => setNewTypingModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn btn-primary"
                    style={{ 
                      background: 'linear-gradient(135deg, #059669 0%, #047857 100%)', 
                      borderColor: '#059669', 
                      color: '#FFFFFF',
                      boxShadow: '0 4px 14px rgba(5, 150, 105, 0.25)' 
                    }}
                  >
                    <Keyboard size={16} />
                    <span>Publish to Typing Test Studio</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: Schedule / Create New Live Online Google Meet Class */}
      {newClassModalOpen && (
        <div className="modal-backdrop" style={{ backgroundColor: 'rgba(35, 20, 24, 0.48)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'fixed', inset: 0, zIndex: 100, padding: '1rem' }}>
          <div className="saas-card modal-window admin-modal-wide admin-modal-editorial" style={{ backgroundColor: '#FBF8F3', border: '1px solid #E8DFD3', borderRadius: '24px', boxShadow: '0 24px 60px rgba(35, 20, 24, 0.22)', overflow: 'hidden', maxWidth: '820px', width: '100%', maxHeight: '90vh', display: 'flex', flexDirection: 'column', padding: 0 }}>
            <form onSubmit={handlePublishOnlineClass} className="admin-modal-form-wrapper" style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', margin: 0 }}>
              
              {/* Header */}
              <div style={{ backgroundColor: '#FAF7F2', borderBottom: '1px solid #EDE5DA', padding: '20px 24px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#991B1B' }}>
                    <Video size={13} color="#991B1B" />
                    <span>LIVE CLASSROOM STUDIO</span>
                  </div>
                  <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#231418', marginTop: '4px', lineHeight: 1.25, margin: '4px 0 0' }}>
                    Schedule / Launch Live Online Class
                  </h3>
                  <p style={{ fontSize: '13px', color: '#594A4D', marginTop: '4px', margin: '4px 0 0' }}>
                    Create or go live with a real-time dictation session synced instantly to candidate portals.
                  </p>
                </div>
                <button 
                  type="button" 
                  style={{ width: '34px', height: '34px', borderRadius: '9999px', backgroundColor: '#EFE7DC', color: '#231418', border: '1px solid #E0D5C7', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0, padding: 0 }}
                  onClick={() => setNewClassModalOpen(false)}
                  title="Close modal"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Single-Row Quick Presets Bar */}
              <div style={{ backgroundColor: '#F5EFE6', borderBottom: '1px solid #EDE5DA', padding: '12px 24px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '11.5px', fontWeight: 600, color: '#594A4D', marginRight: '4px' }}>
                  Quick Presets:
                </span>
                <button 
                  type="button" 
                  onClick={() => loadClassTemplate('ssc80')}
                  style={{ backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '9999px', padding: '5px 13px', fontSize: '11.5px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}
                >
                  SSC Steno · 80 WPM
                </button>
                <button 
                  type="button" 
                  onClick={() => loadClassTemplate('judicial100')}
                  style={{ backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '9999px', padding: '5px 13px', fontSize: '11.5px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}
                >
                  High Court Bench · 100 WPM
                </button>
                <button 
                  type="button" 
                  onClick={() => loadClassTemplate('reporter120')}
                  style={{ backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '9999px', padding: '5px 13px', fontSize: '11.5px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}
                >
                  Parliament Reporter · 120+ WPM
                </button>
              </div>

              {/* Scrollable Body */}
              <div className="modal-body admin-modal-scrollable-body" style={{ padding: '18px 24px', backgroundColor: '#FFFFFF', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {/* Row 1: Class Title */}
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#7A675E', marginBottom: '5px' }}>
                    Official Live Class Title *
                  </label>
                  <input 
                    type="text" 
                    style={{ width: '100%', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #E5E0D8', borderRadius: '10px', padding: '9px 14px', fontSize: '13.5px', fontWeight: 500, outline: 'none', boxSizing: 'border-box' }}
                    placeholder="e.g. SSC Stenographer Grade C & D — 80 WPM Live Speed Dictation & Transcription Lab"
                    value={newClassTitle}
                    onChange={(e) => setNewClassTitle(e.target.value)}
                    required
                  />
                </div>

                {/* Course Selection */}
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#7A675E', marginBottom: '5px' }}>
                    Target Course (Enrolled candidates will see this class) *
                  </label>
                  <EditorialSelect
                    className="editorial-select-full"
                    value={newClassCourseId}
                    onChange={(val) => {
                      setNewClassCourseId(val);
                      const found = (propCourses || INITIAL_ACADEMY_COURSES).find(c => c.id === val);
                      if (found) setNewClassCourseName(found.title || found.name);
                    }}
                    options={(propCourses && propCourses.length > 0 ? propCourses : INITIAL_ACADEMY_COURSES).map(c => ({
                      value: c.id,
                      label: `${c.title || c.name} (${c.level || 'Enrolled Course'})`
                    }))}
                  />
                </div>

                {/* Date, Start Time & Duration */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#7A675E', marginBottom: '5px' }}>
                      Scheduled Date *
                    </label>
                    <input 
                      type="date" 
                      style={{ width: '100%', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #E5E0D8', borderRadius: '10px', padding: '8px 12px', fontSize: '13px', fontWeight: 500, outline: 'none', boxSizing: 'border-box', fontFamily: "'JetBrains Mono', monospace" }}
                      value={newClassScheduledDate}
                      onChange={(e) => setNewClassScheduledDate(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#7A675E', marginBottom: '5px' }}>
                      Starting Time *
                    </label>
                    <input 
                      type="text" 
                      style={{ width: '100%', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #E5E0D8', borderRadius: '10px', padding: '8px 12px', fontSize: '13px', fontWeight: 500, outline: 'none', boxSizing: 'border-box', fontFamily: "'JetBrains Mono', monospace" }}
                      placeholder="e.g. 8:30 AM"
                      value={newClassStartTime}
                      onChange={(e) => setNewClassStartTime(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', marginBottom: '5px' }}>
                      <label style={{ fontSize: '12px', fontWeight: 600, color: '#7A675E', margin: 0 }}>
                        Duration (Minutes) *
                      </label>
                      <span
                        className="font-mono"
                        style={{
                          fontSize: '10.5px',
                          fontWeight: 600,
                          color: '#7A675E',
                          backgroundColor: '#F5EFE6',
                          border: '1px solid #E2DCD3',
                          borderRadius: '9999px',
                          padding: '1px 8px',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {formatComputedScheduleRange(newClassStartTime, newClassDurationMins)} • {formatDurationLabel(newClassDurationMins)}
                      </span>
                    </div>
                    <input 
                      type="number" 
                      min="15"
                      step="15"
                      style={{ width: '100%', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #E5E0D8', borderRadius: '10px', padding: '8px 12px', fontSize: '13px', fontWeight: 500, outline: 'none', boxSizing: 'border-box', fontFamily: "'JetBrains Mono', monospace" }}
                      value={newClassDurationMins}
                      onChange={(e) => setNewClassDurationMins(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {/* Row 2: Batch Shift & Target Speed Tier */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#7A675E', marginBottom: '5px' }}>
                      Batch Shift & Category
                    </label>
                    <EditorialSelect
                      className="editorial-select-full"
                      value={newClassShift}
                      onChange={(val) => setNewClassShift(val)}
                      options={[
                        { value: 'Morning Core Batch', label: 'Morning Core Batch (8:30 AM – 10:30 AM)' },
                        { value: 'Morning Early Bird', label: 'Morning Early Bird (6:00 AM – 8:00 AM)' },
                        { value: 'Afternoon Judicial Series', label: 'Afternoon Judicial Series (3:00 PM – 5:00 PM)' },
                        { value: 'Evening Executive Bench', label: 'Evening Executive Bench (5:30 PM – 7:30 PM)' },
                        { value: 'Special Weekend Sprint', label: 'Special Weekend Sprint (Sunday 9:00 AM)' }
                      ]}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#7A675E', marginBottom: '5px' }}>
                      Target Speed Tier
                    </label>
                    <EditorialSelect
                      className="editorial-select-full"
                      value={newClassSpeed}
                      onChange={(val) => setNewClassSpeed(val)}
                      options={[
                        { value: '80 WPM Standard', label: '80 WPM Standard (SSC Grade D Benchmark)' },
                        { value: '100 WPM Judicial', label: '100 WPM Judicial (High Court & SSC Grade C)' },
                        { value: '120 - 140 WPM Elite', label: '120 - 140 WPM Elite (Parliamentary Reporter)' },
                        { value: 'Beginners (0 - 60 WPM)', label: 'Beginners (0 - 60 WPM Theory & Strokes)' }
                      ]}
                    />
                  </div>
                </div>

                {/* Row 3: Faculty Instructor */}
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#7A675E', marginBottom: '5px' }}>
                    Faculty / Master In-Charge
                  </label>
                  <EditorialSelect
                    className="editorial-select-full"
                    value={newClassInstructor}
                    onChange={(val) => setNewClassInstructor(val)}
                    options={[
                      { value: 'Shadab Sir', label: 'Shadab Sir (Director & Head Faculty • 12 Yrs Exp)' },
                      { value: 'Senior Court Master', label: 'Senior Court Master (Ex-Parliament Reporter)' },
                      { value: 'Judicial Bench Master', label: 'Judicial Bench Master (Patna High Court)' },
                      { value: 'Anjali Mam', label: 'Anjali Mam (Theory & Hindi Steno Master)' }
                    ]}
                  />
                </div>

                {/* Row 4: Clean Warm Editorial Google Meet Section */}
                <div style={{ backgroundColor: '#FAF8F5', border: '1px solid #EAE4DC', borderRadius: '12px', padding: '14px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ backgroundColor: '#231418', color: '#FAF6F0', borderRadius: '9999px', padding: '4px 12px', fontSize: '10.5px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
                      Google Meet
                    </span>
                    <div>
                      <h4 style={{ fontSize: '13.5px', fontWeight: 700, color: '#231418', margin: 0 }}>
                        Google Meet Link & Live Broadcast Status *
                      </h4>
                      <p style={{ fontSize: '12px', color: '#7A675E', margin: '2px 0 0' }}>
                        Host Gmail: <strong style={{ color: '#231418' }}>{hostGmail}</strong> &bull; Enter your Google Meet URL or 10-letter code.
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px', marginTop: '12px' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                        <label style={{ fontSize: '12px', fontWeight: 600, color: '#7A675E', margin: 0 }}>
                          Google Meet URL or Meeting Code *
                        </label>
                        <a 
                          href={`https://meet.google.com/new?authuser=${encodeURIComponent(hostGmail)}`}
                          target="_blank" 
                          rel="noreferrer" 
                          style={{ fontSize: '12px', color: '#231418', fontWeight: 600, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                          onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
                          title={`Launch New Google Meet as ${hostGmail}`}
                        >
                          <ExternalLink size={11} />
                          <span>Launch New Google Meet</span>
                        </a>
                      </div>
                      <input 
                        type="text" 
                        style={{ width: '100%', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #E5E0D8', borderRadius: '10px', padding: '9px 12px', fontSize: '13px', fontWeight: 600, outline: 'none', boxSizing: 'border-box', fontFamily: "'JetBrains Mono', monospace" }}
                        placeholder="https://meet.google.com/xxx-yyyy-zzz or xxx-yyyy-zzz"
                        value={newClassMeetingId}
                        onChange={(e) => setNewClassMeetingId(e.target.value)}
                        required
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#7A675E', marginBottom: '5px' }}>
                        Google Meet Room
                      </label>
                      <input 
                        type="text" 
                        style={{ width: '100%', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #E5E0D8', borderRadius: '10px', padding: '9px 12px', fontSize: '13px', fontWeight: 500, outline: 'none', boxSizing: 'border-box' }}
                        placeholder="Google Meet Room #01 (Studio Live)"
                        value={newClassRoom}
                        onChange={(e) => setNewClassRoom(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Immediate Go-Live Status Selector */}
                  <div style={{ marginTop: '12px', padding: '10px 14px', backgroundColor: '#FFFFFF', borderRadius: '10px', border: '1px solid #EAE4DC', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: '1 1 240px' }}>
                      <Radio size={17} color={newClassIsLive ? '#991B1B' : '#7A675E'} style={{ flexShrink: 0 }} />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '13px', color: '#231418' }}>
                          Broadcast Status for Students
                        </div>
                        <div style={{ fontSize: '12px', color: '#7A675E', marginTop: '2px' }}>
                          {newClassIsLive 
                            ? 'Marked LIVE NOW — displays pulsing red badge on candidate portals' 
                            : 'Scheduled as UPCOMING — appears in candidate daily timetable'}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                      <button 
                        type="button"
                        onClick={() => setNewClassIsLive(true)}
                        style={{
                          padding: '6px 13px',
                          borderRadius: '9999px',
                          border: newClassIsLive ? '1px solid #991B1B' : '1px solid #E5E0D8',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: 'pointer',
                          backgroundColor: newClassIsLive ? '#991B1B' : '#FFFFFF',
                          color: newClassIsLive ? '#FAF6F0' : '#231418',
                          whiteSpace: 'nowrap',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        ● Live Now
                      </button>
                      <button 
                        type="button"
                        onClick={() => setNewClassIsLive(false)}
                        style={{
                          padding: '6px 13px',
                          borderRadius: '9999px',
                          border: !newClassIsLive ? '1px solid #231418' : '1px solid #E5E0D8',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: 'pointer',
                          backgroundColor: !newClassIsLive ? '#231418' : '#FFFFFF',
                          color: !newClassIsLive ? '#FAF6F0' : '#231418',
                          whiteSpace: 'nowrap',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        Upcoming
                      </button>
                    </div>
                  </div>
                </div>

                {/* Row 5: Today's Dictation Topic & Live Whiteboard Master Passage */}
                <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E8DFD3', borderRadius: '16px', padding: '16px 18px', marginTop: '4px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                    <span style={{ backgroundColor: '#231418', color: '#FAF6F0', borderRadius: '9999px', padding: '4px 12px', fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                      Dictation
                    </span>
                    <div>
                      <h4 style={{ fontSize: '13.5px', fontWeight: 700, color: '#231418', margin: 0 }}>
                        Today's Live Dictation Topic & Reference Passage *
                      </h4>
                      <p style={{ fontSize: '12px', color: '#594A4D', margin: '2px 0 0' }}>
                        This passage will be displayed on student whiteboard notes and transcription review.
                      </p>
                    </div>
                  </div>

                  <div style={{ marginTop: '12px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#594A4D', marginBottom: '6px' }}>
                      Dictation Topic Header *
                    </label>
                    <input 
                      type="text" 
                      style={{ width: '100%', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '12px', padding: '10px 14px', fontSize: '13.5px', fontWeight: 500, outline: 'none', boxSizing: 'border-box' }}
                      placeholder="e.g. Parliamentary Motion on State Infrastructure & Expenditure Audit"
                      value={newClassTopic}
                      onChange={(e) => setNewClassTopic(e.target.value)}
                      required
                    />
                  </div>

                  <div style={{ marginTop: '12px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#594A4D', marginBottom: '6px' }}>
                      Reference Dictation Passage Text
                    </label>
                    <textarea 
                      placeholder="Paste or type the master dictation passage to be spoken on Google Meet..."
                      rows={4}
                      style={{ width: '100%', minHeight: '100px', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '12px', padding: '10px 14px', fontSize: '13.5px', fontWeight: 500, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit', resize: 'vertical' }}
                      value={newClassPassage}
                      onChange={(e) => setNewClassPassage(e.target.value)}
                    />
                  </div>
                </div>

                {/* Instant Availability Verification Strip */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#FFFFFF', border: '1px solid #E8DFD3', borderRadius: '14px', padding: '12px 18px', flexWrap: 'wrap', gap: '12px' }}>
                  <div>
                    <span style={{ display: 'block', fontSize: '11px', color: '#8A7B7E', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>Target Speed</span>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: '#231418', fontFamily: "'JetBrains Mono', monospace" }}>
                      {newClassSpeed}
                    </span>
                  </div>
                  <div style={{ height: '24px', width: '1px', backgroundColor: '#EDE5DA' }} />
                  <div>
                    <span style={{ display: 'block', fontSize: '11px', color: '#8A7B7E', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>Google Meet Link</span>
                    <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#231418', fontFamily: "'JetBrains Mono', monospace" }}>
                      {newClassMeetingId ? (newClassMeetingId.startsWith('http') ? newClassMeetingId : `meet.google.com/${newClassMeetingId}`) : 'meet.google.com/gsc-steno-live'}
                    </span>
                  </div>
                  <div style={{ height: '24px', width: '1px', backgroundColor: '#EDE5DA' }} />
                  <div>
                    <span style={{ display: 'block', fontSize: '11px', color: '#8A7B7E', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>Candidate Sync</span>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: '#1F6B48' }}>
                      ✓ Instant Push to Candidate Portal
                    </span>
                  </div>
                </div>
              </div>

              {/* Sticky Warm Footer */}
              <div style={{ backgroundColor: '#FAF7F2', borderTop: '1px solid #EDE5DA', padding: '14px 24px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                <span style={{ fontSize: '11.5px', color: '#8A7B7E', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ShieldCheck size={14} color="#8A7B7E" />
                  <span>Google Workspace Classroom · 1-click candidate joining</span>
                </span>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <button 
                    type="button" 
                    style={{ backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '9999px', padding: '9px 20px', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
                    onClick={() => setNewClassModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '7px',
                      backgroundColor: newClassIsLive ? '#991B1B' : '#231418',
                      color: '#FAF6F0',
                      border: 'none',
                      borderRadius: '9999px',
                      padding: '9px 22px',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      boxShadow: 'none'
                    }}
                  >
                    <Video size={15} color="#FAF6F0" />
                    <span>{newClassIsLive ? 'Launch Class & Go Live Now' : 'Schedule Live Class'}</span>
                  </button>
                </div>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL 5: Edit Online Class Details */}
      {editingClass && (
        <div className="modal-backdrop" style={{ backgroundColor: 'rgba(35, 20, 24, 0.48)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'fixed', inset: 0, zIndex: 100, padding: '1rem' }}>
          <div className="saas-card modal-window admin-modal-wide admin-modal-editorial" style={{ backgroundColor: '#FBF8F3', border: '1px solid #E8DFD3', borderRadius: '24px', boxShadow: '0 24px 60px rgba(35, 20, 24, 0.22)', overflow: 'hidden', maxWidth: '820px', width: '100%', maxHeight: '90vh', display: 'flex', flexDirection: 'column', padding: 0 }}>
            <form onSubmit={handleSaveEditClass} className="admin-modal-form-wrapper" style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', margin: 0 }}>
              <div style={{ backgroundColor: '#FAF7F2', borderBottom: '1px solid #EDE5DA', padding: '20px 24px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#991B1B' }}>
                    <Edit3 size={13} color="#991B1B" />
                    <span>CLASS CONFIGURATION</span>
                  </div>
                  <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#231418', marginTop: '4px', lineHeight: 1.25, margin: '4px 0 0' }}>
                    Edit Online Class Settings
                  </h3>
                  <p style={{ fontSize: '13px', color: '#594A4D', marginTop: '4px', margin: '4px 0 0' }}>
                    Update schedule time, Google Meet link, or today's dictation topic.
                  </p>
                </div>
                <button 
                  type="button" 
                  style={{ width: '34px', height: '34px', borderRadius: '9999px', backgroundColor: '#EFE7DC', color: '#231418', border: '1px solid #E0D5C7', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0, padding: 0 }}
                  onClick={() => setEditingClass(null)}
                  title="Close modal"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="modal-body admin-modal-scrollable-body" style={{ padding: '20px 24px', backgroundColor: '#FBF8F3', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#594A4D', marginBottom: '6px' }}>
                    Class Title *
                  </label>
                  <input 
                    type="text" 
                    style={{ width: '100%', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '12px', padding: '10px 14px', fontSize: '13.5px', fontWeight: 500, outline: 'none', boxSizing: 'border-box' }}
                    value={editingClass.title} 
                    onChange={(e) => setEditingClass({ ...editingClass, title: e.target.value })} 
                    required 
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#594A4D', marginBottom: '6px' }}>
                    Target Course
                  </label>
                  <CustomSelect 
                    className="admin-editorial-select"
                    value={editingClass.courseId || 'course-ssc'}
                    onChange={(val) => {
                      const found = (propCourses || INITIAL_ACADEMY_COURSES).find(c => c.id === val);
                      setEditingClass({
                        ...editingClass,
                        courseId: val,
                        courseName: found ? (found.title || found.name) : editingClass.courseName
                      });
                    }}
                    options={(propCourses && propCourses.length > 0 ? propCourses : INITIAL_ACADEMY_COURSES).map(c => ({
                      value: c.id,
                      label: `${c.title || c.name}`
                    }))}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#594A4D', marginBottom: '6px' }}>
                      Scheduled Date
                    </label>
                    <input 
                      type="date" 
                      style={{ width: '100%', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '12px', padding: '10px 14px', fontSize: '13.5px', fontWeight: 500, outline: 'none', boxSizing: 'border-box', fontFamily: "'JetBrains Mono', monospace" }}
                      value={editingClass.scheduledDate || ''} 
                      onChange={(e) => setEditingClass({ ...editingClass, scheduledDate: e.target.value })} 
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#594A4D', marginBottom: '6px' }}>
                      Start Time
                    </label>
                    <input 
                      type="text" 
                      style={{ width: '100%', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '12px', padding: '10px 14px', fontSize: '13.5px', fontWeight: 500, outline: 'none', boxSizing: 'border-box', fontFamily: "'JetBrains Mono', monospace" }}
                      value={editingClass.startTime || editingClass.time || '8:30 AM'} 
                      onChange={(e) => setEditingClass({ ...editingClass, startTime: e.target.value })} 
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#594A4D', marginBottom: '6px' }}>
                      Duration (Mins)
                    </label>
                    <input 
                      type="number" 
                      min="15"
                      step="15"
                      style={{ width: '100%', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '12px', padding: '10px 14px', fontSize: '13.5px', fontWeight: 500, outline: 'none', boxSizing: 'border-box', fontFamily: "'JetBrains Mono', monospace" }}
                      value={editingClass.durationMins || 60} 
                      onChange={(e) => setEditingClass({ ...editingClass, durationMins: e.target.value })} 
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#594A4D', marginBottom: '6px' }}>
                    Class Status
                  </label>
                  <CustomSelect 
                    className="admin-editorial-select"
                    value={editingClass.status || (editingClass.isLive ? 'live' : 'upcoming')}
                    onChange={(val) => setEditingClass({
                      ...editingClass,
                      status: val,
                      isLive: val === 'live'
                    })}
                    options={[
                      { value: 'upcoming', label: '⏳ Upcoming (Scheduled)' },
                      { value: 'live', label: '🔴 Live Now (Active Broadcast)' },
                      { value: 'completed', label: '✅ Completed (Archived Session)' },
                      { value: 'cancelled', label: '❌ Cancelled' }
                    ]}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#594A4D', marginBottom: '6px' }}>
                      Batch Shift
                    </label>
                    <input 
                      type="text" 
                      style={{ width: '100%', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '12px', padding: '10px 14px', fontSize: '13.5px', fontWeight: 500, outline: 'none', boxSizing: 'border-box' }}
                      value={editingClass.shift} 
                      onChange={(e) => setEditingClass({ ...editingClass, shift: e.target.value })} 
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#594A4D', marginBottom: '6px' }}>
                      Schedule Time
                    </label>
                    <input 
                      type="text" 
                      style={{ width: '100%', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '12px', padding: '10px 14px', fontSize: '13.5px', fontWeight: 500, outline: 'none', boxSizing: 'border-box', fontFamily: "'JetBrains Mono', monospace" }}
                      value={editingClass.time} 
                      onChange={(e) => setEditingClass({ ...editingClass, time: e.target.value })} 
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#594A4D', marginBottom: '6px' }}>
                      Target Speed Tier
                    </label>
                    <input 
                      type="text" 
                      style={{ width: '100%', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '12px', padding: '10px 14px', fontSize: '13.5px', fontWeight: 500, outline: 'none', boxSizing: 'border-box' }}
                      value={editingClass.speed} 
                      onChange={(e) => setEditingClass({ ...editingClass, speed: e.target.value })} 
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#594A4D', marginBottom: '6px' }}>
                      Faculty Instructor
                    </label>
                    <input 
                      type="text" 
                      style={{ width: '100%', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '12px', padding: '10px 14px', fontSize: '13.5px', fontWeight: 500, outline: 'none', boxSizing: 'border-box' }}
                      value={editingClass.instructor} 
                      onChange={(e) => setEditingClass({ ...editingClass, instructor: e.target.value })} 
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <label style={{ fontSize: '12px', fontWeight: 600, color: '#594A4D', margin: 0 }}>
                        Google Meet URL or Code *
                      </label>
                      <a 
                        href={`https://meet.google.com/new?authuser=${encodeURIComponent(hostGmail)}`}
                        target="_blank" 
                        rel="noreferrer" 
                        style={{ fontSize: '11px', color: '#991B1B', fontWeight: 600, textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', gap: '3px' }}
                        title={`Launch New Google Meet as ${hostGmail}`}
                      >
                        <ExternalLink size={10} />
                        <span>Launch New Google Meet</span>
                      </a>
                    </div>
                    <input 
                      type="text" 
                      style={{ width: '100%', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '12px', padding: '10px 14px', fontSize: '13.5px', fontWeight: 600, outline: 'none', boxSizing: 'border-box', fontFamily: "'JetBrains Mono', monospace" }}
                      value={editingClass.zoomMeetingId} 
                      onChange={(e) => {
                        const val = e.target.value.trim();
                        const url = val.startsWith('http') ? val : `https://meet.google.com/${val.replace(/\s+/g, '-').toLowerCase()}`;
                        const code = url.replace(/^https?:\/\/meet\.google\.com\//i, '').split('?')[0] || val;
                        setEditingClass({ 
                          ...editingClass, 
                          zoomMeetingId: val,
                          meetUrl: url,
                          meetCode: code,
                          googleMeetUrl: url,
                          zoomDirectUrl: url
                        });
                      }} 
                      required 
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#594A4D', marginBottom: '6px' }}>
                      Studio Room
                    </label>
                    <input 
                      type="text" 
                      style={{ width: '100%', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '12px', padding: '10px 14px', fontSize: '13.5px', fontWeight: 500, outline: 'none', boxSizing: 'border-box' }}
                      value={editingClass.roomNo} 
                      onChange={(e) => setEditingClass({ ...editingClass, roomNo: e.target.value })} 
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#594A4D', marginBottom: '6px' }}>
                    Today's Dictation Topic *
                  </label>
                  <input 
                    type="text" 
                    style={{ width: '100%', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '12px', padding: '10px 14px', fontSize: '13.5px', fontWeight: 500, outline: 'none', boxSizing: 'border-box' }}
                    value={editingClass.todayTopic} 
                    onChange={(e) => setEditingClass({ ...editingClass, todayTopic: e.target.value })} 
                    required 
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#594A4D', marginBottom: '6px' }}>
                    Reference Dictation Passage Snippet
                  </label>
                  <textarea 
                    rows={4} 
                    style={{ width: '100%', minHeight: '100px', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '12px', padding: '10px 14px', fontSize: '13.5px', fontWeight: 500, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit', resize: 'vertical' }}
                    value={editingClass.passageSnippet || ''} 
                    onChange={(e) => setEditingClass({ ...editingClass, passageSnippet: e.target.value })} 
                  />
                </div>
              </div>

              <div style={{ backgroundColor: '#FAF7F2', borderTop: '1px solid #EDE5DA', padding: '14px 24px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                <span style={{ fontSize: '11.5px', color: '#8A7B7E', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ShieldCheck size={14} color="#8A7B7E" />
                  <span>Changes will immediately sync with all candidates</span>
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <button 
                    type="button" 
                    style={{ backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '9999px', padding: '9px 20px', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
                    onClick={() => setEditingClass(null)}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', backgroundColor: '#231418', color: '#FAF6F0', border: 'none', borderRadius: '9999px', padding: '9px 22px', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
                  >
                    <CheckCircle2 size={15} color="#1F6B48" />
                    <span>Save & Update Class</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Cancel Live Class Confirmation Modal */}
      {cancelModalClass && (
        <div className="modal-backdrop">
          <div className="saas-card modal-window" style={{ maxWidth: '480px' }}>
            <div className="modal-header" style={{ borderBottom: '1px solid #FEE2E2', background: '#FEF2F2' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#FCA5A5', color: '#991B1B', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <XCircle size={18} />
                </div>
                <div>
                  <h3 className="modal-title" style={{ color: '#991B1B' }}>Cancel Live Class</h3>
                  <p className="modal-subtitle" style={{ color: '#B91C1C' }}>Enrolled students will be alerted on their dashboard</p>
                </div>
              </div>
              <button type="button" className="btn-modal-close" onClick={() => setCancelModalClass(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="modal-body" style={{ padding: '1.25rem' }}>
              <p style={{ margin: '0 0 1rem', fontSize: '0.88rem', color: '#334155', lineHeight: 1.4 }}>
                Are you sure you want to cancel <strong>"{cancelModalClass.title}"</strong>?
              </p>

              <div className="form-group-field">
                <label className="field-label">Reason for Cancellation (Shown to Students)</label>
                <textarea 
                  className="field-input"
                  rows={3}
                  placeholder="e.g. Class postponed due to technical schedule adjustment. Next session tomorrow at 8:30 AM."
                  value={cancelReasonText}
                  onChange={(e) => setCancelReasonText(e.target.value)}
                />
              </div>
            </div>

            <div className="modal-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', padding: '1rem 1.25rem', borderTop: '1px solid rgba(0,0,0,0.06)' }}>
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={() => setCancelModalClass(null)}
              >
                Keep Scheduled
              </button>
              <button 
                type="button" 
                className="btn" 
                style={{ backgroundColor: '#991B1B', color: '#FFFFFF', borderRadius: '9999px', padding: '8px 18px', fontSize: '12px', fontWeight: 600, border: 'none', cursor: 'pointer' }}
                onClick={handleConfirmCancelClass}
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5: Add / Edit Course Catalog Batch */}
      {/* MODAL: Create / Edit Academy Course Batch */}
      {newCourseModalOpen && (
        <div className="modal-backdrop" style={{ backgroundColor: 'rgba(35, 20, 24, 0.48)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'fixed', inset: 0, zIndex: 100, padding: '1rem' }}>
          <div className="saas-card modal-window admin-modal-wide admin-modal-editorial" style={{ backgroundColor: '#FBF8F3', border: '1px solid #E8DFD3', borderRadius: '24px', boxShadow: '0 24px 60px rgba(35, 20, 24, 0.22)', overflow: 'hidden', maxWidth: '820px', width: '100%', maxHeight: '90vh', display: 'flex', flexDirection: 'column', padding: 0 }}>
            <form onSubmit={handleSaveCourse} className="admin-modal-form-wrapper" style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', margin: 0 }}>
              
              {/* Header */}
              <div style={{ backgroundColor: '#FAF7F2', borderBottom: '1px solid #EDE5DA', padding: '20px 24px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#991B1B' }}>
                    <GraduationCap size={13} color="#991B1B" />
                    <span>ACADEMY CURRICULUM</span>
                  </div>
                  <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#231418', marginTop: '4px', lineHeight: 1.25, margin: '4px 0 0' }}>
                    {editingCourse ? 'Edit Academy Course Batch' : 'Create New Academy Course Batch'}
                  </h3>
                  <p style={{ fontSize: '13px', color: '#594A4D', marginTop: '4px', margin: '4px 0 0' }}>
                    Configure curriculum details, speed benchmarks, and tuition fee. Changes sync live to /courses.
                  </p>
                </div>
                <button 
                  type="button" 
                  style={{ width: '34px', height: '34px', borderRadius: '9999px', backgroundColor: '#EFE7DC', color: '#231418', border: '1px solid #E0D5C7', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0, padding: 0 }}
                  onClick={() => {
                    setNewCourseModalOpen(false);
                    setEditingCourse(null);
                  }}
                  title="Close modal"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Form Body */}
              <div className="admin-modal-body-scrollable" style={{ padding: '20px 24px', backgroundColor: '#FBF8F3', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Field: Title */}
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#594A4D', marginBottom: '6px' }}>
                    Course Title *
                  </label>
                  <input 
                    type="text" 
                    style={{ width: '100%', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '12px', padding: '10px 14px', fontSize: '13.5px', fontWeight: 700, outline: 'none', boxSizing: 'border-box' }}
                    placeholder="e.g. RRB Stenographer & Clerk Exam Mastery 2026"
                    value={courseForm.title}
                    onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                    required
                  />
                </div>

                {/* Field: Category & Badge Tag */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#594A4D', marginBottom: '6px' }}>
                      Exam Category *
                    </label>
                    <CustomSelect
                      className="admin-editorial-select"
                      value={courseForm.category}
                      onChange={(val) => setCourseForm({ ...courseForm, category: val })}
                      options={[
                        { value: 'Foundation', label: 'Foundation (Pitman Shorthand)' },
                        { value: 'Judicial Bench', label: 'Judicial Bench (High Courts)' },
                        { value: 'Central Govt', label: 'Central Govt (SSC Grade C & D)' },
                        { value: 'Govt Diplomas', label: 'Govt Diplomas (DCA / ADCA)' },
                        { value: 'State Exams', label: 'State & Police Stenographer' }
                      ]}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#594A4D', marginBottom: '6px' }}>
                      Badge / Tag Label
                    </label>
                    <input 
                      type="text" 
                      style={{ width: '100%', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '12px', padding: '10px 14px', fontSize: '13.5px', fontWeight: 500, outline: 'none', boxSizing: 'border-box' }}
                      placeholder="e.g. SSC Grade C & D Special"
                      value={courseForm.badge}
                      onChange={(e) => setCourseForm({ ...courseForm, badge: e.target.value })}
                    />
                  </div>
                </div>

                {/* Target Speed, Duration & Fee */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#594A4D', marginBottom: '6px' }}>
                      Target Speed Benchmark *
                    </label>
                    <input 
                      type="text" 
                      style={{ width: '100%', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '12px', padding: '10px 14px', fontSize: '13.5px', fontWeight: 500, outline: 'none', boxSizing: 'border-box', fontFamily: "'JetBrains Mono', monospace" }}
                      placeholder="e.g. 80 → 110 WPM"
                      value={courseForm.speedTarget}
                      onChange={(e) => setCourseForm({ ...courseForm, speedTarget: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#594A4D', marginBottom: '6px' }}>
                      Duration *
                    </label>
                    <input 
                      type="text" 
                      style={{ width: '100%', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '12px', padding: '10px 14px', fontSize: '13.5px', fontWeight: 500, outline: 'none', boxSizing: 'border-box' }}
                      placeholder="e.g. 3 Months Intensive"
                      value={courseForm.duration}
                      onChange={(e) => setCourseForm({ ...courseForm, duration: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#594A4D', marginBottom: '6px' }}>
                      Course Fee / Pricing *
                    </label>
                    <input 
                      type="text" 
                      style={{ width: '100%', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '12px', padding: '10px 14px', fontSize: '13.5px', fontWeight: 700, outline: 'none', boxSizing: 'border-box', fontFamily: "'JetBrains Mono', monospace" }}
                      placeholder="e.g. ₹700 / Month or ₹4,500 (Complete)"
                      value={courseForm.fee}
                      onChange={(e) => setCourseForm({ ...courseForm, fee: e.target.value })}
                      required
                    />
                  </div>
                </div>

                {/* Delivery Mode */}
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#594A4D', marginBottom: '6px' }}>
                    Delivery Mode
                  </label>
                  <input 
                    type="text" 
                    style={{ width: '100%', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '12px', padding: '10px 14px', fontSize: '13.5px', fontWeight: 500, outline: 'none', boxSizing: 'border-box' }}
                    placeholder="e.g. Online Live Google Meet + Audio Lab Access"
                    value={courseForm.mode}
                    onChange={(e) => setCourseForm({ ...courseForm, mode: e.target.value })}
                  />
                </div>

                {/* Flagship Popular Toggle */}
                <div style={{ backgroundColor: '#F5EFE6', padding: '14px 18px', borderRadius: '14px', border: '1px solid #E0D5C7' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', margin: 0 }}>
                    <input 
                      type="checkbox" 
                      checked={courseForm.popular}
                      onChange={(e) => setCourseForm({ ...courseForm, popular: e.target.checked })}
                      style={{ width: '18px', height: '18px', accentColor: '#991B1B', cursor: 'pointer' }}
                    />
                    <div>
                      <strong style={{ color: '#231418', fontSize: '13.5px' }}>★ Flagship / Featured Course Badge</strong>
                      <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#594A4D' }}>
                        Highlight this program at the top of the course catalog with a "FLAGSHIP BATCH" banner.
                      </p>
                    </div>
                  </label>
                </div>

                {/* Description */}
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#594A4D', marginBottom: '6px' }}>
                    Course Overview & Summary
                  </label>
                  <textarea 
                    rows={3}
                    style={{ width: '100%', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '12px', padding: '10px 14px', fontSize: '13.5px', fontWeight: 500, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit', resize: 'vertical' }}
                    placeholder="Comprehensive shorthand training designed specifically for government exam aspirants..."
                    value={courseForm.description}
                    onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                  />
                </div>

                {/* Curriculum / Syllabus */}
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#594A4D', marginBottom: '6px' }}>
                    Curriculum & Syllabus Highlights (One topic per line)
                  </label>
                  <textarea 
                    rows={5}
                    style={{ width: '100%', backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '12px', padding: '10px 14px', fontSize: '13px', fontWeight: 500, outline: 'none', boxSizing: 'border-box', fontFamily: "'JetBrains Mono', monospace", resize: 'vertical' }}
                    placeholder={"Complete Theory & Stroke Geometry\nHandwritten Outline Checks Daily\nGrammalogues & Phraseography Drills\nPrevious 10 Years Solved Dictations"}
                    value={courseForm.syllabusText}
                    onChange={(e) => setCourseForm({ ...courseForm, syllabusText: e.target.value })}
                  />
                </div>
              </div>

              {/* Modal Footer */}
              <div style={{ backgroundColor: '#FAF7F2', borderTop: '1px solid #EDE5DA', padding: '14px 24px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                <span style={{ fontSize: '11.5px', color: '#8A7B7E', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ShieldCheck size={14} color="#8A7B7E" />
                  <span>Immediate synchronization with public course catalog & checkout</span>
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <button 
                    type="button" 
                    style={{ backgroundColor: '#FFFFFF', color: '#231418', border: '1px solid #DFD4C6', borderRadius: '9999px', padding: '9px 20px', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
                    onClick={() => {
                      setNewCourseModalOpen(false);
                      setEditingCourse(null);
                    }}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', backgroundColor: '#991B1B', color: '#FFFFFF', border: 'none', borderRadius: '9999px', padding: '9px 22px', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer', boxShadow: '0 6px 18px rgba(153, 27, 27, 0.22)' }}
                  >
                    <CheckCircle2 size={15} color="#FFFFFF" />
                    <span>{editingCourse ? 'Save & Update Course' : 'Publish Course Batch'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}


      {/* MODAL: Publish New Exam Alert */}
      {newAlertModalOpen && (
        <div className="admin-modal-backdrop" onClick={() => setNewAlertModalOpen(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '540px' }}>
            <div className="admin-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Megaphone size={18} color="#2563EB" />
                <h3 className="modal-title">Publish New Recruitment Exam Alert</h3>
              </div>
              <button className="modal-close-btn" onClick={() => setNewAlertModalOpen(false)}>×</button>
            </div>
            <form onSubmit={handleCreateAlert} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Exam Title *
                </label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Supreme Court of India Personal Assistant & Steno 2026"
                  value={alertForm.title}
                  onChange={(e) => setAlertForm({ ...alertForm, title: e.target.value })}
                  style={{ width: '100%', padding: '0.6rem 0.8rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Department / Body
                  </label>
                  <input 
                    type="text" 
                    placeholder="e.g. Supreme Court of India"
                    value={alertForm.dept}
                    onChange={(e) => setAlertForm({ ...alertForm, dept: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem 0.8rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Total Vacancies
                  </label>
                  <input 
                    type="text" 
                    placeholder="e.g. 210 Vacancies"
                    value={alertForm.posts}
                    onChange={(e) => setAlertForm({ ...alertForm, posts: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem 0.8rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Speed Requirement
                  </label>
                  <input 
                    type="text" 
                    placeholder="e.g. 100 WPM English"
                    value={alertForm.speedReq}
                    onChange={(e) => setAlertForm({ ...alertForm, speedReq: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem 0.8rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Application Deadline
                  </label>
                  <input 
                    type="text" 
                    placeholder="e.g. 15 Jan 2027"
                    value={alertForm.deadline}
                    onChange={(e) => setAlertForm({ ...alertForm, deadline: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem 0.8rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Official Notification URL
                </label>
                <input 
                  type="url" 
                  placeholder="https://..."
                  value={alertForm.link}
                  onChange={(e) => setAlertForm({ ...alertForm, link: e.target.value })}
                  style={{ width: '100%', padding: '0.6rem 0.8rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                <input 
                  type="checkbox" 
                  id="urgentAlertCheckbox"
                  checked={alertForm.urgent}
                  onChange={(e) => setAlertForm({ ...alertForm, urgent: e.target.checked })}
                  style={{ cursor: 'pointer', width: '16px', height: '16px' }}
                />
                <label htmlFor="urgentAlertCheckbox" style={{ fontSize: '0.84rem', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
                  Mark as High Priority / Urgent Notice
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setNewAlertModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ background: '#0F172A', borderColor: '#0F172A', color: '#FFFFFF' }}>
                  Publish Live Alert
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Issue Student Diploma */}
      {newDiplomaModalOpen && (
        <div className="admin-modal-backdrop" onClick={() => setNewDiplomaModalOpen(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '540px' }}>
            <div className="admin-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Award size={18} color="#0F172A" />
                <h3 className="modal-title">Issue Verified Student Diploma / Certificate</h3>
              </div>
              <button className="modal-close-btn" onClick={() => setNewDiplomaModalOpen(false)}>×</button>
            </div>
            <form onSubmit={handleCreateDiploma} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Candidate Name *
                  </label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Rahul Kumar"
                    value={diplomaForm.studentName}
                    onChange={(e) => setDiplomaForm({ ...diplomaForm, studentName: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem 0.8rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Roll Number *
                  </label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. SP-2026-095"
                    value={diplomaForm.rollNo}
                    onChange={(e) => setDiplomaForm({ ...diplomaForm, rollNo: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem 0.8rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Certification Program *
                </label>
                <EditorialSelect
                  className="editorial-select-full"
                  value={diplomaForm.program}
                  onChange={(val) => setDiplomaForm({ ...diplomaForm, program: val })}
                  options={[
                    { value: 'Diploma in Computer Application (DCA - 6 Months)', label: 'Diploma in Computer Application (DCA - 6 Months)' },
                    { value: 'Advance Diploma in Computer Application (ADCA - 1 Year)', label: 'Advance Diploma in Computer Application (ADCA - 1 Year)' },
                    { value: 'Pitman High-Speed Shorthand (80 WPM Certified)', label: 'Pitman High-Speed Shorthand (80 WPM Certified)' },
                    { value: 'Pitman High-Speed Shorthand (100 WPM Certified)', label: 'Pitman High-Speed Shorthand (100 WPM Certified)' },
                    { value: 'Parliamentary Reporter Shorthand (120 WPM Certified)', label: 'Parliamentary Reporter Shorthand (120 WPM Certified)' },
                    { value: 'Professional Bilingual Computer Typing (Hindi & English)', label: 'Professional Bilingual Computer Typing (Hindi & English)' }
                  ]}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Grade / Accuracy Score
                  </label>
                  <input 
                    type="text" 
                    placeholder="e.g. Grade A+ (96.5% Marks)"
                    value={diplomaForm.grade}
                    onChange={(e) => setDiplomaForm({ ...diplomaForm, grade: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem 0.8rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Dispatch / Collection Status
                  </label>
                  <EditorialSelect
                    className="editorial-select-full"
                    value={diplomaForm.dispatchStatus}
                    onChange={(val) => setDiplomaForm({ ...diplomaForm, dispatchStatus: val })}
                    options={[
                      { value: 'Verified & Dispatched', label: 'Verified & Dispatched' },
                      { value: 'Ready for Center Pickup', label: 'Ready for Center Pickup' },
                      { value: 'Under Quality Printing', label: 'Under Quality Printing' }
                    ]}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setNewDiplomaModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ background: '#0F172A', borderColor: '#0F172A', color: '#FFFFFF' }}>
                  Issue Diploma Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Edit Dictation Test */}
      {editingTest && (
        <div className="modal-backdrop">
          <div className="saas-card modal-window admin-modal-wide">
            <div className="modal-header">
              <div className="modal-title-wrap">
                <div className="modal-icon-squircle bg-amber-50">
                  <Edit3 size={22} className="text-amber-700" />
                </div>
                <div>
                  <h3 className="modal-main-title">Edit Audio Dictation Test</h3>
                  <p className="modal-sub-title">Update dictation parameters, master benchmark transcript, audio URL, or typing duration</p>
                </div>
              </div>
              <button 
                type="button" 
                className="modal-close-btn" 
                onClick={() => setEditingTest(null)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUpdateTest} className="admin-modal-form-wrapper">
              <div className="admin-modal-scrollable-body">
                {/* Dictation Title */}
                <div className="form-group-field">
                  <label className="field-label">Dictation Test Title *</label>
                  <input 
                    type="text"
                    className="field-input"
                    value={editTestTitle}
                    onChange={(e) => setEditTestTitle(e.target.value)}
                    required
                  />
                </div>

                {/* Category & Speed */}
                <div className="grid-2-fields">
                  <div className="form-group-field">
                    <label className="field-label">Target Examination Category</label>
                    <CustomSelect 
                      value={editTestCategory}
                      onChange={(val) => setEditTestCategory(val)}
                      options={[
                        { value: 'SSC Steno Grade C & D', label: 'SSC Steno Grade C & D' },
                        { value: 'Patna High Court', label: 'Patna High Court' },
                        { value: 'Jharkhand High Court', label: 'Jharkhand High Court' },
                        { value: 'Parliament Reporter', label: 'Parliament Reporter' },
                        { value: 'Civil Court Series', label: 'Civil Court Series' }
                      ]}
                    />
                  </div>

                  <div className="form-group-field">
                    <label className="field-label">Paced Dictation Speed</label>
                    <CustomSelect 
                      value={editTestSpeed}
                      onChange={(val) => setEditTestSpeed(val)}
                      options={[
                        { value: '80 WPM', label: '80 WPM (Standard SSC Grade D)' },
                        { value: '100 WPM', label: '100 WPM (High Court / SSC Grade C)' },
                        { value: '120 WPM', label: '120 WPM (Parliament / High Speed)' },
                        { value: '140 WPM', label: '140 WPM (Senior Assembly Reporter)' }
                      ]}
                    />
                  </div>
                </div>

                {/* Language & Words Count */}
                <div className="grid-2-fields">
                  <div className="form-group-field">
                    <label className="field-label">Language & Font Mode</label>
                    <CustomSelect 
                      value={editTestLanguage}
                      onChange={(val) => setEditTestLanguage(val)}
                      options={[
                        { value: 'English', label: 'English' },
                        { value: 'Hindi (Kruti Dev)', label: 'Hindi (Kruti Dev 010)' },
                        { value: 'Hindi (Mangal)', label: 'Hindi (Unicode Mangal)' }
                      ]}
                    />
                  </div>

                  <div className="form-group-field">
                    <label className="field-label">Total Words Count</label>
                    <input 
                      type="number"
                      className="field-input font-mono"
                      value={editTestWords}
                      onChange={(e) => setEditTestWords(Number(e.target.value) || 0)}
                      required
                    />
                  </div>
                </div>

                {/* Fixed Typing Duration & Publish Status */}
                <div className="grid-2-fields">
                  <div className="form-group-field">
                    <label className="field-label">Fixed Typing Duration (Stage 2)</label>
                    <CustomSelect 
                      value={String(editTestTypingDurationMins)}
                      onChange={(val) => setEditTestTypingDurationMins(Number(val))}
                      options={[
                        { value: '5', label: '5 Minutes' },
                        { value: '10', label: '10 Minutes (Standard Exam)' },
                        { value: '15', label: '15 Minutes' },
                        { value: '20', label: '20 Minutes' },
                        { value: '30', label: '30 Minutes' }
                      ]}
                    />
                  </div>

                  <div className="form-group-field">
                    <label className="field-label">Publish Status</label>
                    <CustomSelect 
                      value={String(editTestIsPublished)}
                      onChange={(val) => setEditTestIsPublished(Number(val))}
                      options={[
                        { value: '1', label: 'Published (Visible to Candidates)' },
                        { value: '0', label: 'Draft / Unpublished (Hidden from Candidates)' }
                      ]}
                    />
                  </div>
                </div>

                {/* Audio Track URL */}
                <div className="form-group-field">
                  <label className="field-label">Audio Recording URL / Asset Path</label>
                  <input 
                    type="text"
                    className="field-input font-mono"
                    value={editTestAudioUrl}
                    onChange={(e) => setEditTestAudioUrl(e.target.value)}
                    required
                  />
                  <span style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '4px', display: 'block' }}>
                    Calibrated dictation audio (e.g. <code>/assets/sample-dictation.mp3</code>)
                  </span>
                </div>

                {/* Master Benchmark Transcript Passage */}
                <div className="form-group-field">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label className="field-label" style={{ margin: 0 }}>Master Benchmark Transcript Passage *</label>
                    <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                      Words: <strong className="font-mono">{editTestWords}</strong>
                    </span>
                  </div>
                  <textarea 
                    className="field-input font-mono"
                    rows={7}
                    value={editTestPassage}
                    onChange={(e) => {
                      const text = e.target.value;
                      setEditTestPassage(text);
                      const w = text.trim() ? text.trim().split(/\s+/).length : 0;
                      setEditTestWords(w);
                    }}
                    placeholder="Enter the official benchmark text for evaluation..."
                    required
                    style={{ lineHeight: 1.6 }}
                  />
                  <span style={{ fontSize: '0.78rem', color: '#dc2626', marginTop: '4px', display: 'block', fontWeight: 600 }}>
                    🔒 Security: This transcript remains strictly on the server and is never transmitted to students before submission.
                  </span>
                </div>
              </div>

              {/* Sticky Footer */}
              <div className="admin-modal-footer-sticky">
                <span className="footer-hint-text">
                  <ShieldCheck size={14} className="text-royal-blue" />
                  <span>Updates will immediately reflect in test sessions</span>
                </span>
                <div className="admin-modal-footer-actions">
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    onClick={() => setEditingTest(null)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" style={{ background: '#0F172A', borderColor: '#0F172A', color: '#FFFFFF' }}>
                    <Save size={16} />
                    <span>Save Changes</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: View Student Attempts */}
      {viewingAttemptsTest && (
        <div className="modal-backdrop">
          <div className="saas-card modal-window admin-modal-wide" style={{ maxWidth: '960px' }}>
            <div className="modal-header">
              <div className="modal-title-wrap">
                <div
                  className="modal-icon-squircle"
                  style={{
                    backgroundColor: '#F5EFE6',
                    border: '1px solid #E2DCD3',
                    color: '#231418'
                  }}
                >
                  <Award size={22} />
                </div>
                <div>
                  <h3 className="modal-main-title">Candidate Evaluation Records</h3>
                  <p className="modal-sub-title">
                    Attempts for "{viewingAttemptsTest.title}" ({viewingAttemptsTest.speed} • {viewingAttemptsTest.language})
                  </p>
                </div>
              </div>
              <button 
                type="button" 
                className="modal-close-btn" 
                onClick={() => setViewingAttemptsTest(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="admin-modal-scrollable-body" style={{ padding: '1.25rem 1.5rem' }}>
              {isLoadingAttempts ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
                  <div className="spinner" style={{ margin: '0 auto 1rem', width: '28px', height: '28px' }} />
                  <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>Fetching candidate evaluation records from database...</p>
                </div>
              ) : testAttemptsList.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3.5rem 1.5rem', background: '#F8FAFC', borderRadius: '14px', border: '1px dashed #cbd5e1' }}>
                  <Award size={36} color="#94a3b8" style={{ margin: '0 auto 0.75rem', display: 'block' }} />
                  <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#1e293b', marginBottom: '0.35rem' }}>No Candidate Attempts Yet</h4>
                  <p style={{ fontSize: '0.85rem', color: '#64748b', maxWidth: '420px', margin: '0 auto' }}>
                    No students have completed this audio dictation exam yet. Submissions with calculated WPM, accuracy %, and error breakdowns will appear here automatically.
                  </p>
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, fontSize: '0.86rem' }}>
                    <thead>
                      <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #e2e8f0' }}>
                        <th style={{ textAlign: 'left', padding: '10px 12px', fontWeight: 700, color: '#475569', borderRadius: '8px 0 0 8px' }}>Candidate</th>
                        <th style={{ textAlign: 'center', padding: '10px 12px', fontWeight: 700, color: '#475569' }}>Speed (WPM)</th>
                        <th style={{ textAlign: 'center', padding: '10px 12px', fontWeight: 700, color: '#475569' }}>Accuracy</th>
                        <th style={{ textAlign: 'center', padding: '10px 12px', fontWeight: 700, color: '#475569' }}>Mistakes</th>
                        <th style={{ textAlign: 'center', padding: '10px 12px', fontWeight: 700, color: '#475569' }}>Status</th>
                        <th style={{ textAlign: 'right', padding: '10px 12px', fontWeight: 700, color: '#475569', borderRadius: '0 8px 8px 0' }}>Submitted At</th>
                      </tr>
                    </thead>
                    <tbody>
                      {testAttemptsList.map((att, idx) => {
                        const isQual = (att.qualificationStatus || '').toLowerCase().includes('qualified') && !(att.qualificationStatus || '').toLowerCase().includes('not');
                        return (
                          <tr key={att.id || idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '12px' }}>
                              <div style={{ fontWeight: 700, color: '#0F172A' }}>{att.candidateName || att.studentName || 'Anonymous Student'}</div>
                              <div style={{ fontSize: '0.76rem', color: '#64748b', fontFamily: 'monospace' }}>{att.rollNo || att.studentRoll || 'REG-PENDING'}</div>
                            </td>
                            <td style={{ padding: '12px', textAlign: 'center' }}>
                              <span style={{ fontWeight: 800, color: '#0F172A', fontSize: '0.95rem', fontFamily: 'monospace' }}>
                                {att.speedWpm || att.wpm || 0}
                              </span>
                              <span style={{ fontSize: '0.74rem', color: '#64748b', display: 'block' }}>WPM</span>
                            </td>
                            <td style={{ padding: '12px', textAlign: 'center' }}>
                              <span style={{ fontWeight: 800, color: (att.accuracyPct || att.accuracy || 0) >= 95 ? '#059669' : '#dc2626', fontSize: '0.95rem', fontFamily: 'monospace' }}>
                                {att.accuracyPct || att.accuracy || 0}%
                              </span>
                            </td>
                            <td style={{ padding: '12px', textAlign: 'center' }}>
                              <span style={{ fontWeight: 700, color: '#e11d48', fontFamily: 'monospace' }}>
                                {att.effectiveErrors ?? att.errors ?? 0}
                              </span>
                              <span style={{ fontSize: '0.72rem', color: '#64748b', display: 'block' }}>
                                (S: {att.substitutionsCount ?? 0} | O: {att.omissionsCount ?? 0} | A: {att.insertionsCount ?? 0})
                              </span>
                            </td>
                            <td style={{ padding: '12px', textAlign: 'center' }}>
                              <span style={{
                                display: 'inline-block',
                                padding: '3px 10px',
                                borderRadius: '999px',
                                fontSize: '0.76rem',
                                fontWeight: 700,
                                background: isQual ? '#ECFDF5' : '#FEF2F2',
                                color: isQual ? '#059669' : '#DC2626',
                                border: `1px solid ${isQual ? '#A7F3D0' : '#FECACA'}`
                              }}>
                                {isQual ? '✓ Qualified' : '✕ Disqualified'}
                              </span>
                            </td>
                            <td style={{ padding: '12px', textAlign: 'right', fontSize: '0.78rem', color: '#64748b', fontFamily: 'monospace' }}>
                              {att.submittedAt ? new Date(att.submittedAt).toLocaleString() : 'Recent'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="admin-modal-footer-sticky" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.84rem', color: '#64748b', fontWeight: 600 }}>
                Total Submissions: <strong style={{ color: '#0F172A' }}>{testAttemptsList.length}</strong>
              </span>
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={() => setViewingAttemptsTest(null)}
              >
                Close Records
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
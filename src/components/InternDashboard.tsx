import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase';
import {
  Award,
  ArrowLeft,
  Bell,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Clock3,
  CreditCard,
  Copy,
  Download,
  FileCheck,
  FileText,
  FolderKanban,
  GraduationCap,
  HelpCircle,
  Home,
  LogOut,
  Menu,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
  X,
} from 'lucide-react';

type InternInfo = {
  application_id: string;
  full_name: string;
  email: string;
  intern_id: string;
};

type Application = {
  id: string;
  full_name: string;
  email: string;
  intern_id: string;
  status: string;
  program: string | null;
  city: string | null;
  internship_start_date: string | null;
  internship_end_date: string | null;
  offer_letter_issued_at: string | null;
  offer_letter_path: string | null;
  admin_notes: string | null;
  test_mode?: boolean;
};

type InternProject = {
  id: string;
  field: string | null;
  title: string | null;
  instructions_text: string | null;
  instructions_pdf_path: string | null;
  submission_pdf_path: string | null;
  submission_notes: string | null;
  status: string;
  admin_feedback: string | null;
  generated_at: string | null;
  submitted_at: string | null;
  reviewed_at: string | null;
};

type Payment = {
  id: string;
  amount: number | null;
  currency: string | null;
  transaction_reference: string | null;
  proof_file_path: string | null;
  status: string;
  admin_notes: string | null;
  submitted_at: string | null;
  reviewed_at: string | null;
};

type Certificate = {
  id: string;
  certificate_id: string | null;
  intern_name: string | null;
  internship_track: string | null;
  issue_date: string | null;
  pdf_url: string | null;
  status: string;
};

type McqAttempt = {
  id: string;
  score: number | null;
  total_questions: number | null;
  submitted_at: string | null;
};

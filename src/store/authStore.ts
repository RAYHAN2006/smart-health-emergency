import { create } from 'zustand';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export interface UserProfile {
  id: string;
  full_name: string;
  phone: string;
  email: string;
}

export interface SignUpParams {
  fullName: string;
  phone: string;
  email: string;
  password: string;
}

interface AuthState {
  session: Session | null;
  user: User | null;
  profile: UserProfile | null;
  isLoading: boolean;
  isSubmitting: boolean;
  errorMessage: string | null;
  successMessage: string | null;
  clearMessages: () => void;
  initialize: () => () => void;
  fetchProfile: (userId: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<boolean>;
  signUp: (params: SignUpParams) => Promise<{ ok: boolean; needsEmailConfirmation: boolean }>;
  signOut: () => Promise<void>;
}

function mapSupabaseError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'Email atau kata sandi salah. Silakan periksa kembali.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Email belum dikonfirmasi. Silakan cek kotak masuk email kamu.';
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'Email ini sudah terdaftar. Silakan masuk menggunakan akun tersebut.';
  }
  if (lower.includes('password should be at least')) {
    return 'Kata sandi minimal 6 karakter.';
  }
  if (lower.includes('unable to validate email address') || lower.includes('invalid email')) {
    return 'Format email tidak valid.';
  }
  if (lower.includes('network') || lower.includes('fetch')) {
    return 'Gagal terhubung ke server Supabase. Periksa koneksi internet kamu.';
  }
  return message;
}

const NOT_CONFIGURED_MSG =
  'Supabase belum dikonfigurasi. Isi EXPO_PUBLIC_SUPABASE_URL dan EXPO_PUBLIC_SUPABASE_ANON_KEY di file .env lalu restart Expo.';

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  user: null,
  profile: null,
  isLoading: true,
  isSubmitting: false,
  errorMessage: null,
  successMessage: null,

  clearMessages: () => set({ errorMessage: null, successMessage: null }),

  initialize: () => {
    if (!isSupabaseConfigured) {
      set({ isLoading: false, session: null, user: null, profile: null });
      return () => {};
    }

    let isMounted = true;

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!isMounted) return;
        if (error) {
          set({ isLoading: false, errorMessage: mapSupabaseError(error.message) });
          return;
        }
        const session = data.session ?? null;
        set({
          session,
          user: session?.user ?? null,
          isLoading: false,
        });
        if (session?.user) {
          void get().fetchProfile(session.user.id);
        }
      })
      .catch(() => {
        if (isMounted) {
          set({ isLoading: false });
        }
      });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;
      set({
        session: session ?? null,
        user: session?.user ?? null,
      });
      if (session?.user) {
        void get().fetchProfile(session.user.id);
      } else {
        set({ profile: null });
      }
    });

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  },

  fetchProfile: async (userId: string) => {
    if (!isSupabaseConfigured) return;
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, phone, email')
        .eq('id', userId)
        .maybeSingle();

      if (!error && data) {
        set({ profile: data as UserProfile });
      }
    } catch {
      // Abaikan jika tabel profiles belum dibuat di Supabase
    }
  },

  signIn: async (email: string, password: string) => {
    if (!isSupabaseConfigured) {
      set({ errorMessage: NOT_CONFIGURED_MSG, successMessage: null });
      return false;
    }

    set({ isSubmitting: true, errorMessage: null, successMessage: null });
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        set({ isSubmitting: false, errorMessage: mapSupabaseError(error.message) });
        return false;
      }

      set({
        session: data.session,
        user: data.user,
        isSubmitting: false,
        errorMessage: null,
      });
      if (data.user) {
        void get().fetchProfile(data.user.id);
      }
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Terjadi kesalahan saat masuk.';
      set({ isSubmitting: false, errorMessage: mapSupabaseError(msg) });
      return false;
    }
  },

  signUp: async ({ fullName, phone, email, password }: SignUpParams) => {
    if (!isSupabaseConfigured) {
      set({ errorMessage: NOT_CONFIGURED_MSG, successMessage: null });
      return { ok: false, needsEmailConfirmation: false };
    }

    set({ isSubmitting: true, errorMessage: null, successMessage: null });
    try {
      const trimmedEmail = email.trim();
      const trimmedName = fullName.trim();
      const trimmedPhone = phone.trim();

      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          data: {
            full_name: trimmedName,
            phone: trimmedPhone,
          },
        },
      });

      if (error) {
        set({ isSubmitting: false, errorMessage: mapSupabaseError(error.message) });
        return { ok: false, needsEmailConfirmation: false };
      }

      // Jika sesi langsung aktif (confirm email dimatikan di Supabase), sinkronkan profil
      if (data.session && data.user) {
        await supabase.from('profiles').upsert({
          id: data.user.id,
          full_name: trimmedName,
          phone: trimmedPhone,
          email: trimmedEmail,
        });

        set({
          session: data.session,
          user: data.user,
          profile: {
            id: data.user.id,
            full_name: trimmedName,
            phone: trimmedPhone,
            email: trimmedEmail,
          },
          isSubmitting: false,
          errorMessage: null,
          successMessage: 'Akun berhasil dibuat!',
        });
        return { ok: true, needsEmailConfirmation: false };
      }

      // Jika email confirmation aktif di Supabase
      set({
        isSubmitting: false,
        errorMessage: null,
        successMessage:
          'Pendaftaran berhasil! Silakan cek email kamu untuk konfirmasi akun sebelum masuk.',
      });
      return { ok: true, needsEmailConfirmation: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Terjadi kesalahan saat mendaftar.';
      set({ isSubmitting: false, errorMessage: mapSupabaseError(msg) });
      return { ok: false, needsEmailConfirmation: false };
    }
  },

  signOut: async () => {
    if (!isSupabaseConfigured) {
      set({ session: null, user: null, profile: null });
      return;
    }
    set({ isSubmitting: true, errorMessage: null, successMessage: null });
    try {
      await supabase.auth.signOut();
    } finally {
      set({
        session: null,
        user: null,
        profile: null,
        isSubmitting: false,
      });
    }
  },
}));

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Lock } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

export type UserPlan = 'free' | 'pro' | 'enterprise';

export interface AuthUser {
  id: number;
  email: string;
  nickname: string;
  plan: UserPlan;
  planExpiresAt?: string | null;
  loginCount: number;
  createdAt: string;
}

export interface ActivateLicenseResult {
  ok: boolean;
  plan?: UserPlan;
  message?: string;
  user?: AuthUser;
}

export interface SendCodeResult {
  ok: boolean;
  message?: string;
  retryAfter?: number;
  cooldownSeconds?: number;
  expiresInSeconds?: number;
  deliveryMode?: 'smtp' | 'dev';
  devCode?: string;
}

export interface VerifyCodeResult {
  ok: boolean;
  message?: string;
  user?: AuthUser;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  isPro: boolean;
  returnHash: string;
  refreshUser: () => Promise<void>;
  sendCode: (email: string) => Promise<SendCodeResult>;
  verifyCode: (email: string, code: string) => Promise<VerifyCodeResult>;
  activateLicense: (code: string) => Promise<ActivateLicenseResult>;
  logout: () => Promise<void>;
  openLogin: (notice?: string) => void;
  /** Returns true if authenticated; otherwise shows notice toast, saves current page hash, and navigates to #/login */
  requireLoginForPrompt: (e?: React.MouseEvent) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { locale, isEn } = useI18n();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [returnHash, setReturnHash] = useState<string>('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? null : cur));
    }, 3200);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { credentials: 'include' });
      if (!res.ok) {
        setUser(null);
        return;
      }
      const data = (await res.json()) as { authenticated?: boolean; user?: AuthUser | null };
      setUser(data.authenticated && data.user ? data.user : null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const sendCode = useCallback(
    async (email: string): Promise<SendCodeResult> => {
      try {
        const res = await fetch('/api/auth/send-code', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ email, locale }),
        });
        const data = (await res.json()) as SendCodeResult;
        if (!res.ok) {
          return {
            ok: false,
            message:
              data.message ||
              (isEn ? 'Unable to send verification code.' : '发送验证码失败，请稍后重试。'),
            retryAfter: data.retryAfter,
          };
        }
        return { ...data, ok: true };
      } catch {
        return {
          ok: false,
          message: isEn
            ? 'Auth service unavailable. Make sure the backend server is running.'
            : '认证服务暂不可用，请确认后端服务与 MySQL 数据库已连通。',
        };
      }
    },
    [locale, isEn]
  );

  const verifyCode = useCallback(
    async (email: string, code: string): Promise<VerifyCodeResult> => {
      try {
        const res = await fetch('/api/auth/verify-code', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ email, code, locale }),
        });
        const data = (await res.json()) as VerifyCodeResult;
        if (!res.ok || !data.ok || !data.user) {
          return {
            ok: false,
            message:
              data.message ||
              (isEn ? 'Verification failed. Please check the code.' : '验证码校验失败，请重试。'),
          };
        }
        setUser(data.user);
        return { ok: true, user: data.user };
      } catch {
        return {
          ok: false,
          message: isEn
            ? 'Auth service unavailable. Make sure the backend server is running.'
            : '认证服务暂不可用，请确认后端服务与 MySQL 数据库已连通。',
        };
      }
    },
    [locale, isEn]
  );

  const activateLicense = useCallback(
    async (code: string): Promise<ActivateLicenseResult> => {
      try {
        const res = await fetch('/api/license/activate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ code, locale }),
        });
        const data = (await res.json()) as ActivateLicenseResult;
        if (!res.ok || !data.ok || !data.user) {
          return {
            ok: false,
            message:
              data.message ||
              (isEn ? 'Invalid or already used license key.' : '激活码无效或已被使用。'),
          };
        }
        setUser(data.user);
        showToast(
          data.message ||
            (isEn ? 'Chilun UI Pro activated!' : '已成功解锁齿轮组件库 Pro 专业版！')
        );
        return { ok: true, plan: data.plan, user: data.user, message: data.message };
      } catch {
        return {
          ok: false,
          message: isEn ? 'Activation service unavailable.' : '激活服务暂不可用，请稍后重试。',
        };
      }
    },
    [locale, isEn, showToast]
  );

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch {
      // ignore network error on logout
    }
    setUser(null);
  }, []);

  const openLogin = useCallback(
    (notice?: string) => {
      const current = window.location.hash;
      if (current !== '#/login') {
        setReturnHash(current);
      }
      if (notice) showToast(notice);
      window.location.hash = '#/login';
    },
    [showToast]
  );

  const requireLoginForPrompt = useCallback(
    (e?: React.MouseEvent): boolean => {
      if (user) return true;
      e?.stopPropagation();
      e?.preventDefault();
      openLogin(
        isEn
          ? 'Please sign in first to view and copy full prompts.'
          : '请先登录后查看并复制完整提示词'
      );
      return false;
    },
    [user, openLogin, isEn]
  );

  const isPro = user?.plan === 'pro' || user?.plan === 'enterprise';

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      isPro,
      returnHash,
      refreshUser,
      sendCode,
      verifyCode,
      activateLicense,
      logout,
      openLogin,
      requireLoginForPrompt,
    }),
    [
      user,
      loading,
      isPro,
      returnHash,
      refreshUser,
      sendCode,
      verifyCode,
      activateLicense,
      logout,
      openLogin,
      requireLoginForPrompt,
    ]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}

      {toastMsg && (
        <div
          role="status"
          className="bg-foreground text-background fixed bottom-6 left-1/2 z-[100] flex -translate-x-1/2 items-center gap-2 rounded-full px-4 py-2 text-xs font-medium shadow-lg transition-all animate-in fade-in slide-in-from-bottom-2"
        >
          <Lock className="size-3.5 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

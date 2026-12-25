import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Info, Loader2, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';

interface LoginPageProps {
  onBack: () => void;
  onSuccess: () => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function LoginPage({ onBack, onSuccess }: LoginPageProps) {
  const { isEn, t } = useI18n();
  const { isAuthenticated, user, sendCode, verifyCode } = useAuth();

  const [email, setEmail] = useState('');
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [codeSent, setCodeSent] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [devCodeHint, setDevCodeHint] = useState<string | null>(null);

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (isAuthenticated && user) {
      onSuccess();
    }
  }, [isAuthenticated, user, onSuccess]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setInterval(() => {
      setCountdown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdown]);

  const code = digits.join('');

  const handleSendCode = async () => {
    const cleaned = email.trim().toLowerCase();
    setErrorMsg(null);
    setInfoMsg(null);
    setDevCodeHint(null);

    if (!EMAIL_RE.test(cleaned)) {
      setErrorMsg(t('请输入有效的邮箱地址', 'Please enter a valid email address'));
      return;
    }

    setSending(true);
    const res = await sendCode(cleaned);
    setSending(false);

    if (!res.ok) {
      setErrorMsg(res.message || t('验证码发送失败', 'Failed to send verification code'));
      if (res.retryAfter) setCountdown(res.retryAfter);
      return;
    }

    setCodeSent(true);
    setCountdown(res.cooldownSeconds || 60);
    if (res.deliveryMode === 'dev' && res.devCode) {
      setDevCodeHint(res.devCode);
      setInfoMsg(
        t(
          '当前服务器未配置 SMTP 发信服务，已生成 MySQL 校验测试码（配置 .env SMTP 后自动发送真实邮件）',
          'SMTP is not configured yet — generated a live MySQL verification code for testing'
        )
      );
    } else {
      setInfoMsg(
        t(
          `6 位验证码已发送至 ${cleaned}，5 分钟内有效`,
          `A 6-digit verification code was sent to ${cleaned} (valid for 5 min)`
        )
      );
    }
    window.setTimeout(() => otpRefs.current[0]?.focus(), 60);
  };

  const handleDigitChange = (idx: number, raw: string) => {
    const clean = raw.replace(/\D/g, '');
    if (!clean) {
      const next = [...digits];
      next[idx] = '';
      setDigits(next);
      return;
    }

    // Handle paste of multiple digits
    if (clean.length > 1) {
      const chars = clean.slice(0, 6).split('');
      const next = ['', '', '', '', '', ''];
      chars.forEach((c, i) => {
        next[i] = c;
      });
      setDigits(next);
      const focusIdx = Math.min(chars.length, 5);
      otpRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    if (idx < 5) {
      otpRefs.current[idx + 1]?.focus();
    }
  };

  const handleDigitKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowRight' && idx < 5) {
      otpRefs.current[idx + 1]?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim().toLowerCase();
    setErrorMsg(null);

    if (!EMAIL_RE.test(cleaned)) {
      setErrorMsg(t('请输入有效的邮箱地址', 'Please enter a valid email address'));
      return;
    }
    if (code.length !== 6) {
      setErrorMsg(t('请输入完整的 6 位邮箱验证码', 'Please enter the full 6-digit code'));
      return;
    }

    setVerifying(true);
    const res = await verifyCode(cleaned, code);
    setVerifying(false);

    if (!res.ok) {
      setErrorMsg(res.message || t('验证码校验失败', 'Verification failed'));
      return;
    }
    onSuccess();
  };

  const fillDevCode = () => {
    if (!devCodeHint || devCodeHint.length !== 6) return;
    setDigits(devCodeHint.split(''));
    otpRefs.current[5]?.focus();
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-140px)] max-w-md flex-col justify-center px-5 py-10">
      <button
        type="button"
        onClick={onBack}
        className="text-muted-foreground hover:text-foreground mb-6 inline-flex w-fit items-center gap-1.5 text-xs transition-colors cursor-pointer"
      >
        <ArrowLeft className="size-3.5" />
        {t('返回素材库', 'Back to Library')}
      </button>

      <div className="bg-card border-border/70 rounded-2xl border p-6 shadow-xs sm:p-8">
        <div className="space-y-1.5 text-center">
          <div className="bg-muted text-foreground mx-auto mb-3 inline-flex size-10 items-center justify-center rounded-full">
            <ShieldCheck className="size-5" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">
            {t('邮箱验证码登录', 'Sign in with Email')}
          </h1>
          <p className="text-muted-foreground text-xs leading-relaxed">
            {t(
              '未注册邮箱验证后将自动创建账号，登录即可解锁全站完整提示词',
              'New emails register automatically. Sign in to unlock all engineering prompts.'
            )}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          {/* Email Field */}
          <div className="space-y-2">
            <label htmlFor="chilun-login-email" className="block text-xs font-medium">
              {t('邮箱地址', 'Email Address')}
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Mail className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2" />
                <input
                  id="chilun-login-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('name@company.com', 'name@company.com')}
                  className="bg-background border-border/80 focus:border-foreground h-10 w-full rounded-lg border pr-3 pl-9 text-sm outline-none transition-colors"
                />
              </div>

              <button
                type="button"
                disabled={sending || countdown > 0}
                onClick={handleSendCode}
                className={cn(
                  'border-border/80 h-10 shrink-0 rounded-lg border px-3.5 text-xs font-medium transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50',
                  codeSent
                    ? 'bg-muted/60 text-foreground hover:bg-accent'
                    : 'bg-foreground text-background border-foreground hover:opacity-90'
                )}
              >
                {sending ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : countdown > 0 ? (
                  isEn ? (
                    `${countdown}s`
                  ) : (
                    `${countdown} 秒重发`
                  )
                ) : codeSent ? (
                  t('重新发送', 'Resend')
                ) : (
                  t('获取验证码', 'Send Code')
                )}
              </button>
            </div>
          </div>

          {/* 6-Digit OTP Input */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-medium">
                {t('6 位邮箱验证码', '6-Digit Verification Code')}
              </label>
              {devCodeHint && (
                <button
                  type="button"
                  onClick={fillDevCode}
                  className="text-foreground/80 hover:text-foreground font-mono text-[11px] underline underline-offset-2 cursor-pointer"
                >
                  {t(`测试码：${devCodeHint}（点击填入）`, `Dev code: ${devCodeHint} (Fill)`)}
                </button>
              )}
            </div>

            <div className="grid grid-cols-6 gap-2">
              {digits.map((d, i) => (
                <input
                  key={i}
                  ref={(el) => {
                    otpRefs.current[i] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete={i === 0 ? 'one-time-code' : 'off'}
                  maxLength={6}
                  value={d}
                  onChange={(e) => handleDigitChange(i, e.target.value)}
                  onKeyDown={(e) => handleDigitKeyDown(i, e)}
                  aria-label={isEn ? `Digit ${i + 1}` : `验证码第 ${i + 1} 位`}
                  className="bg-background border-border/80 focus:border-foreground h-11 w-full rounded-lg border text-center font-mono text-base font-semibold outline-none transition-colors"
                />
              ))}
            </div>
          </div>

          {/* Info / Dev Banner */}
          {infoMsg && (
            <div className="bg-muted/50 border-border/70 text-muted-foreground flex items-start gap-2 rounded-lg border px-3 py-2.5 text-xs leading-relaxed">
              {devCodeHint ? (
                <Info className="mt-0.5 size-3.5 shrink-0 text-foreground" />
              ) : (
                <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-500" />
              )}
              <span>{infoMsg}</span>
            </div>
          )}

          {/* Error Banner */}
          {errorMsg && (
            <div className="border-destructive/30 bg-destructive/10 text-destructive rounded-lg border px-3 py-2 text-xs leading-relaxed">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={verifying || code.length !== 6 || !email.trim()}
            className="bg-foreground text-background hover:opacity-90 flex h-10 w-full items-center justify-center gap-2 rounded-lg text-sm font-medium transition-opacity cursor-pointer disabled:cursor-not-allowed disabled:opacity-45"
          >
            {verifying && <Loader2 className="size-4 animate-spin" />}
            <span>{t('登录并解锁完整提示词', 'Sign in & Unlock Prompts')}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

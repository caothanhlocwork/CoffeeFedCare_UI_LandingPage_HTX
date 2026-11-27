import { useEffect, useState, type FormEvent } from 'react';
import { BrandLogo } from '../components/ui/BrandLogo';
import { Card } from '../components/ui/Card';
import { TextField } from '../components/ui/TextField';
import { Button } from '../components/ui/Button';
import { BackLink } from '../components/layout/BackLink';
import { AuthFooter } from '../components/layout/AuthFooter';

/**
 * Screen 2 — Yêu cầu cấp lại mật khẩu (Figma node 463:5139, 1440×1024).
 */
export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  useEffect(() => {
    document.title = 'Yêu cầu cấp lại mật khẩu — CoffeeFed Care';
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus({
        type: 'error',
        text: 'Vui lòng nhập địa chỉ email hợp lệ đã đăng ký.',
      });
      return;
    }
    setStatus({
      type: 'success',
      text: `Đã gửi liên kết đặt lại mật khẩu tới ${trimmed}.`,
    });
  };

  return (
    <main className="flex min-h-dvh w-full flex-col items-center bg-canvas px-6 pt-[25px] pb-[46px]">
      <BrandLogo size={114} />

      <Card
        variant="recovery"
        className="mt-10 w-full max-w-[440px] overflow-hidden px-[31px] pt-[35px] pb-[40px] lg:mt-[56px] 2xl:mt-[96px]"
      >
        <div className="mx-auto flex h-[64px] w-[64px] items-center justify-center overflow-hidden rounded-[32px] bg-mint-soft">
          <span className="flex h-8 w-8 items-center justify-center" aria-hidden="true">
            <img
              src="/assets/icon-key.svg"
              alt=""
              aria-hidden="true"
              className="block max-w-none"
            />
          </span>
        </div>

        <h1 className="mt-[24px] text-center text-[24px] font-bold leading-[1.35] text-[#142e26]">
          Yêu cầu cấp lại mật khẩu
        </h1>

        <p className="mt-[13px] text-center text-[14px] font-normal leading-[1.5] text-ink-muted">
          Nhập email đã đăng ký với CoffeeFed Care để nhận liên kết đặt lại mật khẩu.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-[31px]">
          <TextField
            id="recovery-email"
            name="email"
            type="email"
            size="lg"
            label="Email đăng ký"
            placeholder="quanly.htx@coffeefed.vn"
            autoComplete="email"
            status={status?.type ?? 'default'}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (status) setStatus(null);
            }}
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            className="mt-[24px] !text-[14px]"
          >
            Gửi yêu cầu cấp lại mật khẩu
          </Button>

          {status && (
            <p
              role="status"
              className={`mt-4 rounded-[8px] border px-3 py-2 text-center text-[13px] leading-[1.5] ${
                status.type === 'error'
                  ? 'border-[#f3d2d2] bg-[#fef2f2] text-[#991b1b]'
                  : 'border-border-control bg-[#f8fcfa] text-brand-deep'
              }`}
            >
              {status.text}
            </p>
          )}
        </form>

        <div className="mt-[34px] flex justify-center">
          <BackLink to="/login">{'←\u00A0\u00A0Quay lại trang Đăng nhập'}</BackLink>
        </div>
      </Card>

      <footer className="mt-auto flex flex-col items-center gap-[6px] pt-10 text-center lg:pt-0">
        <AuthFooter tone="muted">CoffeeFed Care © 2026</AuthFooter>
        <AuthFooter tone="muted">Kết nối dữ liệu · Chăm sóc mùa vụ</AuthFooter>
      </footer>
    </main>
  );
}

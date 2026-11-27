import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/ui/BrandLogo';
import { Button } from '../components/ui/Button';
import { TextField } from '../components/ui/TextField';
import { Checkbox } from '../components/ui/Checkbox';
import { AuthFooter } from '../components/layout/AuthFooter';
import { BackLink } from '../components/layout/BackLink';

const HERO_FEATURES = [
  {
    id: 'federated',
    icon: '/assets/icon-shield.svg',
    label: 'Bảo mật Federated Learning',
  },
  {
    id: 'experts',
    icon: '/assets/icon-experts.svg',
    label: 'Chuyên gia đồng hành',
  },
  {
    id: 'gis',
    icon: '/assets/icon-gis-map.svg',
    label: 'Bản đồ GIS',
  },
] as const;

/**
 * Screen 1 — Đăng nhập hệ thống (Figma node 463:5075, 1440×1024).
 */
export function LoginPage() {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'error' | 'info';
    text: string;
  } | null>(null);

  useEffect(() => {
    document.title = 'Đăng nhập hệ thống — CoffeeFed Care';
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!identifier.trim() || !password) {
      setStatusMessage({
        type: 'error',
        text: 'Vui lòng nhập đầy đủ email/tên đăng nhập và mật khẩu.',
      });
      return;
    }
    navigate('/dashboard');
  };

  const handleGoogleLogin = () => {
    setStatusMessage({
      type: 'info',
      text: 'Đang kết nối xác thực tài khoản Gmail...',
    });
  };

  return (
    <main className="grid min-h-screen w-full grid-cols-1 bg-canvas lg:min-h-dvh lg:grid-cols-2">
      {/* Left Panel: Nông trại cà phê (463:5076) */}
      <section
        aria-label="Giới thiệu nền tảng CoffeeFed Care"
        className="relative flex min-h-[540px] flex-col justify-between overflow-hidden px-8 pt-[34px] pb-[44px] sm:px-[56px] lg:min-h-dvh"
      >
        <img
          src="/assets/coffee-farm-bg.png"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[rgba(6,95,70,0.76)]"
        />

        <div className="relative z-10 flex flex-col">
          <div className="flex justify-center lg:-translate-x-[4.5px]">
            <BrandLogo size={225} />
          </div>

          <p className="mt-[29px] text-[12px] font-medium leading-[1.5] text-mint-soft">
            CÔNG NGHỆ VÌ NÔNG NGHIỆP BỀN VỮNG
          </p>

          <h1 className="mt-[24px] text-[32px] font-bold leading-[1.3] text-white sm:text-[38px]">
            <span className="block">Nền tảng AI Sàng lọc</span>
            <span className="block">Sức khỏe Cây Cà phê &amp;</span>
            <span className="block">Quản lý Liên nông trại</span>
          </h1>

          <p className="mt-[28px] text-[16px] font-normal leading-[1.5] text-[#e2f6eb]">
            <span className="block">Kết nối hợp tác xã và chuyên gia, cùng chăm sóc</span>
            <span className="block">vùng trồng khỏe mạnh từ những dữ liệu tin cậy.</span>
          </p>

          <ul className="mt-[71px] flex w-full max-w-[430px] flex-col gap-[14px]">
            {HERO_FEATURES.map((feature) => (
              <li
                key={feature.id}
                className="flex h-[48px] w-full items-center gap-[14px] overflow-hidden rounded-[8px] border border-[rgba(255,255,255,0.17)] bg-[rgba(255,255,255,0.09)] px-[13px]"
              >
                <span
                  className="flex h-6 w-6 shrink-0 items-center justify-center"
                  aria-hidden="true"
                >
                  <img
                    src={feature.icon}
                    alt=""
                    aria-hidden="true"
                    className="block max-w-none"
                  />
                </span>
                <span className="text-[14px] font-medium leading-[1.5] text-white">
                  {feature.label}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <AuthFooter tone="mint" className="relative z-10 mt-10 lg:mt-0">
          CoffeeFed Care © 2026 · Đồng hành cùng mùa vụ Việt
        </AuthFooter>
      </section>

      {/* Right Panel: Biểu mẫu đăng nhập (463:5099) */}
      <section
        aria-label="Biểu mẫu đăng nhập"
        className="flex min-h-[640px] flex-col justify-between bg-white px-6 pt-[36px] pb-[32px] sm:px-[48px] lg:min-h-dvh"
      >
        <div className="flex items-start">
          <BackLink to="/">{'←\u00A0\u00A0Quay lại trang chủ'}</BackLink>
        </div>

        <div className="mx-auto my-8 w-full max-w-[420px] lg:my-auto">
          <h2 className="text-[32px] font-bold leading-[1.3] text-[#142e26]">
            Đăng nhập Hệ thống
          </h2>
          <p className="mt-[6px] text-[16px] font-normal leading-[1.5] text-ink-muted">
            Dành cho Quản lý HTX &amp; Chuyên gia
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-[28px]">
            <TextField
              id="login-identifier"
              name="identifier"
              type="text"
              label="Email hoặc Tên đăng nhập"
              placeholder="Nhập email hoặc tên đăng nhập"
              autoComplete="username"
              status={statusMessage?.type === 'error' && !identifier.trim() ? 'error' : 'default'}
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                if (statusMessage?.type === 'error') setStatusMessage(null);
              }}
              leadingIcon={
                <img
                  src="/assets/icon-email.svg"
                  alt=""
                  aria-hidden="true"
                  className="block max-w-none"
                />
              }
            />

            <TextField
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              label="Mật khẩu"
              placeholder="Nhập mật khẩu"
              autoComplete="current-password"
              status={statusMessage?.type === 'error' && !password ? 'error' : 'default'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (statusMessage?.type === 'error') setStatusMessage(null);
              }}
              className="mt-[20px]"
              leadingIcon={
                <img
                  src="/assets/icon-lock.svg"
                  alt=""
                  aria-hidden="true"
                  className="block max-w-none"
                />
              }
              trailingAction={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  aria-pressed={showPassword}
                  className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
                >
                  <img
                    src="/assets/icon-eye.svg"
                    alt=""
                    aria-hidden="true"
                    className="block max-w-none"
                  />
                </button>
              }
            />

            <div className="mt-[20px] flex items-center justify-between">
              <Checkbox
                id="remember-me"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                label="Ghi nhớ đăng nhập"
              />
              <Link
                to="/forgot-password"
                className="rounded-[4px] text-[14px] font-medium leading-[1.5] text-brand-deep hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep focus-visible:ring-offset-2"
              >
                Quên mật khẩu?
              </Link>
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth className="mt-[27px]">
              Đăng nhập
            </Button>

            <div className="mt-[26px] flex items-center justify-between" aria-hidden="true">
              <span className="h-px w-[180px] bg-border-control" />
              <span className="text-[14px] font-normal leading-[1.5] text-ink-muted">Hoặc</span>
              <span className="h-px w-[180px] bg-border-control" />
            </div>

            <Button
              type="button"
              variant="secondary"
              size="lg"
              fullWidth
              onClick={handleGoogleLogin}
              className="mt-[27px]"
              leftIcon={
                <img
                  src="/assets/icon-google.svg"
                  alt=""
                  aria-hidden="true"
                  className="block max-w-none"
                />
              }
            >
              Đăng nhập bằng tài khoản Gmail
            </Button>

            {statusMessage && (
              <p
                role={statusMessage.type === 'error' ? 'alert' : 'status'}
                className={`mt-4 rounded-[8px] border px-3 py-2 text-center text-[13px] font-medium leading-[1.5] ${statusMessage.type === 'error'
                  ? 'border-[#dc2626] bg-[#fef2f2] text-[#b91c1c]'
                  : 'border-border-control bg-[#f8fcfa] text-brand-deep'
                  }`}
              >
                {statusMessage.text}
              </p>
            )}
          </form>

          <div className="mt-[36px] text-center">
            <Link
              to="/register"
              className="inline-block rounded-[4px] text-[14px] font-semibold leading-[1.5] text-brand-deep hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep focus-visible:ring-offset-2"
            >
              Đăng ký cấp tài khoản HTX →
            </Link>
          </div>
        </div>

        <AuthFooter tone="muted" className="text-center">
          {'Cần hỗ trợ?\u00A0\u00A0Liên hệ bộ phận vận hành'}
        </AuthFooter>
      </section>
    </main>
  );
}

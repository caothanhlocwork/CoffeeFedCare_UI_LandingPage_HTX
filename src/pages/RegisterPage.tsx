import { useEffect, useRef, useState, type DragEvent, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { TopNavbar } from '../components/layout/TopNavbar';
import { AuthFooter } from '../components/layout/AuthFooter';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { TextField } from '../components/ui/TextField';
import { SelectField } from '../components/ui/SelectField';

const REGION_DATA: Record<string, Record<string, string[]>> = {
  'Đắk Lắk': {
    'TP. Buôn Ma Thuột': ['Phường Tân Lợi', 'Phường Ea Tam', 'Xã Cư Êbur'],
    'Huyện Cư M’gar': ['Thị trấn Quảng Phú', 'Xã Ea Kpam', 'Xã Cư Suê'],
    'Huyện Krông Pắc': ['Thị trấn Phước An', 'Xã Hòa An', 'Xã Ea Yông'],
  },
  'Lâm Đồng': {
    'TP. Bảo Lộc': ['Phường 1', 'Phường Lộc Tiến', 'Xã Đam B’ri'],
    'Huyện Di Linh': ['Thị trấn Di Linh', 'Xã Bảo Thuận', 'Xã Tân Nghĩa'],
    'Huyện Lâm Hà': ['Thị trấn Đinh Văn', 'Xã Nam Ban', 'Xã Tân Hà'],
  },
  'Gia Lai': {
    'TP. Pleiku': ['Phường Hoa Lư', 'Phường Yên Đỗ', 'Xã Biển Hồ'],
    'Huyện Chư Prông': ['Thị trấn Chư Prông', 'Xã Ia Drăng', 'Xã Bàu Cạn'],
  },
  'Đắk Nông': {
    'TP. Gia Nghĩa': ['Phường Nghĩa Đức', 'Phường Nghĩa Trung', 'Xã Đắk Nia'],
    'Huyện Đắk Mil': ['Thị trấn Đắk Mil', 'Xã Đức Minh', 'Xã Thuận An'],
  },
};

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

/**
 * Screen 3 — Đăng ký cấp tài khoản HTX (Figma node 463:5157, 1440×1454).
 */
export function RegisterPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<'register' | 'lookup'>('register');
  const [coopName, setCoopName] = useState('');
  const [taxCode, setTaxCode] = useState('');
  const [province, setProvince] = useState('');
  const [district, setDistrict] = useState('');
  const [ward, setWard] = useState('');
  const [address, setAddress] = useState('');
  const [areaHa, setAreaHa] = useState('');

  const [managerName, setManagerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);

  const [lookupQuery, setLookupQuery] = useState('');
  const [lookupResult, setLookupResult] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Đăng ký cấp tài khoản HTX — CoffeeFed Care';
  }, []);

  const provinceOptions = Object.keys(REGION_DATA).map((p) => ({ value: p, label: p }));
  const districtOptions = province
    ? Object.keys(REGION_DATA[province] ?? {}).map((d) => ({ value: d, label: d }))
    : [];
  const wardOptions =
    province && district
      ? (REGION_DATA[province]?.[district] ?? []).map((w) => ({ value: w, label: w }))
      : [];

  const handleProvinceChange = (nextProvince: string) => {
    setProvince(nextProvince);
    setDistrict('');
    setWard('');
  };

  const handleDistrictChange = (nextDistrict: string) => {
    setDistrict(nextDistrict);
    setWard('');
  };

  const handleFileSelection = (file: File | null) => {
    if (!file) return;
    const lowerName = file.name.toLowerCase();
    const validExt =
      lowerName.endsWith('.pdf') ||
      lowerName.endsWith('.jpg') ||
      lowerName.endsWith('.jpeg') ||
      lowerName.endsWith('.png');
    if (!ALLOWED_MIME_TYPES.includes(file.type) && !validExt) {
      setFileError('Định dạng tệp không hợp lệ. Chỉ hỗ trợ PDF, JPG, PNG.');
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setFileError('Dung lượng tệp vượt quá giới hạn tối đa 10 MB.');
      return;
    }
    setFileError(null);
    setSelectedFile(file);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0] ?? null;
    handleFileSelection(file);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (
      !coopName.trim() ||
      !taxCode.trim() ||
      !province ||
      !district ||
      !ward ||
      !address.trim() ||
      !managerName.trim() ||
      !phone.trim() ||
      !email.trim() ||
      !password
    ) {
      setSubmitStatus({
        type: 'error',
        text: 'Vui lòng điền đầy đủ các trường thông tin bắt buộc (*).',
      });
      return;
    }

    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password)) {
      setSubmitStatus({
        type: 'error',
        text: 'Mật khẩu phải tối thiểu 8 ký tự, gồm chữ hoa, chữ thường và số.',
      });
      return;
    }

    if (!agreedTerms) {
      setSubmitStatus({
        type: 'error',
        text: 'Vui lòng xác nhận đồng ý với Điều khoản sử dụng và Chính sách bảo mật.',
      });
      return;
    }

    setSubmitStatus({
      type: 'success',
      text: `Đã tiếp nhận hồ sơ đăng ký của "${coopName.trim()}". Quản trị vận hành sẽ xem xét và phản hồi qua ${email.trim()}.`,
    });
  };

  const handleLookupSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!lookupQuery.trim()) {
      setLookupResult('Vui lòng nhập Mã số thuế / Số ĐKKD hoặc Email đăng ký để tra cứu.');
      return;
    }
    setLookupResult(
      `Hồ sơ "${lookupQuery.trim()}" hiện đang ở trạng thái: Chờ Quản trị vận hành xét duyệt.`,
    );
  };

  return (
    <div className="min-h-screen w-full bg-canvas pb-[24px]">
      <TopNavbar
        tabs={[
          {
            id: 'register',
            label: 'Gửi hồ sơ đăng ký mới',
            widthClass: 'w-[250px]',
            active: activeTab === 'register',
            onClick: () => setActiveTab('register'),
          },
          {
            id: 'lookup',
            label: 'Tra cứu trạng thái hồ sơ',
            widthClass: 'w-[262px]',
            active: activeTab === 'lookup',
            onClick: () => setActiveTab('lookup'),
          },
        ]}
        rightSlot={
          <Button
            variant="outline-brand"
            size="md"
            className="w-[136px]"
            onClick={() => navigate('/login')}
          >
            Đăng nhập
          </Button>
        }
      />

      {/* Mobile tab switcher */}
      <div className="mx-auto mt-4 flex max-w-[860px] gap-2 px-4 md:hidden">
        <button
          type="button"
          onClick={() => setActiveTab('register')}
          className={`flex-1 rounded-[8px] border px-3 py-2 text-[14px] font-medium ${
            activeTab === 'register'
              ? 'border-primary bg-white text-brand-deep'
              : 'border-border-control bg-white text-ink-muted'
          }`}
        >
          Gửi hồ sơ đăng ký mới
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('lookup')}
          className={`flex-1 rounded-[8px] border px-3 py-2 text-[14px] font-medium ${
            activeTab === 'lookup'
              ? 'border-primary bg-white text-brand-deep'
              : 'border-border-control bg-white text-ink-muted'
          }`}
        >
          Tra cứu trạng thái
        </button>
      </div>

      {/* Page Header (463:5166) */}
      <header className="mx-auto mt-[42px] w-full max-w-[860px] px-4 text-center sm:px-0">
        <h1 className="text-[28px] font-bold leading-[1.5] text-[#142e26] sm:text-[32px]">
          Đăng ký cấp tài khoản HTX
        </h1>
        <p className="mt-[6px] text-[16px] font-normal leading-[1.5] text-ink-muted">
          Kết nối hợp tác xã của bạn với nền tảng chăm sóc sức khỏe cây cà phê.
        </p>
      </header>

      {/* Main Registration Card (463:5169) */}
      <main className="mx-auto mt-[44px] w-full max-w-[860px] px-4 sm:px-0">
        {activeTab === 'register' ? (
          <Card
            variant="register"
            className="overflow-hidden px-6 py-8 sm:px-[39px] sm:pt-[31px] sm:pb-[47px]"
          >
            {/* 3-Step Indicator */}
            <ol className="grid grid-cols-1 gap-3 md:grid-cols-[230px_50px_230px_50px_220px] md:items-center md:gap-0">
              <li className="flex items-center gap-[12px]">
                <span className="flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-[16px] bg-brand-deep text-[14px] font-semibold leading-[1.5] text-white">
                  1
                </span>
                <span className="text-[14px] font-medium leading-[1.5] text-brand-deep">
                  Thông tin HTX
                </span>
              </li>
              <li aria-hidden="true" className="hidden text-[18px] leading-[1.5] text-ink-muted md:block">
                →
              </li>
              <li className="flex items-center gap-[12px]">
                <span className="flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-[16px] bg-[#f1f5f3] text-[14px] font-semibold leading-[1.5] text-ink-secondary">
                  2
                </span>
                <span className="text-[14px] font-medium leading-[1.5] text-ink-muted">
                  Người quản lý
                </span>
              </li>
              <li aria-hidden="true" className="hidden text-[18px] leading-[1.5] text-ink-muted md:block">
                →
              </li>
              <li className="flex items-center gap-[12px]">
                <span className="flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-[16px] bg-[#f1f5f3] text-[14px] font-semibold leading-[1.5] text-ink-secondary">
                  3
                </span>
                <span className="text-[14px] font-medium leading-[1.5] text-ink-muted">
                  Hồ sơ pháp lý
                </span>
              </li>
            </ol>

            <hr className="mt-[32px] border-0 border-t border-border-subtle" />

            <form onSubmit={handleSubmit} noValidate>
              {/* Section 1: Thông tin HTX */}
              <section aria-labelledby="section-coop-info" className="mt-[23px]">
                <h2
                  id="section-coop-info"
                  className="text-[20px] font-semibold leading-[29px] text-[#142e26]"
                >
                  1. Thông tin HTX
                </h2>

                <div className="mt-[17px] grid grid-cols-1 gap-[24px] md:grid-cols-2">
                  <TextField
                    id="coop-name"
                    name="coopName"
                    size="md"
                    label="Tên Hợp tác xã *"
                    placeholder="Nhập tên đầy đủ của hợp tác xã"
                    value={coopName}
                    onChange={(e) => setCoopName(e.target.value)}
                  />
                  <TextField
                    id="coop-tax-code"
                    name="taxCode"
                    size="md"
                    label="Mã số thuế / Số ĐKKD *"
                    placeholder="Nhập mã số thuế hoặc số ĐKKD"
                    value={taxCode}
                    onChange={(e) => setTaxCode(e.target.value)}
                  />
                </div>

                <div className="mt-[22px] grid grid-cols-1 gap-[24px] md:grid-cols-3">
                  <SelectField
                    id="coop-province"
                    name="province"
                    label="Tỉnh / Thành phố *"
                    placeholder="Chọn tỉnh / thành phố"
                    options={provinceOptions}
                    value={province}
                    onChange={(e) => handleProvinceChange(e.target.value)}
                  />
                  <SelectField
                    id="coop-district"
                    name="district"
                    label="Quận / Huyện *"
                    placeholder="Chọn quận / huyện"
                    options={districtOptions}
                    value={district}
                    disabled={!province}
                    onChange={(e) => handleDistrictChange(e.target.value)}
                  />
                  <SelectField
                    id="coop-ward"
                    name="ward"
                    label="Phường / Xã *"
                    placeholder="Chọn phường / xã"
                    options={wardOptions}
                    value={ward}
                    disabled={!district}
                    onChange={(e) => setWard(e.target.value)}
                  />
                </div>

                <div className="mt-[22px] grid grid-cols-1 gap-[24px] md:grid-cols-[512px_244px]">
                  <TextField
                    id="coop-address"
                    name="address"
                    size="md"
                    label="Địa chỉ trụ sở *"
                    placeholder="Số nhà, đường, thôn / ấp"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                  <TextField
                    id="coop-area"
                    name="areaHa"
                    type="number"
                    min="0"
                    step="0.1"
                    size="md"
                    label="Tổng diện tích canh tác (Ha)"
                    placeholder="Nhập diện tích"
                    value={areaHa}
                    onChange={(e) => setAreaHa(e.target.value)}
                  />
                </div>
              </section>

              <hr className="mt-[26px] border-0 border-t border-border-subtle" />

              {/* Section 2: Người quản lý */}
              <section aria-labelledby="section-manager-info" className="mt-[23px]">
                <h2
                  id="section-manager-info"
                  className="text-[20px] font-semibold leading-[29px] text-[#142e26]"
                >
                  2. Người quản lý
                </h2>

                <div className="mt-[15px] grid grid-cols-1 gap-[24px] md:grid-cols-2">
                  <TextField
                    id="manager-name"
                    name="managerName"
                    size="md"
                    label="Họ và tên *"
                    placeholder="Nhập họ tên người đại diện"
                    autoComplete="name"
                    value={managerName}
                    onChange={(e) => setManagerName(e.target.value)}
                  />
                  <TextField
                    id="manager-phone"
                    name="phone"
                    type="tel"
                    size="md"
                    label="Số điện thoại *"
                    placeholder="Nhập số điện thoại liên hệ"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>

                <div className="mt-[22px] grid grid-cols-1 gap-[24px] md:grid-cols-2">
                  <TextField
                    id="manager-email"
                    name="email"
                    type="email"
                    size="md"
                    label="Email đăng nhập *"
                    placeholder="quanly.htx@coffeefed.vn"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <div>
                    <TextField
                      id="manager-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      size="md"
                      label="Mật khẩu *"
                      placeholder="Tạo mật khẩu đăng nhập"
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      trailingAction={
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                          aria-pressed={showPassword}
                          className="flex h-[18px] w-[18px] cursor-pointer items-center justify-center rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
                        >
                          <img
                            src="/assets/icon-eye-sm.svg"
                            alt=""
                            aria-hidden="true"
                            className="block max-w-none"
                          />
                        </button>
                      }
                    />
                    <p className="mt-[8px] text-[12px] font-normal leading-[1.5] text-ink-muted">
                      Tối thiểu 8 ký tự, gồm chữ hoa, chữ thường và số.
                    </p>
                  </div>
                </div>
              </section>

              <hr className="mt-[18px] border-0 border-t border-border-subtle" />

              {/* Section 3: Hồ sơ đính kèm */}
              <section aria-labelledby="section-attachments" className="mt-[23px]">
                <h2
                  id="section-attachments"
                  className="text-[20px] font-semibold leading-[29px] text-[#142e26]"
                >
                  3. Hồ sơ đính kèm
                </h2>
                <p className="mt-[5px] text-[13px] font-normal leading-[20px] text-ink-muted">
                  Cung cấp giấy tờ pháp lý để xác minh thông tin hợp tác xã.
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="sr-only"
                  onChange={(e) => handleFileSelection(e.target.files?.[0] ?? null)}
                />

                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={`mt-[16px] flex min-h-[104px] w-full cursor-pointer items-start gap-[22px] rounded-[10px] border border-dashed px-[23px] pt-[22px] pb-[20px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep ${
                    isDragging
                      ? 'border-brand-deep bg-[#eef8f2]'
                      : 'border-[#a9cdbb] bg-[#f8fcfa] hover:border-brand-deep'
                  }`}
                >
                  <span
                    className="mt-[12px] flex h-[30px] w-[30px] shrink-0 items-center justify-center"
                    aria-hidden="true"
                  >
                    <img
                      src="/assets/icon-upload.svg"
                      alt=""
                      aria-hidden="true"
                      className="block max-w-none"
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-semibold leading-[1.5] text-brand-deep">
                      {selectedFile ? `Đã chọn: ${selectedFile.name}` : 'Tải lên Giấy phép ĐKKD'}
                    </p>
                    <p className="mt-[7px] text-[13px] font-normal leading-[1.5] text-ink-muted">
                      {selectedFile
                        ? `${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB · Nhấn để thay đổi tệp`
                        : 'Kéo thả hoặc chọn tệp · PDF, JPG, PNG · Tối đa 10 MB'}
                    </p>
                  </div>
                </div>

                {fileError && (
                  <p role="alert" className="mt-2 text-[13px] leading-[1.5] text-[#991b1b]">
                    {fileError}
                  </p>
                )}

                {/* Terms Agreement */}
                <label
                  htmlFor="agree-terms"
                  className="mt-[17px] flex cursor-pointer select-none items-start gap-[12px]"
                >
                  <input
                    id="agree-terms"
                    type="checkbox"
                    checked={agreedTerms}
                    onChange={(e) => setAgreedTerms(e.target.checked)}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className="mt-[5px] flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[4px] border border-border-control bg-white transition-colors duration-150 peer-checked:border-primary peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-brand-deep peer-focus-visible:ring-offset-2 [&>svg]:opacity-0 peer-checked:[&>svg]:opacity-100"
                  >
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 12 12"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M2.5 6.2L4.9 8.6L9.5 3.6"
                        stroke="#043e2e"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <span className="text-[13px] font-normal leading-[20px] text-ink-muted">
                    <span className="block">
                      Tôi xác nhận thông tin cung cấp là chính xác và đồng ý với
                    </span>
                    <span className="block">
                      Điều khoản sử dụng cùng Chính sách bảo mật của CoffeeFed Care.
                    </span>
                  </span>
                </label>

                {/* Bottom Action Row */}
                <div className="mt-[19px] flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-[13px] font-normal leading-[1.5] text-ink-muted">
                    * Thông tin bắt buộc
                  </span>
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    className="w-full sm:w-[290px]"
                  >
                    {'Gửi hồ sơ đăng ký\u00A0\u00A0→'}
                  </Button>
                </div>

                {submitStatus && (
                  <p
                    role="status"
                    className={`mt-4 rounded-[8px] border px-4 py-3 text-[13px] leading-[1.5] ${
                      submitStatus.type === 'error'
                        ? 'border-[#f3d2d2] bg-[#fef2f2] text-[#991b1b]'
                        : 'border-border-control bg-[#f8fcfa] text-brand-deep'
                    }`}
                  >
                    {submitStatus.text}
                  </p>
                )}
              </section>
            </form>
          </Card>
        ) : (
          <Card variant="register" className="overflow-hidden px-6 py-8 sm:px-[39px] sm:py-[36px]">
            <h2 className="text-[20px] font-semibold leading-[1.5] text-[#142e26]">
              Tra cứu trạng thái hồ sơ đăng ký HTX
            </h2>
            <p className="mt-[6px] text-[14px] leading-[1.5] text-ink-muted">
              Nhập Mã số thuế / Số ĐKKD hoặc Email người quản lý để kiểm tra tiến độ xét duyệt.
            </p>
            <form
              onSubmit={handleLookupSubmit}
              className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end"
            >
              <TextField
                id="lookup-query"
                name="lookupQuery"
                size="md"
                label="Mã số thuế / Số ĐKKD hoặc Email"
                placeholder="VD: 6001234567 hoặc quanly.htx@coffeefed.vn"
                value={lookupQuery}
                onChange={(e) => setLookupQuery(e.target.value)}
              />
              <Button type="submit" variant="primary" size="md" className="shrink-0 sm:w-[200px]">
                Tra cứu hồ sơ
              </Button>
            </form>
            {lookupResult && (
              <p
                role="status"
                className="mt-4 rounded-[8px] border border-border-control bg-[#f8fcfa] px-4 py-3 text-[14px] leading-[1.5] text-brand-deep"
              >
                {lookupResult}
              </p>
            )}
          </Card>
        )}
      </main>

      {/* Footer (463:5241) */}
      <footer className="mx-auto mt-[36px] flex w-full max-w-[860px] flex-col items-center gap-[8px] px-4 text-center sm:px-0">
        <AuthFooter tone="muted">CoffeeFed Care © 2026</AuthFooter>
        <AuthFooter tone="muted">
          Hồ sơ của bạn sẽ được Quản trị vận hành xem xét trước khi cấp tài khoản.
        </AuthFooter>
      </footer>
    </div>
  );
}

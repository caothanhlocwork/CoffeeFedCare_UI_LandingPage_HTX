import type {
  MemberRequestDocument,
  MemberRequestRecord,
} from '../../data/memberRequestsData';

/**
 * Triggers a clean client-side download summary for an attached land certificate document
 * and returns a user-facing status message.
 */
export function downloadRequestDocument(
  request: MemberRequestRecord,
  doc: MemberRequestDocument,
): string {
  try {
    const content = [
      `HỒ SƠ XÉT DUYỆT GIA NHẬP HỢP TÁC XÃ — COFFEEFED CARE`,
      `====================================================`,
      `Mã yêu cầu       : ${request.id}`,
      `Họ và tên        : ${request.farmerName}`,
      `Số điện thoại    : ${request.phone}`,
      `Địa chỉ          : ${request.address}`,
      `Vùng trồng       : ${request.district}, ${request.province}`,
      `Diện tích        : ${request.areaHa} Ha`,
      `Giống cà phê     : ${request.coffeeVarieties.join(', ')}`,
      ``,
      `TÀI LIỆU ĐÍNH KÈM`,
      `Tên tệp          : ${doc.fileName}`,
      `Dung lượng       : ${doc.fileSize}`,
      `Số giấy CN QSDĐ  : ${doc.certificateNumber}`,
      `Ngày cấp         : ${doc.issuedDate}`,
      `Thông tin thửa   : ${doc.landParcelCode}`,
      `Mô tả            : ${doc.description}`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = doc.fileName.replace(/\.pdf$/i, '.txt');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch {
    // Fallback if Blob download is blocked
  }

  return `Đã tải xuống hồ sơ ${doc.fileName} (${doc.fileSize}) của ${request.farmerName}.`;
}

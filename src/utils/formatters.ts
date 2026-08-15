/**
 * Format currency to Vietnamese format:
 * e.g., 485,000,000,000 VND or 485.0 Tỷ VND
 */
export const formatCurrency = (amount: number, compact: boolean = false): string => {
  if (compact) {
    if (Math.abs(amount) >= 1_000_000_000_000) {
      return `${(amount / 1_000_000_000_000).toFixed(2)} Nghìn Tỷ`;
    }
    if (Math.abs(amount) >= 1_000_000_000) {
      return `${(amount / 1_000_000_000).toFixed(1)} Tỷ`;
    }
    if (Math.abs(amount) >= 1_000_000) {
      return `${(amount / 1_000_000).toFixed(1)} Tr`;
    }
  }
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('vi-VN').format(num);
};

export const formatDate = (dateStr: string): string => {
  if (!dateStr) return '---';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
};

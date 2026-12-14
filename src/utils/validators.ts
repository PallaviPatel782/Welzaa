export const cleanMobile = (mobile: string, currentVal: string = ''): string => {
  if (!mobile) return '';
  const digitsOnly = mobile.replace(/[^0-9]/g, '');

  if (
    currentVal &&
    currentVal.length === 10 &&
    digitsOnly.length === 11 &&
    digitsOnly.startsWith(currentVal)
  ) {
    return currentVal;
  }

  if (digitsOnly.length > 10) {
    if (digitsOnly.startsWith('0091')) {
      return digitsOnly.slice(4, 14);
    }
    if (digitsOnly.startsWith('91')) {
      return digitsOnly.slice(2, 12);
    }
    if (digitsOnly.startsWith('0')) {
      return digitsOnly.slice(1, 11);
    }
    return digitsOnly.slice(-10);
  }

  return digitsOnly.slice(0, 10);
};

export const isValidIndianMobile = (mobile: string): boolean => {
  const cleaned = cleanMobile(mobile);
  return /^[6-9]\d{9}$/.test(cleaned);
};

export const isValidEmail = (email: string): boolean => {
  const trimmed = email.trim();
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(trimmed);
};

export const isValidName = (name: string): boolean => {
  const trimmed = name.trim();
  return trimmed.length >= 2 && trimmed.length <= 50 && /^[a-zA-Z\s.'-]+$/.test(trimmed);
};

export const cleanDob = (dobString: string): string => {
  return dobString.replace(/\s+/g, '');
};

export const formatDobToIso = (dobString: string): string => {
  const cleaned = cleanDob(dobString);
  const parts = cleaned.split(/[/-]/);
  if (parts.length === 3) {
    if (parts[0].length === 4) {
      return `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`;
    }
    if (parts[2].length === 4) {
      return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
    }
  }
  return cleaned;
};

export const calculateAge = (dobString: string): number | null => {
  if (!dobString) return null;
  const cleaned = cleanDob(dobString);
  const parts = cleaned.split(/[/-]/).map((p) => parseInt(p, 10));
  if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
    let day = parts[0];
    let month = parts[1] - 1;
    let year = parts[2];
    if (parts[0] > 1000) {
      year = parts[0];
      month = parts[1] - 1;
      day = parts[2];
    }
    if (year > 1900 && month >= 0 && month <= 11 && day >= 1 && day <= 31) {
      const birthDate = new Date(year, month, day);
      if (!isNaN(birthDate.getTime())) {
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
          age--;
        }
        return age;
      }
    }
  }

  const dateObj = new Date(cleaned);
  if (!isNaN(dateObj.getTime())) {
    const today = new Date();
    let age = today.getFullYear() - dateObj.getFullYear();
    const m = today.getMonth() - dateObj.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dateObj.getDate())) {
      age--;
    }
    return age;
  }

  return null;
};

export const isAdultFromDob = (dobString: string): boolean => {
  const age = calculateAge(dobString);
  return age !== null && age >= 18;
};

export const isMinorFromDob = (dobString: string): boolean => {
  const age = calculateAge(dobString);
  return age !== null && age < 18;
};

export const isValidOtp = (otp: string): boolean => {
  return /^\d{6}$/.test(otp.trim());
};

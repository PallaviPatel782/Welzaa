export interface OfficialCategory {
  name: string;
  label: string;
  subCategories: string[];
  keywords: string[];
}

export const OFFICIAL_CATEGORIES: OfficialCategory[] = [
  {
    name: 'Medical Consultation',
    label: 'Medical',
    subCategories: [
      'General Physician',
      'Dermatology & Skin Care',
      'Women’s Health & Gynaecology',
      'Men’s Health',
      'Child Health & Paediatrics',
      'Senior Citizen Health',
      'Sexual Health',
      'Preventive Health & Lifestyle Diseases',
      'Chronic Disease Management',
      'Sleep & Health Consultation',
      'Medical Second Opinion',
      'Other Medical Consultation',
    ],
    keywords: [
      'medical',
      'health',
      'doctor',
      'physician',
      'dermatol',
      'skin',
      'gynaecol',
      'gynec',
      'paediatric',
      'pediatric',
      'chronic',
      'sexual health',
      'preventive',
      'lifestyle disease',
      'second opinion',
      'clinic',
      'medicine',
      'mbbs',
      'ayurveda',
      'homeopathy',
    ],
  },
  {
    name: 'Mental Health & Counselling',
    label: 'Mental Health',
    subCategories: [
      'Stress Management',
      'Anxiety & Worry',
      'Depression & Low Mood',
      'Emotional Wellbeing',
      'Anger Management',
      'Self-Esteem & Confidence',
      'Loneliness & Isolation',
      'Grief & Loss',
      'Trauma & Emotional Healing',
      'Work-Life Balance',
      'Personal Growth & Self-Development',
      'Addiction & Behavioural Support',
      'Other Counselling',
    ],
    keywords: [
      'mental',
      'individual counselling',
      'stress',
      'anxiety',
      'worry',
      'depression',
      'low mood',
      'emotional',
      'wellbeing',
      'anger',
      'self-esteem',
      'confidence',
      'loneliness',
      'isolation',
      'grief',
      'loss',
      'trauma',
      'work-life',
      'personal growth',
      'addiction',
      'behavioural',
      'counsel',
      'psycholog',
      'psychiatrist',
      'therapy',
      'therapist',
      'cbt',
      'burnout',
    ],
  },
  {
    name: 'Nutrition & Diet',
    label: 'Nutrition',
    subCategories: [
      'Weight Management',
      'Weight Gain & Healthy Weight',
      'General Nutrition',
      'Diet Planning',
      'Diabetes Nutrition',
      'PCOS & Hormonal Nutrition',
      'Pregnancy & Postpartum Nutrition',
      'Child & Teen Nutrition',
      'Sports Nutrition',
      'Digestive Health & Nutrition',
      'Vegetarian & Vegan Nutrition',
      'Therapeutic Diet',
      'Other Nutrition Consultation',
    ],
    keywords: [
      'nutri',
      'diet',
      'food',
      'meal',
      'weight management',
      'weight gain',
      'weight loss',
      'diabetes nutrition',
      'pcos',
      'hormonal nutrition',
      'postpartum nutrition',
      'sports nutrition',
      'digestive',
      'vegan',
      'vegetarian',
      'therapeutic diet',
      'nutritionist',
      'dietitian',
    ],
  },
  {
    name: 'Fitness & Physical Wellness',
    label: 'Fitness',
    subCategories: [
      'Personal Fitness Training',
      'Weight Loss Fitness',
      'Weight Gain & Muscle Building',
      'Yoga',
      'Meditation & Mindfulness',
      'Strength Training',
      'Cardiovascular Fitness',
      'Flexibility & Mobility',
      'Posture & Body Alignment',
      'Fitness for Seniors',
      'Prenatal & Postnatal Fitness',
      'Sports & Athletic Fitness',
      'General Physical Wellness',
    ],
    keywords: [
      'fit',
      'fitness',
      'workout',
      'exercise',
      'gym',
      'yoga',
      'meditation',
      'mindfulness',
      'strength training',
      'cardio',
      'flexibility',
      'mobility',
      'posture',
      'prenatal fitness',
      'sports fitness',
      'muscle building',
      'trainer',
      'physical wellness',
    ],
  },
  {
    name: 'Relationship, Marriage & Family Counselling',
    label: 'Relationships',
    subCategories: [
      'Relationship Issues',
      'Marriage Counselling',
      'Premarital Counselling',
      'Communication & Conflict Resolution',
      'Couples Counselling',
      'Divorce & Separation Support',
      'Family Conflict Resolution',
      'Trust & Infidelity Issues',
      'Intimacy & Emotional Connection',
      'Long-Distance Relationships',
      'Parenting Relationship Challenges',
      'Other Relationship Counselling',
    ],
    keywords: [
      'relation',
      'relationship',
      'marriage',
      'premarital',
      'couple',
      'couples',
      'family conflict',
      'divorce',
      'separation support',
      'infidelity',
      'intimacy',
      'dating',
      'partner',
      'breakup',
      'long-distance',
    ],
  },
  {
    name: 'Parenting, Child & Teen Support',
    label: 'Parenting',
    subCategories: [
      'Parenting Guidance',
      'Child Behaviour Management',
      'Child Emotional Wellbeing',
      'Teen Counselling',
      'Academic Stress & Exam Pressure',
      'Adolescent Behaviour',
      'Parent-Child Communication',
      'Screen Time & Digital Habits',
      'Bullying & Peer Pressure',
      'Child Confidence & Social Skills',
      'Special Needs Parenting Support',
      'Child Development Guidance',
      'School Adjustment Issues',
      'Other Parenting & Child Support',
    ],
    keywords: [
      'parent',
      'parenting',
      'child behaviour',
      'child emotional',
      'teen',
      'teen counselling',
      'adolescent',
      'parent-child',
      'screen time',
      'digital habits',
      'bullying',
      'peer pressure',
      'special needs parenting',
      'child development',
      'kid',
      'pediatric',
    ],
  },
  {
    name: 'Education & Career Guidance',
    label: 'Education & Career',
    subCategories: [
      'Career Counselling',
      'Career Assessment & Aptitude',
      'Stream & Subject Selection',
      'School Admission Guidance',
      'College & University Admission',
      'Competitive Exam Guidance',
      'Study Abroad Guidance',
      'Career Change & Transition',
      'Resume & CV Building',
      'Interview Preparation',
      'Job Search & Placement Guidance',
      'Professional Skill Development',
      'Academic Performance Improvement',
      'Internship & Job Guidance',
      'Other Education & Career Guidance',
    ],
    keywords: [
      'career',
      'career counselling',
      'career assessment',
      'aptitude',
      'stream selection',
      'school admission',
      'college admission',
      'university admission',
      'competitive exam',
      'study abroad',
      'career change',
      'resume',
      'cv building',
      'interview preparation',
      'placement guidance',
      'academic performance',
      'internship',
      'education',
      'study',
    ],
  },
  {
    name: 'Legal Guidance',
    label: 'Legal',
    subCategories: [
      'Family & Matrimonial Law',
      'Divorce & Separation',
      'Property & Real Estate Law',
      'Consumer Rights',
      'Employment & Labour Law',
      'Business & Corporate Law',
      'Civil Law',
      'Criminal Law',
      'Cyber Law & Online Fraud',
      'Banking & Financial Legal Issues',
      'Documentation & Legal Drafting',
      'Contract & Agreement Guidance',
      'Other Legal Consultation',
    ],
    keywords: [
      'legal',
      'law',
      'matrimonial law',
      'property law',
      'real estate law',
      'consumer rights',
      'employment law',
      'corporate law',
      'civil law',
      'criminal law',
      'cyber law',
      'online fraud',
      'legal drafting',
      'contract guidance',
      'lawyer',
      'advocate',
      'court',
      'litigation',
    ],
  },
  {
    name: 'Business & Professional Consultation',
    label: 'Business',
    subCategories: [
      'Startup & Entrepreneurship',
      'Business Strategy & Planning',
      'Business Registration & Compliance',
      'Marketing & Branding',
      'Digital Marketing',
      'Sales & Business Development',
      'Financial Planning for Business',
      'HR & Employee Management',
      'Leadership & Management',
      'Business Operations',
      'Career & Professional Development',
      'Productivity & Time Management',
      'Small Business & MSME Guidance',
      'Technology & IT Consulting',
      'Other Business Consultation',
    ],
    keywords: [
      'startup',
      'entrepreneur',
      'business strategy',
      'business registration',
      'marketing',
      'digital marketing',
      'sales development',
      'financial planning for business',
      'hr management',
      'employee management',
      'leadership',
      'business operations',
      'msme',
      'it consulting',
      'business',
    ],
  },
  {
    name: 'Astrology & Spiritual Consultation',
    label: 'Astrology',
    subCategories: [
      'Vedic Astrology',
      'Horoscope & Birth Chart',
      'Kundli Matching',
      'Marriage & Relationship Astrology',
      'Career & Business Astrology',
      'Numerology',
      'Vastu Consultation',
      'Tarot Reading',
      'Spiritual Guidance',
      'Meditation & Spiritual Practices',
      'Palmistry',
      'Horoscope & Annual Predictions',
      'Other Astrology & Spiritual Consultation',
    ],
    keywords: [
      'astro',
      'astrology',
      'vedic',
      'birth chart',
      'kundli',
      'kundli matching',
      'numerology',
      'vastu',
      'tarot',
      'tarot reading',
      'spiritual guidance',
      'palmistry',
      'horoscope',
      'predictions',
      'spiritual',
    ],
  },
];

export const DEFAULT_CATEGORY_NAME = 'Mental Health & Counselling';

export const getSubCategoriesForCategory = (
  categoryNameOrLabel?: string | null,
): string[] => {
  if (!categoryNameOrLabel || typeof categoryNameOrLabel !== 'string') return [];
  const normalized = normalizeCategory(categoryNameOrLabel);
  const found = OFFICIAL_CATEGORIES.find(
    (c) =>
      c.label.toLowerCase() === normalized.toLowerCase() ||
      c.name.toLowerCase() === normalized.toLowerCase() ||
      c.label.toLowerCase() === categoryNameOrLabel.trim().toLowerCase() ||
      c.name.toLowerCase() === categoryNameOrLabel.trim().toLowerCase(),
  );
  return found ? [...found.subCategories] : [];
};

export const findCategoryBySubCategory = (
  subCategoryName?: string | null,
): OfficialCategory | undefined => {
  if (!subCategoryName || typeof subCategoryName !== 'string') return undefined;
  const cleanSub = subCategoryName
    .trim()
    .toLowerCase()
    .replace(/[’']/g, "'");

  for (const cat of OFFICIAL_CATEGORIES) {
    const matched = cat.subCategories.some((s) => {
      const cleanS = s
        .toLowerCase()
        .replace(/[’']/g, "'");
      return (
        cleanS === cleanSub ||
        cleanSub.includes(cleanS) ||
        cleanS.includes(cleanSub)
      );
    });
    if (matched) return cat;
  }
  return undefined;
};

export const resolveCategoryName = (
  rawCategory?: string | null,
  expert?: any,
  apiCategories?: any[],
): string => {
  const categoryPool: { name: string; label: string; keywords?: string[] }[] =
    Array.isArray(apiCategories) && apiCategories.length > 0
      ? apiCategories.map((c) => ({
        name: c.name || c.label,
        label: c.label || c.name,
        keywords: OFFICIAL_CATEGORIES.find(
          (o) =>
            o.name.toLowerCase() === (c.name || '').toLowerCase() ||
            o.label.toLowerCase() === (c.label || '').toLowerCase(),
        )?.keywords,
      }))
      : OFFICIAL_CATEGORIES;

  if (rawCategory && typeof rawCategory === 'string' && rawCategory.trim()) {
    const rawTrimmed = rawCategory.trim();
    const rawLower = rawTrimmed.toLowerCase();

    const exactNameMatch = categoryPool.find(
      (c) => c.name.toLowerCase() === rawLower,
    );
    if (exactNameMatch) return exactNameMatch.name;

    const exactLabelMatch = categoryPool.find(
      (c) => c.label.toLowerCase() === rawLower,
    );
    if (exactLabelMatch) return exactLabelMatch.name;

    const catBySub = findCategoryBySubCategory(rawTrimmed);
    if (catBySub) {
      const poolCat = categoryPool.find(
        (c) =>
          c.name.toLowerCase() === catBySub.name.toLowerCase() ||
          c.label.toLowerCase() === catBySub.label.toLowerCase(),
      );
      return poolCat ? poolCat.name : catBySub.name;
    }

    const partialMatch = categoryPool.find(
      (c) =>
        c.name.toLowerCase().includes(rawLower) ||
        rawLower.includes(c.name.toLowerCase()) ||
        c.label.toLowerCase().includes(rawLower) ||
        rawLower.includes(c.label.toLowerCase()),
    );
    if (partialMatch) return partialMatch.name;

    for (const cat of OFFICIAL_CATEGORIES) {
      if (cat.keywords.some((kw) => rawLower.includes(kw))) {
        const poolCat = categoryPool.find(
          (c) =>
            c.name.toLowerCase() === cat.name.toLowerCase() ||
            c.label.toLowerCase() === cat.label.toLowerCase(),
        );
        return poolCat ? poolCat.name : cat.name;
      }
    }
  }

  if (expert) {
    const profileStrings: string[] = [];

    if (Array.isArray(expert.specialities)) {
      expert.specialities.forEach((s: any) => {
        if (typeof s === 'string') profileStrings.push(s.toLowerCase());
      });
    }
    if (typeof expert.professionalTitle === 'string') {
      profileStrings.push(expert.professionalTitle.toLowerCase());
    }
    if (typeof expert.title === 'string') {
      profileStrings.push(expert.title.toLowerCase());
    }
    if (typeof expert.categoryTag === 'string') {
      profileStrings.push(expert.categoryTag.toLowerCase());
    }

    const combinedText = profileStrings.join(' ');

    if (combinedText.trim()) {
      for (const cat of OFFICIAL_CATEGORIES) {
        if (cat.keywords.some((kw) => combinedText.includes(kw))) {
          const poolCat = categoryPool.find(
            (c) =>
              c.name.toLowerCase() === cat.name.toLowerCase() ||
              c.label.toLowerCase() === cat.label.toLowerCase(),
          );
          return poolCat ? poolCat.name : cat.name;
        }
      }
    }
  }

  return categoryPool[0]?.name || DEFAULT_CATEGORY_NAME;
};

export const normalizeCategory = (raw?: string | null): string => {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  const lower = trimmed.toLowerCase();

  const directMatch = OFFICIAL_CATEGORIES.find(
    (c) => c.label.toLowerCase() === lower,
  );
  if (directMatch) return directMatch.label;

  const nameMatch = OFFICIAL_CATEGORIES.find(
    (c) => c.name.toLowerCase() === lower,
  );
  if (nameMatch) return nameMatch.label;

  if (lower === 'medical & health consultation') return 'Medical';
  if (lower === 'parenting & child development') return 'Parenting';
  if (lower === 'legal consultation') return 'Legal';
  if (lower === 'business & professional guidance') return 'Business';

  const matchedCatBySub = findCategoryBySubCategory(trimmed);
  if (matchedCatBySub) {
    return matchedCatBySub.label;
  }

  if (
    lower.includes('relation') ||
    lower.includes('marriage') ||
    lower.includes('couple') ||
    lower.includes('divorce') ||
    lower.includes('breakup') ||
    lower.includes('partner') ||
    lower.includes('intimacy') ||
    lower.includes('dating') ||
    lower.includes('premarital') ||
    lower.includes('infidelity')
  ) {
    return 'Relationships';
  }

  if (
    lower.includes('medic') ||
    lower.includes('doctor') ||
    lower.includes('clinic') ||
    lower.includes('physician') ||
    lower.includes('mbbs') ||
    lower.includes('symptom') ||
    lower.includes('dermatol') ||
    lower.includes('gynaecol') ||
    lower.includes('gynec') ||
    lower.includes('paediatric')
  ) {
    return 'Medical';
  }

  if (
    lower.includes('nutri') ||
    lower.includes('diet') ||
    lower.includes('food') ||
    lower.includes('meal') ||
    lower.includes('weight gain') ||
    lower.includes('weight loss') ||
    lower.includes('weight management') ||
    lower.includes('pcos')
  ) {
    return 'Nutrition';
  }

  if (
    lower.includes('fit') ||
    lower.includes('workout') ||
    lower.includes('exercise') ||
    lower.includes('gym') ||
    lower.includes('yoga') ||
    lower.includes('cardio') ||
    lower.includes('muscle') ||
    lower.includes('strength')
  ) {
    return 'Fitness';
  }

  if (
    lower.includes('career') ||
    lower.includes('education') ||
    lower.includes('exam') ||
    lower.includes('study') ||
    lower.includes('academic') ||
    lower.includes('student') ||
    lower.includes('admission') ||
    lower.includes('resume') ||
    lower.includes('interview')
  ) {
    return 'Education & Career';
  }

  if (
    lower.includes('legal') ||
    lower.includes('law') ||
    lower.includes('court') ||
    lower.includes('advocate') ||
    lower.includes('litigation') ||
    lower.includes('contract') ||
    lower.includes('cyber law') ||
    lower.includes('fraud')
  ) {
    return 'Legal';
  }

  if (
    lower.includes('parent') ||
    lower.includes('child') ||
    lower.includes('kid') ||
    lower.includes('teen') ||
    lower.includes('pediatric') ||
    lower.includes('adolescent') ||
    lower.includes('screen time') ||
    lower.includes('bullying')
  ) {
    return 'Parenting';
  }

  if (
    lower.includes('business') ||
    lower.includes('startup') ||
    lower.includes('entrepreneur') ||
    lower.includes('marketing') ||
    lower.includes('branding') ||
    lower.includes('msme')
  ) {
    return 'Business';
  }

  if (
    lower.includes('astro') ||
    lower.includes('kundli') ||
    lower.includes('horoscope') ||
    lower.includes('tarot') ||
    lower.includes('spiritual') ||
    lower.includes('vastu') ||
    lower.includes('numerolog') ||
    lower.includes('palmistry')
  ) {
    return 'Astrology';
  }

  if (
    lower.includes('mental') ||
    lower.includes('stress') ||
    lower.includes('depression') ||
    lower.includes('anxiety') ||
    lower.includes('psycholog') ||
    lower.includes('counsel') ||
    lower.includes('therapy') ||
    lower.includes('mood') ||
    lower.includes('emotion') ||
    lower.includes('burnout') ||
    lower.includes('trauma') ||
    lower.includes('individual') ||
    lower.includes('grief') ||
    lower.includes('loneliness')
  ) {
    return 'Mental Health';
  }

  return trimmed;
};

export const resolveCategoryLabel = (
  rawCategory?: string | null,
  expert?: any,
  _categoryPool?: any[],
): string => {
  if (rawCategory && typeof rawCategory === 'string' && rawCategory.trim()) {
    return normalizeCategory(rawCategory);
  }
  if (typeof rawCategory === 'object' && rawCategory !== null) {
    const candidate = (rawCategory as any).name || (rawCategory as any).label;
    if (candidate) return normalizeCategory(candidate);
  }
  if (expert) {
    const expertCategory =
      expert.categoryTag ||
      expert.category ||
      (Array.isArray(expert.categories) && expert.categories[0]
        ? typeof expert.categories[0] === 'object'
          ? expert.categories[0].name || expert.categories[0].label
          : expert.categories[0]
        : undefined) ||
      expert.specialty;

    if (expertCategory && typeof expertCategory === 'string') {
      return normalizeCategory(expertCategory);
    }
  }
  return '';
};

export const resolveCategoryId = (
  rawCategory?: string | any | null,
  expert?: any,
  categoryPool?: Array<{ id?: string; _id?: string; name?: string; label?: string }>,
): string | undefined => {
  if (rawCategory) {
    if (typeof rawCategory === 'object') {
      const objId = rawCategory?.id || rawCategory?._id || rawCategory?.categoryId;
      if (typeof objId === 'string' && /^[0-9a-fA-F]{24}$/.test(objId.trim())) {
        return objId.trim();
      }
    }
    if (typeof rawCategory === 'string') {
      const trimmed = rawCategory.trim();
      if (/^[0-9a-fA-F]{24}$/.test(trimmed)) {
        return trimmed;
      }
    }
  }

  if (Array.isArray(expert?.categories) && expert.categories.length > 0) {
    for (const cat of expert.categories) {
      const cid = typeof cat === 'object' ? cat?._id || cat?.id : undefined;
      if (cid && typeof cid === 'string' && /^[0-9a-fA-F]{24}$/.test(cid.trim())) {
        return cid.trim();
      }
    }
  }

  const pool = Array.isArray(categoryPool) ? categoryPool : [];
  if (pool.length > 0) {
    const rawCatStr =
      typeof rawCategory === 'string'
        ? rawCategory
        : typeof rawCategory === 'object'
          ? rawCategory?.name || rawCategory?.label
          : undefined;

    if (rawCatStr && typeof rawCatStr === 'string') {
      const rawLower = rawCatStr.trim().toLowerCase();
      const officialLabel = resolveCategoryLabel(rawCatStr, expert);

      const found = pool.find(
        (c) =>
          (c.name && c.name.toLowerCase() === rawLower) ||
          (c.label && c.label.toLowerCase() === rawLower) ||
          (c.label && c.label.toLowerCase() === officialLabel.toLowerCase()) ||
          (c.name && c.name.toLowerCase() === officialLabel.toLowerCase()) ||
          (c.name &&
            (c.name.toLowerCase().includes(rawLower) ||
              rawLower.includes(c.name.toLowerCase()))) ||
          (c.label &&
            (c.label.toLowerCase().includes(rawLower) ||
              rawLower.includes(c.label.toLowerCase()))),
      );
      if (found) {
        const id = found._id || found.id;
        if (id && /^[0-9a-fA-F]{24}$/.test(id)) {
          return id;
        }
      }
    }

    const firstValid = pool.find((c) => {
      const id = c._id || c.id;
      return id && /^[0-9a-fA-F]{24}$/.test(id);
    });
    if (firstValid) {
      return firstValid._id || firstValid.id;
    }
  }

  return undefined;
};

export const checkExpertBookingEligibility = (
  expert: any,
  durationMinutes: number = 15,
  sessionType: 'instant' | 'schedule' = 'schedule',
): { canBook: boolean; reason?: string } => {
  if (!expert) {
    return { canBook: false, reason: 'Expert information is missing.' };
  }

  const expertId = expert.id || expert._id;
  const isWelzaa =
    expert.isWelzaa ||
    expert.expertType === 'welzaa' ||
    expert.name?.toLowerCase?.().includes('welzaa');

  if (isWelzaa) {
    return { canBook: true };
  }

  if (!expertId) {
    return { canBook: false, reason: 'Expert ID is missing.' };
  }

  const offersOnline = expert.offersOnline ?? true;
  const offersOffline = expert.offersOffline ?? false;
  if (!offersOnline && !offersOffline) {
    return {
      canBook: false,
      reason: 'This expert is currently not accepting bookings.',
    };
  }

  if (sessionType === 'instant') {
    if (!expert.isOnline || !offersOnline) {
      return {
        canBook: false,
        reason: 'This expert is currently offline and not available for instant sessions.',
      };
    }
  }

  const price15 = Number(expert.price15Min ?? expert.price ?? 0);
  const price45 = Number(expert.price45Min ?? expert.price ?? 0);
  const selectedPrice = durationMinutes === 45 ? price45 : price15;

  if (selectedPrice <= 0) {
    const hasAnyPrice = price15 > 0 || price45 > 0;
    if (hasAnyPrice) {
      const alternateDuration = durationMinutes === 45 ? 15 : 45;
      return {
        canBook: false,
        reason: `This expert has not configured pricing for ${durationMinutes}-minute sessions. Please select a ${alternateDuration}-minute session instead.`,
      };
    }

    return {
      canBook: false,
      reason: 'This expert has not configured consultation pricing yet. Please choose another expert.',
    };
  }

  return { canBook: true };
};

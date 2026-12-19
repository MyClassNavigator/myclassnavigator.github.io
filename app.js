'use strict';

// GitHub Pages serves every clean path through the root index document. Keep
// runtime data absolute so canonicalizing a 404 fallback route cannot retarget
// fetches to /course/data or /demo/data.
const DATA_ROOT = '/data/';
function isLoopbackHostname(hostname) {
  const normalized = String(hostname || '').replace(/^\[|\]$/g, '').toLocaleLowerCase();
  return normalized === 'localhost' || normalized === '127.0.0.1' || normalized === '::1';
}

const FRONTEND_API_CONFIG = (() => {
  const configured = globalThis.MCN_API_CONFIG;
  if (!configured || configured.enabled !== true || typeof configured.token !== 'string' || !configured.token.trim()) {
    return Object.freeze({ enabled: false, baseUrl: '', token: '', localAuth: false, userId: '' });
  }
  const pageOrigin = typeof globalThis.location?.origin === 'string' ? globalThis.location.origin : '';
  const pageHostname = typeof globalThis.location?.hostname === 'string' ? globalThis.location.hostname : '';
  let apiUrl;
  try {
    apiUrl = new URL(typeof configured.baseUrl === 'string' && configured.baseUrl.trim() ? configured.baseUrl : pageOrigin, pageOrigin || 'http://127.0.0.1');
  } catch {
    return Object.freeze({ enabled: false, baseUrl: '', token: '', localAuth: false, userId: '' });
  }
  // The bearer token is a local development credential. A stale injected config
  // must never cause it to leave a loopback page for a non-loopback API host.
  if (apiUrl.origin !== pageOrigin || !isLoopbackHostname(pageHostname) || !isLoopbackHostname(apiUrl.hostname) || !['http:', 'https:'].includes(apiUrl.protocol)) {
    return Object.freeze({ enabled: false, baseUrl: '', token: '', localAuth: false, userId: '' });
  }
  return Object.freeze({
    enabled: true,
    baseUrl: apiUrl.origin.replace(/\/$/, ''),
    token: configured.token,
    localAuth: configured.localAuth === true,
    userId: typeof configured.userId === 'string' ? configured.userId : ''
  });
})();
const CATALOG_INDEX_URL = 'https://catalog.ung.edu/content.php?catoid=42&navoid=1628';
const SEARCH_PLACEHOLDERS = Object.freeze({
  courses: 'Search by Course Code or Title',
  professors: 'Search by Professor Name'
});

// ==========================================
// PRODUCT BRANDING CONFIGURATION
// Institutional identity stays separate from appearance. Change this section to
// rename the product or customize it for another institution; appearance is
// selected in APPEARANCE_CONFIG below.
// Do not modify core application logic.
// ==========================================
const BRAND_PRESETS = Object.freeze({
  independent: Object.freeze({
    productName: 'MyClassNavigator', wordmarkFirst: 'MyClass', wordmarkSecond: 'Navigator',
    institution: 'University of North Georgia', brandKind: 'independent'
  }),
  university: Object.freeze({
    productName: 'MyClassNavigator', wordmarkFirst: 'MyClass', wordmarkSecond: 'Navigator',
    institution: 'University of North Georgia', brandKind: 'university'
  })
});

const ACTIVE_PRESET = 'independent';
// Appearance is intentionally independent from institutional branding.
const APPEARANCE_CONFIG = Object.freeze({
  defaultTheme: 'paper-ink',
  legacyTheme: 'periwinkle',
  reducedMotionMedia: '(prefers-reduced-motion: reduce)'
});
const PRODUCT_CONFIG = Object.freeze({
  // Change this one value to "university" only with institutional authorization.
  activePreset: ACTIVE_PRESET,
  ...BRAND_PRESETS[ACTIVE_PRESET],
  appearanceTheme: APPEARANCE_CONFIG.defaultTheme,
  tagline: 'Your academic navigator.',
  pricing: Object.freeze({
    concept: 'free-support',
    modelA: 'Core academic information remains free in the prototype, with optional support helping sustain accessible research.',
    modelB: 'Core academic information remains free in the prototype, with optional support helping sustain accessible research.',
    freeName: 'MyClassNavigator', freePrice: 'Free',
    freeLabel: 'Free. No catch.'
  }),
  experimental: Object.freeze({ aboutPage: true, semesterFit: true, pricing: true }),
  // The Navigator Journal is an independent publication and is not the Semester Fit feature.
  editorial: Object.freeze({ journal: true })
});

const PUBLIC_DEMO_ROUTES = Object.freeze({
  home: '/',
  sample: '/demo/sample',
  about: '/about'
});
// Private development remains data-enabled by default. The sanitized public
// manifest explicitly opts into demonstration mode; an empty dataset alone is
// never treated as proof that the application is a public demo.
const PUBLIC_DEMO_CONFIG = Object.freeze({
  enabled: false,
  liveAcademicData: true
});

// Public attribution stays separate from the internal manifest filename so the
// student-facing source language can change without altering record tracking.
const DATA_SOURCE_CONFIG = Object.freeze({
  publicSource: 'University of North Georgia (UNG)',
  dataType: 'Historical course and instructor records',
  collection: 'Obtained through a records request to UNG; not collected independently by Navigator.',
  independence: 'Navigator is independent and does not claim official UNG affiliation or endorsement.'
});

// Source department values remain unchanged in the loaded records. These display
// aliases are limited to names verified against the UNG directory.
const DEPARTMENT_ALIASES = Object.freeze({
  'Accounting & Law': 'Accounting and Law',
  'Chemistry & Biochemistry': 'Chemistry/Biochemistry',
  'Computer Sci & Cybersecurity': 'Computer Science & Cybersecurity',
  'Counseling': 'Department of Counseling',
  'Economics & Finance': 'Economics and Finance',
  'Elementary & Special Educ': 'Elementary and Special Education Department',
  'History, Anthrop & Philosophy': 'History - Anthropology - Philosophy',
  'Management & Info Systems': 'Management & Information Systems',
  'Middle, Secondary, & P12 Educ': 'Middle, Secondary and P12 Education',
  'Physics & Astronomy': 'Physics and Astronomy',
  "Politi Sci & Intern'tl Affairs": 'Political Science & International Affairs',
  'Social Foun & Leader Education': 'Social Foundations and Leadership Education',
  'University College Instruction': 'University College'
});
const DEPARTMENT_DIRECTORY_URL = 'https://ung.edu/directory/departments.php';

function normalizeDepartment(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return null;
  return DEPARTMENT_ALIASES[raw] || raw;
}

// Prototype feature limits are centralized here so future product decisions do not
// require edits across renderers or event handlers.
const FEATURE_CONFIG = Object.freeze({
  comparisonLimit: 3,
  compareMode: false,
  myNavigator: true,
  navigatorPins: true,
  navigatorPinLimit: 3
});

// V6.4 shared interaction motion. These presets are deliberately short-lived:
// there is no background animation loop and reduced-motion users get state changes
// without ornamental travel or bounce.
const MOTION_PRESETS = Object.freeze({
  springPop: Object.freeze({ duration: 320, easing: 'cubic-bezier(.2, 1.35, .35, 1)' }),
  smoothSettle: Object.freeze({ duration: 220, easing: 'cubic-bezier(.22, .8, .22, 1)' }),
  chipInsertion: Object.freeze({ duration: 260, easing: 'cubic-bezier(.2, 1.2, .35, 1)' }),
  chipRemoval: Object.freeze({ duration: 180, easing: 'cubic-bezier(.4, 0, 1, 1)' }),
  counterRoll: Object.freeze({ duration: 260, easing: 'cubic-bezier(.22, .8, .22, 1)' }),
  bookmark: Object.freeze({ duration: 360, easing: 'cubic-bezier(.2, 1.25, .35, 1)' }),
  helpfulBurst: Object.freeze({ duration: 380, easing: 'cubic-bezier(.2, .8, .2, 1)' }),
  popover: Object.freeze({ duration: 200, easing: 'cubic-bezier(.2, .8, .2, 1)' })
});

const MotionSystem = Object.freeze({
  reduced() {
    return Boolean(window.matchMedia?.(APPEARANCE_CONFIG.reducedMotionMedia).matches);
  },
  animate(element, keyframes, preset = 'smoothSettle', options = {}) {
    if (!element || typeof element.animate !== 'function' || this.reduced()) return null;
    const timing = { ...(MOTION_PRESETS[preset] || MOTION_PRESETS.smoothSettle), fill: 'both', ...options };
    return element.animate(keyframes, timing);
  },
  nextFrame(callback) {
    return window.requestAnimationFrame ? window.requestAnimationFrame(callback) : callback();
  }
});

const REVIEW_CATEGORIES = Object.freeze([
  Object.freeze({ value: 'Workload', label: 'Workload' }),
  Object.freeze({ value: 'Teaching style', label: 'Teaching Style' }),
  Object.freeze({ value: 'Attendance Matters', label: 'Attendance Matters' }),
  Object.freeze({ value: 'Classroom expectations', label: 'Classroom Expectations' }),
  Object.freeze({ value: 'Lecture Heavy', label: 'Lecture Heavy' }),
  Object.freeze({ value: 'Test Heavy', label: 'Test Heavy' }),
  Object.freeze({ value: 'Project Heavy', label: 'Project Heavy' }),
  Object.freeze({ value: 'Extra Credit', label: 'Extra Credit' }),
  Object.freeze({ value: 'Participation Matters', label: 'Participation Matters' }),
  Object.freeze({ value: 'Group Projects', label: 'Group Projects' }),
  Object.freeze({ value: 'Practical Assignments', label: 'Practical Assignments' })
]);

const REVIEW_RATING_VALUES = Object.freeze(['1', '2', '3', '4', '5']);
const EXPERIENCE_RATING_SCALE = Object.freeze([
  Object.freeze({ value: 5, label: 'Excellent', color: 'var(--rating-green)' }),
  Object.freeze({ value: 4, label: 'Good', color: 'var(--rating-yellow-green)' }),
  Object.freeze({ value: 3, label: 'Average', color: 'var(--rating-yellow)' }),
  Object.freeze({ value: 2, label: 'Fair', color: 'var(--rating-orange)' }),
  Object.freeze({ value: 1, label: 'Poor', color: 'var(--rating-red)' })
]);
// Shared academic visual categories. Grade letters and experience ratings use
// the same visual categories by design; they are not mathematical equivalents.
const ACADEMIC_COLOR_SYSTEM = Object.freeze({
  green: EXPERIENCE_RATING_SCALE.find(item => item.value === 5).color,
  yellowGreen: EXPERIENCE_RATING_SCALE.find(item => item.value === 4).color,
  yellow: EXPERIENCE_RATING_SCALE.find(item => item.value === 3).color,
  orange: EXPERIENCE_RATING_SCALE.find(item => item.value === 2).color,
  red: EXPERIENCE_RATING_SCALE.find(item => item.value === 1).color,
  withdrawal: 'var(--withdrawal-blue)'
});

function applyProductConfig() {
  document.title = PRODUCT_CONFIG.productName;
  document.querySelector('meta[name="description"]')?.setAttribute(
    'content',
    `Research historical course records and student experience with ${PRODUCT_CONFIG.productName}.`
  );
  document.querySelectorAll('.wordmark-nighthawk').forEach(node => { node.textContent = PRODUCT_CONFIG.wordmarkFirst; });
  document.querySelectorAll('.wordmark-navigator').forEach(node => { node.textContent = PRODUCT_CONFIG.wordmarkSecond; });
  document.querySelectorAll('.home-tagline').forEach(node => { node.textContent = PRODUCT_CONFIG.tagline; });
  document.querySelectorAll('[data-institution-name]').forEach(node => { node.textContent = PRODUCT_CONFIG.institution; });
  document.querySelectorAll('[data-product-name]').forEach(node => { node.textContent = PRODUCT_CONFIG.productName; });
  document.querySelector('.about-product-window-chrome strong')?.replaceChildren(document.createTextNode(PRODUCT_CONFIG.productName));
  document.querySelector('[data-pricing-free-name]')?.replaceChildren(document.createTextNode(PRODUCT_CONFIG.pricing.freeName));
  document.querySelector('[data-pricing-free-price]')?.replaceChildren(document.createTextNode(PRODUCT_CONFIG.pricing.freePrice));
  document.querySelector('.about-link')?.setAttribute('aria-label', `About ${PRODUCT_CONFIG.productName}`);
  const pricingGrid = document.querySelector('.pricing-grid');
  if (pricingGrid) {
    const pricingCards = pricingGrid.querySelectorAll('.about-card');
    const plusCard = pricingCards[1];
    if (plusCard) {
      const model = PRODUCT_CONFIG.pricing.concept === 'A' ? PRODUCT_CONFIG.pricing.modelA : PRODUCT_CONFIG.pricing.modelB;
      const description = plusCard.querySelector('[data-pricing-plus-description]');
      if (description) description.textContent = model;
      const list = plusCard.querySelector('[data-pricing-plus-list]');
      if (list) list.innerHTML = PRODUCT_CONFIG.pricing.concept === 'A'
        ? '<li>Unlimited core historical grades</li><li>Unlimited Student Experience</li><li>Optional future planning features</li>'
        : '<li>Core academic information remains free</li><li>Student Experience remains separate</li><li>Optional mock support only</li>';
      const conceptNote = plusCard.querySelector('[data-pricing-concept-note]');
      if (conceptNote) conceptNote.textContent = `Concept ${PRODUCT_CONFIG.pricing.concept} under evaluation · demonstration only · no payments or unlocks are enforced`;
    }
  }
  document.querySelectorAll('[data-experimental]').forEach(node => {
    node.hidden = PRODUCT_CONFIG.experimental[node.dataset.experimental] === false;
  });
  document.querySelectorAll('[data-journal-section]').forEach(node => {
    node.hidden = PRODUCT_CONFIG.editorial.journal === false;
  });
  if (navigatorTrigger) navigatorTrigger.hidden = !FEATURE_CONFIG.myNavigator;
  const compareToggle = document.getElementById('compareToggleButton');
  if (compareToggle) compareToggle.hidden = !FEATURE_CONFIG.compareMode;
  document.documentElement.dataset.theme = PRODUCT_CONFIG.appearanceTheme;
  renderHomeShowcase();
}
const PROFESSOR_SEARCH_ALIASES = new Map([
  ['Doc Compass', 'Doc Compass'],
  ['Doc Compass', 'Doc Compass'],
  ['Doc Compass', 'Doc Compass']
]);
const DATA_SCOPE = Object.freeze({ ACTUAL: 'actual', DEMO: 'demo' });
const DISCOVERY_STAGE = Object.freeze({
  INTRO: 'intro',
  SEARCH: 'search',
  RESULTS: 'results',
  COURSE_SELECTION: 'course-selection',
  PROFILE: 'profile',
  INSTRUCTORS: 'instructors'
});
const DISCOVERY_COPY = Object.freeze({
  courses: Object.freeze({
    label: 'Search by Course',
    headline: 'Which class are you looking for?',
    placeholder: 'Search a course code or title...',
    suggestion: 'ENTR 3010'
  }),
  professors: Object.freeze({
    label: 'Search by Professor',
    headline: 'Who are you looking for?',
    placeholder: 'Search a professor name...',
    suggestion: 'Doc Compass'
  })
});
const discoveryState = {
  active: false,
  dataMode: DATA_SCOPE.ACTUAL,
  mode: null,
  stage: DISCOVERY_STAGE.INTRO,
  query: '',
  results: [],
  visibleResultLimit: 8,
  activeResultIndex: -1,
  professorName: null,
  courseCode: null,
  perspective: null,
  activeTab: 'experience',
  selectedTerm: 'all',
  returnContext: null,
  transitionVersion: 0
};
let discoveryRevealAnimation = null;
let discoveryRevealVersion = 0;
const GRADE_POINTS = Object.freeze({ A: 4, B: 3, C: 2, D: 1, F: 0 });
const GRADE_COLORS = Object.freeze({
  A: ACADEMIC_COLOR_SYSTEM.green,
  B: ACADEMIC_COLOR_SYSTEM.yellowGreen,
  C: ACADEMIC_COLOR_SYSTEM.yellow,
  D: ACADEMIC_COLOR_SYSTEM.orange,
  F: ACADEMIC_COLOR_SYSTEM.red,
  W: ACADEMIC_COLOR_SYSTEM.withdrawal
});
const REVIEW_QUALITY_SCALE = Object.freeze([
  Object.freeze({ value: 1, color: ACADEMIC_COLOR_SYSTEM.red }),
  Object.freeze({ value: 2, color: ACADEMIC_COLOR_SYSTEM.orange }),
  Object.freeze({ value: 3, color: ACADEMIC_COLOR_SYSTEM.yellow }),
  Object.freeze({ value: 4, color: 'var(--brand-primary)' }),
  Object.freeze({ value: 5, color: ACADEMIC_COLOR_SYSTEM.green })
]);
const REVIEW_DIFFICULTY_SCALE = Object.freeze([
  Object.freeze({ value: 1, color: ACADEMIC_COLOR_SYSTEM.green }),
  Object.freeze({ value: 2, color: 'var(--brand-primary)' }),
  Object.freeze({ value: 3, color: ACADEMIC_COLOR_SYSTEM.yellow }),
  Object.freeze({ value: 4, color: ACADEMIC_COLOR_SYSTEM.orange }),
  Object.freeze({ value: 5, color: ACADEMIC_COLOR_SYSTEM.red })
]);
const REVIEW_GRADE_COLORS = Object.freeze({ ...GRADE_COLORS });
const GRADE_ORDER = ['A', 'B', 'C', 'D', 'F', 'W'];
// One source of truth for the retained fictional Doc Compass demonstration.
// These values never mix with loaded academic records or locally saved Navigator items.
const SAMPLE_PROFILE = Object.freeze({
  grades: Object.freeze({ A: 12, B: 5, C: 2, D: 0, F: 0, W: 0 }),
  experience: Object.freeze({
    quality: 4.75,
    difficulty: 2.4,
    wouldTakeAgainYes: 4,
    responseCount: 4,
    ratings: Object.freeze({ 5: 3, 4: 1, 3: 0, 2: 0, 1: 0 })
  })
});
const DEMO_COURSE_CODE = 'ENTR 3010';
const DEMO_INSTRUCTORS = Object.freeze([
  Object.freeze({ id: 'demo-doc', name: 'Doc Compass', grades: SAMPLE_PROFILE.grades, sections: 2, terms: Object.freeze(['Fall 2025', 'Spring 2026']), experience: SAMPLE_PROFILE.experience })
]);
const DEMO_INSTRUCTORS_TOTALS = Object.freeze({
  ratings: Object.freeze(Object.fromEntries(EXPERIENCE_RATING_SCALE.map(({ value }) => [
    value,
    DEMO_INSTRUCTORS.reduce((total, instructor) => total + Number(instructor.experience.ratings[value] || 0), 0)
  ]))),
  responseCount: DEMO_INSTRUCTORS.reduce((total, instructor) => total + Object.values(instructor.experience.ratings).reduce((sum, count) => sum + Number(count || 0), 0), 0),
  wouldTakeAgainYes: DEMO_INSTRUCTORS.reduce((total, instructor) => total + Number(instructor.experience.wouldTakeAgainYes || 0), 0)
});
const GRADE_POPULATIONS = Object.freeze({
  ung_students_only: 'UNG students only',
  shared_ecore_all_institutions: 'Shared eCore · all participating institutions'
});
const GPA_RANGE_OPTIONS = Object.freeze([
  { value: 'all', label: 'All verified GPA' },
  { value: 'gte_3_5', label: '3.50 and above' },
  { value: 'gte_3', label: '3.00 and above' },
  { value: 'lt_3', label: 'Below 3.00' }
]);
const UNLISTED_INSTRUCTOR = '__instructor_not_listed__';

const pageShell = document.querySelector('.page-shell');
const homePage = document.getElementById('homePage');
const aboutPage = document.getElementById('aboutPage');
const journalPage = document.getElementById('journalPage');
const coursePage = document.getElementById('coursePage');
const professorPage = document.getElementById('professorPage');
const demoPage = document.getElementById('demoPage');
const guidedDiscovery = document.getElementById('guidedDiscovery');
const homeShowcase = document.getElementById('homeShowcase');
const showcasePause = document.getElementById('showcasePause');
const showcaseTrack = document.getElementById('showcaseTrack');
const resultsPage = document.getElementById('resultsPage');
const comparisonPage = document.getElementById('comparisonPage');
let aboutPriorityScenario = 'core';
const aboutPrioritySelections = { core: null, major: null };
let aboutProductView = 'experience';
let aboutProductManual = false;
let aboutScrollFrame = 0;
let aboutStageObserver = null;
let aboutHeroRouteFrame = 0;
let aboutHeroRouteElapsed = 0;
let aboutHeroRouteLastTime = null;
let aboutHeroRouteVisible = false;
const instructorFilter = document.getElementById('instructorFilter');
const termFilter = document.getElementById('termFilter');
const gpaRangeFilter = document.getElementById('gpaRangeFilter');
const gradePopulationFilter = document.getElementById('gradePopulationFilter');
const filtersToggleButton = document.getElementById('filtersToggleButton');
const secondaryFilterPanel = document.getElementById('courseSecondaryFilters');
const filterPopoverNote = document.getElementById('filterPopoverNote');
const panelGpa = document.getElementById('panel-gpa');
const panelExperience = document.getElementById('panel-experience');
const instructorTableBody = document.getElementById('instructorTableBody');
const instructorSection = document.getElementById('instructorSection');
const reviewModal = document.getElementById('reviewModal');
const aboutInfoModal = document.getElementById('aboutInfoModal');
const supportModal = document.getElementById('supportModal');
const supportForm = document.getElementById('supportForm');
const supportTrigger = document.getElementById('supportTrigger');
const experienceForm = document.getElementById('experienceForm');
const reviewFormError = document.getElementById('reviewFormError');
const searchForms = [...document.querySelectorAll('.search-form[data-search-form]:not(.demo-search)')];
const topbar = document.querySelector('.topbar');
const topNav = document.querySelector('.topnav');
const topNavLinks = [...document.querySelectorAll('.topnav-link')];
const navPopover = document.getElementById('navPopover');
const navPopoverContent = document.getElementById('navPopoverContent');
const navigatorTrigger = document.getElementById('navigatorTrigger');
const navigatorTriggerCount = document.getElementById('navigatorTriggerCount');
const navSearchTrigger = document.getElementById('navSearchTrigger');
const navSearchPopover = document.getElementById('navSearchPopover');
const navSearchForm = document.querySelector('[data-search-form="nav"]');
const navigatorPinDock = document.getElementById('navigatorPinDock');
const navigatorPinCards = document.getElementById('navigatorPinCards');
const navigatorPinStatus = document.getElementById('navigatorPinStatus');
const navigatorPinCount = document.getElementById('navigatorPinCount');
const navigatorPinDrawerTrigger = document.getElementById('navigatorPinDrawerTrigger');
const navigationUi = {
  openMenu: '',
  opener: null,
  searchOpener: null,
  resizeTimer: 0
};
let openCourseInfo = null;
let openCourseRequirements = null;

const quickSearchState = {
  mode: 'professors',
  query: '',
  results: [],
  activeIndex: -1
};

// Pins are a temporary comparison surface, separate from device-saved bookmarks.
// They retain only an explicit academic context and never write to localStorage.
const pinState = {
  items: [],
  activeId: '',
  drawerOpen: false,
  minimized: false,
  statusTimer: 0
};

const NAV_ICONS = Object.freeze({
  course: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 5.5v15M8 7h8M8 11h8"/></svg>',
  professor: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0M18 5.5a3.5 3.5 0 0 1 0 5.8"/></svg>',
  sample: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8 12 2.5 2.5L16 9M8 8h2M8 17h8"/></svg>',
  story: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H20v15H7.5A2.5 2.5 0 0 0 5 20.5z"/><path d="M5 5.5v15M9 7h7M9 11h7"/></svg>',
  perspectives: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="8" r="3"/><circle cx="16" cy="16" r="3"/><path d="m10.5 10.5 3 3M14.5 8.5l2-2M7.5 15.5l2-2"/></svg>',
  data: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19V5M4 19h16"/><path d="m7 15 3-4 3 2 5-7"/></svg>',
  support: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S4 15.3 4 9.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.3 12 20 12 20Z"/></svg>',
  journal: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M8 4v16M11 8h5M11 12h5"/></svg>'
});

function navIcon(name) {
  return NAV_ICONS[name] || NAV_ICONS.course;
}

function quickSearchResults(query = quickSearchState.query) {
  if (!state.routeReady || !queryTokens(query).length) return [];
  return searchResults(quickSearchState.mode, query).slice(0, 6);
}

function quickSearchResultLabel(result) {
  return result.type === 'course'
    ? `${result.course.course_code} · ${courseTitle(result.course)}`
    : formatInstructorName(result.professor.name, result.professor);
}

function renderQuickSearchResults() {
  const results = quickSearchState.results;
  if (!results.length) {
    return quickSearchState.query.trim()
      ? '<p class="quick-search-empty">No matching records yet.</p>'
      : '<p class="quick-search-empty">Start typing to search the supplied records.</p>';
  }
  return results.map((result, index) => {
    const label = quickSearchResultLabel(result);
    const isActive = index === quickSearchState.activeIndex;
    const type = result.type === 'course' ? 'course' : 'professor';
    const id = result.type === 'course' ? result.course.course_code : result.professor.name;
    const pinned = pinState.items.some(item => item.type === 'professor' && item.professorName === id);
    return `<div class="quick-search-result${isActive ? ' is-active' : ''}" role="option" tabindex="0" aria-selected="${String(isActive)}" data-quick-search-open="${index}">
      <span class="quick-search-result-copy"><strong>${escapeHtml(label)}</strong><small>${type === 'course' ? 'Course profile' : 'Professor profile'}</small></span>
      ${type === 'professor' ? `<span class="quick-search-result-actions"><button type="button" class="quick-search-pin${pinned ? ' is-pinned' : ''}" data-quick-search-pin="${index}" aria-pressed="${String(pinned)}">${pinned ? 'Pinned' : 'Pin'}</button></span>` : ''}
    </div>`;
  }).join('');
}

function renderQuickSearchSurface() {
  const resultHost = navPopoverContent?.querySelector('#quickSearchResults');
  const input = navPopoverContent?.querySelector('#quickSearchInput');
  if (!resultHost || !input) return;
  resultHost.innerHTML = renderQuickSearchResults();
  input.setAttribute('aria-expanded', String(Boolean(quickSearchState.results.length)));
  input.placeholder = SEARCH_PLACEHOLDERS[quickSearchState.mode];
  navPopoverContent.querySelectorAll('[data-quick-search-mode]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.quickSearchMode === quickSearchState.mode));
  });
}

function openQuickSearchResult(index) {
  const result = quickSearchState.results[Number(index)];
  if (!result) return;
  closeNavigationPopover({ restoreFocus: false });
  if (result.type === 'course') openCourse(result.course.course_code);
  else openProfessor(result.professor.name);
}

function handleQuickSearchKeydown(event) {
  if (!navPopoverContent?.contains(event.target)) return;
  const quickResult = event.target.closest('[data-quick-search-open]');
  if (quickResult && !event.target.closest('[data-quick-search-pin]') && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    openQuickSearchResult(quickResult.dataset.quickSearchOpen);
    return;
  }
  if (event.target.id !== 'quickSearchInput') return;
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    const direction = event.key === 'ArrowDown' ? 1 : -1;
    const last = quickSearchState.results.length - 1;
    quickSearchState.activeIndex = last < 0 ? -1 : quickSearchState.activeIndex < 0
      ? (direction > 0 ? 0 : last)
      : (quickSearchState.activeIndex + direction + quickSearchState.results.length) % quickSearchState.results.length;
    renderQuickSearchSurface();
  } else if (event.key === 'Enter' && quickSearchState.activeIndex >= 0) {
    event.preventDefault();
    openQuickSearchResult(quickSearchState.activeIndex);
  }
}

function moveTopNavPill(link) {
  if (!topNav || !link) return;
  const pill = topNav.querySelector('.nav-hover-pill');
  if (!pill) return;
  pill.style.width = `${link.offsetWidth}px`;
  pill.style.transform = `translateX(${link.offsetLeft - 3}px)`;
}

function syncTopNavigation() {
  if (!topNavLinks.length) return;
  const { path, params } = parseHash();
  const route = path === 'about' || path === 'perspectives' || path === 'journal'
    ? (params.get('section') === 'journal' ? 'journal' : 'about')
    : 'explore';
  const active = topNavLinks.find(link => link.dataset.navRoute === route) || topNavLinks[0];
  topNavLinks.forEach(link => {
    const selected = link === active;
    link.classList.toggle('is-active', selected);
    if (selected) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  const pillTarget = navigationUi.openMenu
    ? topNavLinks.find(link => link.dataset.navRoute === navigationUi.openMenu) || active
    : active;
  moveTopNavPill(pillTarget);
}

function renderNavPopover(route) {
  if (!navPopoverContent) return;
  if (navPopover) navPopover.dataset.popoverRoute = route;
  const content = {
    explore: `
      <div class="nav-popover-heading">
        <h2 id="navPopoverTitle">Where to next?</h2>
        <p>Search courses and professors, then open a result or pin its context.</p>
      </div>
      <div class="quick-search" data-quick-search>
        <div class="quick-search-mode" role="group" aria-label="Quick search type">
          <button type="button" class="quick-search-mode-button" data-quick-search-mode="courses" aria-pressed="${quickSearchState.mode === 'courses'}">Courses</button>
          <button type="button" class="quick-search-mode-button" data-quick-search-mode="professors" aria-pressed="${quickSearchState.mode === 'professors'}">Professors</button>
        </div>
        <label class="sr-only" for="quickSearchInput">Search courses or professors</label>
        <input id="quickSearchInput" class="quick-search-input" type="search" value="${escapeHtml(quickSearchState.query)}" placeholder="${SEARCH_PLACEHOLDERS[quickSearchState.mode]}" autocomplete="off" role="combobox" aria-expanded="${String(Boolean(quickSearchState.results.length))}" aria-controls="quickSearchResults">
        <div class="quick-search-results" id="quickSearchResults" role="listbox" aria-label="Quick search results">${renderQuickSearchResults()}</div>
      </div>
      <div class="nav-popover-actions" role="list">
        <button class="nav-popover-action" type="button" data-nav-search-mode="courses">
          <span class="nav-option-icon">${navIcon('course')}</span>
          <span><strong>Find a course</strong><small>Explore your academic options.</small></span>
          <span class="nav-option-arrow" aria-hidden="true">→</span>
        </button>
        <button class="nav-popover-action" type="button" data-nav-search-mode="professors">
          <span class="nav-option-icon">${navIcon('professor')}</span>
          <span><strong>Find a professor</strong><small>Know who you're learning from.</small></span>
          <span class="nav-option-arrow" aria-hidden="true">→</span>
        </button>
        <button class="nav-popover-action" type="button" data-nav-demo="sample">
          <span class="nav-option-icon">${navIcon('sample')}</span>
          <span><strong>Sample profile</strong><small>See both perspectives in action.</small></span>
          <span class="nav-option-arrow" aria-hidden="true">→</span>
        </button>
      </div>`,
    about: `
      <div class="nav-popover-feature">
        <h2 id="navPopoverTitle">Built by Students.<br>Made for Students.</h2>
        <p>Because your education shouldn't come with more guesswork.</p>
      </div>
      <div class="nav-popover-details">
        <details class="nav-popover-detail">
          <summary><span>${navIcon('story')}Our Story</span><span class="nav-detail-plus" aria-hidden="true">+</span></summary>
          <div><p>Navigator brings historical outcomes and student context together so the decision stays yours.</p><a href="/about" data-nav-route-link>Read our story <span aria-hidden="true">↗</span></a></div>
        </details>
        <details class="nav-popover-detail">
          <summary><span>${navIcon('perspectives')}Two Perspectives</span><span class="nav-detail-plus" aria-hidden="true">+</span></summary>
          <div><p>See academic outcomes and the learning experience as related, separate perspectives.</p><a href="/about?section=perspectives" data-nav-route-link>See the showcase <span aria-hidden="true">↗</span></a></div>
        </details>
        <details class="nav-popover-detail">
          <summary><span>${navIcon('data')}Data &amp; Transparency</span><span class="nav-detail-plus" aria-hidden="true">+</span></summary>
          <div><p>Source coverage, unavailable values, and limitations stay visible beside the information.</p><a href="/about?section=transparency" data-nav-route-link>Read the details <span aria-hidden="true">↗</span></a></div>
        </details>
        <details class="nav-popover-detail">
          <summary><span>${navIcon('support')}Support Our Journey</span><span class="nav-detail-plus" aria-hidden="true">+</span></summary>
          <div><p>Navigator stays access-first. Optional support is a future concept; no payments are enabled.</p><a href="/about?section=pricing" data-nav-route-link>See the access note <span aria-hidden="true">↗</span></a></div>
        </details>
      </div>`,
    journal: `
      <div class="nav-popover-journal-head">
        <div>
          <h2 id="navPopoverTitle">Between Semesters.</h2>
          <p>For the road ahead. Ideas, experiences, and practical advice for finding your way through college.</p>
        </div>
        <svg class="nav-journal-art" viewBox="0 0 120 82" role="img" aria-label="Navigator route illustration">
          <path d="M10 65C35 65 19 20 47 20s16 42 38 17 20-25 27-25" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-dasharray="6 5"/>
          <circle cx="10" cy="65" r="4" fill="currentColor"/><circle cx="110" cy="12" r="6" fill="var(--surface)" stroke="currentColor" stroke-width="2"/>
        </svg>
      </div>
      <div class="nav-popover-previews" aria-label="Upcoming Journal articles">
        <article class="nav-popover-preview"><span>Coming Soon</span><strong>Is an easy A always worth it?</strong></article>
        <article class="nav-popover-preview"><span>Coming Soon</span><strong>Not every semester needs to be your hardest.</strong></article>
      </div>
      <a class="nav-popover-link" href="/about?section=journal" data-nav-route-link>${navIcon('journal')}<span>Open the Journal</span><span aria-hidden="true">↗</span></a>`
  }[route] || '';
  const resolvedContent = route === 'navigator' ? renderNavigatorPopover() : content;
  navPopoverContent.innerHTML = resolvedContent;
  navPopoverContent.querySelectorAll('a[href^="#"]').forEach(link => {
    link.setAttribute('href', cleanRoute(link.getAttribute('href')));
  });
  if (route === 'explore') {
    navPopoverContent.querySelectorAll('.nav-popover-actions [data-nav-search-mode]').forEach(action => action.remove());
  }
  navPopoverContent.querySelectorAll('details').forEach(details => {
    details.addEventListener('toggle', () => resizeNavPopover(navPopover?.offsetHeight || 0));
  });
  navPopover?.setAttribute('aria-labelledby', 'navPopoverTitle');
}

function positionNavPopover() {
  if (!navPopover || navPopover.hidden || !topbar) return;
  const trigger = navigationUi.openMenu === 'navigator'
    ? navigatorTrigger
    : topNavLinks.find(link => link.dataset.navRoute === navigationUi.openMenu);
  if (!trigger) return;
  const headerRect = topbar.getBoundingClientRect();
  const triggerRect = trigger.getBoundingClientRect();
  const width = navPopover.offsetWidth;
  const maxLeft = Math.max(8, headerRect.width - width - 8);
  const desiredLeft = triggerRect.left + triggerRect.width / 2 - headerRect.left - width / 2;
  const left = Math.max(8, Math.min(maxLeft, desiredLeft));
  const pointerLeft = triggerRect.left + triggerRect.width / 2 - headerRect.left - left;
  navPopover.style.left = `${left}px`;
  navPopover.style.setProperty('--nav-pointer-left', `${Math.max(18, Math.min(width - 18, pointerLeft))}px`);
}

function positionSearchPopover() {
  if (!navSearchPopover || navSearchPopover.hidden || !topbar) return;
  const headerRect = topbar.getBoundingClientRect();
  const width = navSearchPopover.offsetWidth;
  const desiredLeft = headerRect.width - width;
  const maxLeft = Math.max(8, window.innerWidth - headerRect.left - width - 8);
  const left = Math.max(8, Math.min(maxLeft, desiredLeft));
  navSearchPopover.style.left = `${left}px`;
  navSearchPopover.style.right = 'auto';
}

function settleNavPopoverHeight() {
  window.clearTimeout(navigationUi.resizeTimer);
  navigationUi.resizeTimer = window.setTimeout(() => {
    if (!navPopover?.hidden) navPopover.style.removeProperty('height');
  }, 240);
}

function resizeNavPopover(previousHeight = 0) {
  if (!navPopover || navPopover.hidden) return;
  if (previousHeight) navPopover.style.height = `${previousHeight}px`;
  requestAnimationFrame(() => {
    if (!navPopover || navPopover.hidden) return;
    navPopover.style.height = `${navPopover.scrollHeight}px`;
    settleNavPopoverHeight();
  });
}

function closeNavigationPopover({ restoreFocus = true } = {}) {
  if (!navPopover || navPopover.hidden) return;
  const opener = navigationUi.opener;
  navigationUi.openMenu = '';
  navigationUi.opener = null;
  navPopover.classList.remove('is-open');
  navPopover.classList.remove('is-switching');
  navPopover.hidden = true;
  navPopover.style.removeProperty('height');
  topNav?.classList.remove('has-open-popover');
  topNavLinks.forEach(link => {
    link.setAttribute('aria-expanded', 'false');
    link.classList.remove('is-popover-active');
  });
  navigatorTrigger?.setAttribute('aria-expanded', 'false');
  syncTopNavigation();
  if (restoreFocus && opener?.isConnected) opener.focus();
}

function openNavigationPopover(route, trigger) {
  if (!navPopover || !navPopoverContent || !trigger) return;
  if (!navPopover.hidden && navigationUi.openMenu === route) {
    closeNavigationPopover();
    return;
  }
  closeSearchPopover({ restoreFocus: false });
  const switching = !navPopover.hidden;
  const previousHeight = switching ? navPopover.offsetHeight : 0;
  navigationUi.openMenu = route;
  navigationUi.opener = trigger;
  topNav?.classList.add('has-open-popover');
  topNavLinks.forEach(link => {
    const selected = link === trigger;
    link.setAttribute('aria-expanded', String(selected));
    link.classList.toggle('is-popover-active', selected);
  });
  navigatorTrigger?.setAttribute('aria-expanded', String(trigger === navigatorTrigger));
  renderNavPopover(route);
  navPopover.hidden = false;
  navPopover.classList.toggle('is-open', !switching);
  if (switching) {
    navPopover.classList.add('is-switching');
    window.setTimeout(() => navPopover.classList.remove('is-switching'), 180);
  }
  if (trigger === navigatorTrigger) syncTopNavigation();
  else moveTopNavPill(trigger);
  positionNavPopover();
  resizeNavPopover(previousHeight);
  requestAnimationFrame(() => navPopover.classList.add('is-open'));
}

function closeSearchPopover({ restoreFocus = true } = {}) {
  if (!navSearchPopover || navSearchPopover.hidden) return;
  const opener = navigationUi.searchOpener;
  navigationUi.searchOpener = null;
  closeSuggestions(navSearchForm);
  navSearchPopover.classList.remove('is-open');
  navSearchPopover.hidden = true;
  navSearchTrigger?.setAttribute('aria-expanded', 'false');
  if (restoreFocus && opener?.isConnected) opener.focus();
}

function openSearchPopover(mode = state.searchMode, opener = navSearchTrigger) {
  if (!navSearchPopover || !navSearchForm) return;
  closeNavigationPopover({ restoreFocus: false });
  if (!navSearchPopover.hidden && navigationUi.searchOpener === opener) {
    closeSearchPopover();
    return;
  }
  navigationUi.searchOpener = opener;
  syncSearchMode(mode);
  navSearchPopover.hidden = false;
  navSearchPopover.classList.remove('is-open');
  navSearchTrigger?.setAttribute('aria-expanded', 'true');
  positionSearchPopover();
  navSearchForm.querySelector('.search-input')?.focus();
  requestAnimationFrame(() => {
    navSearchPopover.classList.add('is-open');
  });
}

function focusSearchFromShortcut() {
  if (navSearchPopover && !navSearchPopover.hidden && navSearchForm) {
    const input = navSearchForm.querySelector('.search-input');
    input?.focus();
    renderSuggestions(navSearchForm);
    return;
  }
  const visibleHomeForm = searchForms.find(form => form.dataset.searchForm === 'home' && isVisibleSearchForm(form));
  if (visibleHomeForm) {
    const input = visibleHomeForm.querySelector('.search-input');
    input?.focus();
    renderSuggestions(visibleHomeForm);
    return;
  }
  openSearchPopover(state.searchMode, navSearchTrigger);
}

topNavLinks.forEach(link => {
  link.addEventListener('pointerenter', () => moveTopNavPill(link));
  link.addEventListener('focus', () => moveTopNavPill(link));
  link.addEventListener('click', () => openNavigationPopover(link.dataset.navRoute, link));
});
topNav?.addEventListener('pointerleave', event => {
  if (navigationUi.openMenu && navPopover?.contains(event.relatedTarget)) return;
  if (!navigationUi.openMenu) syncTopNavigation();
});
navPopoverContent?.addEventListener('click', event => {
  const quickMode = event.target.closest('[data-quick-search-mode]');
  if (quickMode) {
    event.preventDefault();
    event.stopPropagation();
    quickSearchState.mode = quickMode.dataset.quickSearchMode;
    quickSearchState.activeIndex = -1;
    quickSearchState.results = quickSearchResults();
    renderQuickSearchSurface();
    navPopoverContent.querySelector('#quickSearchInput')?.focus();
    return;
  }
  const quickPin = event.target.closest('[data-quick-search-pin]');
  if (quickPin) {
    event.preventDefault();
    event.stopPropagation();
    const result = quickSearchState.results[Number(quickPin.dataset.quickSearchPin)];
    if (result?.type === 'professor') toggleNavigatorPin({
      type: 'professor',
      professorName: result.professor.name,
      courseCode: '',
      term: 'all',
      population: ''
    }, quickPin);
    return;
  }
  const removeSaved = event.target.closest('[data-navigator-remove]');
  if (removeSaved) {
    event.preventDefault();
    event.stopPropagation();
    const type = removeSaved.dataset.navigatorType;
    const sameTypeButtons = [...navPopoverContent.querySelectorAll(`[data-navigator-remove][data-navigator-type="${type}"]`)];
    const removedIndex = sameTypeButtons.indexOf(removeSaved);
    toggleNavigatorItem(removeSaved.dataset.navigatorType, removeSaved.dataset.navigatorId, removeSaved);
    MotionSystem.nextFrame(() => {
      if (navigationUi.openMenu !== 'navigator') return;
      const remainingSameType = [...navPopoverContent.querySelectorAll(`[data-navigator-remove][data-navigator-type="${type}"]`)];
      const nextButton = remainingSameType[Math.min(Math.max(removedIndex, 0), remainingSameType.length - 1)] ||
        navPopoverContent.querySelector('[data-navigator-remove]') ||
        navPopoverContent.querySelector('#navPopoverTitle') || navigatorTrigger;
      nextButton?.focus();
    });
    return;
  }
  const quickOpen = event.target.closest('[data-quick-search-open]');
  if (quickOpen) {
    event.preventDefault();
    event.stopPropagation();
    openQuickSearchResult(quickOpen.dataset.quickSearchOpen);
    return;
  }
  const searchAction = event.target.closest('[data-nav-search-mode]');
  if (searchAction) {
    openSearchPopover(searchAction.dataset.navSearchMode, navSearchTrigger);
    return;
  }
  const demoAction = event.target.closest('[data-nav-demo]');
  if (demoAction) {
    closeNavigationPopover({ restoreFocus: false });
    navigateToHash('/demo/sample');
    return;
  }
  const routeLink = event.target.closest('[data-nav-route-link]');
  if (routeLink) closeNavigationPopover({ restoreFocus: false });
});
navPopoverContent?.addEventListener('input', event => {
  if (event.target.id !== 'quickSearchInput') return;
  quickSearchState.query = event.target.value;
  quickSearchState.activeIndex = -1;
  quickSearchState.results = quickSearchResults();
  renderQuickSearchSurface();
});
document.addEventListener('keydown', handleQuickSearchKeydown);
navigatorTrigger?.addEventListener('click', () => {
  if (!FEATURE_CONFIG.myNavigator) return;
  openNavigationPopover('navigator', navigatorTrigger);
});
document.addEventListener('click', event => {
  const bookmark = event.target.closest('[data-navigator-action="toggle"]');
  if (!bookmark || bookmark.id === 'navigatorTrigger') return;
  event.preventDefault();
  event.stopPropagation();
  toggleNavigatorItem(bookmark.dataset.navigatorType, bookmark.dataset.navigatorId, bookmark);
});
document.addEventListener('click', event => {
  const shareButton = event.target.closest('[data-profile-share]');
  if (!shareButton) return;
  event.preventDefault();
  event.stopPropagation();
  shareProfile(shareButton);
});
document.addEventListener('click', event => {
  const pinButton = event.target.closest('[data-pin-action="toggle"]');
  if (pinButton) {
    event.preventDefault();
    event.stopPropagation();
    const professorName = pinButton.dataset.pinProfessor || state.currentProfessor?.name;
    if (!professorName) return;
    const profileContext = !pinButton.dataset.pinCourse && professorName === state.currentProfessor?.name
      ? currentProfessorPinContext()
      : null;
    toggleNavigatorPin({
      type: 'professor',
      professorName,
      courseCode: pinButton.dataset.pinCourse || profileContext?.courseCode || '',
      term: pinButton.dataset.pinTerm || profileContext?.term || 'all',
      population: pinButton.dataset.pinPopulation || profileContext?.population || ''
    }, pinButton);
    return;
  }
  const removePin = event.target.closest('[data-pin-remove]');
  if (removePin) {
    const index = pinState.items.findIndex(item => pinId(item) === removePin.dataset.pinRemove);
    if (index >= 0) {
      pinState.items.splice(index, 1);
      if (pinState.activeId === removePin.dataset.pinRemove) pinState.activeId = '';
      announcePin('Pin removed.');
      renderNavigatorPins();
      syncProfessorPinButton();
    }
    return;
  }
  const minimizePin = event.target.closest('[data-pin-minimize]');
  if (minimizePin) {
    pinState.minimized = true;
    pinState.drawerOpen = false;
    renderNavigatorPins();
  }
});
navigatorPinDrawerTrigger?.addEventListener('click', () => {
  if (pinState.minimized) {
    pinState.minimized = false;
    pinState.drawerOpen = true;
  } else {
    pinState.drawerOpen = !pinState.drawerOpen;
  }
  renderNavigatorPins();
});
navSearchTrigger?.addEventListener('click', () => {
  if (!navSearchPopover?.hidden) closeSearchPopover();
  else openSearchPopover(state.searchMode, navSearchTrigger);
});
window.addEventListener('resize', () => {
  if (!navPopover?.hidden) positionNavPopover();
  if (!navSearchPopover?.hidden) positionSearchPopover();
});

function syncTabSlider(tablist) {
  if (!tablist) return;
  const selected = tablist.querySelector('[aria-selected="true"]');
  const tabs = [...tablist.querySelectorAll('[role="tab"]')];
  const index = selected ? tabs.indexOf(selected) : 0;
  tablist.style.setProperty('--tab-index', String(Math.max(0, index)));
}

const state = {
  dataStatus: 'loading',
  dataError: '',
  dataSource: 'static',
  apiSessionToken: '',
  reviewScopes: new Map(),
  reviewStatus: '',
  courses: [],
  offerings: [],
  gradeDistributions: [],
  catalogRecords: [],
  manifest: null,
  publicDemoConfig: PUBLIC_DEMO_CONFIG,
  professors: [],
  routeReady: false,
  searchMode: 'courses',
  searchQuery: '',
  currentCourse: null,
  currentProfessor: null,
  demoProfessorId: null,
  demoSearchMode: 'courses',
  demoSearchQuery: '',
  demoSearchSubmitted: false,
  demoSearchResults: [],
  demoSearchActiveIndex: -1,
  professorSelectedCourse: '',
  professorActiveTab: 'experience',
  professorCoursesExpanded: false,
  selectedInstructor: 'all',
  selectedTerm: 'all',
  selectedPopulation: '',
  populationExplicit: false,
  gpaRange: 'all',
  prerequisiteFilter: 'all',
  instructorTableView: 'overview',
  instructorSortKey: 'instructor',
  instructorSortDirection: 'asc',
  demoInstructorSortKey: 'gpa',
  demoInstructorSortDirection: 'desc',
  expandedInstructorRows: new Set(),
  expandedProfessorCourseRecords: new Set(),
  comparisonMode: false,
  activeTab: 'experience',
  reviewSort: 'newest',
  resultsMode: 'courses',
  resultsQuery: '',
  activeSuggestions: new WeakMap(),
  localEntries: [],
  demoEntries: [],
  reviewOpener: null,
  reviewEditingId: null,
  reviewDemoMode: false,
  previousBodyOverflow: '',
  modalScrollY: 0,
  modalOpener: null,
  idSequence: 0,
  dataWarnings: [],
  loadRequestId: 0,
  indexes: null,
  compareCourseCode: '',
  compareSelection: [],
  comparisonPopulation: '',
  navigatorCourses: [],
  navigatorProfessors: [],
  navigatorStorageAvailable: true,
  navigatorOpen: false,
  recentCourses: [],
  recentProfessors: [],
  recentStorageAvailable: true,
  showcase: {
    active: 'gpa',
    paused: false,
    visible: false,
    interacting: false,
    timer: 0,
    observer: null
  }
};

// V6.4 My Navigator storage is intentionally identifier-only. Display labels are
// always resolved from the loaded academic records so stale/corrupt entries cannot
// invent profile content or create a second data format.
const NAVIGATOR_STORAGE_KEY = 'nighthawk-navigator:v6.4:my-navigator';
const NAVIGATOR_STORAGE_VERSION = 1;
const RECENT_VIEW_STORAGE_KEY = 'nighthawk-navigator:v7.1:recent-views';
const RECENT_VIEW_STORAGE_VERSION = 1;
const RECENT_VIEW_LIMIT = 6;

function validNavigatorIds(values) {
  return distinct(Array.isArray(values)
    ? values.filter(value => typeof value === 'string' && value.trim()).map(value => value.trim())
    : []);
}

function loadNavigatorState() {
  try {
    const raw = window.localStorage?.getItem(NAVIGATOR_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== NAVIGATOR_STORAGE_VERSION) return;
    state.navigatorCourses = validNavigatorIds(parsed.courses);
    state.navigatorProfessors = validNavigatorIds(parsed.professors);
  } catch {
    state.navigatorCourses = [];
    state.navigatorProfessors = [];
    state.navigatorStorageAvailable = false;
  }
}

function persistNavigatorState() {
  try {
    window.localStorage?.setItem(NAVIGATOR_STORAGE_KEY, JSON.stringify({
      version: NAVIGATOR_STORAGE_VERSION,
      courses: validNavigatorIds(state.navigatorCourses),
      professors: validNavigatorIds(state.navigatorProfessors)
    }));
    state.navigatorStorageAvailable = true;
  } catch {
    // Memory state remains authoritative for the current page when storage is blocked.
    state.navigatorStorageAvailable = false;
  }
}

function loadRecentViewState() {
  try {
    const raw = window.localStorage?.getItem(RECENT_VIEW_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== RECENT_VIEW_STORAGE_VERSION) return;
    state.recentCourses = validNavigatorIds(parsed.courses).slice(0, RECENT_VIEW_LIMIT);
    state.recentProfessors = validNavigatorIds(parsed.professors).slice(0, RECENT_VIEW_LIMIT);
  } catch {
    state.recentCourses = [];
    state.recentProfessors = [];
    state.recentStorageAvailable = false;
  }
}

function persistRecentViewState() {
  try {
    window.localStorage?.setItem(RECENT_VIEW_STORAGE_KEY, JSON.stringify({
      version: RECENT_VIEW_STORAGE_VERSION,
      courses: validNavigatorIds(state.recentCourses).slice(0, RECENT_VIEW_LIMIT),
      professors: validNavigatorIds(state.recentProfessors).slice(0, RECENT_VIEW_LIMIT)
    }));
    state.recentStorageAvailable = true;
  } catch {
    // Recent views remain available in memory for this visit when storage is blocked.
    state.recentStorageAvailable = false;
  }
}

function clearRecentViewState() {
  state.recentCourses = [];
  state.recentProfessors = [];
  try {
    window.localStorage?.removeItem(RECENT_VIEW_STORAGE_KEY);
    state.recentStorageAvailable = true;
  } catch {
    state.recentStorageAvailable = false;
  }
}

function recordRecentView(type, id) {
  if (!['course', 'professor'].includes(type) || typeof id !== 'string' || !id.trim()) return;
  const key = type === 'course' ? 'recentCourses' : 'recentProfessors';
  const normalizedId = id.trim();
  if (state[key][0] === normalizedId) return;
  state[key] = [normalizedId, ...state[key].filter(value => value !== normalizedId)].slice(0, RECENT_VIEW_LIMIT);
  persistRecentViewState();
}

function pruneNavigatorState() {
  if (!hasCompleteAcademicDataset()) return;
  const courses = state.courses.length
    ? state.navigatorCourses.filter(code => state.indexes?.coursesByCode?.has(normalizedCourseCode(code)))
    : state.navigatorCourses;
  const professors = state.professors.length
    ? state.navigatorProfessors.filter(name => state.indexes?.professorsByName?.has(name))
    : state.navigatorProfessors;
  const changed = courses.length !== state.navigatorCourses.length || professors.length !== state.navigatorProfessors.length;
  state.navigatorCourses = courses;
  state.navigatorProfessors = professors;
  if (changed) persistNavigatorState();
}

function pruneRecentViewState() {
  if (!hasCompleteAcademicDataset()) return;
  const courses = (state.courses.length
    ? state.recentCourses.filter(code => state.indexes?.coursesByCode?.has(normalizedCourseCode(code)))
    : state.recentCourses).slice(0, RECENT_VIEW_LIMIT);
  const professors = (state.professors.length
    ? state.recentProfessors.filter(name => state.indexes?.professorsByName?.has(name))
    : state.recentProfessors).slice(0, RECENT_VIEW_LIMIT);
  const changed = courses.length !== state.recentCourses.length || professors.length !== state.recentProfessors.length;
  state.recentCourses = courses;
  state.recentProfessors = professors;
  if (changed) persistRecentViewState();
}

function hasCompleteAcademicDataset() {
  if (state.dataStatus !== 'ready' || !state.manifest || !state.indexes) return false;
  const expectedRecords = Number(state.manifest.source_records);
  const expectedCourses = Number(state.manifest.distinct_course_codes);
  const expectedProfessors = Number(state.manifest.distinct_instructor_name_strings);
  const actualCourseCodes = new Set(state.offerings.map(row => normalizedCourseCode(row.course_code)).filter(Boolean)).size;
  return state.offerings.length > 0 &&
    state.courses.length > 0 &&
    state.professors.length > 0 &&
    (!expectedRecords || state.offerings.length >= expectedRecords) &&
    (!expectedCourses || actualCourseCodes >= expectedCourses) &&
    (!expectedCourses || state.courses.length >= expectedCourses) &&
    (!expectedProfessors || state.professors.length >= expectedProfessors);
}

function navigatorIsSaved(type, id) {
  const values = type === 'course' ? state.navigatorCourses : state.navigatorProfessors;
  return values.includes(id);
}

function navigatorCount() {
  return state.navigatorCourses.length + state.navigatorProfessors.length;
}

function navigatorCourseHref(code) {
  return `/course/${encodeURIComponent(code)}?instructor=all&term=all&tab=experience&sort=newest`;
}

function navigatorProfessorHref(name) {
  return `/professor/${encodeURIComponent(name)}?term=all&tab=experience`;
}

function updateNavigatorCount(animate = false) {
  if (!navigatorTriggerCount) return;
  const count = navigatorCount();
  navigatorTriggerCount.textContent = String(count);
  navigatorTriggerCount.hidden = count === 0;
  renderHomeShowcase();
  if (animate) MotionSystem.animate(count === 0 ? navigatorTrigger : navigatorTriggerCount, [
    { transform: 'translateY(5px)', opacity: .35 },
    { transform: 'translateY(0)', opacity: 1 }
  ], 'counterRoll');
}

function navigatorBookmarkIcon() {
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.5A2.5 2.5 0 0 1 8.5 2H19v19l-6.5-3.5L6 21z"/></svg>';
}

function renderNavigatorBookmarkButton(type, id, label, context = 'profile') {
  if (!FEATURE_CONFIG.myNavigator || !id) return '';
  const saved = navigatorIsSaved(type, id);
  const actionLabel = saved ? `Remove ${label} from My Navigator` : `Save ${label} to My Navigator`;
  const className = context === 'result' ? 'result-navigator-button' : 'profile-navigator-button';
  return `<button class="${className}${saved ? ' is-saved' : ''}" type="button" data-navigator-action="toggle" data-navigator-type="${escapeHtml(type)}" data-navigator-id="${escapeHtml(id)}" data-navigator-label="${escapeHtml(label)}" aria-pressed="${String(saved)}" title="${escapeHtml(actionLabel)}" aria-label="${escapeHtml(actionLabel)}">${navigatorBookmarkIcon()}</button>`;
}

function renderProfileShareButton() {
  return `<button class="profile-share-button" type="button" data-profile-share title="Share profile" aria-label="Share profile">
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.5M8.2 13.2l7.6 4.5"/></svg>
  </button>`;
}

function syncNavigatorButton(button) {
  if (!button) return;
  button.hidden = !FEATURE_CONFIG.myNavigator;
  if (!FEATURE_CONFIG.myNavigator || !button.dataset.navigatorType || !button.dataset.navigatorId) return;
  const saved = navigatorIsSaved(button.dataset.navigatorType, button.dataset.navigatorId);
  const label = button.dataset.navigatorLabel || (button.dataset.navigatorType === 'course' ? 'course' : 'professor');
  button.classList.toggle('is-saved', saved);
  button.setAttribute('aria-pressed', String(saved));
  button.title = saved ? `Remove ${label} from My Navigator` : `Save ${label} to My Navigator`;
  button.setAttribute('aria-label', button.title);
}

function syncNavigatorButtons(animate = false) {
  document.querySelectorAll('[data-navigator-action="toggle"]').forEach(syncNavigatorButton);
  updateNavigatorCount(animate);
}

function profileShareHash() {
  if (state.currentCourse) {
    return courseRoute(state.currentCourse.course_code, state.selectedInstructor, state.selectedTerm, state.activeTab);
  }
  if (state.currentProfessor) return professorRoute(state.currentProfessor.name);
  return '';
}

function profileShareUrl() {
  const route = profileShareHash();
  if (!route) return '';
  const url = new URL(route, window.location.origin);
  return url.toString();
}

async function copyTextToClipboard(value) {
  if (window.navigator.clipboard?.writeText) {
    try {
      await window.navigator.clipboard.writeText(value);
      return true;
    } catch (error) {
      // Fall through to the legacy clipboard path when permissions or context block Clipboard API use.
    }
  }
  const field = document.createElement('textarea');
  field.value = value;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.left = '-9999px';
  document.body.appendChild(field);
  field.select();
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch (error) {
    copied = false;
  }
  field.remove();
  return copied;
}

function announceProfileShare(button, message) {
  const status = button.closest('.profile-heading-actions')?.querySelector('[data-profile-share-status]');
  if (!status) return;
  window.clearTimeout(Number(status.dataset.clearTimer) || 0);
  status.textContent = message;
  status.dataset.clearTimer = String(window.setTimeout(() => {
    status.textContent = '';
    delete status.dataset.clearTimer;
  }, 2400));
}

async function shareProfile(button) {
  const url = profileShareUrl();
  if (!url) return;
  if (typeof window.navigator.share === 'function') {
    try {
      await window.navigator.share({ title: document.title, url });
      return;
    } catch (error) {
      if (error?.name === 'AbortError') return;
    }
  }
  if (await copyTextToClipboard(url)) announceProfileShare(button, 'Link copied.');
}

function animateNavigatorFlight(source, reverse = false) {
  if (MotionSystem.reduced() || !source || !navigatorTrigger) return;
  const from = source.getBoundingClientRect();
  const to = navigatorTrigger.getBoundingClientRect();
  const origin = reverse ? to : from;
  const destination = reverse ? from : to;
  const flyer = document.createElement('span');
  flyer.className = 'navigator-flyer';
  flyer.innerHTML = navigatorBookmarkIcon();
  flyer.style.left = `${origin.left + origin.width / 2 - 10}px`;
  flyer.style.top = `${origin.top + origin.height / 2 - 10}px`;
  document.body.appendChild(flyer);
  const startX = 0;
  const startY = 0;
  const endX = destination.left + destination.width / 2 - (origin.left + origin.width / 2);
  const endY = destination.top + destination.height / 2 - (origin.top + origin.height / 2);
  const animation = MotionSystem.animate(flyer, [
    { transform: `translate(${startX}px, ${startY}px) scale(.7)`, opacity: .1 },
    { transform: `translate(${(startX + endX) / 2}px, ${(startY + endY) / 2 - 18}px) scale(1.08)`, opacity: 1, offset: .58 },
    { transform: `translate(${endX}px, ${endY}px) scale(.7)`, opacity: 0 }
  ], 'bookmark');
  if (animation) animation.addEventListener('finish', () => flyer.remove(), { once: true });
  else flyer.remove();
}

function toggleNavigatorItem(type, id, source = null) {
  if (!FEATURE_CONFIG.myNavigator || !['course', 'professor'].includes(type) || !id) return;
  const key = type === 'course' ? 'navigatorCourses' : 'navigatorProfessors';
  const values = state[key];
  const saved = values.includes(id);
  state[key] = saved ? values.filter(value => value !== id) : [...values, id];
  persistNavigatorState();
  if (source?.matches?.('.profile-navigator-button, .result-navigator-button')) {
    MotionSystem.animate(source, [
      { transform: 'scale(.86)' },
      { transform: 'scale(1.08)', offset: .55 },
      { transform: 'scale(1)' }
    ], 'bookmark');
    animateNavigatorFlight(source, saved);
  }
  syncNavigatorButtons(true);
  if (navigationUi.openMenu === 'navigator') {
    renderNavPopover('navigator');
    positionNavPopover();
  }
}

function renderNavigatorPopover() {
  const courses = state.navigatorCourses
    .map(code => state.courses.find(course => course.course_code === code))
    .filter(Boolean);
  const professors = state.navigatorProfessors
    .map(name => state.professors.find(professor => professor.name === name))
    .filter(Boolean);
  const courseRows = courses.length
    ? courses.map(course => `<li class="navigator-entry"><a href="${navigatorCourseHref(course.course_code)}" data-nav-route-link>${navIcon('course')}<span><strong>${escapeHtml(course.course_code)}</strong><small>${escapeHtml(courseTitle(course))}</small></span></a><button type="button" class="navigator-remove" data-navigator-remove data-navigator-type="course" data-navigator-id="${escapeHtml(course.course_code)}" aria-label="Remove ${escapeHtml(course.course_code)} from My Navigator">×</button></li>`).join('')
    : '<li class="navigator-empty">No saved courses yet.</li>';
  const professorRows = professors.length
    ? professors.map(professor => `<li class="navigator-entry"><a href="${navigatorProfessorHref(professor.name)}" data-nav-route-link>${navIcon('professor')}<span><strong>${escapeHtml(formatInstructorName(professor.name, professor))}</strong><small>Professor profile</small></span></a><button type="button" class="navigator-remove" data-navigator-remove data-navigator-type="professor" data-navigator-id="${escapeHtml(professor.name)}" aria-label="Remove ${escapeHtml(formatInstructorName(professor.name, professor))} from My Navigator">×</button></li>`).join('')
    : '<li class="navigator-empty">No saved professors yet.</li>';
  const count = courses.length + professors.length;
  return `<div class="nav-popover-heading navigator-popover-heading">
    <h2 id="navPopoverTitle" tabindex="-1">My Navigator <span class="navigator-popover-count">${count}</span></h2>
  </div>
  <section class="navigator-section" aria-labelledby="navigator-courses-title"><div class="navigator-section-head"><h3 id="navigator-courses-title">Saved Courses</h3><span>${courses.length}</span></div><ul class="navigator-list">${courseRows}</ul></section>
  <section class="navigator-section" aria-labelledby="navigator-professors-title"><div class="navigator-section-head"><h3 id="navigator-professors-title">Saved Professors</h3><span>${professors.length}</span></div><ul class="navigator-list">${professorRows}</ul></section>
  <p class="navigator-storage-note">${state.navigatorStorageAvailable ? 'Saved on this device · not synchronized through an account.' : 'Storage is unavailable, so saved items will last for this visit only.'}</p>`;
}

function pinId(item) {
  return [item.type, item.professorName, item.courseCode || '', item.term || 'all', item.population || ''].join('|');
}

function validPinContext(item) {
  if (!FEATURE_CONFIG.navigatorPins || !item || item.type !== 'professor' || !item.professorName) return false;
  const professor = state.professors.find(person => person.name === item.professorName);
  if (!professor) return false;
  if (item.courseCode && !professorCourses(item.professorName).some(course => course.course_code === item.courseCode)) return false;
  const validTerms = item.courseCode ? professorTerms(item.professorName, item.courseCode) : professorTerms(item.professorName, '');
  return ['all', ...validTerms].includes(item.term || 'all');
}

function pinContextLabel(item) {
  if (item.courseCode) {
    const course = state.courses.find(entry => entry.course_code === item.courseCode);
    return `${item.courseCode} · ${course ? courseTitle(course) : 'Course context'}`;
  }
  return 'All recorded courses';
}

function professorPinHref(item) {
  const params = new URLSearchParams({ term: item.term || 'all', tab: 'experience' });
  if (item.courseCode) params.set('course', item.courseCode);
  if (item.population) params.set('population', item.population);
  return `/professor/${encodeURIComponent(item.professorName)}?${params.toString()}`;
}

function professorPinSummary(item) {
  const professor = state.professors.find(person => person.name === item.professorName);
  if (!professor) return null;
  const distribution = item.courseCode
    ? professorCourseDistribution(item.professorName, item.courseCode, { term: item.term || 'all', population: item.population || '' })
    : professorWideDistribution(item.professorName, professorCourses(item.professorName), { term: item.term || 'all', population: item.population || '' });
  const totals = distribution ? gradeOutcomeTotals(distribution) : null;
  const query = remoteScopeQuery(item.courseCode, item.professorName, item.term, item.population);
  const reviews = state.reviewScopes.get(query) || aggregateExperienceReviews(localReviewsForProfessorScope(item.professorName, item.courseCode || '', item.term || 'all'));
  return { professor, distribution, totals, reviews };
}

function pinValue(value, suffix = '') {
  return value == null || value === '' ? 'Unavailable' : `${value}${suffix}`;
}

function announcePin(message) {
  if (!navigatorPinStatus) return;
  navigatorPinStatus.textContent = message;
  window.clearTimeout(pinState.statusTimer);
  pinState.statusTimer = window.setTimeout(() => { navigatorPinStatus.textContent = ''; }, 2400);
}

function renderNavigatorPins() {
  if (!navigatorPinDock) return;
  const hiddenPage = aboutPage?.hidden === false || journalPage?.hidden === false;
  const modalOpen = [reviewModal, aboutInfoModal, supportModal].some(modal => modal?.classList.contains('open'));
  const visible = FEATURE_CONFIG.navigatorPins && pinState.items.length > 0 && !hiddenPage && !modalOpen;
  navigatorPinDock.hidden = !visible;
  navigatorPinDock.classList.toggle('is-drawer-open', pinState.drawerOpen);
  navigatorPinDock.classList.toggle('is-minimized', pinState.minimized);
  navigatorPinDrawerTrigger?.setAttribute('aria-expanded', String(pinState.drawerOpen));
  if (navigatorPinCount) navigatorPinCount.textContent = String(pinState.items.length);
  if (!navigatorPinCards) return;
  navigatorPinCards.innerHTML = pinState.items.map(item => {
    const summary = professorPinSummary(item);
    if (!summary) return '';
    const professorLabel = formatInstructorName(item.professorName, summary.professor);
    const review = summary.reviews;
    const gpa = summary.totals?.gpa == null ? null : summary.totals.gpa.toFixed(2);
    const id = pinId(item);
    return `<article class="navigator-pin-card${pinState.activeId === id ? ' is-active' : ''}" data-pin-id="${escapeHtml(id)}">
      <div class="navigator-pin-card-head"><div><strong>${escapeHtml(professorLabel)}</strong><small>${escapeHtml(pinContextLabel(item))}</small></div><button type="button" class="navigator-pin-remove" data-pin-remove="${escapeHtml(id)}" aria-label="Remove ${escapeHtml(professorLabel)} pin">×</button></div>
      <dl class="navigator-pin-metrics"><div><dt>Quality</dt><dd>${pinValue(review.quality, review.quality == null ? '' : ' / 5')}</dd></div><div><dt>GPA</dt><dd>${pinValue(gpa)}</dd></div><div><dt>Again</dt><dd>${pinValue(review.wouldTakeAgain, review.wouldTakeAgain == null ? '' : '%')}</dd></div></dl>
      <p class="navigator-pin-context">${item.term === 'all' ? 'All terms' : escapeHtml(item.term)} · ${review.responseCount ? 'Temporary local responses' : 'Verified experience unavailable'}</p>
      <div class="navigator-pin-actions"><a href="${professorPinHref(item)}" data-pin-open>Open profile</a><button type="button" data-pin-minimize="${escapeHtml(id)}">Minimize</button></div>
    </article>`;
  }).join('');
}

function toggleNavigatorPin(item, source = null) {
  if (!validPinContext(item)) return false;
  const id = pinId(item);
  const existing = pinState.items.findIndex(entry => pinId(entry) === id);
  if (existing >= 0) {
    pinState.items.splice(existing, 1);
    if (pinState.activeId === id) pinState.activeId = '';
    announcePin('Pin removed.');
  } else {
    if (pinState.items.length >= FEATURE_CONFIG.navigatorPinLimit) {
      announcePin(`Navigator Pins are limited to ${FEATURE_CONFIG.navigatorPinLimit}.`);
      return false;
    }
    pinState.items.push({ ...item, term: item.term || 'all', population: item.population || '' });
    pinState.activeId = id;
    announcePin('Pin added.');
    if (source) MotionSystem.animate(source, [{ transform: 'scale(.9)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], 'bookmark');
  }
  renderNavigatorPins();
  if (navigationUi.openMenu === 'explore') renderQuickSearchSurface();
  syncProfessorPinButton();
  return true;
}

function currentProfessorPinContext() {
  const professorName = state.currentProfessor?.name || '';
  const courseCode = state.professorSelectedCourse || '';
  const populations = courseCode ? professorPopulationScopes(professorName, courseCode) : [];
  return {
    professorName,
    courseCode,
    term: courseCode ? (state.selectedTerm || 'all') : 'all',
    population: courseCode && populations.includes(state.selectedPopulation) ? state.selectedPopulation : ''
  };
}

function syncProfessorPinButton() {
  const button = document.getElementById('professorPinButton');
  if (!button || !state.currentProfessor) return;
  const item = { type: 'professor', ...currentProfessorPinContext() };
  const pinned = pinState.items.some(entry => pinId(entry) === pinId(item));
  button.dataset.pinId = pinId(item);
  button.setAttribute('aria-pressed', String(pinned));
  button.classList.toggle('is-pinned', pinned);
  button.title = pinned ? 'Remove professor context pin' : 'Pin professor context';
  button.setAttribute('aria-label', button.title);
}

// V7.0 Paper & Ink showcase: a contained Cover Flow-inspired presentation.
// It only advances while visible and the document is active; reduced-motion
// users receive the same static sample cards without the playback loop.
const SHOWCASE_CARDS = Object.freeze(['gpa', 'experience', 'navigator']);

function showcaseCards() {
  return showcaseTrack ? [...showcaseTrack.querySelectorAll('[data-showcase-card]')] : [];
}

let showcaseContainmentFrame = 0;

function syncHomeShowcaseContainment({ allowShrink = true } = {}) {
  if (!homeShowcase || !showcaseTrack) return;
  const stage = homeShowcase.querySelector('.showcase-stage');
  const activeCard = showcaseCards().find(card => card.dataset.showcasePosition === 'center' && !card.hidden);
  if (!stage || !activeCard) return;
  const stageTop = stage.getBoundingClientRect().top;
  const cardBottom = activeCard.getBoundingClientRect().bottom;
  const clearance = window.matchMedia?.('(max-width: 580px)').matches ? 28 : 30;
  const requiredHeight = Math.ceil(cardBottom - stageTop + clearance);
  const currentRenderedHeight = stage.getBoundingClientRect().height;
  const nextHeight = allowShrink
    ? Math.max(360, requiredHeight)
    : Math.max(currentRenderedHeight, requiredHeight);
  const currentHeight = Number.parseFloat(stage.style.getPropertyValue('--showcase-stage-height'));
  if (!Number.isFinite(currentHeight) || Math.abs(currentHeight - nextHeight) > 1) {
    stage.style.setProperty('--showcase-stage-height', `${nextHeight}px`);
  }
}

function scheduleHomeShowcaseContainment(options = {}) {
  if (!homeShowcase || !showcaseTrack) return;
  if (showcaseContainmentFrame) window.cancelAnimationFrame(showcaseContainmentFrame);
  showcaseContainmentFrame = window.requestAnimationFrame(() => {
    showcaseContainmentFrame = 0;
    syncHomeShowcaseContainment(options);
  });
}

function showcaseOrder() {
  return SHOWCASE_CARDS.filter(id => id !== 'navigator' || FEATURE_CONFIG.myNavigator);
}

function showcaseCanPlay() {
  return Boolean(homeShowcase && !state.showcase.paused && !state.showcase.interacting && state.showcase.visible &&
    document.visibilityState !== 'hidden' && !MotionSystem.reduced());
}

function updateShowcasePauseControl() {
  if (!showcasePause) return;
  const reducedMotion = MotionSystem.reduced();
  const isPaused = state.showcase.paused;
  showcasePause.disabled = reducedMotion;
  showcasePause.textContent = reducedMotion ? 'Motion off' : isPaused ? 'Play' : 'Pause';
  showcasePause.setAttribute('aria-pressed', String(isPaused));
  showcasePause.setAttribute('aria-label', reducedMotion
    ? 'Automatic showcase rotation is disabled by reduced motion preferences'
    : `${isPaused ? 'Play' : 'Pause'} product showcase`);
}

function applyShowcasePosition(animate = true) {
  if (!showcaseTrack) return;
  const order = showcaseOrder();
  if (!order.includes(state.showcase.active)) state.showcase.active = order[0] || 'gpa';
  const activeIndex = order.indexOf(state.showcase.active);
  showcaseCards().forEach(card => {
    const id = card.dataset.showcaseCard;
    const index = order.indexOf(id);
    const delta = index < 0 ? 3 : (index - activeIndex + order.length) % order.length;
    const position = order.length === 1 || delta === 0 ? 'center' : delta === 1 ? 'right' : 'left';
    const isActive = position === 'center';
    card.dataset.showcasePosition = position;
    card.dataset.showcaseActive = String(isActive);
    card.tabIndex = isActive ? 0 : -1;
    card.inert = !isActive;
    card.setAttribute('aria-hidden', String(!isActive));
    if (animate && MotionSystem.reduced()) card.style.transition = 'none';
    else card.style.removeProperty('transition');
  });
  showcaseTrack.dataset.activeCard = state.showcase.active;
  homeShowcase?.querySelectorAll('[data-showcase-dot]').forEach(dot => {
    const isActive = dot.dataset.showcaseDot === state.showcase.active;
    dot.classList.toggle('is-active', isActive);
    dot.setAttribute('aria-current', isActive ? 'true' : 'false');
  });
  updateShowcasePauseControl();
  scheduleHomeShowcaseContainment({ allowShrink: MotionSystem.reduced() });
}

function moveShowcaseCard(direction = 1, { automatic = false } = {}) {
  if (automatic && !showcaseCanPlay()) return;
  const order = showcaseOrder();
  if (!order.length) return;
  const current = order.indexOf(state.showcase.active);
  const step = direction < 0 ? -1 : 1;
  state.showcase.active = order[(current + step + order.length) % order.length];
  applyShowcasePosition(true);
}

function nextShowcaseCard() {
  moveShowcaseCard(1, { automatic: true });
}

function selectShowcaseCard(id) {
  if (!showcaseOrder().includes(id)) return;
  state.showcase.active = id;
  applyShowcasePosition(true);
}

function stopShowcasePlayback() {
  if (state.showcase.timer) window.clearInterval(state.showcase.timer);
  state.showcase.timer = 0;
}

function refreshShowcasePlayback() {
  stopShowcasePlayback();
  if (!showcaseCanPlay()) return;
  state.showcase.timer = window.setInterval(nextShowcaseCard, 4800);
}

function setShowcaseInteraction(interacting) {
  if (state.showcase.interacting === interacting) return;
  state.showcase.interacting = interacting;
  refreshShowcasePlayback();
}

function sampleGradeTotals() {
  return gradeOutcomeTotals({ counts: SAMPLE_PROFILE.grades });
}

function demoCoverage() {
  return {
    sections: DEMO_INSTRUCTORS.reduce((total, instructor) => total + instructor.sections, 0),
    professors: DEMO_INSTRUCTORS.length,
    semesters: distinct(DEMO_INSTRUCTORS.flatMap(instructor => instructor.terms)).length,
    experienceResponses: DEMO_INSTRUCTORS_TOTALS.responseCount,
    experienceRatings: DEMO_INSTRUCTORS_TOTALS.ratings
  };
}

function demoCourseRecord() {
  return state.courses.find(course => normalizedCourseCode(course.course_code) === normalizedCourseCode(DEMO_COURSE_CODE)) || {
    course_code: DEMO_COURSE_CODE,
    titles: ['Creativity, Innovation & Entrepreneurial Mindset'],
    departments: ['Management & Info Systems']
  };
}

function demoProfessorForId(id) {
  return DEMO_INSTRUCTORS.find(instructor => instructor.id === id) || null;
}

function demoProfessorRoute(id, tab = 'experience', scoped = false) {
  return `/demo/professor/${encodeURIComponent(id)}?${scoped ? 'course=' + encodeURIComponent(DEMO_COURSE_CODE) + '&' : ''}tab=${tab}`;
}

function demoCourseRoute(tab = 'experience') {
  return tab === 'gpa' ? `/demo/sample?tab=gpa` : '/demo/sample';
}

function demoSearchResults(query = state.demoSearchQuery) {
  const tokens = queryTokens(query);
  if (!tokens.length) return [];
  const results = [];
  if (state.demoSearchMode === 'courses') {
    const course = demoCourseRecord();
    const searchable = queryTokens([
      course.course_code,
      courseTitle(course),
      ...(course.titles || []),
      ...(courseMetadata(course)?.departments || [])
    ].join(' '));
    if (tokens.every(token => searchable.some(value => value.includes(token)))) {
      results.push({ type: 'course', source: 'demo', course });
    }
    if (state.dataStatus === 'ready') {
      searchResults('courses', query)
        .filter(result => normalizedCourseCode(result.course.course_code) !== normalizedCourseCode(DEMO_COURSE_CODE))
        .slice(0, 8)
        .forEach(result => results.push({ ...result, source: 'real' }));
    }
  } else {
    DEMO_INSTRUCTORS.forEach(professor => {
      const searchable = queryTokens(professor.name);
      if (tokens.every(token => searchable.some(value => value.startsWith(token) || value.includes(token)))) {
        results.push({ type: 'professor', source: 'demo', professor });
      }
    });
    if (state.dataStatus === 'ready') {
      searchResults('professors', query)
        .slice(0, 8)
        .forEach(result => results.push({ ...result, source: 'real' }));
    }
  }
  return results.slice(0, 8);
}

function demoSearchResultText(result) {
  if (result.source === 'demo') {
    return result.type === 'course'
      ? { heading: result.course.course_code, detail: `${courseTitle(result.course)} · Fictional sample course` }
      : { heading: result.professor.name, detail: 'Fictional demo professor' };
  }
  return resultText(result);
}

function renderDemoSearchResults() {
  const input = document.getElementById('demoSearchInput');
  const popup = document.getElementById('demoSearchResults');
  if (!input || !popup) return;
  const submitted = document.getElementById('demoSubmittedResults');
  const results = state.demoSearchResults;
  submitted.hidden = !state.demoSearchSubmitted || !state.demoSearchQuery.trim();
  if (!submitted.hidden) {
    popup.hidden = true;
    popup.replaceChildren();
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-controls');
    submitted.innerHTML = results.map((result, index) => submittedResultCard(demoSearchResultText(result), 'data-demo-result-index', index)).join('') || '<p role="status">No matching profiles.</p>';
    return;
  }
  submitted.replaceChildren();
  state.demoSearchActiveIndex = Math.min(state.demoSearchActiveIndex, results.length - 1);
  if (!state.demoSearchQuery.trim()) {
    popup.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    popup.innerHTML = '';
    return;
  }
  popup.hidden = false;
  input.setAttribute('aria-expanded', 'true');
  if (!results.length) {
    popup.innerHTML = '<div class="no-results" role="status">No matching demo or academic profiles yet.</div>';
    input.removeAttribute('aria-controls');
    return;
  }
  const listId = 'demoSearchOptions';
  input.setAttribute('aria-controls', listId);
  popup.innerHTML = `<ul id="${listId}" class="search-options" role="listbox" aria-label="Demo search suggestions">${results.map((result, index) => {
    const { heading, detail } = demoSearchResultText(result);
    const selected = index === state.demoSearchActiveIndex;
    return `<li role="none"><button type="button" class="search-result${selected ? ' is-active' : ''}" role="option" aria-selected="${String(selected)}" aria-posinset="${index + 1}" data-demo-result-index="${index}"><strong>${escapeHtml(heading)}</strong><span>${escapeHtml(detail)}</span></button></li>`;
  }).join('')}</ul>`;
  popup.querySelectorAll('[data-demo-result-index]').forEach(button => {
    button.addEventListener('click', () => openDemoSearchResult(Number(button.dataset.demoResultIndex)));
  });
}

function openDemoSearchResult(index) {
  const result = state.demoSearchResults[Number(index)];
  if (!result) return;
  const input = document.getElementById('demoSearchInput');
  if (input) {
    input.value = '';
    input.blur();
  }
  state.demoSearchQuery = '';
  state.demoSearchSubmitted = false;
  state.demoSearchResults = [];
  state.demoSearchActiveIndex = -1;
  if (result.source === 'demo') {
    if (result.type === 'course') navigateToHash(demoCourseRoute());
    else navigateToHash(demoProfessorRoute(result.professor.id));
    return;
  }
  if (result.type === 'course') openCourse(result.course.course_code);
  else openProfessor(result.professor.name);
}

function syncDemoSearchMode(mode) {
  state.demoSearchSubmitted = false;
  state.demoSearchMode = mode === 'professors' ? 'professors' : 'courses';
  const input = document.getElementById('demoSearchInput');
  document.querySelectorAll('#demoSearchForm [data-demo-search-mode]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.demoSearchMode === state.demoSearchMode));
  });
  if (input) {
    input.placeholder = state.demoSearchMode === 'courses' ? 'Search the sample course' : 'Search a professor';
    input.setAttribute('aria-label', state.demoSearchMode === 'courses' ? 'Search by Course' : 'Search by Professor');
  }
  state.demoSearchResults = demoSearchResults();
  state.demoSearchActiveIndex = -1;
  renderDemoSearchResults();
}

function mountDemoSearchSurface(isProfessorDemo = false) {
  const surface = document.getElementById('demoSearchSurface');
  const demoMount = document.getElementById('demoSearchMount');
  const professorMount = document.getElementById('demoProfessorSearchMount');
  const mount = isProfessorDemo ? professorMount : demoMount;
  if (!surface || !mount) return;
  mount.appendChild(surface);
  if (professorMount) professorMount.hidden = !isProfessorDemo;
  syncDemoSearchMode(state.demoSearchMode);
}

function sampleExperienceSummary() {
  return scopedDemoExperienceSummary(SAMPLE_PROFILE.experience);
}

function scopedDemoExperienceSummary(baseline, instructor = null) {
  const ratings = Object.fromEntries(EXPERIENCE_RATING_SCALE.map(({ value }) => [value, Number(baseline.ratings[value]) || 0]));
  const baselineCount = Object.values(ratings).reduce((total, count) => total + count, 0);
  const demoEntries = state.demoEntries.filter(entry => isValidTemporaryReview(entry) && (!instructor || entry.instructor === instructor));
  demoEntries.forEach(entry => { ratings[Number(entry.quality)] += 1; });
  const responseCount = baselineCount + demoEntries.length;
  const qualityTotal = Object.entries(ratings).reduce((total, [rating, count]) => total + Number(rating) * count, 0);
  const difficultyTotal = Number(baseline.difficulty) * baselineCount + demoEntries.reduce((total, entry) => total + Number(entry.difficulty), 0);
  const wouldTakeAgainYes = Number(baseline.wouldTakeAgainYes) + demoEntries.filter(entry => entry.again === 'Yes').length;
  return {
    responseCount,
    quality: responseCount ? qualityTotal / responseCount : null,
    difficulty: responseCount ? difficultyTotal / responseCount : null,
    wouldTakeAgain: responseCount ? wouldTakeAgainYes / responseCount * 100 : null,
    ratings
  };
}

function isDemoSampleSurface() {
  const { path } = parseHash();
  return path === 'demo/sample' || path === 'demo/doc-compass';
}

function demoProfessorExperienceSummary(professor) {
  return scopedDemoExperienceSummary(professor.experience, professor.name);
}

function preferredProfessorDisplayName(name, structured = null) {
  return name === 'Doc Compass' ? 'Doc Compass' : formatInstructorName(name, structured);
}

function resetDiscoveryState() {
  discoveryState.active = false;
  discoveryState.mode = null;
  discoveryState.stage = DISCOVERY_STAGE.INTRO;
  discoveryState.query = '';
  discoveryState.results = [];
  discoveryState.visibleResultLimit = 8;
  discoveryState.activeResultIndex = -1;
  discoveryState.professorName = null;
  discoveryState.courseCode = null;
  discoveryState.perspective = null;
  discoveryState.activeTab = 'experience';
  discoveryState.selectedTerm = 'all';
  discoveryState.returnContext = null;
  discoveryState.transitionVersion += 1;
}

function guidedDiscoveryParams(overrides = {}) {
  const source = { ...discoveryState, ...overrides };
  const params = new URLSearchParams();
  params.set('guide', '1');
  if (source.mode) params.set('guideMode', source.mode);
  if (source.stage && source.stage !== DISCOVERY_STAGE.INTRO) params.set('guideStage', source.stage);
  if (source.query) params.set('guideQuery', source.query);
  if (source.perspective) params.set('guidePerspective', source.perspective);
  if (source.professorName) params.set('guideProfessor', source.professorName);
  if (source.courseCode) params.set('guideCourse', source.courseCode);
  if (source.selectedTerm && source.selectedTerm !== 'all') params.set('guideTerm', source.selectedTerm);
  if (source.activeTab) params.set('tab', source.activeTab);
  if (source.returnContext?.professorName) params.set('guideReturnProfessor', source.returnContext.professorName);
  if (source.returnContext?.courseCode) params.set('guideReturnCourse', source.returnContext.courseCode);
  if (source.returnContext?.term) params.set('guideReturnTerm', source.returnContext.term);
  if (source.returnContext?.tab) params.set('guideReturnTab', source.returnContext.tab);
  return params;
}

function guidedDiscoveryRoute(overrides = {}) {
  const query = guidedDiscoveryParams(overrides).toString();
  return `/demo${query ? `?${query}` : ''}`;
}

function buildGuidedCourseRoute({ code, instructor = 'all', term = 'all', tab = discoveryState.activeTab || 'experience', stage = discoveryState.stage || DISCOVERY_STAGE.PROFILE } = {}) {
  const params = new URLSearchParams({
    search: 'courses',
    instructor,
    term,
    tab,
    sort: state.reviewSort || 'newest',
    ...Object.fromEntries(guidedDiscoveryParams({
       stage,
      perspective: 'course',
      courseCode: code,
      activeTab: tab,
      selectedTerm: term
    }))
  });
  return `/course/${encodeURIComponent(code)}?${params.toString()}`;
}

function buildGuidedProfessorRoute({ name, courseCode = '', term = 'all', tab = discoveryState.activeTab || 'experience' } = {}) {
  const params = new URLSearchParams({
    search: 'professors',
    term,
    tab,
    ...Object.fromEntries(guidedDiscoveryParams({
      stage: DISCOVERY_STAGE.PROFILE,
      perspective: 'professor',
      professorName: name,
      courseCode,
      activeTab: tab,
      selectedTerm: term
    }))
  });
  if (courseCode) params.set('course', courseCode);
  return `/professor/${encodeURIComponent(name)}?${params.toString()}`;
}

function getProfessorDiscoveryModel(professor) {
  const name = professor?.name || '';
  const departments = professorDepartmentInfo(professor);
  return {
    sourceName: name,
    displayName: preferredProfessorDisplayName(name),
    departments: departments.displayed,
    departmentSource: departments.source,
    courseCount: professorCourses(name).length,
    teachingRecordCount: professorOfferingRows(name).length,
    semesterCount: professorTerms(name).length,
    courses: professorCourses(name).map(course => ({
      code: course.course_code,
      title: courseTitle(course),
      terms: professorTerms(name, course.course_code),
      recordCount: professorOfferingRows(name, course.course_code).length
    }))
  };
}

function getDiscoveryResults(query = discoveryState.query) {
  if (state.dataStatus !== 'ready') return [];
  return searchResults(discoveryState.mode, query);
}

function discoveryResultMarkup(result, index) {
  const { heading, detail } = resultText(result);
  return `<li role="none"><button type="button" id="discovery-option-${index}" class="search-result discovery-result${index === discoveryState.activeResultIndex ? ' is-active' : ''}" role="option" aria-selected="${String(index === discoveryState.activeResultIndex)}" aria-posinset="${index + 1}" data-discovery-result-index="${index}"><strong>${escapeHtml(heading)}</strong><span>${escapeHtml(detail)}</span></button></li>`;
}

function renderDiscoverySearchSuggestions() {
  const input = document.getElementById('discoverySearchInput');
  const popup = document.getElementById('discoverySearchResults');
  const status = document.getElementById('discoverySearchStatus');
  if (!input || !popup || !status) return;
  input.removeAttribute('aria-activedescendant');
  if (state.dataStatus === 'loading') {
    status.textContent = 'Loading academic records…';
    popup.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    return;
  }
  status.textContent = state.dataStatus === 'error' ? 'Academic records are unavailable.' : '';
  const query = discoveryState.query.trim();
  if (!query || discoveryState.stage !== DISCOVERY_STAGE.SEARCH) {
    input.removeAttribute('aria-controls');
    popup.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    popup.innerHTML = '';
    return;
  }
  const results = discoveryState.results;
  popup.hidden = false;
  input.setAttribute('aria-expanded', 'true');
  if (!results.length) {
    popup.innerHTML = '<div class="no-results" role="status">No matching records. Try another search.</div>';
    input.removeAttribute('aria-controls');
    return;
  }
  const listId = 'discoverySearchOptions';
  input.setAttribute('aria-controls', listId);
  const visibleResults = results.slice(0, discoveryState.visibleResultLimit);
  const moreResults = results.length > visibleResults.length
    ? `<button type="button" class="discovery-show-more" data-discovery-show-more>Show more results (${results.length - visibleResults.length} remaining)</button>`
    : '';
  popup.innerHTML = `<ul id="${listId}" class="search-options" role="listbox" aria-label="Guided search suggestions">${visibleResults.map(discoveryResultMarkup).join('')}</ul>${moreResults}`;
  popup.querySelectorAll('[data-discovery-result-index]').forEach(button => {
    button.addEventListener('click', () => selectDiscoveryResult(Number(button.dataset.discoveryResultIndex)));
  });
  if (discoveryState.activeResultIndex >= 0 && discoveryState.activeResultIndex < visibleResults.length) {
    input.setAttribute('aria-activedescendant', `discovery-option-${discoveryState.activeResultIndex}`);
  } else {
    input.removeAttribute('aria-activedescendant');
  }
}

function submittedResultCard({ heading, detail }, attribute, index) {
  return `<button type="button" class="discovery-record-card" ${attribute}="${index}"><strong>${escapeHtml(heading)}</strong><span>${escapeHtml(detail)}</span><i aria-hidden="true">&rarr;</i></button>`;
}

function renderDiscoveryResults() {
  const list = document.getElementById('discoveryResultsList');
  if (!list) return;
  if (!discoveryState.results.length) {
    list.innerHTML = '<p class="discovery-empty" role="status">No matching records. Try another search.</p>';
    return;
  }
  list.innerHTML = `<div class="discovery-result-options">${discoveryState.results.map((result, index) => {
    return submittedResultCard(resultText(result), 'data-discovery-result-index', index);
  }).join('')}</div>`;
  list.querySelectorAll('[data-discovery-result-index]').forEach(button => {
    button.addEventListener('click', () => selectDiscoveryResult(Number(button.dataset.discoveryResultIndex)));
  });
}

function renderDiscoveryCourseSelection() {
  const professor = state.professors.find(person => person.name === discoveryState.professorName);
  const identity = document.getElementById('discoveryProfessorIdentity');
  const list = document.getElementById('discoveryProfessorCourses');
  if (!professor || !identity || !list) return;
  const model = getProfessorDiscoveryModel(professor);
  const department = model.departments.length ? model.departments.join(' · ') : 'Department unavailable';
  identity.innerHTML = `<strong>${escapeHtml(model.displayName)}</strong><span>${escapeHtml(department)}</span><span>${escapeHtml(PRODUCT_CONFIG.institution)}</span>`;
  list.innerHTML = model.courses.length
    ? model.courses.map(course => `<button type="button" class="discovery-course-option" data-discovery-course="${escapeHtml(course.code)}"><strong>${escapeHtml(course.code)}</strong><span>${escapeHtml(course.title)}</span><small>${course.terms.length ? escapeHtml(course.terms.join(' · ')) : 'Terms unavailable'} · ${course.recordCount} recorded ${course.recordCount === 1 ? 'assignment' : 'assignments'}</small></button>`).join('')
    : '<p class="discovery-empty">No recorded course history is available.</p>';
}

function renderDiscoveryProfileContext() {
  const context = document.getElementById('discoveryProfileContext');
  const contextLabel = document.getElementById('discoveryProfileEyebrow');
  const heading = document.getElementById('discoveryProfileHeading');
  const description = document.getElementById('discoveryProfileDescription');
  const actions = document.getElementById('discoveryProfileActions');
  if (!context || !contextLabel || !heading || !description || !actions) return;
  const course = state.currentCourse || state.courses.find(item => item.course_code === discoveryState.courseCode);
  const professor = state.currentProfessor || state.professors.find(person => person.name === discoveryState.professorName);
  if (discoveryState.stage === DISCOVERY_STAGE.INSTRUCTORS) {
    contextLabel.textContent = 'Course-wide perspective';
    heading.textContent = "Let's look at the bigger picture.";
    description.textContent = course ? `Explore the recorded instructors for ${course.course_code} without losing your place.` : '';
  } else if (discoveryState.perspective === 'professor' && professor) {
    const displayName = preferredProfessorDisplayName(professor.name);
    contextLabel.textContent = 'Professor selected';
    heading.textContent = discoveryState.courseCode ? `Get to know your class with ${displayName}.` : `Found your professor.`;
    const selectedCourse = course || professorCourses(professor.name).find(item => item.course_code === discoveryState.courseCode);
    description.textContent = selectedCourse
      ? `${selectedCourse.course_code} · ${courseMetadata(selectedCourse)?.officialTitle || courseTitle(selectedCourse)} · ${professorDepartmentInfo(professor).displayed.join(' · ') || 'Department unavailable'}`
      : 'Choose a recorded course to see the professor-specific context.';
  } else if (discoveryState.perspective === 'course' && course) {
    contextLabel.textContent = 'Course selected';
    heading.textContent = 'Get to know your class.';
    description.textContent = `${course.course_code} · ${courseTitle(course)}`;
  } else {
    context.hidden = true;
    return;
  }
  actions.innerHTML = '';
  if (discoveryState.perspective === 'professor' && discoveryState.courseCode) {
    actions.innerHTML = '<button type="button" class="discovery-context-action" data-discovery-other-instructors>Curious who else teaches this class?</button>';
  } else if (discoveryState.stage === DISCOVERY_STAGE.INSTRUCTORS && discoveryState.returnContext?.professorName) {
    actions.innerHTML = `<button type="button" class="discovery-context-action" data-discovery-return-professor>Return to ${escapeHtml(preferredProfessorDisplayName(discoveryState.returnContext.professorName))}</button>`;
  } else if (discoveryState.perspective === 'course') {
    actions.innerHTML = '<p class="discovery-context-hint">Choose an instructor below to continue.</p>';
  }
  context.hidden = false;
}

function renderGuidedDiscovery() {
  if (!guidedDiscovery) return;
  guidedDiscovery.hidden = !discoveryState.active;
  if (!discoveryState.active) return;
  const intro = document.getElementById('discoveryIntro');
  const search = document.getElementById('discoverySearch');
  const results = document.getElementById('discoveryResults');
  const selection = document.getElementById('discoveryCourseSelection');
  const profile = document.getElementById('discoveryProfileContext');
  const showSearch = discoveryState.stage !== DISCOVERY_STAGE.INTRO;
  const showResults = [DISCOVERY_STAGE.RESULTS, DISCOVERY_STAGE.COURSE_SELECTION, DISCOVERY_STAGE.PROFILE, DISCOVERY_STAGE.INSTRUCTORS].includes(discoveryState.stage);
  if (intro) intro.hidden = discoveryState.stage !== DISCOVERY_STAGE.INTRO;
  if (search) search.hidden = !showSearch;
  if (results) results.hidden = !showResults;
  if (selection) selection.hidden = discoveryState.stage !== DISCOVERY_STAGE.COURSE_SELECTION;
  if (profile) profile.hidden = ![DISCOVERY_STAGE.PROFILE, DISCOVERY_STAGE.INSTRUCTORS].includes(discoveryState.stage);
  const copy = DISCOVERY_COPY[discoveryState.mode || 'courses'];
  const modeLabel = document.getElementById('discoverySearchMode');
  const heading = document.getElementById('discoverySearchHeading');
  const input = document.getElementById('discoverySearchInput');
  if (modeLabel) modeLabel.textContent = copy.label;
  if (heading) heading.textContent = copy.headline;
  if (input) {
    input.placeholder = copy.placeholder;
    input.setAttribute('aria-label', copy.placeholder);
    input.value = discoveryState.query;
  }
  document.querySelectorAll('#discoverySearchForm [data-discovery-mode]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.discoveryMode === discoveryState.mode));
  });
  renderDiscoverySearchSuggestions();
  renderDiscoveryResults();
  renderDiscoveryCourseSelection();
  renderDiscoveryProfileContext();
}

function revealDiscoverySection(id, { focusSelector = null, scroll = true } = {}) {
  const section = document.getElementById(id);
  if (!section) return;
  const version = ++discoveryRevealVersion;
  discoveryRevealAnimation?.cancel();
  section.hidden = false;
  MotionSystem.nextFrame(() => {
    if (version !== discoveryRevealVersion) return;
    const reduced = MotionSystem.reduced();
    if (!reduced) discoveryRevealAnimation = MotionSystem.animate(section, [
      { opacity: 0.5, transform: 'translateY(14px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ], 'smoothSettle', { duration: 320, fill: 'none' });
    if (scroll) section.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    if (focusSelector) {
      const target = section.querySelector(focusSelector);
      if (target) {
        if (!target.matches('input, button, a[href], select, textarea')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    }
  });
}

function chooseDiscoveryDirection(mode) {
  if (!['courses', 'professors'].includes(mode)) return;
  discoveryState.active = true;
  discoveryState.dataMode = DATA_SCOPE.ACTUAL;
  discoveryState.mode = mode;
  discoveryState.stage = DISCOVERY_STAGE.SEARCH;
  discoveryState.query = '';
  discoveryState.results = [];
  discoveryState.activeResultIndex = -1;
  discoveryState.professorName = null;
  discoveryState.courseCode = null;
  discoveryState.perspective = null;
  discoveryState.selectedTerm = 'all';
  discoveryState.returnContext = null;
  discoveryState.transitionVersion += 1;
  renderGuidedDiscovery();
  navigateToHash(guidedDiscoveryRoute(), false);
  revealDiscoverySection('discoverySearch', { focusSelector: '#discoverySearchInput' });
}

function setDiscoverySearchMode(mode) {
  if (!['courses', 'professors'].includes(mode)) return;
  if (!discoveryState.active || discoveryState.stage === DISCOVERY_STAGE.INTRO) {
    chooseDiscoveryDirection(mode);
    return;
  }
  discoveryState.mode = mode;
  discoveryState.query = '';
  discoveryState.results = [];
  discoveryState.visibleResultLimit = 8;
  discoveryState.activeResultIndex = -1;
  renderGuidedDiscovery();
}

function submitDiscoverySearch(query) {
  const value = String(query || '').trim();
  const status = document.getElementById('discoverySearchStatus');
  if (!value) {
    if (status) status.textContent = 'Enter a search or choose a suggestion.';
    return;
  }
  if (state.dataStatus !== 'ready') {
    if (status) status.textContent = state.dataStatus === 'loading' ? 'Academic records are still loading.' : 'Academic records are unavailable.';
    return;
  }
  if (!['courses', 'professors'].includes(discoveryState.mode)) {
    const selectedMode = document.querySelector('#discoverySearchForm [data-discovery-mode][aria-pressed="true"]')?.dataset.discoveryMode;
    discoveryState.mode = ['courses', 'professors'].includes(selectedMode) ? selectedMode : 'courses';
  }
  discoveryState.query = value;
  discoveryState.results = getDiscoveryResults(value);
  discoveryState.visibleResultLimit = 8;
  discoveryState.activeResultIndex = -1;
  discoveryState.professorName = null;
  discoveryState.courseCode = null;
  discoveryState.perspective = null;
  discoveryState.stage = DISCOVERY_STAGE.RESULTS;
  renderGuidedDiscovery();
  navigateToHash(guidedDiscoveryRoute(), false);
  revealDiscoverySection('discoveryResults', { focusSelector: '#discoveryResultsHeading' });
}

function selectDiscoveryResult(index) {
  const result = discoveryState.results[Number(index)];
  if (!result) return;
  discoveryState.activeResultIndex = Number(index);
  if (result.type === 'course') {
    discoveryState.courseCode = result.course.course_code;
    discoveryState.perspective = 'course';
    discoveryState.activeTab = 'experience';
    openGuidedCourseProfile(result.course.course_code);
    return;
  }
  discoveryState.professorName = result.professor.name;
  discoveryState.courseCode = null;
  discoveryState.perspective = 'professor';
  openGuidedProfessorProfile({ name: result.professor.name, tab: 'experience' });
}

function syncProfessorContextState({ tab = state.professorActiveTab, courseCode = state.professorSelectedCourse, term = state.selectedTerm } = {}) {
  const nextTab = tab === 'gpa' ? 'gpa' : 'experience';
  const nextCourse = String(courseCode || '');
  const nextTerm = nextCourse && term ? String(term) : 'all';
  state.professorActiveTab = nextTab;
  state.professorSelectedCourse = nextCourse;
  state.selectedTerm = nextTerm;
  state.activeTab = nextTab;
  if (discoveryState.active && discoveryState.perspective === 'professor') {
    discoveryState.activeTab = nextTab;
    discoveryState.courseCode = nextCourse || null;
    discoveryState.selectedTerm = nextTerm;
  }
}

function openGuidedCourseProfile(code) {
  const course = state.courses.find(item => item.course_code === code);
  if (!course) return false;
  discoveryState.active = true;
  discoveryState.stage = DISCOVERY_STAGE.PROFILE;
  discoveryState.perspective = 'course';
  discoveryState.courseCode = code;
  discoveryState.activeTab = discoveryState.activeTab === 'gpa' ? 'gpa' : 'experience';
  state.currentCourse = course;
  state.currentProfessor = null;
  state.demoProfessorId = null;
  state.professorSelectedCourse = '';
  state.selectedPopulation = '';
  state.populationExplicit = false;
  state.selectedInstructor = 'all';
  state.selectedTerm = 'all';
  state.activeTab = discoveryState.activeTab;
  state.gpaRange = 'all';
  state.instructorTableView = state.activeTab === 'gpa' ? 'breakdown' : 'overview';
  navigateToHash(buildGuidedCourseRoute({ code, tab: state.activeTab }), false);
  return true;
}

function openGuidedProfessorProfile({ name, courseCode = '', term = 'all', tab = 'experience' } = {}) {
  const professor = state.professors.find(person => person.name === name);
  if (!professor) return false;
  const validCourses = professorCourses(name).map(course => course.course_code);
  if (courseCode && !validCourses.includes(courseCode)) return false;
  discoveryState.active = true;
  discoveryState.stage = DISCOVERY_STAGE.PROFILE;
  discoveryState.perspective = 'professor';
  discoveryState.professorName = name;
  discoveryState.courseCode = courseCode || null;
  discoveryState.activeTab = tab === 'gpa' ? 'gpa' : 'experience';
  discoveryState.selectedTerm = professorTerms(name, courseCode).includes(term) ? term : 'all';
  state.currentProfessor = professor;
  state.currentCourse = null;
  state.demoProfessorId = null;
  state.professorSelectedCourse = courseCode;
  state.professorActiveTab = discoveryState.activeTab;
  state.selectedTerm = discoveryState.selectedTerm;
  state.selectedPopulation = '';
  state.populationExplicit = false;
  syncProfessorContextState({
    tab: discoveryState.activeTab,
    courseCode,
    term: discoveryState.selectedTerm
  });
  navigateToHash(buildGuidedProfessorRoute({ name, courseCode, term: discoveryState.selectedTerm, tab: discoveryState.activeTab }), false);
  return true;
}

function selectDiscoveryProfessorCourse(courseCode) {
  return openGuidedProfessorProfile({
    name: discoveryState.professorName,
    courseCode,
    term: discoveryState.selectedTerm,
    tab: discoveryState.activeTab
  });
}

function exploreOtherInstructors() {
  const code = discoveryState.courseCode;
  if (!code || !discoveryState.professorName) return;
  discoveryState.returnContext = {
    professorName: discoveryState.professorName,
    courseCode: code,
    term: discoveryState.selectedTerm || state.selectedTerm,
    tab: discoveryState.activeTab
  };
  discoveryState.stage = DISCOVERY_STAGE.INSTRUCTORS;
  discoveryState.perspective = 'course';
  discoveryState.activeTab = discoveryState.activeTab === 'gpa' ? 'gpa' : 'experience';
  state.currentCourse = state.courses.find(course => course.course_code === code) || null;
  state.currentProfessor = null;
  state.selectedInstructor = 'all';
  state.selectedTerm = discoveryState.returnContext.term || 'all';
  state.activeTab = discoveryState.activeTab;
  state.selectedPopulation = '';
  state.populationExplicit = false;
  navigateToHash(buildGuidedCourseRoute({ code, instructor: 'all', term: state.selectedTerm, tab: state.activeTab }), false);
}

function returnToGuidedProfessor() {
  const context = discoveryState.returnContext;
  if (!context?.professorName) return;
  openGuidedProfessorProfile({
    name: context.professorName,
    courseCode: context.courseCode,
    term: context.term,
    tab: context.tab
  });
}

function restoreGuidedDiscoveryFromRoute(params, defaults = {}) {
  if (params.get('guide') !== '1') {
    resetDiscoveryState();
    return;
  }
  discoveryState.active = true;
  discoveryState.dataMode = DATA_SCOPE.ACTUAL;
  discoveryState.mode = ['courses', 'professors'].includes(params.get('guideMode')) ? params.get('guideMode') : (defaults.mode || null);
  const requestedStage = params.get('guideStage');
  discoveryState.stage = Object.values(DISCOVERY_STAGE).includes(requestedStage) ? requestedStage : (defaults.stage || (discoveryState.mode ? DISCOVERY_STAGE.SEARCH : DISCOVERY_STAGE.INTRO));
  discoveryState.query = params.get('guideQuery') || '';
  discoveryState.perspective = params.get('guidePerspective') || defaults.perspective || null;
  discoveryState.professorName = params.get('guideProfessor') || defaults.professorName || null;
  discoveryState.courseCode = params.get('guideCourse') || defaults.courseCode || null;
  discoveryState.activeTab = defaults.tab || params.get('tab') || 'experience';
  discoveryState.selectedTerm = params.get('guideTerm') || defaults.term || 'all';
  const returnProfessor = params.get('guideReturnProfessor');
  discoveryState.returnContext = returnProfessor ? {
    professorName: returnProfessor,
    courseCode: params.get('guideReturnCourse') || discoveryState.courseCode,
    term: params.get('guideReturnTerm') || discoveryState.selectedTerm,
    tab: params.get('guideReturnTab') || discoveryState.activeTab
  } : null;
  discoveryState.results = discoveryState.query && state.dataStatus === 'ready' ? getDiscoveryResults(discoveryState.query) : [];
  discoveryState.visibleResultLimit = 8;
  discoveryState.activeResultIndex = -1;
}

function renderSampleExperienceVisuals() {
  const summary = sampleExperienceSummary();
  const ratingBars = renderExperienceRatingBars(summary, { sample: true });
  document.querySelectorAll('#aboutSampleRatingList, #demoSampleRatingList, #showcaseSampleRatingList').forEach(list => {
    list.innerHTML = ratingBars;
    list.setAttribute('aria-label', `Fictional sample teaching quality distribution: ${summary.responseCount} responses`);
  });
  document.querySelectorAll('#aboutExperienceMetricStack, #showcaseExperienceMetricStack').forEach(metricStack => {
    metricStack.innerHTML = renderExperienceMetricStack({
      quality: summary.quality,
      wouldTakeAgain: summary.wouldTakeAgain,
      difficulty: summary.difficulty,
      ariaLabel: 'Fictional sample student experience metrics'
    });
  });
  const difficultyScale = document.getElementById('demoSampleDifficultyScale');
  if (difficultyScale) {
    const difficulty = Number.isFinite(summary.difficulty) ? summary.difficulty : null;
    difficultyScale.innerHTML = Array.from({ length: 5 }, (_, index) => `<span class="${difficulty != null && index < Math.round(difficulty) ? 'is-active' : ''}"></span>`).join('');
    difficultyScale.setAttribute('aria-label', `Fictional sample course difficulty ${difficulty == null ? 'not available' : `${difficulty.toFixed(1)} out of 5`}`);
  }
  document.querySelectorAll('[data-sample-quality]').forEach(node => { node.textContent = summary.quality == null ? 'Unavailable' : summary.quality.toFixed(1); });
  document.querySelectorAll('[data-sample-response-count]').forEach(node => { node.textContent = String(summary.responseCount); });
  document.querySelectorAll('[data-sample-take-again]').forEach(node => { node.textContent = summary.wouldTakeAgain == null ? 'Unavailable' : `${summary.wouldTakeAgain.toFixed(0)}%`; });
  document.querySelectorAll('[data-sample-quality-progress]').forEach(node => {
    const percentage = summary.quality == null ? 0 : summary.quality / 5 * 100;
    node.querySelector('span').style.width = `${percentage}%`;
    node.setAttribute('aria-label', `Teaching Quality ${summary.quality == null ? 'not available' : `${summary.quality.toFixed(1)} out of 5`}`);
  });
  document.querySelectorAll('[data-sample-take-again-progress]').forEach(node => {
    const percentage = summary.wouldTakeAgain == null ? 0 : summary.wouldTakeAgain;
    node.querySelector('span').style.width = `${percentage}%`;
    node.setAttribute('aria-label', `Would Take Again ${summary.wouldTakeAgain == null ? 'not available' : `${summary.wouldTakeAgain.toFixed(0)} percent`}`);
  });
  document.querySelectorAll('[data-sample-difficulty]').forEach(node => { node.textContent = summary.difficulty == null ? 'Unavailable' : summary.difficulty.toFixed(1); });
  renderDemoReviewList();
  const status = document.getElementById('demoReviewStatus');
  if (status) status.textContent = state.reviewStatus || 'Temporary demonstration reviews are local to this visit and visible only for testing.';
}

function renderSampleGradeVisuals() {
  renderSampleExperienceVisuals();
  const { outcomes, graded, gpa } = sampleGradeTotals();
  if (!outcomes || gpa == null) return;
  const aboutRateRow = document.querySelector('#aboutProductViewGpa .showcase-rate-row');
  if (aboutRateRow && !aboutRateRow.querySelector('[data-sample-pass-rate]')) {
    aboutRateRow.insertAdjacentHTML('afterbegin', '<div><span>Pass Rate</span><strong data-sample-pass-rate></strong></div>');
  }
  const summary = GRADE_ORDER.map(grade => {
    const percentage = SAMPLE_PROFILE.grades[grade] / outcomes * 100;
    return `${grade} ${percentage.toFixed(1)} percent`;
  }).join(', ');
  const miniChart = document.getElementById('showcaseMiniGradeChart');
  if (miniChart) {
    miniChart.setAttribute('aria-label', `Fictional sample grade distribution: ${summary}`);
    miniChart.innerHTML = renderGradeRows(SAMPLE_PROFILE.grades, outcomes);
  }
  const aboutChart = document.getElementById('aboutSampleGradeChart');
  if (aboutChart) {
    aboutChart.setAttribute('aria-label', `Illustrative grade distribution: ${summary}`);
    aboutChart.innerHTML = GRADE_ORDER.map(grade => {
      const count = SAMPLE_PROFILE.grades[grade];
      const percentage = count / outcomes * 100;
      const height = `${percentage}%`;
      return `<div class="showcase-grade"><span>${percentage.toFixed(1)}%</span><div class="showcase-grade-track"><i class="showcase-grade-fill grade-${grade.toLowerCase()}" data-bar-height="${height}" style="height:${height}"></i></div><strong>${grade}</strong><small>${count}</small></div>`;
    }).join('');
  }
  const demoChart = document.getElementById('demoSampleGradeChart');
  if (demoChart) {
    demoChart.setAttribute('aria-label', `Sample grade distribution: ${summary}`);
    demoChart.innerHTML = renderGradeRows(SAMPLE_PROFILE.grades, outcomes);
  }
  document.querySelectorAll('[data-sample-gpa]').forEach(node => { node.textContent = gpa.toFixed(2); });
  document.querySelectorAll('[data-sample-graded]').forEach(node => { node.textContent = String(graded); });
  document.querySelectorAll('[data-sample-outcomes]').forEach(node => { node.textContent = String(outcomes); });
  document.querySelectorAll('[data-sample-sections]').forEach(node => {
    node.textContent = String(demoCoverage().sections);
  });
  document.querySelectorAll('[data-sample-professors]').forEach(node => {
    node.textContent = String(demoCoverage().professors);
  });
  document.querySelectorAll('[data-sample-semesters]').forEach(node => {
    node.textContent = String(demoCoverage().semesters);
  });
  document.querySelectorAll('[data-sample-pass-rate]').forEach(node => {
    const passing = SAMPLE_PROFILE.grades.A + SAMPLE_PROFILE.grades.B + SAMPLE_PROFILE.grades.C + SAMPLE_PROFILE.grades.D;
    node.textContent = `${(passing / outcomes * 100).toFixed(1)}%`;
  });
  document.querySelectorAll('[data-sample-a-rate]').forEach(node => {
    node.textContent = `${(SAMPLE_PROFILE.grades.A / outcomes * 100).toFixed(1)}%`;
  });
  document.querySelectorAll('[data-sample-withdrawal-rate]').forEach(node => {
    node.textContent = `${(SAMPLE_PROFILE.grades.W / outcomes * 100).toFixed(1)}%`;
  });
  renderDemoInstructorTable();
}

function renderDemoInstructorTable() {
  const mount = document.getElementById('demoInstructorTableMount');
  if (!mount) return;
  const records = DEMO_INSTRUCTORS.map(instructor => {
    const distribution = { counts: instructor.grades };
    const totals = gradeOutcomeTotals(distribution);
    return { ...instructor, distribution, ...totals, gpa: totals.gpa == null ? null : totals.gpa.toFixed(2) };
  }).sort((left, right) => {
    const leftValue = state.demoInstructorSortKey === 'instructor' ? left.name : Number(left[state.demoInstructorSortKey]);
    const rightValue = state.demoInstructorSortKey === 'instructor' ? right.name : Number(right[state.demoInstructorSortKey]);
    const comparison = typeof leftValue === 'string'
      ? leftValue.localeCompare(rightValue)
      : (leftValue - rightValue);
    return comparison * (state.demoInstructorSortDirection === 'desc' ? -1 : 1);
  });
  const sortButton = (label, key) => `<th scope="col"><button type="button" class="table-sort-button" data-demo-sort="${key}">${label}<span aria-hidden="true">${state.demoInstructorSortKey === key ? (state.demoInstructorSortDirection === 'asc' ? ' ↑' : ' ↓') : ''}</span></button></th>`;
  const coverage = demoCoverage();
  mount.innerHTML = `<section class="instructor-section demo-instructor-section" aria-labelledby="demo-instructor-heading">
    <div class="instructor-section-head"><div><h2 id="demo-instructor-heading" class="section-heading">Instructors</h2><span class="instructor-count">${coverage.professors} fictional instructor${coverage.professors === 1 ? '' : 's'} · ${coverage.sections} sections</span></div></div>
    <div class="table-wrap"><table id="demoInstructorTable" class="grade-breakdown"><thead><tr>
      ${sortButton('Instructor', 'instructor')}${sortButton('GPA', 'gpa')}${GRADE_ORDER.map(grade => `<th scope="col" class="desktop-grade-cell">${grade}</th>`).join('')}
    </tr></thead><tbody>${records.map((record, index) => {
      const expansionKey = `demo|${record.id}`;
      const detailId = `demo-instructor-detail-${index}`;
      const expanded = state.expandedInstructorRows.has(expansionKey);
      const grades = GRADE_ORDER.map(grade => {
        const percentage = record.outcomes ? record.grades[grade] / record.outcomes * 100 : null;
        return `<td class="desktop-grade-cell"><span class="grade-cell">${percentage == null ? 'Unavailable' : `${percentage.toFixed(1)}%`}</span></td>`;
      }).join('');
      const details = GRADE_ORDER.map(grade => `<div><dt>${grade}</dt><dd>${(record.grades[grade] / record.outcomes * 100).toFixed(1)}%</dd></div>`).join('');
      return `<tr class="instructor-row"><td class="mobile-expand-cell"><button type="button" class="instructor-expand" data-expansion-key="${expansionKey}" data-expansion-label="${escapeHtml(record.name)}" aria-expanded="${expanded}" aria-controls="${detailId}" aria-label="${expanded ? 'Hide' : 'Show'} ${escapeHtml(record.name)} grade breakdown"><span aria-hidden="true">›</span></button></td><td class="instructor-name-cell"><a class="instructor-link" href="#demo/professor/${encodeURIComponent(record.id)}?course=${encodeURIComponent(DEMO_COURSE_CODE)}&tab=gpa">${escapeHtml(record.name)}</a></td><td class="numeric-cell instructor-gpa-cell">${record.gpa}</td>${grades}</tr><tr class="mobile-detail-row" id="${detailId}"${expanded ? '' : ' hidden'}><td colspan="9"><dl class="mobile-grade-grid">${details}</dl></td></tr>`;
    }).join('')}</tbody></table></div>
    <p class="gpa-note">Fictional instructor records are isolated from actual profiles and academic data.</p>
  </section>`;
  mount.querySelectorAll('[data-demo-sort]').forEach(button => button.addEventListener('click', () => {
    const key = button.dataset.demoSort;
    if (state.demoInstructorSortKey === key) state.demoInstructorSortDirection = state.demoInstructorSortDirection === 'asc' ? 'desc' : 'asc';
    else { state.demoInstructorSortKey = key; state.demoInstructorSortDirection = key === 'instructor' ? 'asc' : 'desc'; }
    renderDemoInstructorTable();
    mount.querySelector(`[data-demo-sort="${key}"]`)?.focus();
  }));
}

function restoreActualProfessorSurface() {
  mountDemoSearchSurface(false);
  const demoProfessorSearchMount = document.getElementById('demoProfessorSearchMount');
  if (demoProfessorSearchMount) demoProfessorSearchMount.hidden = true;
  const demoPickerHost = document.getElementById('demoProfessorCoursePickerHost');
  if (demoPickerHost) {
    demoPickerHost.hidden = true;
    demoPickerHost.replaceChildren();
  }
  const pickerHost = document.getElementById('professorCoursePickerHost');
  const pickerAnchor = document.getElementById('professorCoursePickerAnchor');
  if (pickerHost && pickerAnchor && pickerHost.parentElement !== pickerAnchor) pickerAnchor.appendChild(pickerHost);
  if (pickerHost) pickerHost.hidden = false;
  const navigatorButton = document.getElementById('professorNavigatorButton');
  const pinButton = document.getElementById('professorPinButton');
  const dataDetails = document.getElementById('professorDataDetails');
  if (navigatorButton) navigatorButton.hidden = false;
  if (pinButton) pinButton.hidden = false;
  if (dataDetails) dataDetails.hidden = false;
  const institution = document.querySelector('#professorPage .professor-institution');
  if (institution) institution.textContent = PRODUCT_CONFIG.institution;
  const disclosure = document.querySelector('#professorPage .professor-disclosure');
  if (disclosure) disclosure.textContent = 'Historical source records only · not a current or future teaching assignment.';
}

function renderProfessorScope(selectedCourse) {
  const contextCode = document.getElementById('professorSelectedCourseCode');
  const contextTitle = document.getElementById('professorSelectedCourseTitle');
  const contextTerms = document.getElementById('professorSelectedCourseTerms');
  const contextDepartment = document.getElementById('professorSelectedCourseDepartment');
  const context = contextCode.closest('.professor-course-context');
  context.classList.toggle('is-course-scoped', Boolean(selectedCourse));
  document.getElementById('professorScopeDescription').textContent = selectedCourse ? 'Course-specific information' : 'Professor-wide information';
  document.getElementById('professorScopeReset').hidden = !selectedCourse;
  const instructorsLink = document.getElementById('professorAllInstructors');
  instructorsLink.hidden = !selectedCourse;
  if (selectedCourse) {
    instructorsLink.href = state.demoProfessorId ? demoCourseRoute(state.professorActiveTab) : courseRoute(selectedCourse.course_code, 'all', state.selectedTerm, state.professorActiveTab);
    const titles = courseTitles(selectedCourse);
    const selectedCourseDepartments = courseMetadata(selectedCourse)?.departments || [];
    contextCode.textContent = selectedCourse.course_code;
    contextTitle.hidden = false;
    contextTitle.textContent = courseMetadata(selectedCourse)?.officialTitle || courseTitle(selectedCourse);
    contextTitle.title = titles.length > 1 ? `Source-listed titles: ${titles.join(' · ')}` : contextTitle.textContent;
    contextDepartment.hidden = !selectedCourseDepartments.length;
    contextDepartment.textContent = selectedCourseDepartments.length
      ? `Department: ${selectedCourseDepartments.join(' · ')}`
      : '';
  } else {
    instructorsLink.removeAttribute('href');
    contextCode.textContent = 'All Courses';
    contextTitle.hidden = true;
    contextTitle.textContent = '';
    contextTitle.title = '';
    contextDepartment.hidden = true;
    contextDepartment.textContent = '';
  }
  contextTerms.hidden = true;
  contextTerms.textContent = '';
}

function renderDemoProfessorPage(focusHeading = false) {
  const professor = demoProfessorForId(state.demoProfessorId);
  if (!professor) return invalidRoute();
  mountDemoSearchSurface(true);
  const course = demoCourseRecord();
  const outcomes = GRADE_ORDER.reduce((total, grade) => total + professor.grades[grade], 0);
  const passing = professor.grades.A + professor.grades.B + professor.grades.C + professor.grades.D;
  const distribution = { counts: professor.grades, covered_terms: professor.terms, confirmed_distinct_section_count: professor.sections, section_count_source: 'fictional demonstration fixture', pass_rate: passing / outcomes * 100, pass_rate_definition: 'A-D outcomes / all reported outcomes', pass_rate_numerator: passing, pass_rate_denominator: outcomes };
  const totals = gradeOutcomeTotals(distribution);
  const name = document.getElementById('professorName');
  const department = document.getElementById('professorDepartment');
  const teachingDepartments = document.getElementById('professorTeachingDepartments');
  const institution = document.querySelector('#professorPage .professor-institution');
  const actualPickerHost = document.getElementById('professorCoursePickerHost');
  const pickerAnchor = document.getElementById('professorCoursePickerAnchor');
  const pickerHost = document.getElementById('demoProfessorCoursePickerHost');
  const gpaPanel = document.getElementById('professor-panel-gpa');
  const experiencePanel = document.getElementById('professor-panel-experience');
  const gpaTab = document.getElementById('professor-tab-gpa');
  const experienceTab = document.getElementById('professor-tab-experience');
  name.textContent = professor.name;
  renderProfessorScope(state.demoCourseSelected ? course : null);
  if (actualPickerHost && pickerAnchor && actualPickerHost.parentElement !== pickerAnchor) pickerAnchor.appendChild(actualPickerHost);
  if (actualPickerHost) actualPickerHost.hidden = true;
  if (pickerHost) pickerHost.hidden = false;
  department.hidden = false;
  department.textContent = 'Management & Information Systems';
  teachingDepartments.hidden = false;
  teachingDepartments.textContent = 'Fictional demonstration instructor';
  institution.textContent = 'MyClassNavigator demonstration';
  document.getElementById('professorNavigatorButton').hidden = true;
  document.getElementById('professorPinButton').hidden = true;
  document.getElementById('professorDataDetails').hidden = true;
  if (pickerHost) pickerHost.innerHTML = `<section class="professor-course-picker" aria-labelledby="demo-professor-course-picker-title"><div class="professor-course-picker-head"><h2 id="demo-professor-course-picker-title" class="section-heading">Courses Taught</h2><span class="professor-course-count">1 fictional course</span></div><div class="professor-course-list" role="group" aria-label="Courses Taught"><a class="professor-course-chip" aria-current="${!state.demoCourseSelected}" href="${demoProfessorRoute(professor.id, state.professorActiveTab)}">All Courses</a><a class="professor-course-chip" aria-current="${state.demoCourseSelected}" href="${demoProfessorRoute(professor.id, state.professorActiveTab, true)}"><strong>${escapeHtml(course.course_code)}</strong><span>${escapeHtml(courseMetadata(course)?.officialTitle || courseTitle(course))}</span></a></div></section>`;
  document.getElementById('professor-dashboard-title').textContent = state.demoCourseSelected ? 'Course-Specific Evidence' : 'Professor-wide evidence';
  gpaPanel.innerHTML = `<div class="gpa-grid">${renderGpaSummary({ course, distribution, gpa: totals.gpa, graded: totals.graded, rows: [], instructorCount: 1, termCount: professor.terms.length, scope: 'professor' })}${renderDistributionCard({ title: 'Grade Distribution', distribution, outcomes: totals.outcomes, notes: ['Fictional demonstration outcomes only.'] })}</div><section class="instructor-section"><h2 class="section-heading">Course records</h2>${state.demoCourseSelected ? professor.terms.map(term => `<details><summary>${escapeHtml(term)} &middot; ${escapeHtml(course.course_code)}</summary><p>Semester GPA and grade distribution: Unavailable.</p></details>`).join('') : `<a class="instructor-link" href="${demoProfessorRoute(professor.id, 'gpa', true)}">${escapeHtml(course.course_code)}</a> &middot; GPA ${totals.gpa.toFixed(2)} &middot; ${outcomes} outcomes`}</section><p class="gpa-note">Fictional instructor records are isolated from actual academic profiles.</p>`;
  experiencePanel.innerHTML = `<div class="experience-summary">${renderExperienceSummary(demoProfessorExperienceSummary(professor))}</div><p class="gpa-note">Fictional demonstration experience for ${escapeHtml(professor.name)} only.</p>`;
  const reviews = state.demoEntries.filter(entry => entry.instructor === professor.name);
  experiencePanel.insertAdjacentHTML('beforeend', `<div class="review-section-head"><h3 class="card-title">Student Reviews</h3>${reviewEntryAction("demoProfessorShareExperienceButton", true)}</div>`);
  if (reviews.length) experiencePanel.insertAdjacentHTML('beforeend', renderTemporaryReviewList(reviews));
  document.querySelectorAll('.professor-tabs [role="tab"]').forEach(tab => {
    const active = tab === (state.professorActiveTab === 'gpa' ? gpaTab : experienceTab);
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
  });
  gpaPanel.hidden = state.professorActiveTab !== 'gpa';
  experiencePanel.hidden = state.professorActiveTab !== 'experience';
  syncTabSlider(document.querySelector('.professor-tabs'));
  gpaPanel.querySelector('.gpa-summary > .gpa-note')?.replaceChildren(document.createTextNode('Fictional demonstration coverage only.'));
  document.querySelector('#professorPage .professor-disclosure').textContent = 'Fictional demonstration profile · not an actual instructor or academic record.';
  if (focusHeading) setPage('professor', '#professorName');
  else setPage('professor');
}

function renderHomeShowcase() {
  if (!homeShowcase) return;
  renderSampleGradeVisuals();
  const navigatorCard = homeShowcase.querySelector('[data-showcase-card="navigator"]');
  if (navigatorCard) navigatorCard.hidden = !FEATURE_CONFIG.myNavigator;
  applyShowcasePosition(false);
  scheduleHomeShowcaseContainment({ allowShrink: true });
  refreshShowcasePlayback();
}

function setupHomeShowcase() {
  if (!homeShowcase || !showcaseTrack) return;
  state.showcase.visible = true;
  showcasePause?.addEventListener('click', () => {
    state.showcase.paused = !state.showcase.paused;
    updateShowcasePauseControl();
    refreshShowcasePlayback();
  });
  homeShowcase.querySelectorAll('[data-showcase-direction]').forEach(button => {
    button.addEventListener('click', () => moveShowcaseCard(Number(button.dataset.showcaseDirection)));
  });
  homeShowcase.querySelectorAll('[data-showcase-dot]').forEach(button => {
    button.addEventListener('click', () => selectShowcaseCard(button.dataset.showcaseDot));
  });
  showcaseTrack.addEventListener('transitionend', event => {
    if (event.target.matches('[data-showcase-card]') && event.propertyName === 'transform') {
      syncHomeShowcaseContainment({ allowShrink: true });
    }
  });
  homeShowcase.addEventListener('mouseenter', () => setShowcaseInteraction(true));
  homeShowcase.addEventListener('mouseleave', () => setShowcaseInteraction(false));
  homeShowcase.addEventListener('pointerdown', () => setShowcaseInteraction(true));
  homeShowcase.addEventListener('pointercancel', () => {
    if (!homeShowcase.matches(':hover') && !homeShowcase.contains(document.activeElement)) setShowcaseInteraction(false);
  });
  homeShowcase.addEventListener('focusin', () => setShowcaseInteraction(true));
  homeShowcase.addEventListener('focusout', event => {
    if (!homeShowcase.contains(event.relatedTarget) && !homeShowcase.matches(':hover')) setShowcaseInteraction(false);
  });
  if ('IntersectionObserver' in window) {
    state.showcase.observer = new IntersectionObserver(entries => {
      state.showcase.visible = Boolean(entries[0]?.isIntersecting);
      refreshShowcasePlayback();
    }, { threshold: .2 });
    state.showcase.observer.observe(homeShowcase);
  }
  document.addEventListener('visibilitychange', refreshShowcasePlayback);
  const reducedMotionQuery = window.matchMedia?.(APPEARANCE_CONFIG.reducedMotionMedia);
  reducedMotionQuery?.addEventListener?.('change', () => {
    applyShowcasePosition(false);
    refreshShowcasePlayback();
  });
  window.addEventListener('resize', () => scheduleHomeShowcaseContainment({ allowShrink: true }), { passive: true });
  applyShowcasePosition(false);
  scheduleHomeShowcaseContainment({ allowShrink: true });
  refreshShowcasePlayback();
}

function setupHelpfulDemo() {
  const button = document.getElementById('demoHelpfulButton');
  const count = document.getElementById('demoHelpfulCount');
  const status = document.getElementById('demoHelpfulStatus');
  if (!button || !count || !status) return;
  const icon = button.querySelector('span[aria-hidden="true"]');
  const burstDirections = [[-18, -16], [0, -23], [18, -16], [-22, 2], [22, 2], [0, 20]];
  button.addEventListener('click', () => {
    const helpful = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(helpful));
    button.setAttribute('aria-label', helpful
      ? 'Remove helpful reaction from this fictional review'
      : 'Mark this fictional review helpful in the temporary demo');
    count.textContent = helpful ? '1' : '0';
    if (icon) icon.textContent = helpful ? '♥' : '♡';
    status.textContent = helpful
      ? 'Temporary helpful reaction added. It is not saved or included in any calculation.'
      : 'Temporary helpful reaction removed.';
    MotionSystem.animate(button, [
      { transform: 'scale(.94)' },
      { transform: 'scale(1.04)', offset: .62 },
      { transform: 'scale(1)' }
    ], helpful ? 'springPop' : 'smoothSettle');
    if (!helpful) return;
    button.querySelectorAll('.helpful-burst i').forEach((particle, index) => {
      const [x, y] = burstDirections[index] || [0, -18];
      MotionSystem.animate(particle, [
        { transform: 'translate(0, 0) scale(.35)', opacity: 0 },
        { opacity: 1, offset: .22 },
        { transform: `translate(${x}px, ${y}px) scale(1)`, opacity: 0 }
      ], 'helpfulBurst', { delay: index * 14 });
    });
  });
}

function setupTemporaryReviewHelpful() {
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-review-helpful]');
    if (!button) return;
    const entry = [...state.localEntries, ...state.demoEntries].find(item => item.id === button.dataset.reviewHelpful);
    if (!entry) return;
    entry.helpfulByVisitor = !entry.helpfulByVisitor;
    entry.helpful = Math.max(0, Number(entry.helpful) || 0) + (entry.helpfulByVisitor ? 1 : -1);
    if (state.demoEntries.includes(entry)) {
      renderSampleExperienceVisuals();
      if (state.demoProfessorId) renderDemoProfessorPage(false);
    }
    else if (state.currentProfessor) renderProfessorDashboard();
    else if (state.currentCourse) renderCoursePage(false, true);
  });
}

function setupDemoReviewControls() {
  document.addEventListener('click', event => {
    const share = event.target.closest('[data-review-open]');
    if (share) {
      openReviewDialog({ currentTarget: share });
      return;
    }
    const reset = event.target.closest('#demoResetReviewsButton');
    if (reset) {
      state.demoEntries = [];
      state.reviewEditingId = null;
      state.reviewStatus = 'Temporary demonstration reviews reset for this visit. No academic records changed.';
      renderSampleExperienceVisuals();
      reset.focus();
      return;
    }
    const edit = event.target.closest('[data-demo-review-edit]');
    if (edit) {
      const entry = state.demoEntries.find(item => item.id === edit.dataset.demoReviewEdit);
      if (entry) openReviewDialog({ currentTarget: edit }, entry);
      return;
    }
    const withdraw = event.target.closest('[data-demo-review-withdraw]');
    if (withdraw) {
      const index = state.demoEntries.findIndex(item => item.id === withdraw.dataset.demoReviewWithdraw);
      if (index < 0) return;
      state.demoEntries.splice(index, 1);
      state.reviewStatus = 'Temporary demonstration review withdrawn for this visit. No academic records changed.';
      renderSampleExperienceVisuals();
      if (state.demoProfessorId) renderDemoProfessorPage(false);
      document.querySelector(state.demoProfessorId ? '#professorName' : '#demoShareExperienceButton')?.focus();
    }
  });
}

const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
})[character]);

function formatNaturalDate(value) {
  const source = String(value ?? '');
  return source.replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, (match, year, month, day) => {
    const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
    if (Number.isNaN(date.getTime()) || date.getUTCFullYear() !== Number(year)
      || date.getUTCMonth() !== Number(month) - 1 || date.getUTCDate() !== Number(day)) return match;
    return `${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][Number(month) - 1]} ${Number(day)}, ${year}`;
  });
}

function renderDataDetailsFields(fields, interpretation = []) {
  const renderFields = values => values
    .filter(([, value]) => value !== null && value !== undefined && String(value).trim())
    .map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(formatNaturalDate(value))}</dd></div>`)
    .join('');
  const primaryFields = renderFields(fields);
  const interpretationFields = renderFields([
    ['Collection', DATA_SOURCE_CONFIG.collection],
    ['Independence', DATA_SOURCE_CONFIG.independence],
    ...interpretation
  ]);
  return `<dl class="data-details-fields">${primaryFields}</dl>${interpretationFields
    ? `<details class="data-details-methodology"><summary>Data methodology</summary><dl class="data-details-fields data-details-methodology-fields">${interpretationFields}</dl></details>`
    : ''}`;
}

const normalizedText = value => String(value ?? '').toLocaleLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const queryTokens = value => normalizedText(value).split(/\s+/).filter(Boolean);
const normalizedCode = value => String(value ?? '').toLocaleLowerCase().replace(/[^a-z0-9]+/g, '');
const normalizedCourseCode = value => normalizedCode(value).toUpperCase();
const courseTitles = course => distinct(
  (Array.isArray(course.titles) ? course.titles : [])
    .filter(title => typeof title === 'string' && title.trim())
);
const courseTitle = course => {
  const titles = courseTitles(course);
  return titles.length === 1 ? titles[0] : titles.length ? 'Multiple source-listed titles' : course.course_code;
};
const distinct = values => [...new Set(values)];

const PROFESSOR_SEARCH_ALIAS_INDEX = new Map();
PROFESSOR_SEARCH_ALIASES.forEach((sourceName, alias) => {
  const aliases = PROFESSOR_SEARCH_ALIAS_INDEX.get(sourceName) || [];
  aliases.push(alias);
  PROFESSOR_SEARCH_ALIAS_INDEX.set(sourceName, aliases);
});

function appendIndexValue(index, key, value) {
  if (!key) return;
  const values = index.get(key) || [];
  values.push(value);
  index.set(key, values);
}

function isValidVerifiedGradeDistribution(distribution) {
  return distribution?.verification_status === 'verified' &&
    Object.prototype.hasOwnProperty.call(GRADE_POPULATIONS, distribution.population_scope) &&
    typeof distribution.distribution_id === 'string' && Boolean(distribution.distribution_id.trim()) &&
    typeof distribution.source === 'string' && Boolean(distribution.source.trim()) &&
    typeof distribution.source_as_of === 'string' && Boolean(distribution.source_as_of.trim()) &&
    distribution.counts && typeof distribution.counts === 'object';
}

function buildAcademicIndexes({ courses = [], offerings = [], catalogRecords = [], gradeDistributions = [], professors = [] } = {}) {
  const indexes = {
    coursesByCode: new Map(),
    catalogByCode: new Map(),
    offeringsByCourse: new Map(),
    offeringsByInstructor: new Map(),
    gradesByCourse: new Map(),
    professorsByName: new Map(),
    coursesByProfessor: new Map(),
    searchCourses: [],
    searchProfessors: [],
    searchCourseByCode: new Map(),
    searchProfessorByName: new Map(),
    searchCoursePrefixes: new Map(),
    searchCourseSubstrings: new Map(),
    searchCourseCodePrefixes: new Map(),
    searchProfessorPrefixes: new Map(),
    searchProfessorSubstrings: new Map(),
    gradeWarnings: []
  };

  catalogRecords.forEach(record => {
    const code = normalizedCourseCode(record?.courseCode || record?.course_code);
    if (code && !indexes.catalogByCode.has(code)) indexes.catalogByCode.set(code, record);
  });
  courses.forEach(course => {
    const code = normalizedCourseCode(course?.course_code);
    if (code && !indexes.coursesByCode.has(code)) indexes.coursesByCode.set(code, course);
  });
  offerings.forEach(row => {
    const courseCode = normalizedCourseCode(row?.course_code);
    const name = instructorName(row);
    appendIndexValue(indexes.offeringsByCourse, courseCode, row);
    appendIndexValue(indexes.offeringsByInstructor, name, row);
  });
  const gradeRecordsByCourse = new Map();
  gradeDistributions.forEach(distribution => {
    if (!isValidVerifiedGradeDistribution(distribution)) return;
    const courseCode = normalizedCourseCode(distribution.course_code);
    if (!courseCode) return;
    appendIndexValue(gradeRecordsByCourse, courseCode, distribution);
  });
  gradeRecordsByCourse.forEach((records, courseCode) => {
    const byId = new Map();
    const conflicts = new Set();
    records.forEach(distribution => {
      const previous = byId.get(distribution.distribution_id);
      if (!previous) byId.set(distribution.distribution_id, distribution);
      else if (JSON.stringify(previous) !== JSON.stringify(distribution)) conflicts.add(distribution.distribution_id);
    });
    if (conflicts.size) {
      indexes.gradeWarnings.push(`Conflicting duplicate grade distribution IDs were excluded: ${[...conflicts].join(', ')}`);
    }
    indexes.gradesByCourse.set(courseCode, [...byId.entries()]
      .filter(([id]) => !conflicts.has(id))
      .map(([, distribution]) => distribution));
  });
  professors.forEach(professor => indexes.professorsByName.set(professor.name, professor));

  courses.forEach(course => {
    const code = normalizedCourseCode(course.course_code);
    const catalog = indexes.catalogByCode.get(code);
    const rows = indexes.offeringsByCourse.get(code) || [];
    const historicalTitles = distinct(rows
      .map(row => typeof row?.title === 'string' ? row.title.trim() : '')
      .filter(Boolean));
    const titles = distinct([
      ...courseTitles(course),
      ...historicalTitles,
      firstNonEmptyValue([catalog?.officialTitle, catalog?.title, catalog?.sourceTitle])
    ].filter(Boolean));
    const departments = distinct([
      ...(Array.isArray(course.departments) ? course.departments : []),
      ...rows.map(recordDepartment)
    ].map(normalizeDepartment).filter(Boolean));
    const titleWords = queryTokens(titles.join(' '));
    const codeWords = queryTokens(course.course_code);
    const departmentWords = queryTokens(departments.join(' '));
    const entry = {
      type: 'course',
      course,
      code: normalizedCode(course.course_code),
      titles,
      titleWords,
      tokens: distinct([...codeWords, ...titleWords, ...departmentWords])
    };
    indexes.searchCourses.push(entry);
    indexes.searchCourseByCode.set(code, entry);
  });
  professors.forEach(professor => {
    const rows = indexes.offeringsByInstructor.get(professor.name) || [];
    const aliases = PROFESSOR_SEARCH_ALIAS_INDEX.get(professor.name) || [];
    const departments = getTeachingDepartments(rows);
    const sourceTokens = queryTokens(professor.name);
    const displayTokens = queryTokens(formatInstructorName(professor.name, professor));
    const aliasTokens = queryTokens(aliases.join(' '));
    const departmentTokens = queryTokens(departments.join(' '));
    indexes.searchProfessors.push({
      type: 'professor',
      professor,
      sourceTokens,
      displayTokens,
      aliases,
      tokens: distinct([...sourceTokens, ...displayTokens, ...aliasTokens, ...departmentTokens])
    });
    indexes.searchProfessorByName.set(professor.name, indexes.searchProfessors[indexes.searchProfessors.length - 1]);
    const coursesForProfessor = distinct(rows.map(row => normalizedCourseCode(row.course_code)))
      .map(code => indexes.coursesByCode.get(code))
      .filter(Boolean)
      .sort((left, right) => left.course_code.localeCompare(right.course_code));
    indexes.coursesByProfessor.set(professor.name, coursesForProfessor);
  });
  const addSearchVariant = (index, token, entry, substrings = false) => {
    if (!token) return;
    for (let end = 1; end <= token.length; end += 1) {
      appendIndexValue(index, token.slice(0, end), entry);
    }
    if (!substrings) return;
    for (let start = 0; start < token.length; start += 1) {
      for (let end = start + 1; end <= token.length; end += 1) {
        appendIndexValue(index, token.slice(start, end), entry);
      }
    }
  };
  const dedupeIndexValues = index => index.forEach((values, key) => index.set(key, [...new Set(values)]));
  indexes.searchCourses.forEach(entry => {
    entry.tokens.forEach(token => addSearchVariant(indexes.searchCoursePrefixes, token, entry));
    entry.tokens.forEach(token => addSearchVariant(indexes.searchCourseSubstrings, token, entry, true));
    addSearchVariant(indexes.searchCourseCodePrefixes, entry.code, entry);
  });
  indexes.searchProfessors.forEach(entry => {
    entry.tokens.forEach(token => addSearchVariant(indexes.searchProfessorPrefixes, token, entry));
    entry.tokens.forEach(token => addSearchVariant(indexes.searchProfessorSubstrings, token, entry, true));
  });
  [indexes.searchCoursePrefixes, indexes.searchCourseSubstrings, indexes.searchCourseCodePrefixes,
    indexes.searchProfessorPrefixes, indexes.searchProfessorSubstrings].forEach(dedupeIndexValues);
  return indexes;
}

function mergeCatalogCourses(historicalCourses, catalogRecords) {
  const merged = Array.isArray(historicalCourses) ? [...historicalCourses] : [];
  const historicalKeys = new Set(merged.map(course => normalizedCourseCode(course?.course_code)));
  (Array.isArray(catalogRecords) ? catalogRecords : []).forEach(record => {
    const code = String(record?.courseCode || record?.course_code || '').trim();
    const key = normalizedCourseCode(code);
    if (!key || historicalKeys.has(key)) return;
    const title = firstNonEmptyValue([record?.officialTitle, record?.title, record?.sourceTitle]);
    merged.push({
      course_code: code,
      titles: title ? [title] : [],
      departments: [],
      terms: [],
      instructor_names: [],
      source_record_count: 0,
      catalog_only: true
    });
    historicalKeys.add(key);
  });
  return merged.sort((left, right) => String(left.course_code).localeCompare(String(right.course_code)));
}

loadNavigatorState();
loadRecentViewState();

function decodePart(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function instructorName(row) {
  return typeof row?.instructor_name === 'string' ? row.instructor_name.trim() : '';
}

function recordDepartment(record) {
  return normalizeDepartment(firstNonEmptyValue([
    record?.course_department,
    record?.department,
    record?.DEPARTMENT
  ]));
}

function getTeachingDepartments(records = []) {
  return distinct(records
    .map(recordDepartment)
    .filter(Boolean))
    .sort((left, right) => left.localeCompare(right));
}

function formatInstructorName(value, structured = null) {
  const first = firstNonEmptyValue([
    structured?.first_name,
    structured?.given_name,
    structured?.firstName
  ]);
  const middle = firstNonEmptyValue([
    structured?.middle_name,
    structured?.middleName
  ]);
  const last = firstNonEmptyValue([
    structured?.last_name,
    structured?.family_name,
    structured?.lastName
  ]);
  const suffix = firstNonEmptyValue([structured?.suffix]);
  if (first && last) return [first, middle, last, suffix].filter(Boolean).join(' ');

  const source = String(value ?? '').trim();
  if (!source || source === UNLISTED_INSTRUCTOR) return source;
  const parts = source.split(',').map(part => part.trim()).filter(Boolean);
  if (parts.length === 2) return `${parts[1]} ${parts[0]}`;
  if (parts.length === 3 && /^(jr|sr|ii|iii|iv|v|vi|esq|phd)\.?$/i.test(parts[2])) {
    return `${parts[1]} ${parts[0]}, ${parts[2]}`;
  }
  return source;
}

function professorOfferingRows(name, courseCode = '') {
  const rows = state.indexes?.offeringsByInstructor?.get(name) ||
    state.offerings.filter(row => instructorName(row) === name);
  if (!courseCode) return rows;
  const normalized = normalizedCourseCode(courseCode);
  return rows.filter(row => normalizedCourseCode(row.course_code) === normalized);
}

function professorTerms(name, courseCode = '') {
  return distinct(professorOfferingRows(name, courseCode).map(row => row.term).filter(Boolean));
}

function professorPopulationScopes(name, courseCode = '') {
  const distributions = courseCode
    ? verifiedGradeDistributions(courseCode)
    : professorCourses(name).flatMap(course => verifiedGradeDistributions(course.course_code));
  return distinct(distributions
    .filter(distribution => distribution.instructor_name === name)
    .map(distribution => distribution.population_scope));
}

function explicitProfessorDepartments(professor) {
  const values = [
    professor?.department,
    professor?.instructor_department,
    professor?.instructorDepartment,
    professor?.official_department
  ].flatMap(value => Array.isArray(value) ? value : [value]);
  return distinct(values
    .filter(value => typeof value === 'string' && value.trim())
    .map(normalizeDepartment)
    .filter(Boolean));
}

function teachingDepartmentsFor(name, courseCode = '') {
  return getTeachingDepartments(professorOfferingRows(name, courseCode));
}

function professorDepartmentInfo(professor) {
  const official = explicitProfessorDepartments(professor);
  const teaching = teachingDepartmentsFor(professor?.name || '');
  return {
    official,
    teaching,
    displayed: official.length ? official : teaching,
    source: official.length ? 'official' : teaching.length ? 'teaching' : 'unavailable'
  };
}

function titleTokens(course) {
  return queryTokens([...(course.titles || []), courseTitle(course)].filter(Boolean).join(' '));
}

function aliasesFor(name) {
  return PROFESSOR_SEARCH_ALIAS_INDEX.get(name) || [];
}

function legacyProfessorDepartmentTokens(professor) {
  const departmentTokens = queryTokens(professorDepartmentInfo(professor).displayed.join(' '));
  return departmentTokens;
}

function professorQueryScore(professor, tokens) {
  const entry = state.indexes?.searchProfessorByName?.get(professor.name);
  const sourceTokens = entry?.sourceTokens || queryTokens(professor.name);
  const displayTokens = entry?.displayTokens || queryTokens(formatInstructorName(professor.name, professor));
  const aliasTokens = entry?.aliases?.flatMap(queryTokens) || aliasesFor(professor.name).flatMap(queryTokens);
  const indexedDepartmentTokens = entry
    ? entry.tokens.filter(token => !sourceTokens.includes(token) && !displayTokens.includes(token) && !aliasTokens.includes(token))
    : legacyProfessorDepartmentTokens(professor);
  const allTokens = entry?.tokens || [...sourceTokens, ...displayTokens, ...aliasTokens, ...indexedDepartmentTokens];
  if (!tokens.every(token => allTokens.some(value => value.startsWith(token))) &&
      !tokens.every(token => allTokens.some(value => value.includes(token)))) return null;

  const normalizedQuery = normalizedText(tokens.join(' '));
  const sourceExact = normalizedText(professor.name) === normalizedQuery;
  const displayExact = normalizedText(formatInstructorName(professor.name, professor)) === normalizedQuery;
  const aliasExact = aliasesFor(professor.name).some(alias => normalizedText(alias) === normalizedQuery);
  if (sourceExact || displayExact || aliasExact) return 0;
  if (tokens.every(token => sourceTokens.some(value => value.startsWith(token)))) return 1;
  if (tokens.every(token => allTokens.some(value => value.startsWith(token)))) return 2;
  return 5;
}

function courseQueryScore(course, query, tokens) {
  const entry = state.indexes?.searchCourseByCode?.get(normalizedCourseCode(course.course_code));
  const code = entry?.code || normalizedCode(course.course_code);
  const queryCode = normalizedCode(query);
  const titleWords = entry?.titleWords || titleTokens(course);
  const searchableWords = entry?.tokens || [...queryTokens(course.course_code), ...titleWords, ...queryTokens((courseMetadata(course)?.departments || []).join(' '))];
  if (queryCode && code === queryCode) return 0;
  if (queryCode && code.startsWith(queryCode)) return 1;
  const prefixMatch = tokens.every(token => searchableWords.some(word => word.startsWith(token)));
  const substringMatch = tokens.every(token => searchableWords.some(word => word.includes(token)));
  if (!prefixMatch && !substringMatch) return null;
  const normalizedQuery = normalizedText(query);
  if ((entry?.titles || [...(course.titles || []), courseTitle(course)]).some(title => normalizedText(title) === normalizedQuery)) return 2;
  if (prefixMatch) return 3;
  return 5;
}

function intersectSearchIndex(index, tokens) {
  let matches = null;
  for (const token of tokens) {
    const values = index.get(token) || [];
    if (!values.length) return [];
    const current = new Set(values);
    matches = matches ? [...matches].filter(entry => current.has(entry)) : [...current];
    if (!matches.length) return [];
  }
  return matches || [];
}

function searchResults(mode, query) {
  const tokens = queryTokens(query);
  if (!tokens.length || state.dataStatus !== 'ready') return [];

  if (mode === 'courses') {
    const indexes = state.indexes;
    let candidates = indexes
      ? intersectSearchIndex(indexes.searchCourseSubstrings, tokens)
      : state.courses.map(course => ({ type: 'course', course }));
    const queryCode = normalizedCode(query);
    if (indexes && queryCode) {
      const codeMatches = indexes.searchCourseCodePrefixes.get(queryCode) || [];
      if (codeMatches.length) candidates = [...new Set([...candidates, ...codeMatches])];
    }
    return candidates
      .map(entry => ({ type: 'course', course: entry.course, score: courseQueryScore(entry.course, query, tokens) }))
      .filter(result => result.score !== null)
      .sort((left, right) => left.score - right.score || left.course.course_code.localeCompare(right.course.course_code))
      .map(({ course }) => ({ type: 'course', course }));
  }

  const indexes = state.indexes;
  const candidates = indexes
    ? intersectSearchIndex(indexes.searchProfessorSubstrings, tokens)
    : state.professors.map(professor => ({ type: 'professor', professor }));
  return candidates
    .map(entry => ({ type: 'professor', professor: entry.professor, score: professorQueryScore(entry.professor, tokens) }))
    .filter(result => result.score !== null)
    .sort((left, right) => left.score - right.score || left.professor.name.localeCompare(right.professor.name))
    .map(({ professor }) => ({ type: 'professor', professor }));
}

function resultText(result) {
  if (result.type === 'course') {
    const requirement = getPrerequisiteIndicator(courseMetadata(result.course));
    const requirementText = requirement ? ` · ${requirement.label}` : '';
    return {
      heading: result.course.course_code,
      detail: (courseMetadata(result.course)?.officialTitle || courseTitle(result.course)) + requirementText
    };
  }

  const departmentInfo = professorDepartmentInfo(result.professor);
  const departmentText = departmentInfo.displayed.length
    ? departmentInfo.displayed.join(' · ')
    : 'Department not available';
  return {
    heading: preferredProfessorDisplayName(result.professor.name, result.professor),
    detail: departmentInfo.displayed.length
      ? `${departmentInfo.source === 'official' ? 'Department' : 'Source-listed teaching departments'}: ${departmentText}`
      : departmentText
  };
}

function resultIdentifier(result) {
  return result.type === 'course' ? result.course.course_code : result.professor.name;
}

function renderResultBookmark(result, heading) {
  return renderNavigatorBookmarkButton(
    result.type,
    resultIdentifier(result),
    `${result.type} ${heading}`,
    'result'
  );
}

function recentSearchResults(mode = state.searchMode) {
  if (state.dataStatus !== 'ready') return [];
  if (mode === 'professors') {
    return state.recentProfessors
      .map(name => state.professors.find(professor => professor.name === name))
      .filter(Boolean)
      .map(professor => ({ type: 'professor', professor }));
  }
  return state.recentCourses
    .map(code => state.courses.find(course => course.course_code === code))
    .filter(Boolean)
    .map(course => ({ type: 'course', course }));
}

function suggestionOptionMarkup(form, result, index) {
  const { heading, detail } = resultText(result);
  return `<li role="none" class="search-result-row">
    <button type="button" id="${form.dataset.searchForm}-option-${index}" class="search-result" role="option" aria-selected="false" aria-posinset="${index + 1}" data-result-index="${index}">
      <strong>${escapeHtml(heading)}</strong><span>${escapeHtml(detail)}</span>
    </button>
  </li>`;
}

function bindSuggestionOptions(form, popup) {
  popup.querySelectorAll('[data-result-index]').forEach(button => {
    button.addEventListener('click', () => selectSuggestion(form, Number(button.dataset.resultIndex)));
  });
}

function syncSearchMode(mode, sourceForm = null) {
  closeSuggestions();
  state.searchMode = mode;
  searchForms.forEach(form => {
    form.querySelectorAll('[data-mode]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
    });
    const input = form.querySelector('.search-input');
    const placeholder = SEARCH_PLACEHOLDERS[mode] || SEARCH_PLACEHOLDERS.courses;
    input.placeholder = placeholder;
    input.setAttribute('aria-label', placeholder);
  });
  if (sourceForm && isVisibleSearchForm(sourceForm)) renderSuggestions(sourceForm);
}

function syncSearchText(sourceForm, value) {
  state.searchQuery = value;
  searchForms.forEach(form => {
    if (form !== sourceForm) form.querySelector('.search-input').value = value;
  });
}

function closeSuggestions(targetForm = null) {
  const forms = targetForm ? [targetForm] : searchForms;
  forms.forEach(form => {
    const input = form.querySelector('.search-input');
    const popup = form.querySelector('.search-results');
    popup.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    form.querySelectorAll('[aria-selected="true"]').forEach(option => option.setAttribute('aria-selected', 'false'));
    state.activeSuggestions.set(form, { results: [], index: -1 });
  });
}

function isVisibleSearchForm(form) {
  return !form.closest('[hidden]') && !form.closest('[aria-hidden="true"]');
}

function renderSuggestions(activeForm = null) {
  if (!activeForm) {
    closeSuggestions();
    return;
  }
  closeSuggestions();
  if (!isVisibleSearchForm(activeForm)) return;
  [activeForm].forEach(form => {
    const input = form.querySelector('.search-input');
    const popup = form.querySelector('.search-results');
    const query = input.value;

    input.removeAttribute('aria-activedescendant');
    state.activeSuggestions.set(form, { results: [], index: -1 });
    if (!queryTokens(query).length) {
      const results = recentSearchResults(state.searchMode);
      if (!results.length) {
        popup.hidden = true;
        input.setAttribute('aria-expanded', 'false');
        input.removeAttribute('aria-controls');
        popup.innerHTML = '';
        return;
      }
      const listboxId = `${form.dataset.searchForm}Suggestions`;
      const recentLabel = state.searchMode === 'courses' ? 'Recently viewed courses' : 'Recently viewed professors';
      state.activeSuggestions.set(form, { results, index: -1 });
      popup.hidden = false;
      input.setAttribute('aria-expanded', 'true');
      input.setAttribute('aria-controls', listboxId);
      popup.innerHTML = `<div class="search-history-head"><span>${recentLabel}</span><button type="button" class="search-clear-history" data-clear-history>Clear all history</button></div>
        <ul id="${listboxId}" class="search-options" role="listbox" aria-label="${recentLabel}">${results.map((result, index) => suggestionOptionMarkup(form, result, index)).join('')}</ul>`;
      bindSuggestionOptions(form, popup);
      popup.querySelector('[data-clear-history]')?.addEventListener('click', () => {
        clearRecentViewState();
        closeSuggestions(form);
        const status = document.getElementById(`${form.dataset.searchForm}SearchStatus`) || document.getElementById('homeSearchStatus');
        if (status) status.textContent = 'Recent viewing history cleared.';
        input.focus();
      });
      return;
    }

    popup.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    if (state.dataStatus === 'loading') {
      input.removeAttribute('aria-controls');
      popup.innerHTML = '<div class="no-results" role="status">Loading course and professor records…</div>';
      return;
    }
    if (state.dataStatus === 'error') {
      input.removeAttribute('aria-controls');
      popup.innerHTML = `<div class="no-results" role="alert">${escapeHtml(state.dataError || 'Search data could not be loaded.')}</div><button type="button" class="search-view-all" data-retry>Retry loading data</button>`;
      popup.querySelector('[data-retry]').addEventListener('click', loadData);
      return;
    }

    const results = searchResults(state.searchMode, query);
    state.activeSuggestions.set(form, { results, index: -1 });
    if (!results.length) {
      input.removeAttribute('aria-controls');
      popup.innerHTML = publicDemoSearchMessageMarkup();
      return;
    }

    const listboxId = `${form.dataset.searchForm}Suggestions`;
    input.setAttribute('aria-controls', listboxId);
    const options = results.slice(0, 8).map((result, index) => suggestionOptionMarkup(form, result, index)).join('');
    const viewAll = results.length > 8
      ? `<button type="button" class="search-view-all" data-view-all>View all ${results.length} results</button>`
      : '';
    popup.innerHTML = `<ul id="${listboxId}" class="search-options" role="listbox" aria-label="Search suggestions">${options}</ul>${viewAll}`;
    bindSuggestionOptions(form, popup);
    popup.querySelector('[data-view-all]')?.addEventListener('click', () => {
      closeSuggestions();
      openResults(state.searchMode, query);
    });
  });
}

function resolvePublicDemoConfig(manifest) {
  const configured = manifest?.public_demo;
  if (!configured || typeof configured !== 'object') return PUBLIC_DEMO_CONFIG;
  return Object.freeze({
    enabled: configured.enabled === true,
    liveAcademicData: configured.liveAcademicData !== false
  });
}

function isPublicDemoActive() {
  return state.publicDemoConfig.enabled && !state.publicDemoConfig.liveAcademicData;
}

function publicDemoSearchMessageMarkup() {
  if (!isPublicDemoActive()) {
    return '<div class="no-results" role="status">No matches found. Try another course code, title, or name.</div>';
  }
  return `<div class="no-results public-demo-search-message" role="status">Live academic records aren't available in this prototype. <a href="${PUBLIC_DEMO_ROUTES.sample}">Explore our sample profile to see how Navigator works.</a></div>`;
}

function syncPublicDemoNotice() {
  const notice = document.getElementById('publicDemoNotice');
  if (notice) notice.hidden = !isPublicDemoActive();
}

function markActiveSuggestion(form, direction) {
  const suggestionState = state.activeSuggestions.get(form);
  if (!suggestionState?.results.length) return;
  const last = Math.min(suggestionState.results.length, 8) - 1;
  suggestionState.index = suggestionState.index < 0
    ? (direction > 0 ? 0 : last)
    : Math.max(0, Math.min(last, suggestionState.index + direction));
  const activeId = `${form.dataset.searchForm}-option-${suggestionState.index}`;
  form.querySelectorAll('[role="option"]').forEach((option, index) => {
    const isActive = index === suggestionState.index;
    option.setAttribute('aria-selected', String(isActive));
    if (isActive) option.scrollIntoView({ block: 'nearest' });
  });
  form.querySelector('.search-input').setAttribute('aria-activedescendant', activeId);
}

function selectSuggestion(form, index) {
  const suggestionState = state.activeSuggestions.get(form);
  const result = suggestionState?.results[index];
  if (!result) return;
  syncSearchText(form, form.querySelector('.search-input').value);
  closeSuggestions();
  if (result.type === 'course') openCourse(result.course.course_code);
  else openProfessor(result.professor.name);
}

function submitSearch(form) {
  const input = form.querySelector('.search-input');
  const suggestionState = state.activeSuggestions.get(form);
  const selectedResult = suggestionState?.index >= 0
    ? suggestionState.results[suggestionState.index]
    : null;
  syncSearchText(form, input.value);
  if (selectedResult) {
    closeSuggestions();
    if (selectedResult.type === 'course') openCourse(selectedResult.course.course_code);
    else openProfessor(selectedResult.professor.name);
    return;
  }
  closeSuggestions();
  if (!queryTokens(input.value).length) {
    showEmptySearchGuidance(form);
    return;
  }
  const results = searchResults(state.searchMode, input.value);
  const normalizedQuery = normalizedText(input.value);
  const exact = results.filter(result => state.searchMode === 'courses'
    ? normalizedCode(result.course.course_code) === normalizedCode(input.value) ||
      courseTitles(result.course).some(title => normalizedText(title) === normalizedQuery)
    : normalizedText(result.professor.name) === normalizedQuery ||
      normalizedText(formatInstructorName(result.professor.name, result.professor)) === normalizedQuery ||
      aliasesFor(result.professor.name).some(alias => normalizedText(alias) === normalizedQuery));
  if (exact.length === 1) {
    if (exact[0].type === 'course') openCourse(exact[0].course.course_code);
    else openProfessor(exact[0].professor.name);
    return;
  }
  openResults(state.searchMode, input.value);
}

function showEmptySearchGuidance(form) {
  const input = form.querySelector('.search-input');
  const status = document.getElementById(`${form.dataset.searchForm}SearchStatus`) ||
    document.getElementById('homeSearchStatus');
  if (status) status.textContent = `Enter a ${state.searchMode === 'courses' ? 'course code or title' : 'professor name'} to search.`;
  input.setAttribute('aria-invalid', 'true');
  input.focus();
}

function attachSearch(form) {
  const input = form.querySelector('.search-input');
  form.querySelectorAll('[data-mode]').forEach(button => {
    button.addEventListener('click', () => syncSearchMode(button.dataset.mode, form));
  });
  input.addEventListener('input', () => {
    input.removeAttribute('aria-invalid');
    const status = document.getElementById(`${form.dataset.searchForm}SearchStatus`);
    if (status) status.textContent = '';
    syncSearchText(form, input.value);
    renderSuggestions(form);
  });
  input.addEventListener('focus', () => {
    renderSuggestions(form);
  });
  input.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      markActiveSuggestion(form, 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      markActiveSuggestion(form, -1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      submitSearch(form);
    } else if (event.key === 'Escape') {
      closeSuggestions(form);
    }
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    submitSearch(form);
  });
}

function sortTermRows(rows) {
  const termMap = new Map();
  rows.forEach(row => {
    const term = typeof row.term === 'string' ? row.term.trim() : '';
    if (!term) return;
    const existing = termMap.get(term);
    const code = Number(row.term_code) || Number.MAX_SAFE_INTEGER;
    if (!existing || code < existing.code) termMap.set(term, { term, code });
  });
  return [...termMap.values()].sort((left, right) =>
    left.code - right.code || left.term.localeCompare(right.term));
}

function compactTermLabel(term) {
  const match = String(term || '').trim().match(/^(Spring|Summer|Fall|Winter)\s+(\d{4})$/i);
  return match ? `${match[1][0].toUpperCase()}${match[1].slice(1).toLowerCase()} '${match[2].slice(-2)}` : String(term || '').trim();
}

function compactTermList(terms) {
  const groups = new Map();
  const fallback = [];
  terms.forEach(term => {
    const match = String(term || '').trim().match(/^(Spring|Summer|Fall|Winter)\s+(\d{4})$/i);
    if (!match) {
      fallback.push(compactTermLabel(term));
      return;
    }
    const year = match[2];
    const season = `${match[1][0].toUpperCase()}${match[1].slice(1).toLowerCase()}`;
    if (!groups.has(year)) groups.set(year, []);
    if (!groups.get(year).includes(season)) groups.get(year).push(season);
  });
  return [...groups.entries()]
    .map(([year, seasons]) => `${seasons.join(', ')} '${year.slice(-2)}`)
    .concat(fallback)
    .join(' · ');
}

function courseRows(code) {
  const normalized = normalizedCourseCode(code);
  return state.indexes?.offeringsByCourse?.get(normalized) ||
    state.offerings.filter(row => normalizedCourseCode(row.course_code) === normalized);
}

function courseTitlesForScope(course) {
  const scopedRows = courseRows(course.course_code).filter(row => {
    const rowInstructor = instructorName(row);
    const matchesInstructor = state.selectedInstructor === 'all' ||
      (state.selectedInstructor === UNLISTED_INSTRUCTOR
        ? !rowInstructor
        : rowInstructor === state.selectedInstructor);
    return matchesInstructor &&
      (state.selectedTerm === 'all' || row.term === state.selectedTerm);
  });
  const titles = distinct(scopedRows
    .map(row => typeof row.title === 'string' ? row.title.trim() : '')
    .filter(Boolean));
  return titles.length ? titles : courseTitles(course);
}

function verifiedGradeDistributions(code) {
  if (state.indexes?.gradesByCourse) return state.indexes.gradesByCourse.get(normalizedCourseCode(code)) || [];
  const valid = state.gradeDistributions.filter(distribution => {
    if (distribution.course_code !== code ||
        distribution.verification_status !== 'verified' ||
        !Object.prototype.hasOwnProperty.call(GRADE_POPULATIONS, distribution.population_scope) ||
        typeof distribution.distribution_id !== 'string' ||
        !distribution.distribution_id.trim() ||
        typeof distribution.source !== 'string' ||
        !distribution.source.trim() ||
        typeof distribution.source_as_of !== 'string' ||
        !distribution.source_as_of.trim() ||
        !distribution.counts || typeof distribution.counts !== 'object') return false;
    return true;
  });
  const byId = new Map();
  const conflicts = new Set();
  valid.forEach(distribution => {
    const previous = byId.get(distribution.distribution_id);
    if (!previous) byId.set(distribution.distribution_id, distribution);
    else if (JSON.stringify(previous) !== JSON.stringify(distribution)) conflicts.add(distribution.distribution_id);
  });
  if (conflicts.size) {
    const warning = `Conflicting duplicate grade distribution IDs were excluded: ${[...conflicts].join(', ')}`;
    if (!state.dataWarnings.includes(warning)) state.dataWarnings.push(warning);
  }
  return [...byId.entries()].filter(([id]) => !conflicts.has(id)).map(([, distribution]) => distribution);
}

function completeGradeCounts(distribution) {
  if (!distribution?.counts || typeof distribution.counts !== 'object') return false;
  const gradeCountsValid = GRADE_ORDER.every(grade => Number.isInteger(distribution.counts[grade]) && distribution.counts[grade] >= 0);
  const optionalCountsValid = ['other_grade_count', 'confirmed_distinct_section_count']
    .every(key => distribution[key] == null || (Number.isInteger(distribution[key]) && distribution[key] >= 0));
  return gradeCountsValid && optionalCountsValid;
}

function distributionOfferingRows(distribution) {
  const ids = new Set(Array.isArray(distribution.offering_record_ids)
    ? distribution.offering_record_ids
    : []);
  return state.offerings.filter(row => ids.has(row.record_id));
}

function distributionMatchesScope(distribution, instructor = state.selectedInstructor, term = state.selectedTerm) {
  if (instructor !== 'all') {
    const scopedInstructor = typeof distribution.instructor_name === 'string'
      ? distribution.instructor_name.trim() : '';
    const instructorMatches = instructor === UNLISTED_INSTRUCTOR
      ? !scopedInstructor
      : scopedInstructor === instructor;
    if (!instructorMatches) return false;
  }
  if (term !== 'all') {
    const terms = distributionScopeTerms(distribution);
    if (terms.length !== 1 || terms[0] !== term) return false;
  }
  return true;
}

function distributionScopeTerms(distribution) {
  if (Array.isArray(distribution.covered_terms)) return distinct(distribution.covered_terms.filter(Boolean));
  if (typeof distribution.term === 'string' && distribution.term.trim()) return [distribution.term.trim()];
  return [];
}

function gradeOutcomeTotals(distribution) {
  if (!completeGradeCounts(distribution)) {
    return { outcomes: 0, graded: 0, gpa: null };
  }
  const counts = distribution.counts;
  const outcomes = GRADE_ORDER.reduce((total, grade) => total + counts[grade], 0);
  const graded = Object.keys(GRADE_POINTS).reduce((total, grade) => total + counts[grade], 0);
  const weightedPoints = Object.entries(GRADE_POINTS).reduce(
    (total, [grade, points]) => total + points * counts[grade], 0);
  return { outcomes, graded, gpa: graded ? weightedPoints / graded : null };
}

function distributionTerms(distribution) {
  if (Array.isArray(distribution.covered_terms)) return distinct(distribution.covered_terms);
  const linkedTerms = distributionOfferingRows(distribution)
    .map(row => row.term)
    .filter(term => typeof term === 'string' && term.trim());
  const termCodeTerms = distribution.term_code == null
    ? []
    : courseRows(distribution.course_code)
      .filter(row => String(row.term_code) === String(distribution.term_code))
      .map(row => row.term);
  return distinct([
    ...(typeof distribution.term === 'string' ? [distribution.term] : []),
    ...linkedTerms,
    ...termCodeTerms
  ]);
}

function canCombineDistributions(distributions) {
  if (distributions.length < 2) return true;
  if (new Set(distributions.map(distribution => distribution.distribution_id)).size !== distributions.length) return false;
  const termCodes = distributions.map(distribution =>
    distribution.term_code == null ? '' : String(distribution.term_code));
  const termSets = distributions.map(distributionScopeTerms);
  const allTerms = termSets.flat();
  return termCodes.every(Boolean) &&
    new Set(termCodes).size === termCodes.length &&
    termSets.every(terms => terms.length === 1) &&
    new Set(allTerms).size === allTerms.length;
}

function combineDistributions(distributions) {
  if (!Array.isArray(distributions) || !distributions.length || !distributions.every(completeGradeCounts)) return null;
  if (distributions.length === 1) return distributions[0];
  const counts = Object.fromEntries(GRADE_ORDER.map(grade => [
    grade,
    distributions.reduce((total, distribution) => total + distribution.counts[grade], 0)
  ]));
  const otherCounts = distributions.map(distribution => distribution.other_grade_count);
  const sectionCounts = distributions.map(confirmedSectionCount);
  const combined = {
    ...distributions[0],
    counts,
    other_grade_count: otherCounts.every(count => Number.isInteger(count) && count >= 0)
      ? otherCounts.reduce((total, count) => total + count, 0)
      : null,
    confirmed_distinct_section_count: sectionCounts.every(count => count !== null)
      ? sectionCounts.reduce((total, count) => total + count, 0)
      : null,
    section_count_source: sectionCounts.every(count => count !== null)
      ? distinct(distributions.map(distribution => distribution.section_count_source)).join('; ')
      : '',
    source: distinct(distributions.map(distribution => distribution.source)).join('; '),
    source_as_of: distinct(distributions.map(distribution => distribution.source_as_of)).join('; '),
    covered_terms: distinct(distributions.flatMap(distributionTerms))
  };
  delete combined.pass_rate;
  delete combined.pass_rate_percent;
  delete combined.pass_rate_definition;
  delete combined.pass_definition;
  delete combined.pass_count;
  delete combined.pass_denominator;
  delete combined.pass_rate_numerator;
  delete combined.pass_rate_denominator;

  const passBases = distributions.map(passRateBasis);
  const compatiblePassBases = passBases.every(Boolean) &&
    new Set(passBases.map(item => item.definitionKey)).size === 1 &&
    passBases.every(item => item.denominator > 0);
  if (compatiblePassBases) {
    const numerator = passBases.reduce((total, item) => total + item.numerator, 0);
    const denominator = passBases.reduce((total, item) => total + item.denominator, 0);
    combined.pass_rate = numerator / denominator * 100;
    combined.pass_rate_definition = passBases[0].definition;
    combined.pass_rate_numerator = numerator;
    combined.pass_rate_denominator = denominator;
  }
  return combined;
}

function passRateBasis(distribution) {
  const definition = firstNonEmptyValue([
    distribution?.pass_rate_definition,
    distribution?.pass_definition
  ]);
  if (!definition) return null;
  const definitionKey = normalizedText(definition);
  const explicitNumerator = distribution?.pass_rate_numerator ?? distribution?.pass_count;
  const explicitDenominator = distribution?.pass_rate_denominator ?? distribution?.pass_denominator;
  const hasExplicitNumerator = explicitNumerator !== undefined && explicitNumerator !== null &&
    String(explicitNumerator).trim() !== '';
  const hasExplicitDenominator = explicitDenominator !== undefined && explicitDenominator !== null &&
    String(explicitDenominator).trim() !== '';
  if (hasExplicitNumerator !== hasExplicitDenominator) return null;
  const hasExplicitBasis = hasExplicitNumerator && hasExplicitDenominator;
  const numeratorValue = hasExplicitBasis ? Number(explicitNumerator) : NaN;
  const denominatorValue = hasExplicitBasis ? Number(explicitDenominator) : NaN;
  if (Number.isInteger(numeratorValue) && Number.isInteger(denominatorValue) &&
      numeratorValue >= 0 && denominatorValue > 0 && numeratorValue <= denominatorValue) {
    return { definition, definitionKey, numerator: numeratorValue, denominator: denominatorValue };
  }
  if (hasExplicitBasis) return null;
  const acDefinition = /(?:a\s*(?:-|–|—|to|through)\s*c|a\s*,\s*b\s*(?:,|and)\s*c|grades?\s*a\s*,?\s*b\s*,?\s*c)/i.test(definition);
  if (!acDefinition || !completeGradeCounts(distribution)) return null;
  const excludesWithdrawals = /(?:exclude|excluding|without|less)\s+(?:all\s+)?withdrawals?|withdrawals?\s+(?:excluded|omitted|removed)/i.test(definition);
  const denominatorGrades = excludesWithdrawals ? ['A', 'B', 'C', 'D', 'F'] : GRADE_ORDER;
  return {
    definition,
    definitionKey,
    numerator: distribution.counts.A + distribution.counts.B + distribution.counts.C,
    denominator: denominatorGrades.reduce((total, grade) => total + distribution.counts[grade], 0)
  };
}

function confirmedSectionCount(distribution) {
  const count = distribution.confirmed_distinct_section_count;
  return Number.isInteger(count) && count >= 0 &&
    typeof distribution.section_count_source === 'string' &&
    distribution.section_count_source.trim()
    ? count
    : null;
}

function firstNonEmptyValue(values) {
  return values.find(value => typeof value === 'string' && value.trim())?.trim() || '';
}

function courseDescription(course) {
  const catalog = catalogRecordFor(course?.course_code);
  const offeringDescriptions = courseRows(course.course_code)
    .map(row => row.description || row.course_description)
    .filter(Boolean);
  return firstNonEmptyValue([
    catalog?.shortDescription,
    catalog?.description,
    course.description,
    course.course_description,
    ...offeringDescriptions
  ]);
}

function courseCreditHours(course) {
  const catalog = catalogRecordFor(course?.course_code);
  const values = [
    catalog?.creditHours,
    course.credit_hours,
    course.credits,
    ...courseRows(course.course_code).flatMap(row => [row.credit_hours, row.credits])
  ];
  const verified = values.find(value => {
    if (typeof value === 'number') return Number.isFinite(value) && value >= 0;
    if (typeof value !== 'string' || !value.trim()) return false;
    return /^(?:\d+(?:\.\d+)?)(?:\s*(?:-|–|—|or)\s*\d+(?:\.\d+)?)?$/i.test(value.trim());
  });
  return verified === undefined || verified === null ? null : String(verified).trim();
}

function courseCatalogUrl(course) {
  const catalog = catalogRecordFor(course?.course_code);
  if (catalog?.catalogUrlVerified === true && /^https?:\/\//i.test(catalog.catalogUrl || '')) {
    return catalog.catalogUrl;
  }
  const catalogVerified = course?.catalog_url_verified === true ||
    course?.catalogUrlVerified === true;
  if (!catalogVerified) return null;
  const rows = courseRows(course?.course_code);
  const value = firstNonEmptyValue([
    course?.catalog_url,
    course?.catalogUrl,
    ...rows.flatMap(row => [row.catalog_url, row.catalogUrl])
  ]);
  return /^https?:\/\//i.test(value) ? value : null;
}

function catalogRecordFor(courseCode) {
  const key = normalizedCourseCode(courseCode);
  if (!key) return null;
  if (state.indexes?.catalogByCode) return state.indexes.catalogByCode.get(key) || null;
  return state.catalogRecords.find(record => normalizedCourseCode(
    record?.courseCode || record?.course_code
  ) === key) || null;
}

function coursePrerequisites(course) {
  const catalog = catalogRecordFor(course?.course_code);
  return firstNonEmptyValue([
    catalog?.prerequisites,
    course?.prerequisites,
    course?.prerequisite
  ]) || null;
}

function courseCorequisites(course) {
  const catalog = catalogRecordFor(course?.course_code);
  return firstNonEmptyValue([
    catalog?.corequisites,
    catalog?.corequisite,
    course?.corequisites,
    course?.corequisite
  ]) || null;
}

function courseMinimumGpa(course) {
  const catalog = catalogRecordFor(course?.course_code);
  return firstNonEmptyValue([
    catalog?.minimumGpa,
    catalog?.minimum_gpa,
    course?.minimumGpa,
    course?.minimum_gpa,
    course?.minGpa,
    course?.min_gpa
  ]) || null;
}

function courseRequirementsMetadata(course) {
  const catalog = catalogRecordFor(course?.course_code);
  return {
    status: catalog?.requirementsStatus || null,
    complete: catalog?.catalogEntryComplete === true,
    text: firstNonEmptyValue([catalog?.requirementsText, catalog?.prerequisites, catalog?.corequisites]),
    restrictions: Array.isArray(catalog?.enrollmentRestrictions) ? catalog.enrollmentRestrictions.filter(Boolean) : []
  };
}

function getPrerequisiteIndicator(metadata) {
  if (!metadata?.catalogEntryComplete) return null;
  const values = {
    'none-listed': { label: 'No Prerequisites', color: '#39754C', icon: 'check-circle' },
    'prerequisites-required': { label: 'Prerequisites Required', color: '#A65D18', icon: 'info' },
    'corequisites-required': { label: 'Corequisites Required', color: '#A65D18', icon: 'info' },
    'enrollment-restricted': { label: 'Enrollment Requirements', color: '#A65D18', icon: 'info' }
  };
  return values[metadata.requirementsStatus] || null;
}

function prerequisiteIndicatorIcon(kind) {
  if (kind === 'check-circle') {
    return '<svg class="course-requirement-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="m8.5 12 2.2 2.2 4.8-5"/></svg>';
  }
  return '<svg class="course-requirement-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 10.5v5.2M12 7.8v.2"/></svg>';
}

function parseRequirementCoursework(value, label = '') {
  const source = String(value || '').replace(/\s+/g, ' ').trim();
  const codePattern = /\b[A-Z]{2,6}\s+\d{4}[A-Z]?\b/gi;
  const matches = [...source.matchAll(codePattern)];
  const courses = distinct(matches.map(match => match[0].replace(/\s+/g, ' ').toUpperCase()));
  const connectors = matches.slice(1).map((match, index) => source.slice(
    matches[index].index + matches[index][0].length,
    match.index
  )).join(' ');
  const hasAnd = /\band\b/i.test(connectors);
  const hasOr = /\bor\b/i.test(connectors);
  const logic = courses.length < 2 ? null : hasOr && !hasAnd ? 'OR' : 'AND';
  const withoutCodes = source.replace(codePattern, ' ')
    .replace(new RegExp(`^${label}s?\\s*:\\s*`, 'i'), '')
    .replace(/\b(?:either|one of)\b/gi, ' ')
    .replace(/\b(?:and|or)\b(?=\s+with\b)/gi, ' ')
    .replace(/^\s*(?:and|or)\s+/i, '')
    .replace(/\s*[,;]\s*/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[\s,;:]+|[\s,;:]+$/g, '')
    .trim();
  const additional = withoutCodes.toLowerCase() === 'completion of' ? '' : withoutCodes;
  return { courses, logic, additional };
}

function renderRequirementCoursework(section, emptyText) {
  if (!section.courses.length) return `<span class="course-requirement-empty">${escapeHtml(emptyText)}</span>`;
  const logic = section.logic
    ? `<span class="course-requirement-logic" aria-label="${section.logic === 'OR' ? 'Choose one course' : 'Complete all courses'}">${section.logic}</span>`
    : '';
  return `<span class="course-requirement-coursework">${logic}<span class="course-requirement-chips">${section.courses.map(code => `<span class="course-requirement-chip">${escapeHtml(code)}</span>`).join('')}</span></span>`;
}

function renderCourseRequirementIndicator(course, idPrefix = 'course') {
  const metadata = courseMetadata(course);
  const indicator = getPrerequisiteIndicator(metadata);
  if (!indicator) return '';
  const requirements = courseRequirementsMetadata(course);
  const popoverId = `${idPrefix}-requirements-${normalizedCourseCode(course.course_code).toLowerCase()}`;
  const prerequisites = parseRequirementCoursework(metadata?.prerequisites, 'prerequisite');
  const corequisites = parseRequirementCoursework(metadata?.corequisites, 'corequisite');
  const additional = distinct([
    prerequisites.additional,
    corequisites.additional,
    ...requirements.restrictions
  ].filter(Boolean));
  const catalogUrl = metadata?.catalogUrl || CATALOG_INDEX_URL;
  const catalogLabel = metadata?.catalogUrl ? 'View Course Catalog' : 'View UNG Catalog';
  const titleId = `${popoverId}-title`;
  const prerequisiteContent = indicator.icon === 'check-circle'
    ? '<span class="course-requirement-empty">No prerequisites are listed for this course.</span>'
    : renderRequirementCoursework(prerequisites, 'No specific prerequisite coursework is listed.');
  return `<span class="course-requirement-wrap">
    <button type="button" class="course-requirement-indicator" style="--requirement-color:${indicator.color}" aria-expanded="false" aria-controls="${popoverId}">${prerequisiteIndicatorIcon(indicator.icon)}<span>${indicator.label}</span></button>
    <span class="course-requirement-popover" id="${popoverId}" role="dialog" aria-labelledby="${titleId}" tabindex="-1" hidden>
      <span class="course-requirement-header"><strong id="${titleId}">Course Requirements</strong><button type="button" class="course-requirement-close" data-close-course-requirements aria-label="Close course requirements">&times;</button></span>
      <span class="course-requirement-section"><strong>Prerequisites</strong>${prerequisiteContent}</span>
      ${additional.length ? `<span class="course-requirement-section"><strong>Additional requirements</strong><span class="course-requirement-additional">${additional.map(item => `<span>${escapeHtml(item)}</span>`).join('')}</span></span>` : ''}
      ${corequisites.courses.length ? `<span class="course-requirement-section"><strong>Corequisites</strong>${renderRequirementCoursework(corequisites, 'No specific corequisite coursework is listed.')}</span>` : ''}
      <a class="course-requirement-catalog" href="${escapeHtml(catalogUrl)}" target="_blank" rel="noopener noreferrer">${catalogLabel} ${externalArrowIcon()}</a>
    </span>
  </span>`;
}

function courseMetadata(course = null) {
  if (!course?.course_code) return null;
  const catalog = catalogRecordFor(course.course_code);
  const rows = courseRows(course.course_code);
  const sourceDepartments = distinct([
    ...(Array.isArray(course.departments) ? course.departments : []),
    ...rows.map(row => firstNonEmptyValue([row.course_department, row.department, row.DEPARTMENT]))
  ].filter(Boolean));
  const departments = sourceDepartments.map(normalizeDepartment).filter(Boolean);
  const subjectCode = firstNonEmptyValue([
    course.subject_code,
    course.subjectCode,
    ...rows.map(row => row.subject || row.SUBJ_CODE)
  ]) || String(course.course_code).trim().split(/\s+/)[0];
  const subjectName = firstNonEmptyValue([
    course.subject_name,
    course.subjectName,
    course.subject_title
  ]) || null;
  const catalogYear = firstNonEmptyValue([course.catalog_year, course.catalogYear]) || null;
  const sourceTitle = courseTitle(course);
  const officialTitle = firstNonEmptyValue([
    catalog?.officialTitle,
    catalog?.title,
    course.official_title,
    course.officialTitle
  ]) || null;
  return {
    courseCode: String(course.course_code).trim(),
    subjectCode,
    subjectName,
    title: officialTitle || sourceTitle,
    sourceTitle,
    officialTitle,
    sourceDepartments,
    departments: distinct(departments),
    sourceDepartment: sourceDepartments[0] || null,
    department: departments[0] || null,
    institution: PRODUCT_CONFIG.institution,
    description: courseDescription(course) || null,
    creditHours: courseCreditHours(course),
    prerequisites: coursePrerequisites(course),
    corequisites: courseCorequisites(course),
    minimumGpa: courseMinimumGpa(course),
    requirementsStatus: catalog?.requirementsStatus || null,
    catalogEntryComplete: catalog?.catalogEntryComplete === true,
    requirementsText: catalog?.requirementsText || null,
    enrollmentRestrictions: Array.isArray(catalog?.enrollmentRestrictions) ? catalog.enrollmentRestrictions : [],
    catalogUrl: courseCatalogUrl(course),
    catalogYear: catalogYear || catalog?.catalogYear || null,
    catalogEdition: catalog?.catalogEdition || null,
    verifiedAt: catalog?.verifiedAt || null
  };
}

function courseMatchesDepartment(course, department) {
  const target = normalizeDepartment(department);
  return Boolean(target && courseMetadata(course)?.departments.includes(target));
}

function professorMatchesDepartment(professor, department) {
  const target = normalizeDepartment(department);
  const info = professorDepartmentInfo(professor);
  return Boolean(target && [...info.official, ...info.teaching].includes(target));
}

function instructorMatchesDepartment(courseCode, instructor, department, term = 'all') {
  const target = normalizeDepartment(department);
  if (!target) return false;
  return courseRows(courseCode)
    .filter(row => instructorName(row) === instructor && (term === 'all' || row.term === term))
    .some(row => recordDepartment(row) === target);
}

function externalArrowIcon() {
  return '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg>';
}

function renderCourseInfoPopover(course, popoverId = 'courseInfoPopover') {
  const metadata = courseMetadata(course);
  const description = metadata?.description || 'Course description unavailable.';
  const creditHours = metadata?.creditHours;
  const catalogUrl = metadata?.catalogUrl || CATALOG_INDEX_URL;
  const catalogLabel = metadata?.catalogUrl ? 'Course Catalog' : 'Browse UNG Catalog';
  const catalogLink = `<a class="course-info-catalog" href="${escapeHtml(catalogUrl)}" target="_blank" rel="noopener noreferrer">${catalogLabel} ${externalArrowIcon()}</a>`;
  const detail = (label, value) => `<div class="course-info-detail"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value || 'Unavailable')}</strong></div>`;
  return `<div class="course-info-wrapper">
    <button type="button" class="course-info-trigger" aria-expanded="false" aria-controls="${popoverId}">
      About this course <span aria-hidden="true">+</span>
    </button>
    <div id="${popoverId}" class="course-info-popover" hidden>
      <div class="course-info-header">
        <strong>Course Description</strong>
        <button type="button" class="course-info-close" data-close-course-info aria-label="Close course information">&times;</button>
      </div>
      <p data-course-description>${escapeHtml(description)}</p>
      <div class="course-info-details">
        ${detail('Prerequisites', metadata?.prerequisites)}
        ${detail('Corequisites', metadata?.corequisites)}
        ${detail('Requirements', metadata?.requirementsText)}
        ${detail('Minimum GPA', metadata?.minimumGpa)}
        ${detail('Credit Hours', creditHours)}
        ${detail('Catalog Edition', metadata?.catalogEdition || metadata?.catalogYear)}
      </div>
      ${catalogLink}
    </div>
  </div><hr class="course-identity-divider" aria-hidden="true">`;
}

function renderCourseIdentity(course = state.currentCourse) {
  if (!course?.course_code) return '';
  const metadata = courseMetadata(course);
  const scopedTitles = courseTitlesForScope(course);
  const title = metadata?.officialTitle || (scopedTitles.length === 1
    ? scopedTitles[0]
    : scopedTitles.length ? 'Multiple source-listed titles' : course.course_code);
  const departments = metadata?.departments || [];
  const description = metadata?.description || 'Course description unavailable.';
  const catalogUrl = metadata?.catalogUrl || CATALOG_INDEX_URL;
  const catalogLabel = metadata?.catalogUrl ? 'Course Catalog' : 'Browse UNG Catalog';
  const creditHours = metadata?.creditHours ?? 'N/A';
  return `<div class="profile-heading-row course-profile-heading-row">
    <div class="course-identity">
      ${renderCourseInfoPopover(course)}
      <p class="course-code">${escapeHtml(course.course_code)}${renderCourseRequirementIndicator(course)}</p>
      <h1 class="course-title">${escapeHtml(title)}</h1>
      <p class="course-department">${escapeHtml(departments.join(', ') || 'Not listed in source records')}</p>
      <p class="course-description-preview">${escapeHtml(description)}</p>
      <div class="course-catalog-meta">
        <span class="course-credit-hours">Hours: ${escapeHtml(creditHours)}</span>
        <span class="catalog-separator" aria-hidden="true">·</span>
        <a class="course-catalog-link" href="${escapeHtml(catalogUrl)}" target="_blank" rel="noopener noreferrer">${catalogLabel} ${externalArrowIcon()}</a>
      </div>
    </div>
    <div class="profile-heading-actions">
      ${renderNavigatorBookmarkButton('course', course.course_code, 'course')}
      ${renderProfileShareButton()}
      <span class="profile-share-status" data-profile-share-status role="status" aria-live="polite"></span>
    </div>
  </div>`;
}

function renderDemoCourseIdentity() {
  const course = demoCourseRecord();
  const metadata = courseMetadata(course);
  const title = metadata?.officialTitle || 'Course title unavailable';
  const department = metadata?.departments?.join(', ') || 'Department unavailable';
  const description = metadata?.description || 'Course description unavailable.';
  const catalogUrl = metadata?.catalogUrl || CATALOG_INDEX_URL;
  const catalogLabel = metadata?.catalogUrl ? 'Course Catalog' : 'Browse UNG Catalog';
  const creditHours = metadata?.creditHours ?? 'N/A';
  return `${renderCourseInfoPopover(course, 'demoCourseInfoPopover')}
    <p class="course-code">${escapeHtml(DEMO_COURSE_CODE)}${renderCourseRequirementIndicator(course, 'demo-course')}</p>
    <h2 class="course-title">${escapeHtml(title)}</h2>
    <p class="course-department">${escapeHtml(department)}</p>
    <p class="course-description-preview">${escapeHtml(description)}</p>
    <div class="course-catalog-meta">
      <span class="course-credit-hours">Hours: ${escapeHtml(creditHours)}</span>
      <span class="catalog-separator" aria-hidden="true">·</span>
      <a class="course-catalog-link" href="${escapeHtml(catalogUrl)}" target="_blank" rel="noopener noreferrer">${catalogLabel} ${externalArrowIcon()}</a>
    </div>`;
}

function syncDemoCourseIdentity() {
  const mount = document.getElementById('demoCourseIdentity');
  if (mount) mount.innerHTML = renderDemoCourseIdentity();
}

function positionCourseInfoPopover(trigger, popover) {
  const wrapper = trigger?.closest('.course-info-wrapper');
  if (!wrapper || !popover || popover.hidden) return;
  const triggerRect = trigger.getBoundingClientRect();
  const wrapperRect = wrapper.getBoundingClientRect();
  const popoverRect = popover.getBoundingClientRect();
  const topbarBottom = topbar?.getBoundingClientRect().bottom || 0;
  const safeTop = Math.max(12, topbarBottom + 12);
  const spaceAbove = triggerRect.top - safeTop - 12;
  const spaceBelow = window.innerHeight - triggerRect.bottom - 12;
  const placement = spaceAbove >= popoverRect.height || spaceAbove >= spaceBelow ? 'above' : 'below';
  const maxLeft = window.innerWidth - 12 - wrapperRect.left - popoverRect.width;
  const left = Math.max(8 - wrapperRect.left, Math.min(0, maxLeft));
  popover.dataset.placement = placement;
  popover.style.left = `${left}px`;
}

function closeCourseInfoPopover({ restoreFocus = true } = {}) {
  if (!openCourseInfo) return;
  const { trigger, popover } = openCourseInfo;
  popover.classList.remove('is-open');
  popover.hidden = true;
  popover.removeAttribute('data-placement');
  popover.style.removeProperty('left');
  trigger?.setAttribute('aria-expanded', 'false');
  openCourseInfo = null;
  if (restoreFocus && trigger?.isConnected) trigger.focus();
}

function openCourseInfoPopover(trigger) {
  const popover = document.getElementById(trigger?.getAttribute('aria-controls'));
  if (!popover) return;
  if (openCourseInfo?.popover === popover) {
    closeCourseInfoPopover();
    return;
  }
  closeCourseInfoPopover({ restoreFocus: false });
  openCourseInfo = { trigger, popover };
  trigger.setAttribute('aria-expanded', 'true');
  popover.hidden = false;
  positionCourseInfoPopover(trigger, popover);
  requestAnimationFrame(() => {
    if (openCourseInfo?.popover === popover) popover.classList.add('is-open');
  });
  popover.querySelector('[data-close-course-info]')?.focus();
}

function repositionCourseInfoPopover() {
  if (openCourseInfo) positionCourseInfoPopover(openCourseInfo.trigger, openCourseInfo.popover);
}

function renderSparkBars(counts = null, total = null, { ariaLabel = 'Grade distribution preview' } = {}) {
  const valid = counts && Number.isFinite(total) && total > 0 && GRADE_ORDER.every(grade =>
    Number.isFinite(Number(counts[grade])) && Number(counts[grade]) >= 0
  );
  if (!valid) {
    const emptyBars = GRADE_ORDER.map(grade => `<span class="spark-bar grade-${grade.toLowerCase()}" aria-hidden="true"></span>`).join('');
    return `<span class="spark-bars spark-bars-empty" role="img" aria-label="${escapeHtml(ariaLabel)} unavailable">${emptyBars}</span>`;
  }
  const summary = GRADE_ORDER.map(grade => `${grade} ${(Number(counts[grade]) / total * 100).toFixed(1)}%`).join(', ');
  const bars = GRADE_ORDER.map(grade => {
    const percentage = Number(counts[grade]) / total * 100;
    return `<span class="spark-bar grade-${grade.toLowerCase()}" title="${grade}: ${percentage.toFixed(1)}%" style="height:${Math.max(0, Math.min(100, percentage))}%;background:${GRADE_COLORS[grade]}"></span>`;
  }).join('');
  return `<span class="spark-bars" role="img" aria-label="${escapeHtml(ariaLabel)}: ${escapeHtml(summary)}">${bars}</span>`;
}

function formatAcademicMetric(value, decimals = 1) {
  return typeof value === 'number' && Number.isFinite(value)
    ? value.toFixed(decimals)
    : 'N/A';
}

function renderProfilePrimaryMetric({ value = null, scale = '', label = '', coverage = 'N/A', ariaLabel = '' } = {}) {
  const hasValue = value !== null && value !== undefined && String(value).trim() !== '';
  const displayValue = hasValue ? String(value) : 'N/A';
  const accessibleLabel = ariaLabel || `${label}: ${displayValue}${scale ? ` ${scale}` : ''}; ${coverage}`;
  return `<div class="profile-primary-metric${hasValue ? '' : ' is-unavailable'}" aria-label="${escapeHtml(accessibleLabel)}">
    <div class="profile-metric-score">
      <span class="profile-metric-number">${escapeHtml(displayValue)}</span>
      ${scale ? `<span class="profile-metric-scale">${escapeHtml(scale)}</span>` : ''}
    </div>
    <div class="profile-metric-context">
      <span class="profile-metric-label">${escapeHtml(label)}</span>
      <span class="profile-metric-coverage">${escapeHtml(coverage || 'N/A')}</span>
    </div>
  </div>`;
}

function renderGpaSummary({ course, distribution = null, gpa = null, graded = null, rows = null, instructorCount = null, termCount = null, description = undefined, creditHours = undefined, scope = 'course' }) {
  const summaryRows = rows || courseRows(course.course_code);
  const terms = distinct(summaryRows.map(row => row.term).filter(Boolean));
  const courseInstructorInfo = course.course_code ? courseInstructors(course.course_code) : { named: [], hasUnlisted: false };
  const listedInstructorCount = courseInstructorInfo.named.length;
  const summaryInstructorCount = instructorCount == null ? listedInstructorCount : instructorCount;
  const summaryTermCount = termCount == null ? terms.length : termCount;
  const sectionCount = distribution ? confirmedSectionCount(distribution) : null;
  const outcomeTotal = distribution && completeGradeCounts(distribution) ? gradeOutcomeTotals(distribution).outcomes : null;
  const isProfessorScope = scope === 'professor';
  const gpaCoverage = sectionCount == null ? 'N/A' : `${sectionCount} sections tracked`;
  const scopeNote = !isProfessorScope && course.course_code === state.currentCourse?.course_code
    ? `<p class="gpa-scope">Showing ${escapeHtml(displayInstructor(state.selectedInstructor))} · ${escapeHtml(displayTerm(state.selectedTerm))}</p>`
    : '';
  return `<section class="gpa-summary ${isProfessorScope ? 'professor-summary' : ''}" aria-label="${isProfessorScope ? 'Professor academic summary' : 'Average GPA summary'}">
    ${renderProfilePrimaryMetric({
      value: gpa == null ? null : gpa.toFixed(2),
      scale: '/ 4.0',
      label: 'Average GPA',
      coverage: gpaCoverage,
      ariaLabel: gpa == null
        ? 'Average GPA: Verified grade data unavailable.'
        : `Average GPA ${gpa.toFixed(2)} out of 4.0; ${gpaCoverage}`
    })}
    ${renderSparkBars(distribution?.counts, outcomeTotal, { ariaLabel: `${isProfessorScope ? 'Professor' : 'Course'} grade distribution preview` })}
    ${scopeNote}
    <div class="compact-stats" aria-label="${isProfessorScope ? 'Professor coverage summary' : 'Course coverage summary'}">
      <div><strong>${sectionCount == null ? 'N/A' : sectionCount}</strong><span>${isProfessorScope ? 'Verified Sections' : 'Confirmed Sections'}</span></div>
      <div><strong>${summaryInstructorCount == null ? 'N/A' : summaryInstructorCount}</strong><span>${isProfessorScope ? 'Named Instructor' : 'Listed Instructors'}</span></div>
      <div><strong>${summaryTermCount == null ? 'N/A' : summaryTermCount}</strong><span>Academic Terms</span></div>
    </div>
    ${isProfessorScope ? '<div class="professor-course-picker-mount" id="professorCoursePickerMount"></div>' : ''}
    <p class="gpa-note">Historical listings are source records, not confirmed sections or enrollment.</p>
  </section>`;
}

function courseInstructors(code) {
  const rows = courseRows(code);
  const named = distinct(rows.map(instructorName).filter(Boolean)).sort((a, b) => a.localeCompare(b));
  return { named, hasUnlisted: rows.some(row => !instructorName(row)) };
}

function instructorFilterRows() {
  return courseRows(state.currentCourse.course_code).filter(row => {
    if (state.selectedInstructor === 'all') return true;
    if (state.selectedInstructor === UNLISTED_INSTRUCTOR) return !instructorName(row);
    return instructorName(row) === state.selectedInstructor;
  });
}

function displayInstructor(value) {
  if (value === 'all') return 'All Instructors';
  return value === UNLISTED_INSTRUCTOR ? 'Instructor Not Listed' : formatInstructorName(value);
}

function displayTerm(value) {
  return value === 'all' ? 'All Terms' : value;
}

function setSelectOptions(select, defaultLabel, values, selectedValue = 'all') {
  select.innerHTML = `<option value="all">${escapeHtml(defaultLabel)}</option>` +
    values.map(value => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join('');
  select.value = values.includes(selectedValue) ? selectedValue : 'all';
}

function routeParams() {
  const params = new URLSearchParams();
  params.set('search', state.searchMode);
  if (state.searchQuery) params.set('q', state.searchQuery);
  if (state.selectedPopulation) params.set('population', state.selectedPopulation);
  if (state.gpaRange !== 'all') params.set('gpa', state.gpaRange);
  if (FEATURE_CONFIG.compareMode && state.compareCourseCode && state.compareSelection.length) {
    params.set('compare', state.compareSelection.join('|'));
  }
  return params;
}

function courseRoute(code, instructor = state.selectedInstructor, term = state.selectedTerm, tab = state.activeTab) {
  if (discoveryState.active) {
    return buildGuidedCourseRoute({ code, instructor, term, tab });
  }
  const params = routeParams();
  params.set('instructor', instructor);
  params.set('term', term);
  params.set('tab', tab);
  params.set('sort', state.reviewSort);
  return `/course/${encodeURIComponent(code)}?${params.toString()}`;
}

function professorRoute(name) {
  if (discoveryState.active) {
    return buildGuidedProfessorRoute({
      name,
      courseCode: state.professorSelectedCourse || '',
      term: state.selectedTerm,
      tab: state.professorActiveTab
    });
  }
  const params = routeParams();
  if (state.professorSelectedCourse) params.set('course', state.professorSelectedCourse);
  params.set('term', state.selectedTerm);
  params.set('tab', state.professorActiveTab);
  return `/professor/${encodeURIComponent(name)}?${params.toString()}`;
}

function instructorProfileRoute(name) {
  const params = routeParams();
  params.delete('compare');
  params.set('course', state.currentCourse.course_code);
  params.set('term', state.selectedTerm);
  params.set('tab', state.activeTab === 'gpa' ? 'gpa' : 'experience');
  if (discoveryState.active) {
    params.set('guide', '1');
    params.set('guideMode', 'professors');
    params.set('guideStage', DISCOVERY_STAGE.PROFILE);
    params.set('guideCourse', state.currentCourse.course_code);
    params.set('guideProfessor', name);
  }
  return `/professor/${encodeURIComponent(name)}?${params.toString()}`;
}

function resultsRoute(mode, query) {
  const params = new URLSearchParams({ q: query });
  return `/results/${mode}?${params.toString()}`;
}

function cleanRoute(route) {
  const value = String(route || '').trim();
  if (!value || value === '#home' || value === '/') return '/';
  if (value.startsWith('#')) return `/${value.slice(1)}`;
  return value.startsWith('/') ? value : `/${value}`;
}

function serializeRoute(path, params = new URLSearchParams()) {
  const normalizedPath = path === 'home' || !path ? '/' : `/${String(path).replace(/^\/+|\/+$/g, '')}`;
  const query = params.toString();
  return `${normalizedPath}${query ? `?${query}` : ''}`;
}

function normalizeInternalLinks(root = document) {
  root.querySelectorAll?.('a[href^="#"]').forEach(link => {
    link.setAttribute('href', cleanRoute(link.getAttribute('href')));
  });
}

function currentRouteUrl() {
  return `${location.pathname}${location.search}`;
}

function navigateToHash(route, replace = false) {
  const target = cleanRoute(route);
  if (currentRouteUrl() === target && !location.hash) {
    resolveRoute();
    return;
  }
  const update = replace ? history.replaceState : history.pushState;
  update.call(history, null, '', target);
  resolveRoute();
}

function setPage(page, headingSelector, options = {}) {
  const { preserveScroll = false, guided = false } = options;
  normalizeInternalLinks();
  closeSuggestions();
  closeCourseInfoPopover({ restoreFocus: false });
  if (page !== 'about') {
    setAboutHeroRouteVisibility(false);
    aboutProductManual = false;
    aboutProductView = 'experience';
  }
  homePage.hidden = page !== 'home';
  aboutPage.hidden = page !== 'about';
  if (page === 'about') {
    const openingStage = aboutPage.querySelector('[data-about-stage="opening"]');
    const openingRect = openingStage?.getBoundingClientRect();
    if (openingRect && openingRect.bottom > 0 && openingRect.top < window.innerHeight) {
      setAboutHeroRouteVisibility(true);
    }
  }
  if (journalPage) journalPage.hidden = page !== 'journal';
  document.getElementById('policyPage').hidden = page !== 'policy';
  coursePage.hidden = page !== 'course';
  professorPage.hidden = page !== 'professor';
  demoPage.hidden = page !== 'demo';
  resultsPage.hidden = page !== 'results';
  comparisonPage.hidden = page !== 'comparison';
  document.body.classList.toggle('home-view', page === 'home');
  document.body.classList.toggle('about-view', page === 'about');
  document.body.classList.toggle('journal-view', page === 'journal');
  document.body.classList.toggle('guided-view', guided || (discoveryState.active && page === 'guided'));
  if (homeShowcase) {
    state.showcase.visible = page === 'home';
    refreshShowcasePlayback();
  }
  renderNavigatorPins();
  syncTopNavigation();
  if (page === 'professor' && state.currentProfessor) {
    document.title = `${formatInstructorName(state.currentProfessor.name, state.currentProfessor)} · ${PRODUCT_CONFIG.productName}`;
  } else if ((page === 'course' || page === 'comparison') && state.currentCourse) {
    document.title = `${state.currentCourse.course_code} · ${PRODUCT_CONFIG.productName}`;
  } else if (page === 'about') {
    document.title = `About · ${PRODUCT_CONFIG.productName}`;
  } else if (page === 'journal') {
    document.title = `Journal · ${PRODUCT_CONFIG.productName}`;
  } else {
    document.title = PRODUCT_CONFIG.productName;
  }
  renderGuidedDiscovery();
  if (guidedDiscovery && page !== 'guided') guidedDiscovery.hidden = true;
  if (!preserveScroll) window.scrollTo(0, 0);
  if (headingSelector) {
    requestAnimationFrame(() => {
      const heading = document.querySelector(headingSelector);
      if (!heading) return;
      heading.setAttribute('tabindex', '-1');
      heading.classList.add('route-heading');
      heading.focus({ preventScroll: true });
    });
  }
}

function currentCourseRouteState() {
  const { params } = parseHash();
  const instructors = courseInstructors(state.currentCourse.course_code);
  const allowedInstructors = [...instructors.named, ...(instructors.hasUnlisted ? [UNLISTED_INSTRUCTOR] : [])];
  const terms = sortTermRows(courseRows(state.currentCourse.course_code)).map(entry => entry.term);
  const requestedInstructor = params.get('instructor') || 'all';
  const requestedTerm = params.get('term') || 'all';
  state.selectedInstructor = requestedInstructor === 'all' || allowedInstructors.includes(requestedInstructor)
    ? requestedInstructor : 'all';
  state.selectedTerm = requestedTerm === 'all' || terms.includes(requestedTerm) ? requestedTerm : 'all';
  const requestedPopulation = params.get('population') || '';
  state.populationExplicit = params.has('population');
  const populations = verifiedGradeDistributions(state.currentCourse.course_code)
    .map(distribution => distribution.population_scope);
  state.selectedPopulation = populations.includes(requestedPopulation) ? requestedPopulation : '';
  const requestedGpaRange = params.get('gpa') || 'all';
  state.gpaRange = GPA_RANGE_OPTIONS.some(option => option.value === requestedGpaRange)
    ? requestedGpaRange : 'all';
  state.activeTab = params.get('tab') === 'gpa' ? 'gpa' : 'experience';
  state.instructorTableView = state.activeTab === 'gpa' ? 'breakdown' : 'overview';
  state.reviewSort = params.get('sort') === 'oldest' ? 'oldest' : 'newest';
  state.searchMode = params.get('search') === 'professors' ? 'professors' : 'courses';
  state.searchQuery = params.get('q') || '';
  const compareNames = FEATURE_CONFIG.compareMode
    ? (params.get('compare') || '').split('|').filter(Boolean)
    : [];
  state.compareCourseCode = compareNames.length ? state.currentCourse.course_code : '';
  state.compareSelection = compareNames.filter(name =>
    name !== UNLISTED_INSTRUCTOR && instructors.named.includes(name)
  ).slice(0, FEATURE_CONFIG.comparisonLimit);
  state.comparisonMode = state.compareSelection.length > 0;
}

function openCourse(code, instructor = 'all', shouldNavigate = true) {
  closeSuggestions();
  const course = state.courses.find(item => normalizedCourseCode(item.course_code) === normalizedCourseCode(code));
  if (!course) return false;
  state.currentCourse = course;
  state.currentProfessor = null;
  state.demoProfessorId = null;
  state.selectedInstructor = instructor;
  state.selectedTerm = 'all';
  state.selectedPopulation = '';
  state.populationExplicit = false;
  state.activeTab = 'experience';
  state.compareCourseCode = '';
  state.compareSelection = [];
  state.comparisonPopulation = '';
  state.comparisonMode = false;
  state.gpaRange = 'all';
  state.instructorTableView = 'overview';
  state.instructorSortKey = 'instructor';
  state.instructorSortDirection = 'asc';
  state.expandedInstructorRows.clear();
  const route = courseRoute(code, instructor, 'all', 'experience');
  if (shouldNavigate) {
    navigateToHash(route);
  } else {
    renderCoursePage(true);
  }
  return true;
}

function openProfessor(name, shouldNavigate = true) {
  closeSuggestions();
  const professor = state.professors.find(person => person.name === name);
  if (!professor) return false;
  state.currentProfessor = professor;
  state.currentCourse = null;
  state.demoProfessorId = null;
  state.compareCourseCode = '';
  state.compareSelection = [];
  state.professorSelectedCourse = '';
  state.professorActiveTab = 'experience';
  state.professorCoursesExpanded = false;
  state.selectedInstructor = 'all';
  state.selectedTerm = 'all';
  state.selectedPopulation = '';
  state.populationExplicit = false;
  state.gpaRange = 'all';
  state.instructorTableView = 'overview';
  state.instructorSortKey = 'instructor';
  state.instructorSortDirection = 'asc';
  state.expandedInstructorRows.clear();
  state.expandedProfessorCourseRecords.clear();
  state.comparisonPopulation = '';
  if (shouldNavigate) {
    navigateToHash(professorRoute(name));
  } else {
    renderProfessorPage(true);
  }
  return true;
}

function openResults(mode, query) {
  closeSuggestions();
  if (!queryTokens(query).length) {
    const visibleForm = searchForms.find(isVisibleSearchForm) || searchForms[0];
    showEmptySearchGuidance(visibleForm);
    return;
  }
  state.resultsMode = mode;
  state.resultsQuery = query.trim();
  state.searchMode = mode;
  state.searchQuery = query;
  navigateToHash(resultsRoute(mode, query));
}

function renderResultsPage(focusHeading = false) {
  const prerequisiteFilter = document.getElementById('resultsPrerequisiteFilter');
  const prerequisiteField = prerequisiteFilter?.closest('.results-filter');
  if (prerequisiteField) prerequisiteField.hidden = state.resultsMode !== 'courses';
  if (prerequisiteFilter) prerequisiteFilter.value = state.prerequisiteFilter;
  const allResults = searchResults(state.resultsMode, state.resultsQuery).filter(result => {
    if (state.resultsMode !== 'courses' || state.prerequisiteFilter === 'all') return true;
    return courseMetadata(result.course)?.requirementsStatus === state.prerequisiteFilter;
  });
  document.getElementById('resultsType').textContent = state.resultsMode === 'courses' ? 'Course search' : 'Professor search';
  document.getElementById('resultsTitle').textContent = state.resultsQuery || 'Search results';
  document.getElementById('resultsCount').textContent = state.resultsQuery
    ? `${allResults.length} ${allResults.length === 1 ? 'match' : 'matches'}`
    : 'Enter a course code, title, or professor name to search.';
  const list = document.getElementById('fullResultsList');
  if (state.dataStatus === 'loading') {
    list.innerHTML = '<div class="empty-box" role="status">Loading course and professor records…</div>';
  } else if (state.dataStatus === 'error') {
    list.innerHTML = `<div class="empty-box" role="alert">${escapeHtml(state.dataError || 'Search data could not be loaded.')} <button type="button" class="view-button" data-retry>Retry loading data</button></div>`;
    list.querySelector('[data-retry]').addEventListener('click', loadData);
  } else if (!allResults.length) {
    list.innerHTML = isPublicDemoActive()
      ? `<div class="empty-box public-demo-search-message"><strong>Live academic records aren't available in this prototype.</strong> <a href="${PUBLIC_DEMO_ROUTES.sample}">Explore our sample profile to see how Navigator works.</a></div>`
      : '<div class="empty-box"><strong>No matches found.</strong> Try another course code, title, or name.</div>';
  } else {
    list.innerHTML = allResults.map((result, index) => {
      const { heading, detail } = resultText(result);
      return `<div class="full-result-row">
        <button type="button" class="professor-course-link full-result" data-result-index="${index}">
          <span><strong>${escapeHtml(heading)}</strong><span>${escapeHtml(detail)}</span></span><span aria-hidden="true">→</span>
        </button>
        ${renderResultBookmark(result, heading)}
      </div>`;
    }).join('');
    list.querySelectorAll('[data-result-index]').forEach(button => {
      button.addEventListener('click', () => selectFullResult(allResults[Number(button.dataset.resultIndex)]));
    });
  }
  setPage('results', focusHeading ? '#resultsTitle' : null);
}

function selectFullResult(result) {
  if (result.type === 'course') openCourse(result.course.course_code);
  else openProfessor(result.professor.name);
}

function professorCourses(name) {
  if (state.indexes?.coursesByProfessor) return state.indexes.coursesByProfessor.get(name) || [];
  return state.courses
    .filter(course => courseRows(course.course_code).some(row => instructorName(row) === name))
    .sort((left, right) => left.course_code.localeCompare(right.course_code));
}

function resolveDistributionPopulation(distributions, requested = state.selectedPopulation) {
  const populations = distinct(distributions.map(distribution => distribution.population_scope));
  if (requested) return populations.includes(requested) ? requested : '';
  return populations.length === 1 ? populations[0] : '';
}

function resolveCommonDistributionPopulation(candidateSets, requested = state.selectedPopulation) {
  if (!Array.isArray(candidateSets) || !candidateSets.length || candidateSets.some(set => !Array.isArray(set) || !set.length)) return '';
  const populations = candidateSets.map(set => new Set(set.map(distribution => distribution.population_scope)));
  const common = [...populations[0]].filter(population => populations.every(set => set.has(population)));
  if (requested) return common.includes(requested) ? requested : '';
  return common.length === 1 ? common[0] : '';
}

function professorCourseDistribution(professorName, courseCode, { term = 'all', population = '' } = {}) {
  const distributions = verifiedGradeDistributions(courseCode).filter(distribution =>
    typeof distribution.instructor_name === 'string' && distribution.instructor_name.trim() === professorName);
  const selectedPopulation = resolveDistributionPopulation(distributions, population);
  if (!selectedPopulation) return null;
  const matching = distributions.filter(distribution =>
    distribution.population_scope === selectedPopulation && distributionMatchesScope(distribution, professorName, term));
  if (!matching.length || !matching.every(completeGradeCounts) || !canCombineDistributions(matching)) return null;
  return combineDistributions(matching);
}

function professorWideDistribution(professorName, courses, { term = 'all', population = '' } = {}) {
  const distributions = courses.flatMap(course => verifiedGradeDistributions(course.course_code)
    .filter(distribution =>
      typeof distribution.instructor_name === 'string' && distribution.instructor_name.trim() === professorName));
  const selectedPopulation = resolveDistributionPopulation(distributions, population);
  if (!distributions.length || !selectedPopulation || !distributions.every(completeGradeCounts)) return null;
  const populationMatches = distributions.filter(distribution => distribution.population_scope === selectedPopulation && distributionMatchesScope(distribution, professorName, term));
  if (!populationMatches.length) return null;
  if (new Set(populationMatches.map(distribution => distribution.distribution_id)).size !== populationMatches.length) return null;
  const scopeKeys = populationMatches.map(distribution => {
    const terms = distributionScopeTerms(distribution);
    return terms.length === 1 && distribution.term_code != null
      ? `${distribution.course_code}|${String(distribution.term_code)}|${terms[0]}`
      : '';
  });
  if (scopeKeys.some(key => !key) || new Set(scopeKeys).size !== scopeKeys.length) return null;
  return combineDistributions(populationMatches);
}

function professorCourseChip(course, professorName, selected) {
  const distribution = professorCourseDistribution(professorName, course.course_code, {
    term: state.selectedTerm,
    population: state.selectedPopulation
  });
  const totals = distribution ? gradeOutcomeTotals(distribution) : null;
  const titles = courseTitles(course);
  const title = courseMetadata(course)?.officialTitle || courseTitle(course);
  const gpaLabel = totals?.gpa == null ? '' : `${totals.gpa.toFixed(2)} GPA`;
  const spark = distribution && totals?.outcomes
    ? renderSparkBars(distribution.counts, totals.outcomes, { ariaLabel: `${course.course_code} grade distribution preview` })
    : '';
  const accessibleGpa = gpaLabel || 'GPA unavailable';
  const accessibleLabel = `${course.course_code}, ${title}, ${accessibleGpa}`;
  const requirement = getPrerequisiteIndicator(courseMetadata(course));
  const titleDetail = titles.length > 1 ? `Source-listed titles: ${titles.join(' · ')}` : title;
  return `<button type="button" class="professor-course-chip" data-course-code="${escapeHtml(course.course_code)}" aria-pressed="${String(selected)}" aria-label="${escapeHtml(accessibleLabel)}" title="${escapeHtml(titleDetail)}">
    <span class="professor-course-chip-code">${escapeHtml(course.course_code)}</span><span class="professor-course-chip-title">${escapeHtml(title)}</span>
    ${requirement ? `<span class="professor-course-chip-requirement" style="color:${requirement.color}">${prerequisiteIndicatorIcon(requirement.icon)}${escapeHtml(requirement.label)}</span>` : ''}
    ${gpaLabel ? `<span class="professor-course-chip-gpa">${escapeHtml(gpaLabel)}</span>` : ''}
     ${spark}
  </button>`;
}

function professorCourseMobileRecord(course, professorName, selected, index) {
  const distribution = professorCourseDistribution(professorName, course.course_code, {
    term: state.selectedTerm,
    population: state.selectedPopulation
  });
  const totals = distribution ? gradeOutcomeTotals(distribution) : null;
  const rows = professorOfferingRows(professorName, course.course_code);
  const departments = courseMetadata(course)?.departments || [];
  const terms = distinct(rows.map(row => row.term).filter(Boolean));
  const sectionCount = distribution ? confirmedSectionCount(distribution) : null;
  const detailId = `professor-course-detail-${course.course_code.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-${index}`;
  const expansionKey = `${professorName}|${course.course_code}`;
  const expanded = state.expandedProfessorCourseRecords.has(expansionKey);
  const gpa = totals?.gpa == null ? '' : `GPA ${totals.gpa.toFixed(2)}`;
  const gradeSummary = distribution && totals?.outcomes
    ? `<dl class="mobile-grade-grid">${GRADE_ORDER.map(grade => `<div><dt>${grade}</dt><dd>${((distribution.counts[grade] / totals.outcomes) * 100).toFixed(1)}%</dd></div>`).join('')}</dl>`
    : '<p class="mobile-grade-unavailable">Grade distribution unavailable for this course.</p>';
  return `<div class="professor-mobile-record">
    <div class="professor-mobile-record-main">
      <button type="button" class="professor-course-mobile-select" data-course-code="${escapeHtml(course.course_code)}" aria-pressed="${String(selected)}">
        <span class="professor-course-mobile-code">${escapeHtml(course.course_code)}</span>
        <span class="professor-course-mobile-title">${escapeHtml(courseMetadata(course)?.officialTitle || courseTitle(course))}</span>
      </button>
      ${gpa ? `<span class="professor-mobile-record-gpa">${escapeHtml(gpa)}</span>` : ''}
      <button type="button" class="professor-course-expand" data-professor-expansion-key="${escapeHtml(expansionKey)}" aria-expanded="${String(expanded)}" aria-controls="${detailId}" aria-label="${expanded ? 'Hide' : 'Show'} ${escapeHtml(course.course_code)} teaching record details"><span aria-hidden="true">›</span></button>
    </div>
    <div class="professor-mobile-record-detail" id="${detailId}"${expanded ? '' : ' hidden'}>
      <dl class="professor-mobile-record-meta">
        <div><dt>Department</dt><dd>${escapeHtml(departments.join(' · ') || 'Unavailable')}</dd></div>
        <div><dt>Terms</dt><dd>${escapeHtml(terms.join(' · ') || 'Unavailable')}</dd></div>
        <div><dt>Sections</dt><dd>${sectionCount == null ? 'Unavailable' : escapeHtml(String(sectionCount))}</dd></div>
      </dl>
      <div class="professor-mobile-record-grades"><strong>Grade distribution</strong>${gradeSummary}</div>
    </div>
  </div>`;
}

function selectProfessorCourseContext(courseCode) {
  const normalized = courseCode ? normalizedCourseCode(courseCode) : '';
  const validCourses = state.currentProfessor ? professorCourses(state.currentProfessor.name) : [];
  const selected = validCourses.find(course => normalizedCourseCode(course.course_code) === normalized);
  state.professorSelectedCourse = selected?.course_code || '';
  if (!state.professorSelectedCourse) {
    state.selectedTerm = 'all';
    state.selectedPopulation = '';
    state.populationExplicit = false;
    syncProfessorContextState({ courseCode: '', term: 'all' });
    return;
  }
  const validTerms = professorTerms(state.currentProfessor.name, state.professorSelectedCourse);
  if (state.selectedTerm !== 'all' && !validTerms.includes(state.selectedTerm)) state.selectedTerm = 'all';
  const validPopulations = professorPopulationScopes(state.currentProfessor.name, state.professorSelectedCourse);
  if (!validPopulations.includes(state.selectedPopulation)) {
    state.selectedPopulation = validPopulations.length === 1 ? validPopulations[0] : '';
    state.populationExplicit = false;
  }
  syncProfessorContextState({ courseCode: state.professorSelectedCourse, term: state.selectedTerm });
}

function renderProfessorPage(focusHeading = false, preserveScroll = false) {
  const professor = state.currentProfessor;
  if (!professor) return;
  restoreActualProfessorSurface();
  document.getElementById('professorName').textContent = preferredProfessorDisplayName(professor.name);
  const professorNavigatorButton = document.getElementById('professorNavigatorButton');
  if (professorNavigatorButton) {
    professorNavigatorButton.dataset.navigatorType = 'professor';
    professorNavigatorButton.dataset.navigatorId = professor.name;
    syncNavigatorButton(professorNavigatorButton);
  }
  const departmentInfo = professorDepartmentInfo(professor);
  const departmentNode = document.getElementById('professorDepartment');
  departmentNode.hidden = !departmentInfo.displayed.length;
  departmentNode.textContent = departmentInfo.displayed.length
    ? departmentInfo.displayed.join(' · ')
    : '';
  departmentNode.title = departmentInfo.source === 'teaching'
    ? 'Source-listed teaching departments. This does not establish an official home department.'
    : '';
  const teachingNode = document.getElementById('professorTeachingDepartments');
  const additionalTeaching = departmentInfo.source === 'official'
    ? departmentInfo.teaching.filter(department => !departmentInfo.official.includes(department))
    : [];
  teachingNode.hidden = !additionalTeaching.length;
  teachingNode.textContent = additionalTeaching.join(' · ');
  const courses = professorCourses(professor.name);
  const validCourseCodes = courses.map(course => course.course_code);
  if (!validCourseCodes.includes(state.professorSelectedCourse)) state.professorSelectedCourse = '';
  const list = document.getElementById('professorCourses');
  const visibleLimit = 8;
  const selectedCourse = courses.find(course => course.course_code === state.professorSelectedCourse);
  const firstCourses = courses.slice(0, visibleLimit);
  const visibleCourses = state.professorCoursesExpanded || courses.length <= visibleLimit || !selectedCourse || firstCourses.some(course => course.course_code === selectedCourse.course_code)
    ? (state.professorCoursesExpanded ? courses : firstCourses)
    : [selectedCourse, ...firstCourses.slice(0, visibleLimit - 1)];
  list.innerHTML = `<button type="button" class="professor-course-chip all-courses-chip" data-course-code="" aria-pressed="${String(!state.professorSelectedCourse)}" aria-label="All Courses, professor-wide overview">
    <span class="professor-course-chip-code">All Courses</span>
  </button>${visibleCourses.map(course => professorCourseChip(course, professor.name, course.course_code === state.professorSelectedCourse)).join('')}${courses.length ? '' : '<span class="professor-course-empty">No recorded course records are available.</span>'}`;
  const mobileRecords = list.closest('.professor-course-picker')?.querySelector('.professor-mobile-records');
  if (mobileRecords) {
    mobileRecords.innerHTML = courses.length
      ? `<button type="button" class="professor-course-mobile-select all-courses-mobile-select" data-course-code="" aria-pressed="${String(!state.professorSelectedCourse)}"><span class="professor-course-mobile-code">All Courses</span><span class="professor-course-mobile-title">Professor-wide overview</span></button>${visibleCourses.map((course, index) => professorCourseMobileRecord(course, professor.name, course.course_code === state.professorSelectedCourse, index)).join('')}`
      : '<p class="professor-course-empty">No recorded course records are available.</p>';
  }
  const courseCount = document.getElementById('professorCourseCount');
  courseCount.textContent = `${courses.length} recorded ${courses.length === 1 ? 'course' : 'courses'}`;
  const moreCourses = document.getElementById('professorShowAllCourses');
  moreCourses.hidden = courses.length <= visibleLimit;
  moreCourses.textContent = state.professorCoursesExpanded ? 'Show Fewer Courses' : `Show All ${courses.length} Courses`;
  renderProfessorScope(selectedCourse);
  const professorRows = selectedCourse
    ? professorOfferingRows(professor.name, selectedCourse.course_code)
    : professorOfferingRows(professor.name);
  const professorDistributions = (selectedCourse
    ? verifiedGradeDistributions(selectedCourse.course_code)
    : courses.flatMap(course => verifiedGradeDistributions(course.course_code)))
    .filter(distribution => typeof distribution.instructor_name === 'string' && distribution.instructor_name.trim() === professor.name);
  const populations = distinct(professorDistributions
    .map(distribution => GRADE_POPULATIONS[distribution.population_scope] || distribution.population_scope));
  const sourceTitles = selectedCourse
    ? courseTitles(selectedCourse)
    : distinct(courses.flatMap(courseTitles));
  const detailDepartment = departmentInfo.source === 'official'
    ? 'An official department is shown above; Teaching Departments come from matching course records.'
    : departmentInfo.source === 'teaching'
      ? 'Teaching Departments come from matching course records; they are not an official faculty appointment.'
      : 'No department information is available in the source records.';
  document.getElementById('professorDataDetailsText').innerHTML = renderDataDetailsFields([
    ['Source', DATA_SOURCE_CONFIG.publicSource],
    ['Data type', DATA_SOURCE_CONFIG.dataType],
    ['Terms covered', sortTermRows(professorRows).map(entry => entry.term).join(' · ') || 'Terms not listed'],
    ['Records', `${professorRows.length} ${professorRows.length === 1 ? 'record' : 'records'}`],
    ['Data prepared', state.manifest?.prepared_on || 'Preparation date not listed'],
    ['Grade data', populations.length ? 'Available' : 'Grade data not available yet']
  ], [
    ['Population information', populations.length ? populations.join(', ') : 'Population information not available yet'],
    ['Department mapping', detailDepartment],
    ['Source title variations', sourceTitles.length > 1 ? sourceTitles.join(' · ') : null],
    ['Rates', 'Pass Rate appears only when the source definition and denominator match. A Rate and Withdrawal Rate use reported outcomes.'],
    ['Limits', 'Historical records do not show enrollment, current assignments, live seats, or future teaching. Missing values remain unavailable.'],
    ['Student reviews', 'Verified review records are not included in the supplied data. Temporary entries stay local and do not affect summary metrics.']
  ]);
  list.querySelectorAll('.professor-course-chip').forEach(button => {
    button.addEventListener('click', () => {
      selectProfessorCourseContext(button.dataset.courseCode);
      updateProfessorRoute(true);
      renderProfessorPage(false, true);
      document.querySelector('.professor-course-chip[aria-pressed="true"]')?.focus();
    });
  });
  mobileRecords?.querySelectorAll('.professor-course-mobile-select').forEach(button => {
    button.addEventListener('click', () => {
      selectProfessorCourseContext(button.dataset.courseCode);
      updateProfessorRoute(true);
      renderProfessorPage(false, true);
      document.querySelector('.professor-course-mobile-select[aria-pressed="true"]')?.focus();
    });
  });
  moreCourses.onclick = () => {
    state.professorCoursesExpanded = !state.professorCoursesExpanded;
    renderProfessorPage(false, true);
    document.getElementById('professorShowAllCourses')?.focus();
  };
  renderProfessorDashboard();
  void refreshRemoteReviewsForCourse();
  syncProfessorPinButton();
  renderNavigatorPins();
  if (focusHeading) setPage('professor', '#professorName', { preserveScroll, guided: discoveryState.active });
  else if (!preserveScroll) setPage('professor', null, { guided: discoveryState.active });
}

function renderProfessorDashboard() {
  const professor = state.currentProfessor;
  const course = state.courses.find(item => item.course_code === state.professorSelectedCourse);
  const dashboardTitle = document.getElementById('professor-dashboard-title');
  const gpaPanel = document.getElementById('professor-panel-gpa');
  const experiencePanel = document.getElementById('professor-panel-experience');
  const pickerHost = document.getElementById('professorCoursePickerHost');
  pickerHost?.remove();
  if (!professor) {
    dashboardTitle.textContent = 'Professor Overview';
    gpaPanel.innerHTML = renderUnavailableGpaDashboard('Professor data is unavailable.', { course_code: '' }, { scope: 'professor' });
    experiencePanel.innerHTML = renderProfessorExperiencePanel('');
  } else if (!course) {
    dashboardTitle.textContent = 'Professor Overview';
    const distribution = professorWideDistribution(professor.name, professorCourses(professor.name), {
      term: state.selectedTerm,
      population: state.selectedPopulation
    });
    if (distribution) {
      const totals = gradeOutcomeTotals(distribution);
      const rows = professorCourses(professor.name).flatMap(item => courseRows(item.course_code).filter(row => instructorName(row) === professor.name));
      gpaPanel.innerHTML = `<div class="gpa-grid">
        ${renderGpaSummary({ course: { course_code: '' }, distribution, gpa: totals.gpa, graded: totals.graded, rows, instructorCount: 1, termCount: distinct(rows.map(row => row.term).filter(Boolean)).length, description: null, creditHours: null, scope: 'professor' })}
        ${renderDistributionCard({ title: 'Professor-Wide Grade Distribution', distribution, outcomes: totals.outcomes, notes: ['Only compatible, verified, non-overlapping professor records are aggregated.'] })}
      </div>`;
    } else {
      const rows = professorCourses(professor.name).flatMap(item => courseRows(item.course_code).filter(row => instructorName(row) === professor.name));
      gpaPanel.innerHTML = renderUnavailableGpaDashboard('Professor-wide verified GPA is unavailable for this profile. Course records are kept separate unless compatible, non-overlapping grade data supports an aggregate.', { course_code: '' }, {
        scope: 'professor', rows, instructorCount: 1, termCount: distinct(rows.map(row => row.term).filter(Boolean)).length, description: null, creditHours: null
      });
    }
    experiencePanel.innerHTML = renderProfessorExperiencePanel(professor.name, '', state.selectedTerm);
  } else {
    dashboardTitle.textContent = 'Course-Specific Evidence';
    const terms = distinct(professorOfferingRows(professor.name, course.course_code).map(row => row.term).filter(term => term && (state.selectedTerm === 'all' || term === state.selectedTerm)));
    gpaPanel.innerHTML = renderProfessorGpaPanel(professor.name, course.course_code) + `<section class="instructor-section"><h2 class="section-heading">Recorded teaching terms</h2>${terms.map(term => {
      const distribution = professorCourseDistribution(professor.name, course.course_code, { term, population: state.selectedPopulation });
      const totals = gradeOutcomeTotals(distribution);
      return `<details><summary>${escapeHtml(term)}</summary><p>GPA: ${totals.gpa?.toFixed(2) ?? 'Unavailable'}. Reported outcomes: ${distribution ? totals.outcomes : 'Unavailable'}.</p></details>`;
    }).join('') || 'No recorded terms available.'}</section>`;
    experiencePanel.innerHTML = renderProfessorExperiencePanel(professor.name, course.course_code, state.selectedTerm);
  }
  document.querySelectorAll('.professor-tabs [role="tab"]').forEach(tab => {
    const active = tab.id.endsWith(state.professorActiveTab);
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
  });
  syncTabSlider(document.querySelector('.professor-tabs'));
  gpaPanel.hidden = state.professorActiveTab !== 'gpa';
  experiencePanel.hidden = state.professorActiveTab !== 'experience';
  const pickerMount = document.querySelector('.professor-panel:not([hidden]) .professor-course-picker-mount');
  if (pickerHost) {
    const target = state.professorActiveTab === 'gpa' ? gpaPanel : pickerMount || document.getElementById('professorCoursePickerAnchor');
    target.appendChild(pickerHost);
  }
}

function updateProfessorRoute(push = false) {
  const route = state.demoProfessorId
    ? demoProfessorRoute(state.demoProfessorId, state.professorActiveTab, state.demoCourseSelected)
    : state.currentProfessor ? professorRoute(state.currentProfessor.name) : '';
  if (!route) return;
  if (currentRouteUrl() !== route) {
    const update = push ? history.pushState : history.replaceState;
    update.call(history, null, '', route);
  }
}

function updateCourseFilters() {
  const instructors = courseInstructors(state.currentCourse.course_code);
  const instructorOptions = [...instructors.named];
  if (instructors.hasUnlisted) instructorOptions.push(UNLISTED_INSTRUCTOR);
  instructorFilter.innerHTML = '<option value="all">All Instructors</option>' +
    instructors.named.map(name => `<option value="${escapeHtml(name)}">${escapeHtml(formatInstructorName(name))}</option>`).join('') +
    (instructors.hasUnlisted ? `<option value="${UNLISTED_INSTRUCTOR}">Instructor Not Listed</option>` : '');
  if (!['all', ...instructorOptions].includes(state.selectedInstructor)) state.selectedInstructor = 'all';
  instructorFilter.value = state.selectedInstructor;

  const terms = sortTermRows(instructorFilterRows()).map(entry => entry.term);
  setSelectOptions(termFilter, 'All Terms', terms, state.selectedTerm);
  state.selectedTerm = termFilter.value;

  const distributions = verifiedGradeDistributions(state.currentCourse.course_code);
  const populations = distinct(distributions.map(distribution => distribution.population_scope));
  if (!state.populationExplicit && populations.length === 1 && !populations.includes(state.selectedPopulation)) {
    state.selectedPopulation = populations[0];
  }
  gradePopulationFilter.innerHTML = populations.length === 1
    ? `<option value="${escapeHtml(populations[0])}">${escapeHtml(GRADE_POPULATIONS[populations[0]])}</option>`
    : populations.length > 1
      ? `<option value="">Choose population</option>${populations.map(population => `<option value="${escapeHtml(population)}">${escapeHtml(GRADE_POPULATIONS[population])}</option>`).join('')}`
      : '<option value="">Population information unavailable</option>';
  if (populations.length === 1) {
    gradePopulationFilter.value = populations[0];
    gradePopulationFilter.closest('.field')?.setAttribute('hidden', '');
    gradePopulationFilter.disabled = false;
  } else if (populations.length > 1) {
    gradePopulationFilter.value = state.selectedPopulation;
    gradePopulationFilter.closest('.field')?.removeAttribute('hidden');
    gradePopulationFilter.disabled = false;
  } else {
    gradePopulationFilter.value = '';
    gradePopulationFilter.closest('.field')?.setAttribute('hidden', '');
    gradePopulationFilter.disabled = true;
    gradePopulationFilter.title = 'Verified grade population data is not available for this course.';
  }

  const hasVerifiedGpa = courseInstructors(state.currentCourse.course_code).named
    .some(name => gradeSummaryForInstructor(name)?.gpa != null);
  gpaRangeFilter.innerHTML = hasVerifiedGpa
    ? GPA_RANGE_OPTIONS.map(option => `<option value="${option.value}">${option.label}</option>`).join('')
    : '<option value="all">GPA Range Unavailable</option>';
  gpaRangeFilter.disabled = !hasVerifiedGpa;
  gpaRangeFilter.closest('.field')?.toggleAttribute('hidden', !hasVerifiedGpa);
  gpaRangeFilter.title = hasVerifiedGpa
    ? 'Filter instructors by verified Average GPA.'
    : 'Verified GPA data is not available for this course.';
  gpaRangeFilter.value = hasVerifiedGpa && GPA_RANGE_OPTIONS.some(option => option.value === state.gpaRange)
    ? state.gpaRange : 'all';
  if (!hasVerifiedGpa) state.gpaRange = 'all';

  const hasSecondaryFilters = hasVerifiedGpa || populations.length > 1;
  if (filterPopoverNote) {
    filterPopoverNote.hidden = hasSecondaryFilters;
    filterPopoverNote.textContent = hasSecondaryFilters
      ? ''
      : 'No additional verified filters are available for this course.';
  }
  if (filtersToggleButton) {
    filtersToggleButton.dataset.active = String(
      state.gpaRange !== 'all' || (populations.length > 1 && Boolean(state.selectedPopulation))
    );
  }

  if (reviewModal.classList.contains('open')) return;
  const reviewInstructor = document.getElementById('reviewInstructor');
  reviewInstructor.innerHTML = '<option value="">Select Instructor</option>' +
    instructors.named.map(name => `<option value="${escapeHtml(name)}">${escapeHtml(formatInstructorName(name))}</option>`).join('') +
    (instructors.hasUnlisted ? `<option value="${UNLISTED_INSTRUCTOR}">Instructor Not Listed</option>` : '');
}

function gradeRecordForInstructor(name) {
  if (!state.selectedPopulation || !state.currentCourse) return null;
  const matches = verifiedGradeDistributions(state.currentCourse.course_code).filter(distribution =>
    distribution.population_scope === state.selectedPopulation &&
    distributionMatchesScope(distribution, name, state.selectedTerm));
  if (!matches.length || !matches.every(completeGradeCounts) || !canCombineDistributions(matches)) return null;
  const distribution = combineDistributions(matches);
  return distribution && gradeOutcomeTotals(distribution).outcomes ? distribution : null;
}

function gradeSummaryForInstructor(name) {
  const distribution = gradeRecordForInstructor(name);
  if (!distribution) return null;
  return { distribution, ...gradeOutcomeTotals(distribution) };
}

function gpaMatchesRange(summary) {
  if (state.gpaRange === 'all') return true;
  if (!summary || summary.gpa == null) return false;
  if (state.gpaRange === 'gte_3_5') return summary.gpa >= 3.5;
  if (state.gpaRange === 'gte_3') return summary.gpa >= 3;
  if (state.gpaRange === 'lt_3') return summary.gpa < 3;
  return true;
}

function renderGradeRows(counts, total) {
  return GRADE_ORDER.map(grade => {
    const model = getGradeChartModel({ counts }, total).find(item => item.grade === grade);
    const count = model.count;
    const hasPercentage = model.percentage != null;
    const percentage = model.fillHeight;
    const percentageLabel = hasPercentage ? `${percentage.toFixed(1)}%` : 'N/A';
    const countLabel = count == null ? '–' : String(count);
    const tooltip = `${percentageLabel} · ${countLabel === '–' ? 'count unavailable' : `${countLabel} outcomes`}`;
    return `<div class="grade-column${hasPercentage ? '' : ' is-unavailable'}" role="img" tabindex="0" title="Grade ${grade}: ${tooltip}" data-tooltip="${tooltip}" aria-label="Grade ${grade}, ${percentageLabel}, ${countLabel} reported outcomes">
      <span class="grade-percent">${percentageLabel}</span>
      <div class="vertical-track"><span class="vertical-fill grade-${grade.toLowerCase()}" style="height:${percentage}%;background:${hasPercentage ? GRADE_COLORS[grade] : 'transparent'}"></span></div>
      <strong class="grade-label">${grade}</strong><span class="grade-count">${countLabel}</span>
    </div>`;
  }).join('');
}

function getGradeChartModel(distribution, totalOverride = null) {
  const counts = distribution?.counts || null;
  const valid = counts && GRADE_ORDER.every(grade => Number.isInteger(counts[grade]) && counts[grade] >= 0);
  const total = valid
    ? GRADE_ORDER.reduce((sum, grade) => sum + counts[grade], 0)
    : null;
  const effectiveTotal = valid && Number.isFinite(totalOverride) && totalOverride >= 0
    ? totalOverride
    : total;
  return GRADE_ORDER.map(grade => {
    const count = valid ? counts[grade] : null;
    const percentage = count !== null && effectiveTotal > 0 ? count / effectiveTotal * 100 : null;
    return {
      grade,
      count,
      percentage,
      fillHeight: percentage ?? 0,
      countLabel: count === null ? '–' : String(count),
      percentageLabel: percentage === null ? 'N/A' : `${percentage.toFixed(1)}%`
    };
  });
}

function renderUnavailableGradeRows(message = 'Grade distribution is unavailable for this selection.') {
  return renderGradeRows(null, null);
}

function documentedPassRate(distribution) {
  const value = Number(distribution?.pass_rate ?? distribution?.pass_rate_percent);
  const definition = firstNonEmptyValue([
    distribution?.pass_rate_definition,
    distribution?.pass_definition
  ]);
  if (!Number.isFinite(value) || value < 0 || value > 100 || !definition) return null;
  const hasExplicitNumerator = distribution?.pass_rate_numerator !== undefined || distribution?.pass_count !== undefined;
  const hasExplicitDenominator = distribution?.pass_rate_denominator !== undefined || distribution?.pass_denominator !== undefined;
  const basis = passRateBasis(distribution);
  if (hasExplicitNumerator || hasExplicitDenominator) {
    if (!hasExplicitNumerator || !hasExplicitDenominator || !basis) return null;
  }
  if (!basis || basis.denominator <= 0) return null;
  const expected = basis.numerator / basis.denominator * 100;
  return Math.abs(expected - value) <= 0.05 ? { value, definition } : null;
}

function rateDataFor(distribution, outcomes) {
  const pass = documentedPassRate(distribution);
  return {
    passRate: pass?.value ?? null,
    passDefinition: pass?.definition || '',
    aRate: outcomes ? distribution.counts.A / outcomes * 100 : null,
    withdrawalRate: outcomes ? distribution.counts.W / outcomes * 100 : null
  };
}

function renderRateStrip(rateData = null) {
  const items = [];
  const passValue = rateData?.passRate == null ? 'N/A' : `${rateData.passRate.toFixed(1)}%`;
  const aValue = rateData?.aRate == null ? 'N/A' : `${rateData.aRate.toFixed(1)}%`;
  const withdrawalValue = rateData?.withdrawalRate == null ? 'N/A' : `${rateData.withdrawalRate.toFixed(1)}%`;
  items.push(`<div><span>Pass Rate</span><strong class="${passValue === 'N/A' ? 'rate-unavailable' : ''}">${passValue}</strong><small>${escapeHtml(rateData?.passDefinition || 'Documented definition unavailable')}</small></div>`);
  items.push(`<div><span>A Rate</span><strong class="${aValue === 'N/A' ? 'rate-unavailable' : ''}">${aValue}</strong><small>A outcomes / all reported outcomes</small></div>`);
  items.push(`<div><span>Withdrawal Rate</span><strong class="${withdrawalValue === 'N/A' ? 'rate-unavailable' : ''}">${withdrawalValue}</strong><small>W outcomes / all reported outcomes</small></div>`);
  return `<div class="rate-strip" aria-label="Grade rate summaries">${items.join('')}</div>`;
}

function renderDistributionCard({
  title = 'Grade Distribution',
  distribution = null,
  outcomes = null,
  message = '',
  notes = []
}) {
  const available = Boolean(distribution && completeGradeCounts(distribution));
  const unavailableMessage = message || 'Verified grade counts were not supplied for this selection.';
  const chart = available
    ? renderGradeRows(distribution.counts, outcomes)
    : renderUnavailableGradeRows(unavailableMessage);
  const chartSummary = available
    ? GRADE_ORDER.map(grade => `${grade} ${((distribution.counts[grade] / outcomes) * 100).toFixed(1)} percent, ${distribution.counts[grade]} reported outcomes`).join('; ')
    : GRADE_ORDER.map(grade => `${grade} percentage N/A, count unavailable`).join('; ');
  const noteMarkup = notes.map(note => `<p class="gpa-note">${note}</p>`).join('');
  return `<article class="card distribution-card">
    <div class="card-header"><h3 class="card-title">${escapeHtml(title)}</h3><span class="distribution-scale">Aggregate Outcome %</span></div>
     <div class="grade-table vertical-grade-table" aria-label="${escapeHtml(`${title}: ${chartSummary}`)}">${chart}</div>
    ${renderRateStrip(available ? rateDataFor(distribution, outcomes) : null)}
    ${noteMarkup}
  </article>`;
}

function renderUnavailableGpaDashboard(message, course = state.currentCourse || { course_code: '' }, summaryOptions = {}) {
  return `<div class="gpa-grid">
    ${renderGpaSummary({ course, ...summaryOptions })}
    ${renderDistributionCard({ message })}
  </div><div class="course-filter-anchor" id="gpaFilterAnchor"></div>`;
}

function renderProfessorGpaPanel(professorName, courseCode) {
  const course = state.courses.find(item => item.course_code === courseCode) || { course_code: courseCode };
  const rows = professorOfferingRows(professorName, courseCode);
  const distributions = verifiedGradeDistributions(courseCode).filter(distribution =>
    typeof distribution.instructor_name === 'string' && distribution.instructor_name.trim() === professorName);
  const population = resolveDistributionPopulation(distributions, state.selectedPopulation);
  if (!population) {
    return renderUnavailableGpaDashboard(
      distributions.length ? 'Multiple grade populations require an explicit selection before this professor-course GPA can be shown.' : 'No verified professor-course grade distribution is available.',
      course,
      { scope: 'professor', rows, instructorCount: 1, termCount: distinct(rows.map(row => row.term).filter(Boolean)).length }
    );
  }
  const matching = distributions.filter(distribution =>
    distribution.population_scope === population && distributionMatchesScope(distribution, professorName, state.selectedTerm));
  if (!matching.length) {
    return renderUnavailableGpaDashboard('No verified professor-course grade distribution matches this term and population.', course, {
      scope: 'professor', rows, instructorCount: 1, termCount: distinct(rows.map(row => row.term).filter(Boolean)).length
    });
  }
  if (!matching.every(completeGradeCounts) || !canCombineDistributions(matching)) {
    return renderUnavailableGpaDashboard('Verified professor-course distributions overlap or lack exact non-overlapping terms.', course, {
      scope: 'professor', rows, instructorCount: 1, termCount: distinct(rows.map(row => row.term).filter(Boolean)).length
    });
  }
  const distribution = combineDistributions(matching);
  if (!distribution) {
    return renderUnavailableGpaDashboard('Verified professor-course grade data is unavailable for this exact scope.', course, {
      scope: 'professor', rows, instructorCount: 1, termCount: distinct(rows.map(row => row.term).filter(Boolean)).length
    });
  }
  const { outcomes, graded, gpa } = gradeOutcomeTotals(distribution);
  if (!outcomes) return renderUnavailableGpaDashboard('No reported grade outcomes are available for this professor-course selection.', course, {
    scope: 'professor', rows, instructorCount: 1, termCount: distinct(rows.map(row => row.term).filter(Boolean)).length
  });
  return `<div class="gpa-grid">
    ${renderGpaSummary({ course, distribution, gpa, graded, rows, instructorCount: 1, termCount: distinct(rows.map(row => row.term).filter(Boolean)).length, scope: 'professor' })}
    ${renderDistributionCard({
      title: 'Professor-Course Grade Distribution',
      distribution,
      outcomes,
      notes: [
        'Verified professor-specific records only.'
      ]
    })}
  </div>`;
}

function renderGpaPanel() {
  const distributions = verifiedGradeDistributions(state.currentCourse.course_code);
  const populations = distinct(distributions.map(distribution => distribution.population_scope));
  if (!state.populationExplicit && !populations.includes(state.selectedPopulation)) {
    state.selectedPopulation = populations.length === 1 ? populations[0] : '';
  }
  const matches = state.selectedPopulation
    ? distributions.filter(distribution =>
      distribution.population_scope === state.selectedPopulation && distributionMatchesScope(distribution))
    : [];
  const canCombine = canCombineDistributions(matches);
  let content;

  if (!populations.length) {
    content = renderUnavailableGpaDashboard('Verified grade data is unavailable for this selection. Historical listings do not establish GPA, enrollment, or section counts.');
  } else if (!state.selectedPopulation) {
    content = renderUnavailableGpaDashboard('Choose a grade population. UNG-only and shared eCore records are kept separate.');
  } else if (!matches.length) {
    content = renderUnavailableGpaDashboard('No verified grade distribution matches the selected instructor and term.');
  } else if (matches.length > 1 && !canCombine) {
    content = renderUnavailableGpaDashboard('Matching verified records overlap or lack exact non-overlapping term coverage.');
  } else if (!matches.every(completeGradeCounts)) {
    content = renderUnavailableGpaDashboard('Verified grade counts are incomplete or suppressed; percentages are unavailable.');
  } else {
    const distribution = combineDistributions(matches);
    if (!distribution) {
      content = renderUnavailableGpaDashboard('Verified grade data is unavailable for this exact population and term scope.');
    } else {
      const { outcomes, graded, gpa } = gradeOutcomeTotals(distribution);
      content = outcomes
        ? `<div class="gpa-grid">
            ${renderGpaSummary({ course: state.currentCourse, distribution, gpa, graded })}
            ${renderDistributionCard({
              distribution,
              outcomes,
              notes: [
                `GPA is weighted from A-F outcomes; W is excluded. Percentages use the ${outcomes} reported A-W outcomes.`
              ]
            })}
          </div><div class="course-filter-anchor" id="gpaFilterAnchor"></div>`
        : renderUnavailableGpaDashboard('No reported grade outcomes are available for this selection.');
    }
  }
  panelGpa.innerHTML = content;
}

function normalizeReviewRating(value) {
  if (value === null || value === undefined || typeof value === 'boolean') return null;
  if (typeof value === 'string' && !value.trim()) return null;
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  const rating = Number(value);
  return Number.isFinite(rating) && rating >= 1 && rating <= 5 ? rating : null;
}

function getReviewQualityVisual(value) {
  const rating = normalizeReviewRating(value);
  if (rating === null) return {
    available: false,
    displayValue: 'N/A',
    color: 'var(--text-secondary)',
    fillPercent: 0,
    label: 'Not available'
  };
  const level = Math.round(rating);
  return {
    available: true,
    displayValue: rating.toFixed(1),
    color: REVIEW_QUALITY_SCALE[level - 1].color,
    fillPercent: rating / 5 * 100,
    label: `${rating.toFixed(1)} out of 5`
  };
}

function getReviewDifficultyVisual(value) {
  const rating = normalizeReviewRating(value);
  const segments = Array.from({ length: 5 }, (_, index) => ({
    fillPercent: rating === null ? 0 : Math.max(0, Math.min(1, rating - index)) * 100,
    color: rating === null ? 'var(--text-secondary)' : REVIEW_DIFFICULTY_SCALE[Math.round(rating) - 1].color
  }));
  return {
    available: rating !== null,
    displayValue: rating === null ? 'N/A' : rating.toFixed(1),
    color: rating === null ? 'var(--text-secondary)' : REVIEW_DIFFICULTY_SCALE[Math.round(rating) - 1].color,
    segments,
    label: rating === null ? 'Not available' : `${rating.toFixed(1)} out of 5`
  };
}

function getReviewTakeAgainVisual(value) {
  const normalized = typeof value === 'string' ? value.trim().toLocaleLowerCase() : value;
  if (normalized === true || normalized === 'yes') return { available: true, displayValue: 'Yes', color: ACADEMIC_COLOR_SYSTEM.green, label: 'Would take again' };
  if (normalized === false || normalized === 'no') return { available: true, displayValue: 'No', color: ACADEMIC_COLOR_SYSTEM.red, label: 'Would not take again' };
  return { available: false, displayValue: 'N/A', color: 'var(--text-secondary)', label: 'Not available' };
}

function getReviewGradeVisual(value) {
  const normalized = typeof value === 'string' ? value.trim().toUpperCase() : '';
  const baseGrade = normalized.match(/^[ABCDFW]/)?.[0] || '';
  if (!baseGrade || !Object.prototype.hasOwnProperty.call(REVIEW_GRADE_COLORS, baseGrade)) {
    return { available: false, displayValue: 'N/A', color: 'var(--text-secondary)', label: 'Not available' };
  }
  return { available: true, displayValue: normalized, color: REVIEW_GRADE_COLORS[baseGrade], label: `Self-reported grade ${normalized}` };
}

function reviewThumbsUpIcon() {
  return '<svg class="review-helpful-icon" aria-hidden="true" viewBox="0 0 24 24" focusable="false"><path d="M7.5 10.25v9.25H4.25a1.25 1.25 0 0 1-1.25-1.25v-6.75a1.25 1.25 0 0 1 1.25-1.25H7.5Zm0 0 3.3-6.1a1.8 1.8 0 0 1 3.38.86v2.5h4.18a2 2 0 0 1 1.96 2.39l-1.2 6.75a2 2 0 0 1-1.96 1.66H7.5V10.25Z"/></svg>';
}

function renderReviewQualityTrack(value) {
  const visual = getReviewQualityVisual(value);
  return `<span class="review-quality-track" role="img" aria-label="Teaching quality ${escapeHtml(visual.label)}"><span class="review-quality-fill" style="width:${visual.fillPercent}%;background:${visual.color}"></span></span>`;
}

function renderReviewDifficultyScale(value) {
  const visual = getReviewDifficultyVisual(value);
  return `<span class="review-difficulty-scale" role="img" aria-label="Course difficulty ${escapeHtml(visual.label)}">${visual.segments.map(segment => `<span class="review-difficulty-segment"><span class="review-difficulty-fill" style="width:${segment.fillPercent}%;background:${segment.color}"></span></span>`).join('')}</span>`;
}

function renderReviewMetric(label, value, content, className = '') {
  return `<div class="student-review-metric${className ? ` ${className}` : ''}"><span class="student-review-label">${escapeHtml(label)}</span>${content}</div>`;
}

function isValidTemporaryReview(entry) {
  return Boolean(entry &&
    Number.isInteger(Number(entry.quality)) && Number(entry.quality) >= 1 && Number(entry.quality) <= 5 &&
    Number.isInteger(Number(entry.difficulty)) && Number(entry.difficulty) >= 1 && Number(entry.difficulty) <= 5 &&
    (entry.again === 'Yes' || entry.again === 'No'));
}

function sortTemporaryReviews(reviews) {
  return [...reviews].sort((left, right) => {
    const order = Date.parse(left.timestamp) - Date.parse(right.timestamp) ||
      String(left.id).localeCompare(String(right.id));
    return state.reviewSort === 'newest' ? -order : order;
  });
}

function aggregateExperienceReviews(reviews = []) {
  const validReviews = reviews.filter(isValidTemporaryReview);
  const ratings = Object.fromEntries(EXPERIENCE_RATING_SCALE.map(({ value }) => [value, 0]));
  let qualityTotal = 0;
  let difficultyTotal = 0;
  let wouldTakeAgainYes = 0;
  validReviews.forEach(review => {
    const quality = Number(review.quality);
    ratings[quality] += 1;
    qualityTotal += quality;
    difficultyTotal += Number(review.difficulty);
    if (review.again === 'Yes') wouldTakeAgainYes += 1;
  });
  const responseCount = validReviews.length;
  return {
    reviews: validReviews,
    verifiedReviews: validReviews.filter(review => review.source === 'api').length,
    responseCount,
    quality: responseCount ? qualityTotal / responseCount : null,
    difficulty: responseCount ? difficultyTotal / responseCount : null,
    wouldTakeAgain: responseCount ? wouldTakeAgainYes / responseCount * 100 : null,
    ratings
  };
}

async function frontendApiRequest(path, { method = 'GET', body = null, session = false } = {}) {
  if (!FRONTEND_API_CONFIG.enabled || (state.dataSource !== 'api' && path !== '/api/v1/frontend/bootstrap')) throw new Error('The local academic API is not active.');
  const url = new URL(path, FRONTEND_API_CONFIG.baseUrl);
  const endpoints = { GET: ['/api/v1/frontend/bootstrap', '/api/v1/reviews'], POST: ['/api/v1/local/auth/session', '/api/v1/reviews'] };
  if (url.origin !== FRONTEND_API_CONFIG.baseUrl || !endpoints[method]?.includes(url.pathname)) throw new Error('Unsupported local API destination.');
  const headers = { Accept: 'application/json' };
  const token = session ? state.apiSessionToken : FRONTEND_API_CONFIG.token;
  if (!token) throw new Error('A local authenticated session is required.');
  headers.Authorization = `Bearer ${token}`;
  if (body !== null) headers['Content-Type'] = 'application/json';
  const response = await fetch(url, {
    redirect: 'error',
    method,
    headers,
    body: body === null ? undefined : JSON.stringify(body)
  });
  let payload = null;
  try { payload = await response.json(); } catch { /* preserve the HTTP failure below */ }
  if (!response.ok) {
    const message = payload?.error?.message || `Local academic API request failed (HTTP ${response.status}).`;
    const error = new Error(message);
    error.code = payload?.error?.code || 'api_request_failed';
    error.status = response.status;
    if (response.status === 429) error.retrySeconds = Number(response.headers.get('Retry-After')) || 1;
    throw error;
  }
  return payload;
}

async function ensureFrontendApiSession() {
  if (state.apiSessionToken) return state.apiSessionToken;
  if (!FRONTEND_API_CONFIG.localAuth || !FRONTEND_API_CONFIG.userId) {
    throw new Error('Local authenticated review submissions are not configured for this page.');
  }
  const payload = await frontendApiRequest('/api/v1/local/auth/session', {
    method: 'POST',
    body: { userId: FRONTEND_API_CONFIG.userId }
  });
  const token = payload?.data?.sessionToken;
  if (typeof token !== 'string' || !token) throw new Error('The local academic session could not be started.');
  state.apiSessionToken = token;
  return token;
}

function apiReviewToLocalEntry(review, courseCode) {
  const rows = courseRows(courseCode);
  const instructor = review.professorId && rows.find(row => row.professor_id === review.professorId && row.identity_status === 'verified');
  const term = review.termId && rows.find(row => row.term_id === review.termId);
  return {
    id: `api-${review.reviewId}`,
    source: 'api',
    timestamp: review.publishedMonth || review.createdAt || new Date().toISOString(),
    courseCode,
    dataScope: 'actual',
    instructor: instructor ? instructorName(instructor) : '',
    term: term?.term || review.termCode || 'all',
    quality: review.quality,
    difficulty: review.difficulty,
    again: review.wouldTakeAgain === true ? 'Yes' : review.wouldTakeAgain === false ? 'No' : '',
    grade: review.selfReportedGrade || '',
    mood: review.mood || null,
    text: review.reviewText || '',
    categories: [],
    helpful: review.helpfulCount || 0
  };
}

function remoteScopeQuery(courseCode, professorName, term, population) {
  if (state.dataSource !== 'api' || population || (!courseCode && !professorName)) return '';
  const query = new URLSearchParams();
  const course = courseCode && state.courses.find(item => item.course_code === courseCode);
  if (courseCode && !course?.course_id) return '';
  if (course) query.set('courseId', course.course_id);
  const rows = professorName ? professorOfferingRows(professorName, courseCode) : courseRows(courseCode);
  if (professorName) {
    const ids = distinct(rows.filter(row => row.identity_status === 'verified').map(row => row.professor_id).filter(Boolean));
    if (ids.length !== 1) return '';
    query.set('professorId', ids[0]);
  }
  if (term && term !== 'all') {
    const ids = distinct(rows.filter(row => row.term === term).map(row => row.term_id).filter(Boolean));
    if (ids.length !== 1) return '';
    query.set('termId', ids[0]);
  }
  return query.toString();
}

function activeRemoteScope() {
  return state.currentProfessor
    ? remoteScopeQuery(state.professorSelectedCourse, state.currentProfessor.name, state.selectedTerm, state.selectedPopulation)
    : remoteScopeQuery(state.currentCourse?.course_code, state.selectedInstructor === 'all' ? '' : state.selectedInstructor, state.selectedTerm, state.selectedPopulation);
}

async function refreshRemoteReviewsForCourse() {
  const key = activeRemoteScope();
  const cache = state.reviewScopes;
  if (!key || cache.has(key)) return;
  cache.set(key, null);
  try {
    const payload = await frontendApiRequest(`/api/v1/reviews?${key}`);
    if (state.reviewScopes !== cache || !cache.has(key)) return;
    const { statistics, reviews } = payload.data;
    const entries = reviews.map(review => {
      const course = state.courses.find(item => item.course_id === review.courseId);
      return course ? apiReviewToLocalEntry(review, course.course_code) : null;
    }).filter(Boolean);
    const summary = aggregateExperienceReviews([]);
    if (statistics?.available) {
      Object.assign(summary, {
        verifiedReviews: statistics.reviewCount, quality: statistics.averageQuality,
        difficulty: statistics.averageDifficulty, wouldTakeAgain: statistics.wouldTakeAgainPercent,
        ratings: statistics.ratings, responseCount: Object.values(statistics.ratings).reduce((sum, count) => sum + count, 0)
      });
    }
    summary.reviews = entries;
    cache.set(key, summary);
    if (activeRemoteScope() !== key) return;
    if (state.currentProfessor) renderProfessorDashboard();
    else if (state.currentCourse) renderCoursePage(false, true);
    renderNavigatorPins();
  } catch {
    cache.delete(key);
    state.dataWarnings.push('Approved Student Experience records could not be loaded.');
  }
}

function localReviewsForCurrentScope() {
  if (!state.currentCourse) return [];
  return sortTemporaryReviews(state.localEntries.filter(entry =>
    entry.courseCode === state.currentCourse.course_code &&
    (state.selectedInstructor === 'all' ||
      (state.selectedInstructor === UNLISTED_INSTRUCTOR ? entry.instructor === '' : entry.instructor === state.selectedInstructor)) &&
    (state.selectedTerm === 'all' || entry.term === state.selectedTerm)
  ));
}

function localReviewsForProfessorScope(professorName, courseCode = '', term = state.selectedTerm) {
  if (!professorName) return [];
  return sortTemporaryReviews(state.localEntries.filter(entry =>
    entry.instructor === professorName &&
    (!courseCode || entry.courseCode === courseCode) &&
    (term === 'all' || entry.term === term)
  ));
}

function renderExperienceRatingBars(summary, { sample = false } = {}) {
  const unavailable = !summary.responseCount;
  return `<div class="rating-bars${sample ? ' sample-rating-bars' : ''}">${EXPERIENCE_RATING_SCALE.map(({ value, label, color }) => {
    const count = unavailable ? null : summary.ratings[value];
    const percentage = count == null ? null : count / summary.responseCount * 100;
    const width = percentage == null ? 0 : Math.max(0, Math.min(100, percentage));
    const percentageLabel = percentage == null ? 'N/A' : `${percentage.toFixed(percentage % 1 ? 1 : 0)} percent`;
    const countLabel = count == null ? 'N/A' : `${count} ${count === 1 ? 'response' : 'responses'}`;
    const title = `${value}, ${label}: ${percentageLabel}; ${countLabel}`;
    return `<div class="rating-bar rating-${value}" tabindex="0" role="img" title="${escapeHtml(title)}" aria-label="${escapeHtml(title)}">
      <span class="rating-bar-label"><strong>${value}</strong> ${label}</span>
      <span class="rating-bar-track"><span class="rating-bar-fill" style="width:${width}%;background:${color}"></span></span>
      <span class="rating-bar-count">${count == null ? '–' : count}</span>
    </div>`;
  }).join('')}</div>`;
}

function renderExperienceSummary(summary, { includeProfessorPicker = false } = {}) {
  const hasTemporaryReviews = Boolean(summary.responseCount);
  const hasVerifiedReviews = Boolean(summary.verifiedReviews);
  const quality = hasTemporaryReviews ? formatAcademicMetric(summary.quality, 1) : null;
  const hasQuality = quality != null && quality !== 'N/A';
  const responseLabel = hasTemporaryReviews ? `${summary.responseCount} student ratings` : 'N/A';
  return `<div class="experience-summary${hasTemporaryReviews ? '' : ' is-unavailable'}" aria-label="${hasTemporaryReviews ? 'Temporary student experience summary; Overall Teaching Quality' : 'Student experience summary; Overall Teaching Quality'}">
    <article class="experience-score-card">
      ${renderProfilePrimaryMetric({
        value: quality,
        scale: hasQuality ? '/ 5' : '',
        label: 'Quality',
        coverage: responseLabel,
        ariaLabel: hasQuality ? `Quality ${quality} out of 5; ${responseLabel}` : 'Teaching quality unavailable'
      })}
      ${renderExperienceMetricStack({
        quality: hasTemporaryReviews ? summary.quality : null,
        wouldTakeAgain: hasTemporaryReviews ? summary.wouldTakeAgain : null,
        difficulty: hasTemporaryReviews ? summary.difficulty : null,
        ariaLabel: hasTemporaryReviews ? 'Temporary student experience metrics' : 'Student experience metrics unavailable for this selection'
      })}
      ${hasTemporaryReviews ? `<p class="experience-availability">${hasVerifiedReviews ? 'Approved Student Experience results from the local academic service.' : 'Temporary demonstration results only. These reviews are local, not verified, and not published.'}</p>` : ''}
    </article>
    <article class="rating-distribution">
      <h3 class="card-title">Rating Distribution</h3>
      ${renderExperienceRatingBars(summary)}
      <p class="experience-availability">${hasTemporaryReviews ? 'Temporary demonstration results · counts reflect this selection.' : 'Temporary rating counts are unavailable for this selection.'}</p>
    </article>
      ${includeProfessorPicker ? '<div class="professor-course-picker-mount" id="professorCoursePickerMountExperience"></div>' : ''}
  </div>`;
}

function renderExperienceMetricStack({ quality = null, wouldTakeAgain = null, difficulty = null, ariaLabel = 'Student experience metrics' } = {}) {
  const qualityValue = quality != null && quality !== '' && Number.isFinite(Number(quality)) ? Number(quality) : null;
  const againValue = wouldTakeAgain != null && wouldTakeAgain !== '' && Number.isFinite(Number(wouldTakeAgain)) ? Number(wouldTakeAgain) : null;
  const difficultyValue = difficulty != null && difficulty !== '' && Number.isFinite(Number(difficulty)) ? Number(difficulty) : null;
  const qualityPercent = qualityValue == null ? 0 : Math.max(0, Math.min(100, qualityValue / 5 * 100));
  const difficultySegments = Array.from({ length: 5 }, (_, index) =>
    `<span class="${difficultyValue != null && index < Math.round(difficultyValue) ? 'is-active' : ''}"></span>`
  ).join('');
  return `<div class="experience-metric-list" aria-label="${escapeHtml(ariaLabel)}">
    <div class="experience-metric ${qualityValue == null ? 'is-unavailable' : ''}">
      <div class="experience-metric-head"><span>Teaching Quality</span><strong>${qualityValue == null ? 'N/A' : `${qualityValue.toFixed(1)} / 5`}</strong></div>
      <div class="metric-progress" role="img" aria-label="Teaching Quality ${qualityValue == null ? 'N/A' : `${qualityValue.toFixed(1)} out of 5`}"><span style="width:${qualityPercent}%"></span></div>
    </div>
    <div class="experience-metric ${againValue == null ? 'is-unavailable' : ''}">
      <div class="experience-metric-head"><span>Would Take Again</span><strong>${againValue == null ? 'N/A' : `${againValue.toFixed(0)}%`}</strong></div>
      <div class="metric-progress" role="img" aria-label="Would Take Again ${againValue == null ? 'N/A' : `${againValue.toFixed(0)} percent`}"><span style="width:${againValue == null ? 0 : Math.max(0, Math.min(100, againValue))}%"></span></div>
    </div>
    <div class="experience-metric ${difficultyValue == null ? 'is-unavailable' : ''}">
      <div class="experience-metric-head"><span>Difficulty</span><strong>${difficultyValue == null ? 'N/A' : `${difficultyValue.toFixed(1)} / 5`}</strong></div>
      <div class="difficulty-scale" role="img" aria-label="Course difficulty ${difficultyValue == null ? 'N/A' : `${difficultyValue.toFixed(1)} out of 5`}">${difficultySegments}</div>
    </div>
  </div>`;
}

// "Based on 0 verified ratings" is intentionally not rendered when data is missing.
function renderUnavailableExperiencePanel(message = 'Verified student experience data unavailable.', { includeProfessorPicker = false } = {}) {
  // “Based on 0 verified ratings” is intentionally not rendered: missing data is unavailable, not zero.
  const summary = { responseCount: 0, quality: null, difficulty: null, wouldTakeAgain: null, ratings: Object.fromEntries(EXPERIENCE_RATING_SCALE.map(({ value }) => [value, null])) };
  return renderExperienceSummary(summary, { includeProfessorPicker });
}

function renderProfessorExperiencePanel(professorName, courseCode = '', term = state.selectedTerm) {
  const summary = state.reviewScopes.get(activeRemoteScope()) || aggregateExperienceReviews(localReviewsForProfessorScope(professorName, courseCode, term));
  return `${renderExperienceSummary(summary, { includeProfessorPicker: true })}
    <section class="reviews-panel professor-reviews-panel" aria-labelledby="professor-reviews-title">
      <div class="review-section-head"><h3 id="professor-reviews-title" class="card-title">Student Reviews</h3>${reviewEntryAction("professorShareExperienceButton")}</div>
      ${summary.reviews.length ? renderTemporaryReviewList(summary.reviews) : '<div class="review-empty-state"><strong>No approved student reviews available for this selection.</strong></div>'}
    </section>`;
}

const MOOD_CONFIG = Object.freeze({
  happy: { label: 'Happy', asset: '/pngs/green smile.png' },
  neutral: { label: 'Neutral', asset: '/pngs/yellow smile.png' },
  sad: { label: 'Sad', asset: '/pngs/red smile.png' },
  angry: { label: 'Angry', asset: '/pngs/angry smile.png' }
});
const ANGRY_MOOD_TRIGGER = /\b(frustrat(?:ed|ing|ion)|furious|angry|infuriating|upset)\b/i;
function syncMoodPicker() {
  const field = document.getElementById('reviewMood');
  const unlocked = ANGRY_MOOD_TRIGGER.test(document.getElementById('reviewText').value);
  if (!unlocked && field.value === 'angry') field.value = '';
  experienceForm.querySelectorAll('[data-review-mood]').forEach(button => {
    if (button.dataset.reviewMood === 'angry') {
      if (button.hidden && unlocked) document.getElementById('moodNotice').textContent = 'Angry mood option available.';
      if (!unlocked) document.getElementById('moodNotice').textContent = '';
      button.hidden = !unlocked;
    }
    button.setAttribute('aria-pressed', String(field.value === button.dataset.reviewMood));
  });
}
function renderStudentReviewCard(entry) {
  const mood = Object.hasOwn(MOOD_CONFIG, entry.mood) ? MOOD_CONFIG[entry.mood] : null;
  const isApiReview = entry.source === 'api';
  const isDemoReview = state.demoEntries.some(item => item.id === entry.id);
  const course = isDemoReview ? demoCourseRecord() : state.courses.find(item => item.course_code === entry.courseCode);
  const quality = getReviewQualityVisual(entry.quality);
  const difficulty = getReviewDifficultyVisual(entry.difficulty);
  const takeAgain = getReviewTakeAgainVisual(entry.again);
  const grade = getReviewGradeVisual(entry.grade);
  const submitted = new Date(entry.timestamp);
  const dateLabel = Number.isNaN(submitted.getTime()) ? 'Date unavailable' : submitted.toLocaleDateString();
  const dateValue = Number.isNaN(submitted.getTime()) ? '' : submitted.toISOString();
  const categories = Array.isArray(entry.categories) ? entry.categories : [];
  const helpfulCount = Number.isFinite(Number(entry.helpful)) ? Number(entry.helpful) : 0;
  return `<article class="review-card student-review-card${isApiReview ? '' : ' temporary-review-card'}">
    ${mood ? `<div class="student-review-mood"><img src="${mood.asset}" alt=""><span>${mood.label}</span></div>` : ''}<div class="student-review-main"><header class="student-review-header">
      <div class="student-review-course">
        <div class="student-review-course-line"><strong class="student-review-code">${escapeHtml(entry.courseCode)}</strong>${course ? `<span class="student-review-title">${escapeHtml(courseTitle(course))}</span>` : ''}</div>
        <p class="student-review-context">${escapeHtml(displayInstructor(entry.instructor || UNLISTED_INSTRUCTOR))} · ${escapeHtml(entry.term)}</p>
      </div>
      <time class="student-review-date"${dateValue ? ` datetime="${escapeHtml(dateValue)}"` : ''}>${escapeHtml(dateLabel)}</time>
    </header>
    <div class="student-review-metrics" aria-label="Review metrics">
      ${renderReviewMetric('Quality', quality.displayValue, `<strong class="student-review-value" style="color:${quality.color}">${escapeHtml(quality.displayValue)}${quality.available ? ' / 5' : ''}</strong>${renderReviewQualityTrack(entry.quality)}`)}
      ${renderReviewMetric('Difficulty', difficulty.displayValue, `<strong class="student-review-value" style="color:${difficulty.color}">${escapeHtml(difficulty.displayValue)}${difficulty.available ? ' / 5' : ''}</strong>${renderReviewDifficultyScale(entry.difficulty)}`)}
      ${renderReviewMetric('Take again', takeAgain.displayValue, `<strong class="student-review-value" style="color:${takeAgain.color}">${escapeHtml(takeAgain.displayValue)}</strong>`)}
      ${renderReviewMetric('Self-Reported Grade', grade.displayValue, `<strong class="student-review-value" style="color:${grade.color}">${escapeHtml(grade.displayValue)}</strong>`)}
    </div>
    <div class="student-review-content">
      <p class="student-review-text">${escapeHtml(entry.text)}</p>
      ${categories.length ? `<div class="student-review-tags" aria-label="Review categories">${categories.map(category => `<span class="student-review-tag">${escapeHtml(category)}</span>`).join('')}</div>` : ''}
    </div>
    <footer class="student-review-footer">
      <button class="student-review-helpful${entry.helpfulByVisitor ? ' is-selected' : ''}" type="button" data-review-helpful="${escapeHtml(entry.id)}" aria-pressed="${entry.helpfulByVisitor ? 'true' : 'false'}" aria-label="${entry.helpfulByVisitor ? 'Remove helpful reaction' : 'Mark review helpful'}">${reviewThumbsUpIcon()}<span>Helpful</span><strong>${helpfulCount}</strong></button>
      ${isDemoReview ? `<div class="student-review-owner-controls" aria-label="Temporary review controls"><button type="button" class="view-button" data-demo-review-edit="${escapeHtml(entry.id)}">Edit</button><button type="button" class="view-button" data-demo-review-withdraw="${escapeHtml(entry.id)}">Withdraw</button></div>` : ''}
      <p class="student-review-disclosure">${isApiReview ? 'Grades are self-reported and not independently verified. This review was approved through the Student Experience moderation process.' : 'Grades are self-reported and not independently verified. This temporary review stays local to this visit.'}</p>
    </footer></div>
  </article>`;
}

function renderTemporaryReviewList(reviews) {
  if (!reviews.length) return '<div class="review-empty-state"><strong>No temporary reviews yet.</strong><p>Share an experience to add a local demonstration review for this selection.</p></div>';
  return `<div class="review-list">${reviews.map(renderStudentReviewCard).join('')}</div>`;
}

function renderDemoReviewList() {
  const mount = document.getElementById('demoReviewListMount');
  if (!mount) return;
  const reviews = state.demoEntries.filter(isValidTemporaryReview);
  mount.innerHTML = reviews.length
    ? `<section class="demo-simulated-reviews" aria-labelledby="demo-simulated-reviews-heading"><h3 id="demo-simulated-reviews-heading" class="card-title">Simulated reviews</h3><p class="source-note">These entries are temporary, local, and moderation-visible for demonstration testing only.</p>${renderTemporaryReviewList(reviews)}</section>`
    : '<div class="review-empty-state demo-review-empty"><strong>No simulated reviews yet.</strong><p>Use “Simulate a review” to test the local Student Experience flow. Nothing is published or added to academic records.</p></div>';
}

function renderLegacyTemporaryReviewList(reviews) {
  if (!reviews.length) return '<div class="review-empty-state"><strong>No temporary reviews yet.</strong><p>Share an experience to add a local demonstration review for this selection.</p></div>';
  return `<div class="review-list">${reviews.map(entry => `<article class="review-card temporary-review-card">
    <div class="review-card-layout">
      <div class="review-score-blocks">
        <div class="review-score-block quality-rating-${entry.quality}"><span>Teaching Quality</span><strong>${entry.quality}/5</strong></div>
        <div class="review-score-block difficulty"><span>Course Difficulty</span><strong>${entry.difficulty}/5</strong></div>
      </div>
      <div class="review-card-content">
        <div class="review-meta-line"><span>${escapeHtml(entry.courseCode)}</span><span>${escapeHtml(displayInstructor(entry.instructor || UNLISTED_INSTRUCTOR))}</span><span>${escapeHtml(entry.term)}</span><span>Submitted ${escapeHtml(new Date(entry.timestamp).toLocaleDateString())}</span></div>
        <p class="review-meta-line"><strong class="review-emphasis">Would Take Again: ${escapeHtml(entry.again)}</strong>${entry.grade ? `<strong class="review-emphasis">Self-Reported Grade: ${escapeHtml(entry.grade)}</strong>` : ''}</p>
        <p class="review-text">${escapeHtml(entry.text)}</p>
        ${entry.categories.length ? `<div class="review-tags">${entry.categories.map(category => `<span class="tag">${escapeHtml(category)}</span>`).join('')}</div>` : ''}
        <p class="review-temporary-disclosure">Temporary demonstration review · local to this visit · not published or verified.</p>
      </div>
    </div>
  </article>`).join('')}</div>`;
}

function renderExperiencePanel() {
  const summary = state.reviewScopes.get(activeRemoteScope()) || aggregateExperienceReviews(localReviewsForCurrentScope());
  const reviews = summary.reviews;

  panelExperience.innerHTML = `
    ${renderExperienceSummary(summary)}
    <div class="course-filter-anchor" id="experienceFilterAnchor"></div>
    <div class="feedback-controls">${state.reviewStatus ? `<span class="source-note" role="status">${escapeHtml(state.reviewStatus)}</span>` : ''}
      <span class="source-note">Showing ${escapeHtml(displayInstructor(state.selectedInstructor))} · ${escapeHtml(displayTerm(state.selectedTerm))}</span>
    </div>
    <div class="reviews-panel">
      <div class="review-section-head">
        <h3 class="card-title">Student Reviews</h3>
        <div class="review-section-actions">
          <label class="select-inline">Sort By
            <select id="experienceSortFilter" aria-label="Sort demo entries">
              <option value="newest" ${state.reviewSort === 'newest' ? 'selected' : ''}>Newest</option>
              <option value="oldest" ${state.reviewSort === 'oldest' ? 'selected' : ''}>Oldest</option>
            </select>
          </label>
          ${reviewEntryAction("shareExperienceButton")}
        </div>
      </div>
      <p class="source-note" style="margin-top:6px;margin-bottom:10px">Explore student feedback about workload, teaching style, attendance, and classroom expectations.</p>
      ${reviews.length ? renderTemporaryReviewList(reviews) : '<p class="review-empty-state">No approved student reviews available for this selection.</p>'}
    </div>`;

  document.getElementById('experienceSortFilter').addEventListener('change', event => {
    state.reviewSort = event.target.value;
    renderCoursePage(false, true);
    updateRouteForCourse();
    document.getElementById('experienceSortFilter').focus();
  });
}

function tableSortValue(record, key) {
  if (key === 'instructor') return record.name.toLocaleLowerCase();
  if (key === 'gpa') return record.gradeSummary?.gpa ?? null;
  if (key === 'outcomes') return record.gradeSummary?.graded ?? null;
  return record.gradeSummary ? record.gradeSummary.distribution.counts[key] / record.gradeSummary.outcomes * 100 : null;
}

function gpaIndicatorMarkup(summary) {
  if (!summary || summary.gpa == null) {
    return '<span class="unavailable-value">Unavailable</span>';
  }
  const level = summary.gpa >= 3.5 ? 'gpa-high' : summary.gpa >= 3 ? 'gpa-moderate' : 'gpa-neutral';
  return `<span class="gpa-indicator ${level}" title="Historical average GPA; not an instructor quality rating">${summary.gpa.toFixed(2)}</span>`;
}

function compareTableRecords(left, right, sortKey = state.instructorSortKey) {
  const leftValue = tableSortValue(left, sortKey);
  const rightValue = tableSortValue(right, sortKey);
  const leftMissing = leftValue == null || leftValue === '';
  const rightMissing = rightValue == null || rightValue === '';
  if (leftMissing !== rightMissing) return leftMissing ? 1 : -1;
  if (leftMissing && rightMissing) return left.name.localeCompare(right.name);
  const base = typeof leftValue === 'string'
    ? leftValue.localeCompare(rightValue)
    : leftValue - rightValue;
  return base * (state.instructorSortDirection === 'desc' ? -1 : 1) || left.name.localeCompare(right.name);
}

function renderSortHeader(label, key, className = '') {
  const active = state.instructorSortKey === key;
  const direction = active ? state.instructorSortDirection : 'none';
  const marker = active ? (state.instructorSortDirection === 'asc' ? ' ↑' : ' ↓') : '';
  const classAttribute = className ? ` class="${className}"` : '';
  return `<th scope="col"${classAttribute} aria-sort="${direction === 'none' ? 'none' : direction === 'asc' ? 'ascending' : 'descending'}"><button type="button" class="table-sort-button" data-sort-key="${key}" aria-label="Sort by ${label}">${label}${marker}</button></th>`;
}

function renderInstructorViewControls() {
  document.querySelectorAll('#instructorViewToggle [data-instructor-view]').forEach(button => {
    const experienceView = state.activeTab === 'experience';
    const selected = experienceView
      ? button.dataset.instructorView === 'overview'
      : button.dataset.instructorView === state.instructorTableView;
    const unavailable = experienceView && button.dataset.instructorView === 'breakdown';
    button.setAttribute('aria-pressed', String(selected));
    button.disabled = unavailable;
    button.setAttribute('aria-disabled', String(unavailable));
    button.title = unavailable ? 'Grade Breakdown is available in Average GPA.' : '';
  });
}

function renderInstructorComparisonControls(namedCount, displayedCount) {
  const count = document.getElementById('instructorCount');
  const toggle = document.getElementById('compareToggleButton');
  const instruction = document.getElementById('compareInstruction');
  const clearFilter = document.getElementById('clearInstructorFilter');
  if (count) {
    count.textContent = displayedCount === namedCount
      ? `${namedCount} ${namedCount === 1 ? 'instructor' : 'instructors'}`
      : `Showing ${displayedCount} of ${namedCount} instructors`;
  }
  if (clearFilter) {
    clearFilter.hidden = state.selectedInstructor === 'all';
    clearFilter.onclick = () => {
      state.selectedInstructor = 'all';
      renderCoursePage(false, true);
      updateRouteForCourse();
      clearFilter.focus();
    };
  }
  if (!toggle || !instruction) return;
  toggle.hidden = !FEATURE_CONFIG.compareMode;
  toggle.textContent = state.comparisonMode ? 'Cancel Compare' : 'Compare Instructors';
  toggle.setAttribute('aria-pressed', String(state.comparisonMode));
  instruction.hidden = !FEATURE_CONFIG.compareMode || !state.comparisonMode;
  instruction.textContent = state.comparisonMode
    ? `${state.compareSelection.length} of ${FEATURE_CONFIG.comparisonLimit} selected · Choose instructors to compare.`
    : '';
}

function renderUnlistedInstructorDisclosure(rows, hasUnlisted) {
  const disclosure = document.getElementById('unlistedInstructorDisclosure');
  if (!disclosure) return;
  const shouldShow = hasUnlisted && (state.selectedInstructor === 'all' || state.selectedInstructor === UNLISTED_INSTRUCTOR);
  disclosure.hidden = !shouldShow;
  if (!shouldShow) {
    disclosure.innerHTML = '';
    return;
  }
  disclosure.innerHTML = '<strong>Additional historical records have no listed instructor.</strong>';
}

function renderInstructorTable() {
  const rows = courseRows(state.currentCourse.course_code);
  const { named, hasUnlisted } = courseInstructors(state.currentCourse.course_code);
  let names = state.selectedInstructor === 'all' ? named : state.selectedInstructor === UNLISTED_INSTRUCTOR
    ? [] : [state.selectedInstructor];

  const records = names.map(name => {
    const matchingRows = rows.filter(row => {
      const rowName = instructorName(row);
      const sameInstructor = name === UNLISTED_INSTRUCTOR ? !rowName : rowName === name;
      return sameInstructor && (state.selectedTerm === 'all' || row.term === state.selectedTerm);
    });
    const allInstructorRows = rows.filter(row => name === UNLISTED_INSTRUCTOR
      ? !instructorName(row) : instructorName(row) === name);
    const label = name === UNLISTED_INSTRUCTOR ? 'Instructor Not Listed' : formatInstructorName(name);
    const gradeSummary = gradeSummaryForInstructor(name);
    const terms = sortTermRows(matchingRows).map(item => item.term);
    const departments = getTeachingDepartments(allInstructorRows);
    return {
      name,
      label,
      matchingRows,
      allInstructorRows,
      departments,
      gradeSummary,
      coverage: matchingRows.length ? terms.join(', ') : allInstructorRows.length ? 'No data in selected terms' : 'No source records'
    };
  }).filter(record =>
    (state.selectedTerm === 'all' || record.matchingRows.length > 0) &&
    gpaMatchesRange(record.gradeSummary)
  ).sort((left, right) => compareTableRecords(left, right,
    state.activeTab === 'experience' ? 'instructor' : state.instructorSortKey));

  const table = document.getElementById('instructorTable');
  const head = document.getElementById('instructorTableHead');
  if (!table || !head) return;
  const validSortKeys = state.activeTab === 'experience'
    ? ['instructor']
    : state.instructorTableView === 'breakdown'
    ? ['instructor', 'gpa', ...GRADE_ORDER]
    : ['instructor', 'gpa', 'outcomes'];
  if (state.activeTab !== 'experience' && !validSortKeys.includes(state.instructorSortKey)) {
    state.instructorSortKey = 'instructor';
    state.instructorSortDirection = 'asc';
  }
  renderInstructorViewControls();
  const namedInSelectedTerm = state.selectedTerm === 'all'
    ? named
    : named.filter(name => rows.some(row => instructorName(row) === name && row.term === state.selectedTerm));
  renderInstructorComparisonControls(namedInSelectedTerm.length, records.length);
  renderUnlistedInstructorDisclosure(rows, hasUnlisted);
  const experienceView = state.activeTab === 'experience';
  const breakdown = !experienceView && state.instructorTableView === 'breakdown';
  table.classList.toggle('grade-breakdown', breakdown);
  table.classList.toggle('experience-table', experienceView);
  table.classList.toggle('comparison-active', state.comparisonMode);
  const comparisonHeading = state.comparisonMode
    ? '<th scope="col" class="compare-column-heading"><span class="sr-only">Select</span></th>'
    : '';
  const columns = experienceView
    ? [renderSortHeader('Instructor', 'instructor'), '<th scope="col">Teaching Quality</th>', '<th scope="col">Would Take Again</th>', '<th scope="col">Difficulty</th>', '<th scope="col">Responses</th>']
    : breakdown
    ? ['<th scope="col" class="mobile-expand-cell"><span class="sr-only">Expand</span></th>', renderSortHeader('Instructor', 'instructor', 'instructor-name-cell'), renderSortHeader('Average GPA', 'gpa', 'instructor-gpa-cell'), ...GRADE_ORDER.map(grade => renderSortHeader(grade, grade, 'desktop-grade-cell'))]
    : [renderSortHeader('GPA', 'gpa'), renderSortHeader('Outcomes', 'outcomes'), '<th scope="col">Terms</th>'];
  if (!experienceView && !breakdown) columns.unshift(renderSortHeader('Instructor', 'instructor'));
  head.innerHTML = `<tr>${comparisonHeading}${columns.join('')}</tr>`;

  const breakdownColumnCount = 9;
  if (!rows.length) {
    const columnCount = experienceView ? 5 : breakdown ? breakdownColumnCount : 4;
    instructorTableBody.innerHTML = `<tr><td colspan="${columnCount + Number(state.comparisonMode)}" class="table-empty">No instructor records are available for this course in the supplied data.</td></tr>`;
    return;
  }
  if (!records.length) {
    const columnCount = experienceView ? 5 : breakdown ? breakdownColumnCount : 4;
    instructorTableBody.innerHTML = `<tr><td colspan="${columnCount + Number(state.comparisonMode)}" class="table-empty">No named instructors match the selected filters. Unavailable statistics are not treated as zero.</td></tr>`;
    return;
  }

  instructorTableBody.innerHTML = records.map(record => {
    const selected = state.compareCourseCode === state.currentCourse.course_code && state.compareSelection.includes(record.name);
    const atLimit = state.compareSelection.length >= FEATURE_CONFIG.comparisonLimit && !selected;
    const checkbox = state.comparisonMode
      ? `<input type="checkbox" class="instructor-compare-checkbox" data-compare-instructor="${escapeHtml(record.name)}" ${selected ? 'checked' : ''}${atLimit ? ' disabled' : ''} aria-label="Select ${escapeHtml(record.label)} for comparison"${atLimit ? ' title="Maximum of three instructors selected"' : ''}>`
      : '';
    const gpa = record.gradeSummary ? gpaIndicatorMarkup(record.gradeSummary) : '';
    const outcomes = record.gradeSummary ? String(record.gradeSummary.graded) : '';
    const nameCell = record.name === UNLISTED_INSTRUCTOR
      ? `<span class="muted">${escapeHtml(record.label)}</span>`
      : `<span class="instructor-name-with-pin"><a class="instructor-link" href="${instructorProfileRoute(record.name)}">${escapeHtml(record.label)}</a><button type="button" class="table-pin-button" data-pin-action="toggle" data-pin-professor="${escapeHtml(record.name)}" data-pin-course="${escapeHtml(state.currentCourse.course_code)}" data-pin-term="${escapeHtml(state.selectedTerm)}" aria-label="Pin ${escapeHtml(record.label)} context" title="Pin professor context">＋</button></span>`;
    const gradeCells = GRADE_ORDER.map(grade => {
      if (!record.gradeSummary) return '';
      const count = record.gradeSummary.distribution.counts[grade];
      const percentage = count / record.gradeSummary.outcomes * 100;
      return `<td class="desktop-grade-cell"><span class="grade-cell" title="${count} ${grade} outcomes out of ${record.gradeSummary.outcomes}">${percentage.toFixed(1)}%<span class="sr-only">, ${count} outcomes out of ${record.gradeSummary.outcomes}</span></span></td>`;
    }).join('');
    const expansionKey = `${state.currentCourse.course_code}|${state.selectedTerm}|${record.name}`;
    const detailId = `instructor-detail-${state.currentCourse.course_code.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-${records.indexOf(record)}`;
    const expanded = state.expandedInstructorRows.has(expansionKey);
    const mobileGradeDetail = record.gradeSummary
      ? `<dl class="mobile-grade-grid">${GRADE_ORDER.map(grade => {
        const count = record.gradeSummary.distribution.counts[grade];
        const percentage = count / record.gradeSummary.outcomes * 100;
        return `<div><dt>${grade}</dt><dd>${percentage.toFixed(1)}%</dd></div>`;
      }).join('')}</dl>`
      : '<p class="mobile-grade-unavailable">Verified grade data unavailable for this instructor and selection.</p>';
    const mobileExpansion = breakdown
      ? `<td class="mobile-expand-cell"><button type="button" class="instructor-expand" data-expansion-key="${escapeHtml(expansionKey)}" data-expansion-label="${escapeHtml(record.label)}" aria-expanded="${String(expanded)}" aria-controls="${detailId}" aria-label="${expanded ? 'Hide' : 'Show'} ${escapeHtml(record.label)} grade breakdown"><span aria-hidden="true">›</span></button></td>`
      : '';
    const coverageTerms = record.matchingRows.length ? sortTermRows(record.matchingRows).map(item => item.term) : [];
    const fullCoverage = coverageTerms.join(' · ');
    const coverage = record.matchingRows.length
      ? `<span class="term-coverage" title="${escapeHtml(fullCoverage)}" aria-label="Historical terms: ${escapeHtml(fullCoverage)}">${escapeHtml(compactTermList(coverageTerms))}</span>`
      : escapeHtml(record.coverage);
    const experienceCells = '<td colspan="4" class="table-empty">Verified review data unavailable</td>';
    const academicCells = breakdown
      ? record.gradeSummary
        ? `<td class="numeric-cell instructor-gpa-cell">${gpa}</td>${gradeCells}`
        : '<td class="numeric-cell instructor-gpa-cell"><span class="unavailable-value">Unavailable</span></td><td colspan="6" class="desktop-grade-cell table-empty">Verified grade data unavailable</td>'
      : record.gradeSummary
        ? `<td class="numeric-cell">${gpa}</td><td class="numeric-cell">${outcomes}</td><td>${coverage}</td>`
        : `<td colspan="2" class="table-empty">Verified grade data unavailable</td><td>${coverage}</td>`;
    const detailRow = breakdown
      ? `<tr class="mobile-detail-row" id="${detailId}"${expanded ? '' : ' hidden'}><td colspan="${breakdownColumnCount + Number(state.comparisonMode)}"><span class="sr-only">${escapeHtml(record.label)} grade breakdown</span>${mobileGradeDetail}</td></tr>`
      : '';
    return `<tr class="instructor-row">
      ${state.comparisonMode ? `<td class="compare-cell">${checkbox}</td>` : ''}
      ${mobileExpansion}
      <td class="instructor-name-cell">${nameCell}</td>
      ${experienceView ? experienceCells : academicCells}
    </tr>${detailRow}`;
  }).join('');

  instructorTableBody.querySelectorAll('[data-compare-instructor]').forEach(input => {
    input.addEventListener('change', () => {
      const selectedName = input.dataset.compareInstructor;
      toggleCompareInstructor(selectedName);
      [...instructorTableBody.querySelectorAll('[data-compare-instructor]')]
        .find(item => item.dataset.compareInstructor === selectedName)?.focus();
    });
  });
  head.querySelectorAll('[data-sort-key]').forEach(button => {
    button.addEventListener('click', () => {
      const key = button.dataset.sortKey;
      if (state.instructorSortKey === key) {
        state.instructorSortDirection = state.instructorSortDirection === 'asc' ? 'desc' : 'asc';
      } else {
        state.instructorSortKey = key;
        state.instructorSortDirection = 'asc';
      }
      renderInstructorTable();
      head.querySelector(`[data-sort-key="${key}"]`)?.focus();
    });
  });
}

function courseRouteWithoutCompare() {
  if (!state.currentCourse) return '/';
  const params = routeParams();
  params.delete('compare');
  params.set('instructor', state.selectedInstructor);
  params.set('term', state.selectedTerm);
  params.set('tab', state.activeTab);
  params.set('sort', state.reviewSort);
  return `/course/${encodeURIComponent(state.currentCourse.course_code)}?${params.toString()}`;
}

function comparisonRoute() {
  if (!state.currentCourse) return '/';
  const params = routeParams();
  params.set('instructor', state.selectedInstructor);
  params.set('term', state.selectedTerm);
  params.set('tab', state.activeTab);
  params.set('sort', state.reviewSort);
  return `/compare/${encodeURIComponent(state.currentCourse.course_code)}?${params.toString()}`;
}

function openComparison() {
  if (!FEATURE_CONFIG.compareMode || !state.currentCourse || state.compareSelection.length < 2) return;
  navigateToHash(comparisonRoute());
}

function renderCompareTray() {
  const tray = document.getElementById('compareTray');
  if (!tray) return;
  if (!FEATURE_CONFIG.compareMode) {
    tray.hidden = true;
    tray.innerHTML = '';
    return;
  }
  const selected = state.compareCourseCode === state.currentCourse?.course_code
    ? state.compareSelection : [];
  tray.hidden = selected.length === 0;
  if (!selected.length) {
    tray.innerHTML = '';
    return;
  }
  const names = selected.map(name => {
    const label = formatInstructorName(name);
    return `<li class="compare-chip">${escapeHtml(label)}<button type="button" aria-label="Remove ${escapeHtml(label)} from comparison" data-compare-remove="${escapeHtml(name)}">×</button></li>`;
  }).join('');
  tray.innerHTML = `<strong>Compare ${selected.length} of ${FEATURE_CONFIG.comparisonLimit}</strong><ul class="compare-tray-list">${names}</ul><button type="button" class="ghost-button" data-compare-clear>Clear</button><button type="button" class="about-button" data-compare-open ${selected.length < 2 ? 'disabled' : ''}>Compare Selected</button><span class="action-status" role="status" aria-live="polite">${selected.length < 2 ? 'Choose one more instructor.' : 'Academic outcomes and Student Experience stay separate.'}</span>`;
  tray.querySelectorAll('[data-compare-remove]').forEach(button => {
    button.addEventListener('click', () => toggleCompareInstructor(button.dataset.compareRemove));
  });
  tray.querySelector('[data-compare-clear]')?.addEventListener('click', clearCompareSelection);
  tray.querySelector('[data-compare-open]')?.addEventListener('click', openComparison);
}

function toggleCompareInstructor(name) {
  if (!FEATURE_CONFIG.compareMode || !state.currentCourse || !name || name === UNLISTED_INSTRUCTOR) return;
  const { named } = courseInstructors(state.currentCourse.course_code);
  if (!named.includes(name)) return;
  if (state.compareCourseCode !== state.currentCourse.course_code) {
    state.compareCourseCode = state.currentCourse.course_code;
    state.compareSelection = [];
  }
  if (state.compareSelection.includes(name)) {
    state.compareSelection = state.compareSelection.filter(item => item !== name);
  } else if (state.compareSelection.length < FEATURE_CONFIG.comparisonLimit) {
    state.compareSelection = [...state.compareSelection, name];
  }
  if (!state.compareSelection.length) state.compareCourseCode = '';
  renderCoursePage(false, true);
  updateRouteForCourse();
}

function toggleComparisonMode() {
  if (!FEATURE_CONFIG.compareMode) return;
  state.comparisonMode = !state.comparisonMode;
  if (!state.comparisonMode) {
    state.compareCourseCode = '';
    state.compareSelection = [];
  }
  renderCoursePage(false, true);
  updateRouteForCourse();
  document.getElementById('compareToggleButton')?.focus();
}

function clearCompareSelection() {
  state.compareCourseCode = '';
  state.compareSelection = [];
  if (state.currentCourse) {
    renderCoursePage(false, true);
    updateRouteForCourse();
  }
}

function comparisonDistributionFor(name, populationOverride = null) {
  if (!state.currentCourse) return null;
  const candidates = verifiedGradeDistributions(state.currentCourse.course_code)
    .filter(distribution => distributionMatchesScope(distribution, name));
  const population = populationOverride === null ? resolveDistributionPopulation(candidates) : populationOverride;
  if (!population) return null;
  const distributions = candidates.filter(distribution => distribution.population_scope === population);
  if (!distributions.length || !distributions.every(completeGradeCounts) || !canCombineDistributions(distributions)) return null;
  const combined = combineDistributions(distributions);
  return combined && gradeOutcomeTotals(combined).outcomes ? combined : null;
}

function comparisonExperienceMarkup() {
  return '<div class="empty-box"><strong>Student Experience unavailable.</strong><p>No verified student response data was supplied for this instructor-course scope.</p></div>';
}

function renderComparisonColumn(name) {
  const distribution = comparisonDistributionFor(name, state.comparisonPopulation);
  const gpa = distribution ? gradeOutcomeTotals(distribution) : null;
  const rows = professorOfferingRows(name, state.currentCourse?.course_code);
  const terms = sortTermRows(rows).map(entry => entry.term);
  const population = distribution?.population_scope
    ? GRADE_POPULATIONS[distribution.population_scope] || distribution.population_scope
    : '';
  const academicSummary = distribution
    ? `<div class="comparison-metric"><span>Average GPA</span><strong>${gpa.gpa == null ? 'Not calculable' : `${gpa.gpa.toFixed(2)} / 4.0`}</strong></div><div class="comparison-metric"><span>Graded Outcomes</span><strong>${gpa.graded}</strong></div><div class="grade-table vertical-grade-table" aria-label="${escapeHtml(formatInstructorName(name))} grade distribution">${renderGradeRows(distribution.counts, gpa.outcomes)}</div><p class="about-note">Verified ${gpa.outcomes} reported outcomes.</p>`
    : '<div class="empty-box"><strong>Academic outcomes unavailable.</strong><p>No verified grade distribution matches this exact instructor and term scope. Historical terms remain available in Data Details.</p></div>';
  const dataDetails = renderDataDetailsFields([
    ['Source', DATA_SOURCE_CONFIG.publicSource],
    ['Data type', DATA_SOURCE_CONFIG.dataType],
    ['Terms covered', terms.join(' · ') || 'Terms not listed'],
    ['Records', `${rows.length} ${rows.length === 1 ? 'record' : 'records'}`],
    ['Data prepared', state.manifest?.prepared_on || 'Preparation date not listed'],
    ['Grade data', distribution ? 'Available' : 'Grade data not available yet']
  ], [
    ['Population information', population || 'Population information not available yet'],
    ['Instructor table scope', `${displayInstructor(name)} · ${displayTerm(state.selectedTerm)}`],
    ['Scope', 'Only verified records matching this course, instructor, population, and term are compared.'],
    ['Limits', 'Missing experience and academic values remain unavailable.']
  ]);
  return `<article class="comparison-column"><h2>${escapeHtml(formatInstructorName(name))}</h2>
    <section class="comparison-section"><h3>Academic Outcomes</h3>${academicSummary}<details class="data-details"><summary>Data Details</summary>${dataDetails}</details></section>
    <section class="comparison-section"><h3>Student Experience</h3>${comparisonExperienceMarkup()}</section></article>`;
}

function renderComparisonPage(focusHeading = false) {
  const content = document.getElementById('comparisonContent');
  const back = document.getElementById('comparisonBackLink');
  if (!content || !back || !state.currentCourse) return;
  const selected = state.compareSelection.filter(name => courseInstructors(state.currentCourse.course_code).named.includes(name));
  state.comparisonPopulation = resolveCommonDistributionPopulation(selected.map(name =>
    verifiedGradeDistributions(state.currentCourse.course_code)
      .filter(distribution => distributionMatchesScope(distribution, name))));
  back.href = courseRouteWithoutCompare();
  if (selected.length < 2) {
    content.innerHTML = '<div class="workspace-empty"><strong>Select at least two named instructors.</strong><p>Return to the course profile to choose the perspectives you want to compare.</p></div>';
  } else {
    content.innerHTML = `<div class="comparison-grid" style="--compare-count:${selected.length}">${selected.map(renderComparisonColumn).join('')}</div><p class="disclosure-footer">Comparison uses only verified records that match the current course, population, instructor, and term scope. Missing experience data remains explicitly unavailable.</p>`;
  }
  setPage('comparison', focusHeading ? '#comparisonPage h1' : null);
}

function renderCoursePage(focusHeading = false, preserveScroll = false) {
  if (!state.currentCourse) return;
  const courseFilterToolbar = document.getElementById('courseFilterToolbar');
  updateCourseFilters();
  const allTitles = courseTitles(state.currentCourse);
  const terms = sortTermRows(courseRows(state.currentCourse.course_code)).map(entry => entry.term);
  const sourceCount = Number.isInteger(state.currentCourse.source_record_count)
    ? state.currentCourse.source_record_count
    : courseRows(state.currentCourse.course_code).length;
  const populations = distinct(verifiedGradeDistributions(state.currentCourse.course_code)
    .map(distribution => GRADE_POPULATIONS[distribution.population_scope] || distribution.population_scope));
  document.getElementById('courseDataDetailsContent').innerHTML = renderDataDetailsFields([
    ['Source', DATA_SOURCE_CONFIG.publicSource],
    ['Data type', DATA_SOURCE_CONFIG.dataType],
    ['Terms covered', terms.join(' · ') || 'Terms not listed'],
    ['Records', `${sourceCount} ${sourceCount === 1 ? 'record' : 'records'}`],
    ['Data prepared', state.manifest?.prepared_on || 'Preparation date not listed'],
    ['Grade data', populations.length ? 'Available' : 'Grade data not available yet']
  ], [
    ['Population information', populations.length ? populations.join(', ') : 'Population information not available yet'],
    ['Source title variations', allTitles.length > 1 ? allTitles.join(' · ') : null],
    ['Instructor table scope', `${displayInstructor(state.selectedInstructor)} · ${displayTerm(state.selectedTerm)}`],
    ['Rates', 'Pass Rate uses compatible source definitions. A Rate and Withdrawal Rate use reported outcomes.'],
    ['Limits', 'Historical records do not show enrollment, distinct sections, live seats, or future teaching. Missing values remain unavailable.'],
    ['Student reviews', 'Verified review records are not included in the supplied data. Temporary entries stay local and do not affect summary metrics.']
  ]);
  document.getElementById('courseProfileIdentity').innerHTML = renderCourseIdentity(state.currentCourse);
  panelGpa.setAttribute('aria-labelledby', 'tab-gpa');
  panelExperience.setAttribute('aria-labelledby', 'tab-experience');
  panelGpa.classList.toggle('active', state.activeTab === 'gpa');
  panelExperience.classList.toggle('active', state.activeTab === 'experience');
  document.querySelectorAll('#coursePage .tab').forEach(tab => {
    const active = tab.dataset.tab === state.activeTab;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
  });
  syncTabSlider(document.querySelector('#coursePage .tablist'));
  renderGpaPanel();
  renderExperiencePanel();
  const activeFilterAnchor = document.getElementById(state.activeTab === 'experience' ? 'experienceFilterAnchor' : 'gpaFilterAnchor');
  if (activeFilterAnchor && courseFilterToolbar) activeFilterAnchor.appendChild(courseFilterToolbar);
  renderInstructorTable();
  renderCompareTray();
  void refreshRemoteReviewsForCourse(state.currentCourse);
  instructorSection.hidden = false;
  if (focusHeading) {
    setPage('course', '#courseProfileIdentity .course-title', { preserveScroll, guided: discoveryState.active });
  } else if (!preserveScroll) {
    setPage('course', null, { guided: discoveryState.active });
  }
}

function updateRouteForCourse(push = false) {
  if (!state.currentCourse) return;
  const route = courseRoute(
    state.currentCourse.course_code,
    state.selectedInstructor,
    state.selectedTerm,
    state.activeTab
  );
  if (currentRouteUrl() !== route) {
    const update = push ? history.pushState : history.replaceState;
    update.call(history, null, '', route);
  }
}

function updateReviewTermOptions(selected = '') {
  const instructor = document.getElementById('reviewInstructor').value;
  const available = state.reviewDemoMode
    ? (DEMO_INSTRUCTORS.find(item => item.name === instructor)?.terms || [])
    : sortTermRows(courseRows(activeReviewCourse()?.course_code).filter(row => {
      if (!instructor) return false;
      return instructor === UNLISTED_INSTRUCTOR ? !instructorName(row) : instructorName(row) === instructor;
    })).map(item => item.term);
  const select = document.getElementById('reviewTerm');
  select.innerHTML = `<option value="">${instructor ? 'Select Term' : 'Select Instructor First'}</option>` +
    available.map(term => `<option value="${escapeHtml(term)}">${escapeHtml(term)}</option>`).join('');
  select.disabled = !instructor || !available.length;
  if (available.includes(selected)) select.value = selected;
}

function updateReviewContext() {
  const course = document.getElementById('reviewContextCourse');
  const instructor = document.getElementById('reviewContextInstructor');
  const instructorSelect = document.getElementById('reviewInstructor');
  const reviewCourse = activeReviewCourse();
  if (course && reviewCourse) course.textContent = `${reviewCourse.course_code} · ${courseTitle(reviewCourse)}`;
  if (instructor) instructor.textContent = instructorSelect?.value
    ? displayInstructor(instructorSelect.value)
    : 'Choose an instructor';
}

function reviewRatingButtons(inputId) {
  return [...document.querySelectorAll(`[data-rating-input="${inputId}"], [data-choice-input="${inputId}"]`)];
}

function setReviewRatingPreview(group, value = '') {
  group.querySelectorAll('.rating-option').forEach(button => {
    button.classList.toggle('is-preview', Boolean(value) && button.dataset.ratingValue === value);
  });
}

function syncReviewRating(inputId, value = '', focus = false) {
  const input = document.getElementById(inputId);
  const buttons = reviewRatingButtons(inputId);
  if (!input || !buttons.length) return;
  input.value = value;
  const selected = buttons.find(button => (button.dataset.ratingValue || button.dataset.choiceValue) === value);
  buttons.forEach((button, index) => {
    const active = button === selected;
    button.classList.toggle('is-selected', active);
    button.setAttribute('aria-checked', String(active));
    button.tabIndex = selected ? (active ? 0 : -1) : (index === 0 ? 0 : -1);
  });
  if (focus) selected?.focus();
}

function resetReviewRatingControls() {
  ['reviewQuality', 'reviewDifficulty', 'reviewAgain', 'reviewGrade'].forEach(inputId => syncReviewRating(inputId));
}

function setupReviewRatingControls() {
  document.querySelectorAll('.rating-option, .choice-option').forEach(button => {
    const inputId = button.dataset.ratingInput || button.dataset.choiceInput;
    const valueKey = button.dataset.ratingValue ? 'ratingValue' : 'choiceValue';
    const values = button.dataset.ratingInput ? REVIEW_RATING_VALUES : [...document.querySelectorAll(`[data-choice-input="${inputId}"]`)].map(option => option.dataset.choiceValue);
    button.addEventListener('click', () => {
      const input = document.getElementById(inputId);
      const nextValue = inputId === 'reviewGrade' && input?.value === button.dataset[valueKey] ? '' : button.dataset[valueKey];
      syncReviewRating(inputId, nextValue, true);
    });
    button.addEventListener('mouseenter', () => {
      if (button.dataset.ratingInput) setReviewRatingPreview(button.closest('[data-rating-group]'), button.dataset.ratingValue);
    });
    button.addEventListener('mouseleave', () => {
      if (button.dataset.ratingInput) setReviewRatingPreview(button.closest('[data-rating-group]'));
    });
    button.addEventListener('focus', () => {
      if (button.dataset.ratingInput) setReviewRatingPreview(button.closest('[data-rating-group]'), button.dataset.ratingValue);
    });
    button.addEventListener('blur', () => {
      if (button.dataset.ratingInput) setReviewRatingPreview(button.closest('[data-rating-group]'));
    });
    button.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const current = values.indexOf(button.dataset[valueKey]);
      const next = event.key === 'Home' ? 0
        : event.key === 'End' ? values.length - 1
          : (current + (event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1) + values.length) % values.length;
      syncReviewRating(inputId, values[next], true);
    });
  });
  resetReviewRatingControls();
}

// The hidden native checkboxes remain the submission source of truth.
function reviewCategoryOption(value) {
  return REVIEW_CATEGORIES.find(category => category.value === value) || null;
}

function reviewCategoryValues() {
  return [...document.querySelectorAll('#reviewCategorySelector input[name="reviewCategory"]:checked')]
    .map(input => input.value)
    .filter(value => reviewCategoryOption(value));
}

function reviewCategoryInput(value) {
  return [...document.querySelectorAll('#reviewCategorySelector input[name="reviewCategory"]')]
    .find(input => input.value === value) || null;
}

function animateCategoryLayout(previousRects, enteringValue = '') {
  document.querySelectorAll('#reviewCategoryChips [data-category-option]').forEach(chip => {
    const previous = previousRects.get(chip.dataset.categoryOption);
    if (previous) {
      const next = chip.getBoundingClientRect();
      const dx = previous.left - next.left;
      const dy = previous.top - next.top;
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
        MotionSystem.animate(chip, [
          { transform: `translate(${dx}px, ${dy}px)` },
          { transform: 'translate(0, 0)' }
        ], 'smoothSettle');
      }
    }
    if (chip.dataset.categoryOption === enteringValue) {
      MotionSystem.animate(chip, [
        { transform: 'scale(.72)', opacity: 0 },
        { transform: 'scale(1.04)', opacity: 1, offset: .72 },
        { transform: 'scale(1)', opacity: 1 }
      ], 'chipInsertion');
    }
  });
}

function renderReviewCategorySelector({ enteringValue = '' } = {}) {
  const chips = document.getElementById('reviewCategoryChips');
  if (!chips) return;
  const previousRects = new Map([...chips.querySelectorAll('[data-category-option]')]
    .map(chip => [chip.dataset.categoryOption, chip.getBoundingClientRect()]));
  const selected = new Set(reviewCategoryValues());
  chips.innerHTML = REVIEW_CATEGORIES.map(category => `<button type="button" class="category-choice${selected.has(category.value) ? ' is-selected' : ''}" role="checkbox" aria-checked="${String(selected.has(category.value))}" data-category-option="${escapeHtml(category.value)}">${escapeHtml(category.label)}</button>`).join('');
  animateCategoryLayout(previousRects, enteringValue);
}

function resetReviewCategorySelector() {
  document.querySelectorAll('#reviewCategorySelector input[name="reviewCategory"]').forEach(input => { input.checked = false; });
  renderReviewCategorySelector();
}

function toggleReviewCategory(value) {
  const category = reviewCategoryOption(value);
  if (!category) return;
  const input = reviewCategoryInput(value);
  if (!input) return;
  input.checked = !input.checked;
  renderReviewCategorySelector({ enteringValue: input.checked ? value : '' });
}

function setupReviewCategorySelector() {
  const selector = document.getElementById('reviewCategorySelector');
  if (!selector || selector.dataset.ready === 'true') return;
  selector.dataset.ready = 'true';
  selector.addEventListener('click', event => {
    const option = event.target.closest('[data-category-option]');
    if (option) {
      event.preventDefault();
      const value = option.dataset.categoryOption;
      toggleReviewCategory(value);
      [...document.querySelectorAll('#reviewCategoryChips [data-category-option]')]
        .find(chip => chip.dataset.categoryOption === value)?.focus();
    }
  });
  renderReviewCategorySelector();
}

function localReviewSubmissionEnabled() {
  return state.dataSource === 'api' && FRONTEND_API_CONFIG.enabled && FRONTEND_API_CONFIG.localAuth && Boolean(FRONTEND_API_CONFIG.userId);
}

function reviewEntryAction(id, demo = false) {
  const enabled = demo || localReviewSubmissionEnabled();
  return `<div class="review-entry-action"><button type="button" id="${id}" class="share-button" data-review-open${enabled ? '' : ` disabled aria-describedby="${id}-note"`}>Share Your Experience</button><span class="source-note" id="${id}-note" role="status">${enabled ? '' : 'Submissions are not yet available.'}</span></div>`;
}

function activeReviewCourse() {
  if (isDemoSampleSurface() || state.demoProfessorId) return demoCourseRecord();
  if (state.currentProfessor) return state.courses.find(item => item.course_code === state.professorSelectedCourse);
  return state.currentCourse;
}

function openReviewDialog(event, entry = null) {
  const demoMode = isDemoSampleSurface() || Boolean(state.demoProfessorId);
  if (!demoMode && !localReviewSubmissionEnabled()) return;
  if (!entry && ((state.demoProfessorId && !state.demoCourseSelected) || (state.currentProfessor && !state.professorSelectedCourse))) {
    const note = document.getElementById(event.currentTarget.id + '-note');
    note.textContent = 'Select a course under Courses Taught, then share your experience.';
    const host = document.getElementById(state.demoProfessorId ? 'demoProfessorCoursePickerHost' : 'professorCoursePickerHost');
    const choices = host.querySelectorAll('[data-course-code]:not([data-course-code=""]), a[href*="course="]');
    [...choices].find(choice => choice.getClientRects().length)?.focus();
    return;
  }
  if (!activeReviewCourse()) return;
  state.reviewDemoMode = demoMode;
  state.reviewEditingId = entry?.id || null;
  state.reviewOpener = event?.currentTarget || document.activeElement;
  const courseInput = document.getElementById('reviewCourse');
  const reviewCourse = activeReviewCourse();
  courseInput.value = reviewCourse.course_code;
  reviewFormError.textContent = '';
  experienceForm.reset();
  courseInput.value = reviewCourse.course_code;
  resetReviewRatingControls();
  resetReviewCategorySelector();

  const reviewInstructor = document.getElementById('reviewInstructor');
  if (demoMode) {
    reviewInstructor.innerHTML = '<option value="">Select Instructor</option>' + DEMO_INSTRUCTORS.map(item => `<option value="${escapeHtml(item.name)}">${escapeHtml(item.name)}</option>`).join('');
    reviewInstructor.value = entry?.instructor || demoProfessorForId(state.demoProfessorId)?.name || '';
  } else if (state.currentProfessor) {
    reviewInstructor.replaceChildren(new Option(preferredProfessorDisplayName(state.currentProfessor.name), state.currentProfessor.name));
  } else {
    updateCourseFilters();
    reviewInstructor.value = state.selectedInstructor === UNLISTED_INSTRUCTOR
      ? UNLISTED_INSTRUCTOR
      : state.selectedInstructor === 'all' ? '' : state.selectedInstructor;
  }
  updateReviewTermOptions(entry?.term || (!demoMode && state.selectedTerm !== 'all' ? state.selectedTerm : ''));
  if (entry) {
    syncReviewRating('reviewQuality', String(entry.quality));
    syncReviewRating('reviewDifficulty', String(entry.difficulty));
    syncReviewRating('reviewAgain', entry.again || '');
    syncReviewRating('reviewGrade', entry.grade || '');
    document.getElementById('reviewText').value = entry.text || '';
    document.getElementById('reviewEnrollmentDeclaration').checked = entry.enrollmentDeclaration === true;
    document.querySelectorAll('#reviewCategorySelector input[name="reviewCategory"]').forEach(input => { input.checked = Array.isArray(entry.categories) && entry.categories.includes(input.value); });
    renderReviewCategorySelector();
  }
  document.getElementById('reviewMood').value = entry?.mood || '';
  syncMoodPicker();
  document.getElementById('reviewTitle').textContent = entry ? 'Edit your demonstration review' : 'How was your class?';
  document.querySelector('.review-disclosure').textContent = demoMode
    ? 'Temporary note: this simulated review stays on this page, is visible for moderation testing, and is not published.'
    : 'Your review goes to the authorized local service for moderation. It is not published on submission.';
  updateReviewContext();
  reviewModal.classList.add('open');
  reviewModal.setAttribute('aria-hidden', 'false');
  pageShell.inert = true;
  state.previousBodyOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  renderNavigatorPins();
  requestAnimationFrame(() => document.getElementById('reviewInstructor').focus());
}

function closeReviewDialog(restoreFocus = true) {
  reviewModal.classList.remove('open');
  reviewModal.setAttribute('aria-hidden', 'true');
  pageShell.inert = false;
  document.body.style.overflow = state.previousBodyOverflow;
  experienceForm.reset();
  resetReviewRatingControls();
  resetReviewCategorySelector();
  reviewFormError.textContent = '';
  if (restoreFocus && state.reviewOpener?.isConnected) state.reviewOpener.focus();
  state.reviewOpener = null;
  state.reviewEditingId = null;
  state.reviewDemoMode = false;
  document.getElementById('reviewTitle').textContent = 'How was your class?';
  document.querySelector('.review-disclosure').textContent = 'Temporary note: your review stays on this page and is not published.';
  renderNavigatorPins();
}

function focusableDialogElements() {
  return [...reviewModal.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
    .filter(element => element.getClientRects().length > 0);
}

const ABOUT_INFO_CONTENT = Object.freeze({
  'why-navigator': {
    title: 'Why Navigator exists',
    body: '<p>MyClassNavigator started with a simple frustration. As a student, I found myself jumping between course schedules, professor reviews, grade information, and conversations with friends just to decide which classes to take.</p><p>I wanted to bring those perspectives together and make that process a little easier.</p>'
  },
  'two-perspectives': {
    title: 'Understanding the two perspectives',
    body: '<p><strong>Student Experience</strong> describes the journey through comments, teaching quality, Would Take Again, difficulty, and expectations.</p><p><strong>Average GPA</strong> describes historical outcomes through grade distributions and available academic statistics.</p><p>They are intentionally separate. A higher GPA does not automatically mean a better professor.</p>'
  },
  'future-comparison': {
    title: 'Future professor comparisons',
    body: '<p>Same course. Different routes. A future comparison view could help you understand the trade-offs between professors without jumping between profiles.</p><p>Coming soon. This idea is still being explored.</p>'
  },
  'course-signals': {
    title: 'Course Signals',
    body: '<p>Know what lies ahead. Course Signals is a coming-soon concept for brief, student-shared expectations about workload, exams, projects, flexibility, and attendance.</p><p>A little heads-up from students who\'ve been there.</p>'
  },
  'why-free': {
    title: 'Why is it free?',
    body: '<p>MyClassNavigator is built around accessible academic information. Core academic information remains free in the prototype, while available data still depends on verified coverage.</p><p>Optional contributions, sponsorships, and partnerships may eventually help sustain the platform. Nothing is required, and this prototype does not process payments.</p>'
  }
});

function auxiliaryModalFocusable(modal) {
  return [...modal.querySelectorAll('button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')]
    .filter(element => element.getClientRects().length > 0);
}

function openAuxiliaryModal(modal, opener) {
  if (!modal) return;
  state.modalOpener = opener || document.activeElement;
  state.modalScrollY = window.scrollY;
  state.previousBodyOverflow = document.body.style.overflow;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  pageShell.inert = true;
  document.body.style.overflow = 'hidden';
  renderNavigatorPins();
  if (modal === supportModal) supportTrigger?.setAttribute('aria-expanded', 'true');
  requestAnimationFrame(() => auxiliaryModalFocusable(modal)[0]?.focus());
}

function closeAuxiliaryModal(modal, restoreFocus = true) {
  if (!modal) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  if (!reviewModal.classList.contains('open')) pageShell.inert = false;
  document.body.style.overflow = state.previousBodyOverflow;
  if (modal === supportModal) supportTrigger?.setAttribute('aria-expanded', 'false');
  window.scrollTo(0, state.modalScrollY);
  const opener = state.modalOpener;
  state.modalOpener = null;
  if (restoreFocus && opener?.isConnected) opener.focus();
  if (modal === aboutInfoModal || modal === supportModal) startAboutHeroRouteAnimation();
  renderNavigatorPins();
}

function openAboutInfo(topic, opener) {
  const content = ABOUT_INFO_CONTENT[topic] || ABOUT_INFO_CONTENT['why-navigator'];
  const title = document.getElementById('aboutInfoTitle');
  const body = document.getElementById('aboutInfoContent');
  if (title) title.textContent = content.title;
  if (body) body.innerHTML = content.body;
  openAuxiliaryModal(aboutInfoModal, opener);
}

function setupAuxiliaryModals() {
  if (!aboutInfoModal || !supportModal) return;
  document.addEventListener('click', event => {
    const infoTrigger = event.target.closest('[data-about-info]');
    if (infoTrigger) openAboutInfo(infoTrigger.dataset.aboutInfo, infoTrigger);
    if (event.target.closest('.support-inline-trigger') || event.target.closest('#supportTrigger')) {
      openAuxiliaryModal(supportModal, event.target.closest('button'));
    }
    if (event.target.closest('[data-close-about-info]')) closeAuxiliaryModal(aboutInfoModal);
    if (event.target.closest('[data-close-support]')) closeAuxiliaryModal(supportModal);
    if (event.target === aboutInfoModal) closeAuxiliaryModal(aboutInfoModal);
    if (event.target === supportModal) closeAuxiliaryModal(supportModal);
    const amount = event.target.closest('[data-support-amount]');
    if (amount) {
      supportModal.querySelectorAll('[data-support-amount]').forEach(button => {
        const selected = button === amount;
        button.classList.toggle('is-selected', selected);
        button.setAttribute('aria-pressed', String(selected));
      });
      const custom = document.getElementById('supportCustomAmount');
      const isOther = amount.dataset.supportAmount === 'other';
      if (custom) custom.hidden = !isOther;
      if (isOther) document.getElementById('supportAmountInput')?.focus();
      document.getElementById('supportAmountError').textContent = '';
    }
  });
  supportForm?.addEventListener('submit', event => {
    event.preventDefault();
    const selected = supportModal.querySelector('[data-support-amount].is-selected');
    const error = document.getElementById('supportAmountError');
    const confirmation = document.getElementById('supportConfirmation');
    if (!selected) {
      error.textContent = 'Choose an amount to preview support.';
      return;
    }
    if (selected.dataset.supportAmount === 'other') {
      const amount = Number(document.getElementById('supportAmountInput').value);
      if (!Number.isFinite(amount) || amount <= 0) {
        error.textContent = 'Enter a positive amount.';
        document.getElementById('supportAmountInput').focus();
        return;
      }
    }
    error.textContent = '';
    confirmation.hidden = false;
  });
  document.addEventListener('keydown', event => {
    const modal = aboutInfoModal.classList.contains('open') ? aboutInfoModal : supportModal.classList.contains('open') ? supportModal : null;
    if (!modal) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeAuxiliaryModal(modal);
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = auxiliaryModalFocusable(modal);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
}

function makeEntryId() {
  state.idSequence += 1;
  return `${Date.now()}-${state.idSequence}`;
}

function validateReviewForm() {
  reviewFormError.textContent = '';
  const instructor = document.getElementById('reviewInstructor').value;
  const term = document.getElementById('reviewTerm').value;
  const textElement = document.getElementById('reviewText');
  const trimmedText = textElement.value.trim();
  if (!instructor || !term ||
      !document.getElementById('reviewQuality').value ||
      !document.getElementById('reviewDifficulty').value ||
      !document.getElementById('reviewAgain').value) {
    reviewFormError.textContent = 'Choose an instructor, term, and each required rating.';
    return null;
  }
  textElement.removeAttribute('aria-invalid');
  const validOffering = state.reviewDemoMode
    ? DEMO_INSTRUCTORS.some(item => item.name === instructor && item.terms.includes(term))
    : courseRows(activeReviewCourse()?.course_code).some(row =>
      (instructor === UNLISTED_INSTRUCTOR ? !instructorName(row) : instructorName(row) === instructor) &&
      row.term === term);
  if (!validOffering) {
    reviewFormError.textContent = 'That instructor and term combination is not listed for this course.';
    return null;
  }
  return { instructor, term, text: trimmedText };
}

async function submitReview(event) {
  event.preventDefault();
  if (!experienceForm.reportValidity()) return;
  const valid = validateReviewForm();
  const reviewCourse = activeReviewCourse();
  if (!valid || !reviewCourse) return;
  const timestamp = new Date().toISOString();
  const entry = {
    id: makeEntryId(),
    timestamp,
    courseCode: document.getElementById('reviewCourse').value,
    instructor: valid.instructor === UNLISTED_INSTRUCTOR ? '' : valid.instructor,
    term: valid.term,
    quality: Number(document.getElementById('reviewQuality').value),
    difficulty: Number(document.getElementById('reviewDifficulty').value),
    again: document.getElementById('reviewAgain').value,
    grade: document.getElementById('reviewGrade').value,
    enrollmentDeclaration: document.getElementById('reviewEnrollmentDeclaration')?.checked === true,
    dataScope: state.reviewDemoMode ? 'demo' : 'actual',
    mood: document.getElementById('reviewMood').value || null,
    text: valid.text,
    categories: [...experienceForm.querySelectorAll('input[name="reviewCategory"]:checked')]
      .map(input => input.value)
  };
  if (entry.courseCode !== reviewCourse.course_code) {
    reviewFormError.textContent = 'The selected course changed. Close and reopen the form before submitting.';
    return;
  }
  if (state.reviewDemoMode) {
    const existingIndex = state.demoEntries.findIndex(item => item.id === state.reviewEditingId);
    if (existingIndex >= 0) {
      state.demoEntries[existingIndex] = { ...state.demoEntries[existingIndex], ...entry, updatedAt: timestamp };
      state.reviewStatus = 'Temporary demonstration review updated for this visit only. It is visible for moderation testing and is not published.';
    } else {
      state.demoEntries.push(entry);
      state.reviewStatus = 'Temporary demonstration review added for this visit only. It is visible for moderation testing and is not published.';
    }
    closeReviewDialog(false);
    renderSampleExperienceVisuals();
    if (state.demoProfessorId) renderDemoProfessorPage(false);
    document.querySelector(state.demoProfessorId ? '#demoProfessorShareExperienceButton' : '#demoShareExperienceButton')?.focus();
    return;
  }
  const apiCourseId = reviewCourse.course_id;
  if (localReviewSubmissionEnabled() && apiCourseId) {
    const offering = courseRows(reviewCourse.course_code).find(row =>
      row.term === valid.term && (valid.instructor === UNLISTED_INSTRUCTOR ? !instructorName(row) : instructorName(row) === valid.instructor)
    );
    if (!offering?.record_id || !offering.term_id || (valid.instructor !== UNLISTED_INSTRUCTOR && (!offering.professor_id || offering.identity_status !== 'verified'))) {
      reviewFormError.textContent = 'No verified teaching relationship is available for this selection.';
      return;
    }
    const submit = experienceForm.querySelector('[type="submit"]');
    if (submit.disabled || Date.now() < state.reviewRetryAt) return;
    submit.disabled = true;
    const payload = {
      professorId: offering.professor_id || undefined,
      teachingRecordId: offering.record_id,
      courseId: apiCourseId,
      mood: entry.mood,
      termId: offering?.term_id || undefined,
      quality: entry.quality,
      difficulty: entry.difficulty,
      wouldTakeAgain: entry.again === 'Yes',
      selfReportedGrade: entry.grade || undefined,
      enrollmentSelfAttested: entry.enrollmentDeclaration,
      reviewText: entry.text || undefined,
      categories: entry.categories.map(category => category.toLowerCase().replaceAll(' ', '_')),
      // Local integration is private and moderation-scoped until a separate
      // public-submission decision is approved.
      publicVisibility: 'private'
    };
    try {
      await ensureFrontendApiSession();
      await frontendApiRequest('/api/v1/reviews', { method: 'POST', body: payload, session: true });
      state.reviewScopes = new Map();
      state.reviewStatus = 'Saved to the local Student Experience service for moderation. It is not public.';
    } catch (error) {
      if (error.retrySeconds) {
        state.reviewRetryAt = Date.now() + error.retrySeconds * 1000;
        reviewFormError.textContent = `Try again after ${error.retrySeconds} seconds.`;
      } else reviewFormError.textContent = error.message || 'The review could not be saved to the local academic service.';
      return;
    } finally {
      submit.disabled = false;
    }
  } else {
    reviewFormError.textContent = 'Actual profiles are read-only without the local review service.';
    return;
  }
  if (state.currentProfessor) {
    closeReviewDialog(false);
    renderProfessorPage(false, true);
    const note = document.getElementById('professorShareExperienceButton-note');
    if (note) note.textContent = state.reviewStatus;
    document.getElementById('professorShareExperienceButton')?.focus();
    return;
  }
  state.selectedInstructor = valid.instructor;
  state.selectedTerm = valid.term;
  closeReviewDialog(false);
  state.activeTab = 'experience';
  updateRouteForCourse();
  renderCoursePage();
  document.getElementById('tab-experience').focus();
}

function parseHash() {
  const legacy = location.hash || '';
  if (legacy) {
    const separator = legacy.indexOf('?');
    const path = (separator < 0 ? legacy : legacy.slice(0, separator)).slice(1) || 'home';
    const params = new URLSearchParams(separator < 0 ? '' : legacy.slice(separator + 1));
    return { path, params, legacy: true };
  }

  const routeParam = new URLSearchParams(location.search).get('__route');
  if (routeParam) {
    try {
      const fallback = new URL(routeParam, location.origin);
      const path = fallback.pathname.replace(/^\/+|\/+$/g, '') || 'home';
      return { path, params: new URLSearchParams(fallback.search), fallback: true };
    } catch {
      return { path: 'home', params: new URLSearchParams(), fallback: true, malformed: true };
    }
  }

  const pathname = location.pathname.replace(/^\/+|\/+$/g, '');
  const normalized = pathname === 'index.html' ? '' : pathname;
  return {
    path: normalized || 'home',
    params: new URLSearchParams(location.search),
    legacy: false
  };
}

function invalidRoute() {
  state.currentCourse = null;
  state.currentProfessor = null;
  state.demoProfessorId = null;
  document.getElementById('homeSearchStatus').textContent = 'That page could not be found. Search for a course or professor to continue.';
  setPage('home', '.home-title');
  history.replaceState(null, '', '/');
}

function resolveRoute() {
  if (reviewModal.classList.contains('open')) closeReviewDialog(false);
  if (aboutInfoModal?.classList.contains('open')) closeAuxiliaryModal(aboutInfoModal, false);
  if (supportModal?.classList.contains('open')) closeAuxiliaryModal(supportModal, false);
  closeNavigationPopover({ restoreFocus: false });
  closeSearchPopover({ restoreFocus: false });
  closeSuggestions();
  const parsedRoute = parseHash();
  const { path, params } = parsedRoute;
  if (parsedRoute.legacy || parsedRoute.fallback || location.pathname === '/index.html') {
    history.replaceState(null, '', serializeRoute(path, params));
  }
  if (['terms', 'privacy', 'data-transparency', 'contact'].includes(path)) {
    resetDiscoveryState();
    const article = document.getElementById('policy-' + path);
    for (const sibling of article.parentElement.children) sibling.hidden = sibling !== article;
    setPage('policy', '#policy-' + path + ' h1');
    document.title = article.querySelector('h1').textContent + ' · ' + PRODUCT_CONFIG.productName;
    return;
  }
  if (path === 'demo' || path === 'discover') {
    restoreGuidedDiscoveryFromRoute(params);
    if (!discoveryState.active) {
      resetDiscoveryState();
      discoveryState.active = true;
      discoveryState.dataMode = DATA_SCOPE.ACTUAL;
      discoveryState.stage = DISCOVERY_STAGE.INTRO;
    }
    setPage('guided', '#discoveryIntroHeading', { preserveScroll: true, guided: true });
    renderGuidedDiscovery();
    return;
  }
  if (!path || path === 'home') {
    resetDiscoveryState();
    state.currentCourse = null;
    state.currentProfessor = null;
    state.demoProfessorId = null;
    if (state.dataStatus !== 'error') document.getElementById('homeSearchStatus').textContent = '';
    setPage('home', '.home-title');
    syncSearchMode(params.get('search') === 'professors' ? 'professors' : 'courses');
    state.searchQuery = params.get('q') || '';
    searchForms.forEach(form => { form.querySelector('.search-input').value = state.searchQuery; });
    return;
  }

  if (path === 'demo/sample' || path === 'demo/doc-compass') {
    resetDiscoveryState();
    state.currentCourse = null;
    state.currentProfessor = null;
    state.demoProfessorId = null;
    mountDemoSearchSurface(false);
    setPage('demo', '#demoPage h1');
    const defaultDemoTab = document.querySelector('.demo-tabs [data-tab="experience"], .demo-tabs#demo-tab-experience, #demo-tab-experience');
    const requestedDemoTab = params.get('tab') === 'gpa' ? 'gpa' : 'experience';
    const selectedDemoTab = document.querySelector(`#demoPage .demo-tabs [data-tab="${requestedDemoTab}"], #demoPage .demo-tabs #demo-tab-${requestedDemoTab}`) || defaultDemoTab;
    if (selectedDemoTab && typeof activateDemoTab === 'function') {
      if (selectedDemoTab === defaultDemoTab && requestedDemoTab === 'experience') activateDemoTab(defaultDemoTab);
      else activateDemoTab(selectedDemoTab, false, false);
    }
    return;
  }

  if (path.startsWith('demo/professor/')) {
    resetDiscoveryState();
    const id = decodePart(path.slice('demo/professor/'.length));
    if (!demoProfessorForId(id)) return invalidRoute();
    state.currentCourse = null;
    state.currentProfessor = null;
    state.demoProfessorId = id;
    state.demoCourseSelected = params.get('course') === DEMO_COURSE_CODE;
    state.professorActiveTab = params.get('tab') === 'gpa' ? 'gpa' : 'experience';
    setPage('professor', '#professorName');
    renderDemoProfessorPage(true);
    return;
  }

  if (path === 'about' || path === 'perspectives' || path === 'journal') {
    resetDiscoveryState();
    state.currentCourse = null;
    state.currentProfessor = null;
    const section = path === 'perspectives' ? 'perspectives' : params.get('section');
    const isJournal = (path === 'journal' || section === 'journal') && PRODUCT_CONFIG.editorial.journal !== false;
    setPage(isJournal ? 'journal' : 'about', isJournal ? '#journalPage h1' : '#aboutPage h1');
    requestAnimationFrame(() => {
      const pageRoot = isJournal ? journalPage : aboutPage;
      pageRoot?.querySelectorAll('.reveal').forEach(node => node.classList.add('visible'));
      if (section) document.getElementById(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return;
  }

  if (path.startsWith('results/')) {
    resetDiscoveryState();
    const mode = path.slice('results/'.length);
    if (mode !== 'courses' && mode !== 'professors') return invalidRoute();
    state.resultsMode = mode;
    state.resultsQuery = params.get('q') || '';
    state.searchMode = mode;
    state.searchQuery = state.resultsQuery;
    searchForms.forEach(form => { form.querySelector('.search-input').value = state.searchQuery; });
    syncSearchMode(mode);
    renderResultsPage(true);
    if (state.dataStatus !== 'ready') return;
    return;
  }

  if (!state.routeReady || state.dataStatus !== 'ready') return;

  if (path.startsWith('compare/')) {
    if (!FEATURE_CONFIG.compareMode) return invalidRoute();
    const code = decodePart(path.slice('compare/'.length));
    const course = state.courses.find(item => normalizedCourseCode(item.course_code) === normalizedCourseCode(code));
    if (!course) return invalidRoute();
    state.currentCourse = course;
    state.currentProfessor = null;
    currentCourseRouteState();
    recordRecentView('course', course.course_code);
    if (state.compareSelection.length < 2) {
      state.compareCourseCode = '';
      state.compareSelection = [];
      return navigateToHash(courseRouteWithoutCompare(), true);
    }
    renderComparisonPage(true);
    return;
  }

  if (path.startsWith('course/')) {
    const code = decodePart(path.slice('course/'.length));
    const course = state.courses.find(item => normalizedCourseCode(item.course_code) === normalizedCourseCode(code));
    if (!course) return invalidRoute();
    const guided = params.get('guide') === '1';
    if (guided) {
      restoreGuidedDiscoveryFromRoute(params, {
        mode: 'courses',
        stage: params.get('guideStage') || DISCOVERY_STAGE.PROFILE,
        perspective: params.get('guidePerspective') || 'course',
        courseCode: code,
        tab: params.get('tab') === 'gpa' ? 'gpa' : 'experience',
        term: params.get('term') || 'all'
      });
    } else {
      resetDiscoveryState();
    }
    state.currentCourse = course;
    state.currentProfessor = null;
    state.demoProfessorId = null;
    currentCourseRouteState();
    searchForms.forEach(form => { form.querySelector('.search-input').value = state.searchQuery; });
    syncSearchMode(state.searchMode);
    recordRecentView('course', course.course_code);
    renderCoursePage(true, guided);
    return;
  }

  if (path.startsWith('professor/')) {
    const requestedName = decodePart(path.slice('professor/'.length));
    const sourceName = PROFESSOR_SEARCH_ALIASES.get(requestedName) || requestedName;
    const professor = state.professors.find(person => person.name === sourceName);
    if (!professor) return invalidRoute();
    const guided = params.get('guide') === '1';
    const changedProfessor = state.currentProfessor?.name !== professor.name;
    state.currentProfessor = professor;
    state.currentCourse = null;
    state.demoProfessorId = null;
    const requestedCourse = params.get('course') || '';
    const professorCourseCodes = professorCourses(professor.name).map(course => course.course_code);
    state.professorSelectedCourse = professorCourseCodes.includes(requestedCourse) ? requestedCourse : '';
    state.professorActiveTab = params.get('tab') === 'gpa' ? 'gpa' : 'experience';
    const requestedTerm = params.get('term') || 'all';
    const validTerms = state.professorSelectedCourse ? professorTerms(professor.name, state.professorSelectedCourse) : [];
    state.selectedTerm = state.professorSelectedCourse && (requestedTerm === 'all' || validTerms.includes(requestedTerm)) ? requestedTerm : 'all';
    state.populationExplicit = params.has('population');
    const requestedPopulation = params.get('population') || '';
    const validPopulations = state.professorSelectedCourse ? professorPopulationScopes(professor.name, state.professorSelectedCourse) : [];
    state.selectedPopulation = requestedPopulation && validPopulations.includes(requestedPopulation)
      ? requestedPopulation
      : '';
    const requestedGpaRange = params.get('gpa') || 'all';
    state.gpaRange = GPA_RANGE_OPTIONS.some(option => option.value === requestedGpaRange) ? requestedGpaRange : 'all';
    state.compareCourseCode = '';
    state.compareSelection = [];
    state.comparisonPopulation = '';
    if (changedProfessor) state.professorCoursesExpanded = false;
    state.searchMode = params.get('search') === 'courses' ? 'courses' : 'professors';
    state.searchQuery = params.get('q') || '';
    if (guided) {
      restoreGuidedDiscoveryFromRoute(params, {
        mode: 'professors',
        stage: params.get('guideStage') || DISCOVERY_STAGE.PROFILE,
        perspective: params.get('guidePerspective') || 'professor',
        professorName: professor.name,
        courseCode: state.professorSelectedCourse,
        tab: state.professorActiveTab,
        term: state.selectedTerm
      });
    } else {
      resetDiscoveryState();
    }
    syncProfessorContextState({
      tab: state.professorActiveTab,
      courseCode: state.professorSelectedCourse,
      term: state.selectedTerm
    });
    searchForms.forEach(form => { form.querySelector('.search-input').value = state.searchQuery; });
    syncSearchMode(state.searchMode);
    recordRecentView('professor', professor.name);
    renderProfessorPage(true, guided);
    return;
  }

  invalidRoute();
}

function captureLoadInteractionState() {
  return {
    searchMode: state.searchMode,
    searchQuery: state.searchQuery,
    quickSearch: { ...quickSearchState },
    discovery: {
      ...discoveryState,
      results: [...discoveryState.results],
      returnContext: discoveryState.returnContext ? { ...discoveryState.returnContext } : null
    },
    navigationRoute: navigationUi.openMenu,
    navigationOpener: navigationUi.opener,
    searchPopoverOpen: navSearchPopover?.classList.contains('is-open') === true,
    searchOpener: navigationUi.searchOpener
  };
}

function restoreLoadInteractionState(snapshot) {
  if (!snapshot) return;
  state.searchMode = snapshot.searchMode;
  state.searchQuery = snapshot.searchQuery;
  quickSearchState.mode = snapshot.quickSearch.mode;
  quickSearchState.query = snapshot.quickSearch.query;
  quickSearchState.activeIndex = -1;
  quickSearchState.results = quickSearchResults(snapshot.quickSearch.query);
  if (snapshot.discovery.active) {
    Object.assign(discoveryState, snapshot.discovery);
    discoveryState.results = discoveryState.query ? getDiscoveryResults(discoveryState.query) : [];
    renderGuidedDiscovery();
  }
  searchForms.forEach(form => {
    const input = form.querySelector('.search-input');
    if (input) input.value = state.searchQuery;
  });
  syncSearchMode(state.searchMode);
  const visibleForm = searchForms.find(isVisibleSearchForm);
  if (visibleForm && state.searchQuery) renderSuggestions(visibleForm);
  if (snapshot.navigationRoute && snapshot.navigationOpener) {
    openNavigationPopover(snapshot.navigationRoute, snapshot.navigationOpener);
  }
  if (snapshot.searchPopoverOpen && snapshot.searchOpener) {
    openSearchPopover(snapshot.searchMode, snapshot.searchOpener);
  }
}

async function loadStaticData() {
  const [courses, offerings, grades, manifest, catalog] = await Promise.all([
    fetch(`${DATA_ROOT}courses.json`),
    fetch(`${DATA_ROOT}offerings.json`),
    fetch(`${DATA_ROOT}grade-distributions.json`),
    fetch(`${DATA_ROOT}manifest.json`),
    fetch(`${DATA_ROOT}catalog-courses.json`)
  ]);
  const responses = [
    ['course records', courses],
    ['instructor listings', offerings],
    ['grade distributions', grades],
    ['course catalog', catalog],
    ['data manifest', manifest]
  ];
  const failed = responses.find(([, response]) => !response.ok);
  if (failed) throw new Error(`Could not load ${failed[0]} (HTTP ${failed[1].status}).`);
  const [courseData, offeringData, gradeData, manifestData, catalogData] = await Promise.all([
    courses.json(), offerings.json(), grades.json(), manifest.json(),
    catalog.json()
  ]);
  return { courseData, offeringData, gradeData, manifestData, catalogData };
}

async function loadApiData() {
  const payload = await frontendApiRequest('/api/v1/frontend/bootstrap');
  const data = payload?.data;
  if (!data || !Array.isArray(data.courses) || !Array.isArray(data.offerings) ||
      !Array.isArray(data.grades) || !Array.isArray(data.catalog) ||
      !data.manifest || typeof data.manifest !== 'object') {
    throw new Error('Academic API data has an unexpected format.');
  }
  return {
    courseData: data.courses,
    offeringData: data.offerings,
    gradeData: data.grades,
    manifestData: data.manifest,
    catalogData: data.catalog
  };
}

async function loadData() {
  const requestId = ++state.loadRequestId;
  state.dataStatus = 'loading';
  state.dataError = '';
  state.dataWarnings = [];
  document.getElementById('homeSearchStatus').textContent = 'Loading historical course and instructor records…';
  document.getElementById('retryDataButton').hidden = true;
  renderSuggestions();
  if (parseHash().path.startsWith('results/')) renderResultsPage();
  try {
    function prepare(data) {
      const { courseData, offeringData, gradeData, manifestData, catalogData } = data;
      if (![courseData, offeringData, gradeData, catalogData].every(Array.isArray) ||
          typeof manifestData?.prepared_on !== 'string') throw new Error('Unexpected academic dataset format.');
      const courses = mergeCatalogCourses(courseData, catalogData);
      const professors = distinct(offeringData.map(instructorName).filter(Boolean)).sort((a, b) => a.localeCompare(b)).map(name => ({ name }));
      const candidate = { courses, professors, offerings: offeringData, gradeDistributions: gradeData, catalogRecords: catalogData };
      return { ...candidate, indexes: buildAcademicIndexes(candidate), manifest: manifestData, publicDemoConfig: resolvePublicDemoConfig(manifestData) };
    }
    let dataset;
    let dataSource = 'static';
    if (FRONTEND_API_CONFIG.enabled) {
      try {
        dataset = prepare(await loadApiData());
        dataSource = 'api';
      } catch {
        dataSource = 'static-fallback';
      }
    }
    if (!dataset) dataset = prepare(await loadStaticData());
    if (requestId !== state.loadRequestId) return;
    Object.assign(state, dataset, { dataSource });
    state.reviewScopes = new Map();
    if (dataSource !== 'api') state.apiSessionToken = '';
    state.dataWarnings = [...state.indexes.gradeWarnings];
    syncPublicDemoNotice();
    state.dataStatus = 'ready';
    state.routeReady = true;
    pruneNavigatorState();
    pruneRecentViewState();
    syncNavigatorButtons();
    document.getElementById('homeSearchStatus').textContent = state.dataSource === 'static-fallback'
      ? 'Local academic API unavailable; using the approved static dataset.'
      : '';
    document.getElementById('retryDataButton').hidden = true;
    syncDemoCourseIdentity();
    renderSampleGradeVisuals();
    renderSuggestions();
    const completedInteraction = captureLoadInteractionState();
    if (!reviewModal.classList.contains('open')) resolveRoute();
    restoreLoadInteractionState(completedInteraction);
  } catch (error) {
    if (requestId !== state.loadRequestId) return;
    state.dataStatus = state.routeReady ? 'ready' : 'error';
    state.dataError = error instanceof Error ? error.message : 'Search data could not be loaded.';
    document.getElementById('homeSearchStatus').textContent =
      `Search data could not be loaded. ${state.dataError}`;
    document.getElementById('retryDataButton').hidden = false;
    renderSuggestions();
    const failedInteraction = captureLoadInteractionState();
    if (!reviewModal.classList.contains('open')) resolveRoute();
    restoreLoadInteractionState(failedInteraction);
  }
}

searchForms.forEach(attachSearch);
document.getElementById('professorScopeReset').addEventListener('click', () => {
  if (state.demoProfessorId) navigateToHash(demoProfessorRoute(state.demoProfessorId, state.professorActiveTab));
  else {
    selectProfessorCourseContext('');
    updateProfessorRoute(true);
    renderProfessorPage(false, true);
  }
  document.getElementById('professorSelectedCourseCode').focus();
});

const demoSearchForm = document.getElementById('demoSearchForm');
const demoSearchInput = document.getElementById('demoSearchInput');
if (demoSearchForm && demoSearchInput) {
  demoSearchForm.querySelectorAll('[data-demo-search-mode]').forEach(button => {
    button.addEventListener('click', () => syncDemoSearchMode(button.dataset.demoSearchMode));
  });
  demoSearchInput.addEventListener('input', () => {
    demoSearchInput.removeAttribute('aria-invalid');
    state.demoSearchSubmitted = false;
    state.demoSearchQuery = demoSearchInput.value;
    state.demoSearchResults = demoSearchResults();
    state.demoSearchActiveIndex = -1;
    renderDemoSearchResults();
  });
  demoSearchInput.addEventListener('focus', () => {
    state.demoSearchResults = demoSearchResults();
    renderDemoSearchResults();
  });
  demoSearchInput.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      const count = state.demoSearchSubmitted ? 0 : state.demoSearchResults.length;
      if (!count) return;
      state.demoSearchActiveIndex = state.demoSearchActiveIndex < 0
        ? direction > 0 ? 0 : count - 1
        : (state.demoSearchActiveIndex + direction + count) % count;
      renderDemoSearchResults();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (state.demoSearchActiveIndex >= 0) {
        openDemoSearchResult(state.demoSearchActiveIndex);
      } else {
        state.demoSearchSubmitted = true;
        renderDemoSearchResults();
      }
    } else if (event.key === 'Escape') {
      state.demoSearchQuery = '';
      state.demoSearchResults = [];
      state.demoSearchActiveIndex = -1;
      demoSearchInput.value = '';
      renderDemoSearchResults();
    }
  });
  document.getElementById('demoSubmittedResults').addEventListener('click', event => {
    const card = event.target.closest('[data-demo-result-index]');
    if (card) openDemoSearchResult(Number(card.dataset.demoResultIndex));
  });
  demoSearchForm.addEventListener('submit', event => {
    event.preventDefault();
    state.demoSearchSubmitted = true;
    state.demoSearchActiveIndex = -1;
    renderDemoSearchResults();
  });
  document.querySelectorAll('[data-demo-suggestion]').forEach(button => {
    button.addEventListener('click', () => {
      syncDemoSearchMode(button.dataset.demoSuggestionMode);
      state.demoSearchQuery = button.dataset.demoSuggestion;
      demoSearchInput.value = state.demoSearchQuery;
      state.demoSearchResults = demoSearchResults();
      state.demoSearchActiveIndex = -1;
      renderDemoSearchResults();
    });
  });
  syncDemoSearchMode('courses');
}
const discoverySearchForm = document.getElementById('discoverySearchForm');
const discoverySearchInput = document.getElementById('discoverySearchInput');
if (discoverySearchForm && discoverySearchInput) {
  document.querySelectorAll('[data-discovery-direction]').forEach(button => {
    button.addEventListener('click', () => chooseDiscoveryDirection(button.dataset.discoveryDirection));
  });
  document.querySelector('[data-discovery-skip]')?.addEventListener('click', () => chooseDiscoveryDirection('courses'));
  document.querySelectorAll('[data-discovery-mode]').forEach(button => {
    button.addEventListener('click', () => setDiscoverySearchMode(button.dataset.discoveryMode));
  });
  discoverySearchInput.addEventListener('input', () => {
    discoveryState.stage = DISCOVERY_STAGE.SEARCH;
    document.getElementById('discoveryResults').hidden = true;
    discoveryState.query = discoverySearchInput.value;
    discoveryState.results = getDiscoveryResults(discoveryState.query);
    discoveryState.activeResultIndex = -1;
    renderDiscoverySearchSuggestions();
  });
  discoverySearchInput.addEventListener('focus', () => {
    discoveryState.results = getDiscoveryResults(discoveryState.query);
    renderDiscoverySearchSuggestions();
  });
  discoverySearchInput.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (discoveryState.stage !== DISCOVERY_STAGE.SEARCH) return;
      const count = Math.min(discoveryState.results.length, discoveryState.visibleResultLimit);
      if (!count) return;
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      discoveryState.activeResultIndex = discoveryState.activeResultIndex < 0
        ? direction > 0 ? 0 : count - 1
        : (discoveryState.activeResultIndex + direction + count) % count;
      renderDiscoverySearchSuggestions();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (discoveryState.activeResultIndex >= 0) selectDiscoveryResult(discoveryState.activeResultIndex);
      else submitDiscoverySearch(discoverySearchInput.value);
    } else if (event.key === 'Escape') {
      discoveryState.activeResultIndex = -1;
      discoveryState.results = [];
      renderDiscoverySearchSuggestions();
    }
  });
  discoverySearchForm.addEventListener('submit', event => {
    event.preventDefault();
    submitDiscoverySearch(discoverySearchInput.value);
  });
}
document.addEventListener('click', event => {
  const courseButton = event.target.closest('[data-discovery-course]');
  if (courseButton) {
    selectDiscoveryProfessorCourse(courseButton.dataset.discoveryCourse);
    return;
  }
  if (event.target.closest('[data-discovery-overall]')) {
    openGuidedProfessorProfile({ name: discoveryState.professorName, tab: discoveryState.activeTab });
    return;
  }
  if (event.target.closest('[data-discovery-other-instructors]')) {
    exploreOtherInstructors();
    return;
  }
  if (event.target.closest('[data-discovery-show-more]')) {
    discoveryState.visibleResultLimit += 8;
    renderDiscoverySearchSuggestions();
    return;
  }
  if (event.target.closest('[data-discovery-return-professor]')) {
    returnToGuidedProfessor();
  }
});
document.getElementById('retryDataButton').addEventListener('click', loadData);
document.getElementById('homeLink').addEventListener('click', event => {
  event.preventDefault();
  navigateToHash('/');
});

let demoTabs = [...document.querySelectorAll('.demo-tabs [role="tab"]')];
function updateDemoRoute(push = false) {
  const { path } = parseHash();
  if (path !== 'demo/sample' && path !== 'demo/doc-compass') return;
  const selected = document.querySelector('#demoPage .demo-tabs [aria-selected="true"]');
  const route = demoCourseRoute(selected?.id.endsWith('gpa') ? 'gpa' : 'experience');
  if (currentRouteUrl() === route) return;
  const update = push ? history.pushState : history.replaceState;
  update.call(history, null, '', route);
  resolveRoute();
}

function activateDemoTab(tab, focus = false, updateRoute = true) {
  demoTabs.forEach(item => {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).classList.toggle('active', selected);
  });
  syncTabSlider(document.querySelector('.demo-tabs'));
  if (updateRoute) updateDemoRoute(true);
  if (focus) tab.focus();
}

document.querySelector('.demo-tabs').addEventListener('click', event => {
  const tab = event.target.closest('[role="tab"]');
  if (tab) activateDemoTab(tab);
});
document.querySelector('.demo-tabs').addEventListener('keydown', event => {
  const current = demoTabs.indexOf(document.activeElement);
  if (current < 0) return;
  let next = current;
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (current + 1) % demoTabs.length;
  else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (current - 1 + demoTabs.length) % demoTabs.length;
  else if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = demoTabs.length - 1;
  else return;
  event.preventDefault();
  activateDemoTab(demoTabs[next], true);
});

document.addEventListener('click', event => {
  const requirementTrigger = event.target.closest('.course-requirement-indicator');
  if (requirementTrigger) {
    event.preventDefault();
    const popover = document.getElementById(requirementTrigger.getAttribute('aria-controls'));
    if (!popover) return;
    if (openCourseRequirements?.popover === popover) {
      popover.hidden = true;
      requirementTrigger.setAttribute('aria-expanded', 'false');
      openCourseRequirements = null;
      requirementTrigger.focus();
      return;
    }
    if (openCourseRequirements) {
      openCourseRequirements.popover.hidden = true;
      openCourseRequirements.trigger.setAttribute('aria-expanded', 'false');
    }
    closeCourseInfoPopover({ restoreFocus: false });
    popover.hidden = false;
    requirementTrigger.setAttribute('aria-expanded', 'true');
    openCourseRequirements = { trigger: requirementTrigger, popover };
    return;
  }
  const closeRequirements = event.target.closest('[data-close-course-requirements]');
  if (closeRequirements) {
    event.preventDefault();
    const popover = closeRequirements.closest('.course-requirement-popover');
    if (popover) popover.hidden = true;
    if (openCourseRequirements?.popover === popover) {
      openCourseRequirements.trigger.setAttribute('aria-expanded', 'false');
      openCourseRequirements.trigger.focus();
      openCourseRequirements = null;
    }
    return;
  }
  const trigger = event.target.closest('.course-info-trigger');
  if (trigger) {
    event.preventDefault();
    openCourseInfoPopover(trigger);
    return;
  }
  const closeButton = event.target.closest('[data-close-course-info]');
  if (closeButton) {
    event.preventDefault();
    closeCourseInfoPopover();
    return;
  }
  if (openCourseRequirements && !openCourseRequirements.popover.contains(event.target) && !openCourseRequirements.trigger.contains(event.target)) {
    openCourseRequirements.popover.hidden = true;
    openCourseRequirements.trigger.setAttribute('aria-expanded', 'false');
    openCourseRequirements = null;
  }
  if (openCourseInfo && !openCourseInfo.popover.contains(event.target)) {
    closeCourseInfoPopover({ restoreFocus: false });
  }
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && openCourseRequirements) {
    event.preventDefault();
    openCourseRequirements.popover.hidden = true;
    openCourseRequirements.trigger.setAttribute('aria-expanded', 'false');
    openCourseRequirements.trigger.focus();
    openCourseRequirements = null;
    return;
  }
  if (event.key === 'Escape' && openCourseInfo) {
    event.preventDefault();
    closeCourseInfoPopover();
  }
});
document.getElementById('resultsPrerequisiteFilter')?.addEventListener('change', event => {
  state.prerequisiteFilter = event.target.value;
  renderResultsPage();
});
window.addEventListener('resize', repositionCourseInfoPopover);
window.addEventListener('scroll', repositionCourseInfoPopover, { passive: true });

document.getElementById('comparisonClearButton').addEventListener('click', () => {
  clearCompareSelection();
  navigateToHash(courseRouteWithoutCompare());
});
document.querySelector('.professor-tabs').addEventListener('click', event => {
  const tab = event.target.closest('[role="tab"]');
  if (!tab) return;
  syncProfessorContextState({ tab: tab.id.endsWith('experience') ? 'experience' : 'gpa' });
  updateProfessorRoute(true);
  if (state.demoProfessorId) renderDemoProfessorPage(false);
  else renderProfessorDashboard();
  tab.focus();
});
document.querySelector('.professor-tabs').addEventListener('keydown', event => {
  const tabs = [...document.querySelectorAll('.professor-tabs [role="tab"]')];
  const current = tabs.indexOf(document.activeElement);
  if (current < 0) return;
  let next = current;
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (current + 1) % tabs.length;
  else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (current - 1 + tabs.length) % tabs.length;
  else if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = tabs.length - 1;
  else return;
  event.preventDefault();
  syncProfessorContextState({ tab: tabs[next].id.endsWith('experience') ? 'experience' : 'gpa' });
  updateProfessorRoute(true);
  if (state.demoProfessorId) renderDemoProfessorPage(false);
  else renderProfessorDashboard();
  document.querySelector('.professor-tabs [aria-selected="true"]').focus();
});

document.querySelectorAll('#coursePage .tab').forEach(tab => {
  tab.addEventListener('click', () => {
    state.activeTab = tab.dataset.tab;
    state.instructorTableView = state.activeTab === 'gpa' ? 'breakdown' : 'overview';
    renderCoursePage(false, true);
    updateRouteForCourse(true);
    document.querySelector(`#coursePage .tab[data-tab="${state.activeTab}"]`).focus();
  });
});

document.querySelector('.tablist').addEventListener('keydown', event => {
  const tabs = [...document.querySelectorAll('#coursePage .tab')];
  const currentIndex = tabs.indexOf(document.activeElement);
  let nextIndex = currentIndex;
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIndex = (currentIndex + 1) % tabs.length;
  else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
  else if (event.key === 'Home') nextIndex = 0;
  else if (event.key === 'End') nextIndex = tabs.length - 1;
  else return;
  event.preventDefault();
  state.activeTab = tabs[nextIndex].dataset.tab;
  state.instructorTableView = state.activeTab === 'gpa' ? 'breakdown' : 'overview';
  renderCoursePage(false, true);
  updateRouteForCourse(true);
  document.querySelector(`#coursePage .tab[data-tab="${state.activeTab}"]`).focus();
});

instructorFilter.addEventListener('change', event => {
  state.selectedInstructor = event.target.value;
  renderCoursePage(false, true);
  updateRouteForCourse();
});
termFilter.addEventListener('change', event => {
  state.selectedTerm = event.target.value;
  renderCoursePage(false, true);
  updateRouteForCourse();
});
gpaRangeFilter.addEventListener('change', event => {
  state.gpaRange = event.target.value;
  renderCoursePage(false, true);
  updateRouteForCourse();
  gpaRangeFilter.focus();
});
gradePopulationFilter.addEventListener('change', event => {
  state.selectedPopulation = event.target.value;
      state.populationExplicit = Boolean(event.target.value);
  renderCoursePage(false, true);
  updateRouteForCourse();
  gradePopulationFilter.focus();
});
filtersToggleButton?.addEventListener('click', () => {
  if (!secondaryFilterPanel) return;
  const open = secondaryFilterPanel.hidden;
  secondaryFilterPanel.hidden = !open;
  filtersToggleButton.setAttribute('aria-expanded', String(open));
  filtersToggleButton.closest('.filter-toolbar')?.classList.toggle('mobile-filters-open', open);
  if (open) secondaryFilterPanel.querySelector('select:not([hidden])')?.focus();
});
document.addEventListener('click', event => {
  if (!secondaryFilterPanel || secondaryFilterPanel.hidden || event.target.closest('.filter-popover-wrap')) return;
  secondaryFilterPanel.hidden = true;
  filtersToggleButton?.setAttribute('aria-expanded', 'false');
  filtersToggleButton?.closest('.filter-toolbar')?.classList.remove('mobile-filters-open');
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !secondaryFilterPanel || secondaryFilterPanel.hidden) return;
  secondaryFilterPanel.hidden = true;
  filtersToggleButton?.setAttribute('aria-expanded', 'false');
  filtersToggleButton?.closest('.filter-toolbar')?.classList.remove('mobile-filters-open');
  filtersToggleButton?.focus();
});
document.querySelectorAll('#instructorViewToggle [data-instructor-view]').forEach(button => {
  button.addEventListener('click', () => {
    state.instructorTableView = button.dataset.instructorView;
    const validSortKeys = state.instructorTableView === 'breakdown'
      ? ['instructor', 'gpa', ...GRADE_ORDER]
      : ['instructor', 'gpa', 'outcomes'];
    if (!validSortKeys.includes(state.instructorSortKey)) {
      state.instructorSortKey = 'instructor';
      state.instructorSortDirection = 'asc';
    }
    renderInstructorTable();
    button.focus();
  });
});
document.getElementById('compareToggleButton').addEventListener('click', toggleComparisonMode);

document.addEventListener('click', event => {
  const button = event.target.closest('.instructor-expand');
  if (!button) return;
  const detail = document.getElementById(button.getAttribute('aria-controls'));
  if (!detail) return;
  const expanded = button.getAttribute('aria-expanded') === 'true';
  const expansionKey = button.dataset.expansionKey;
  if (expanded) state.expandedInstructorRows.delete(expansionKey);
  else state.expandedInstructorRows.add(expansionKey);
  button.setAttribute('aria-expanded', String(!expanded));
  button.setAttribute('aria-label', `${expanded ? 'Show' : 'Hide'} ${button.dataset.expansionLabel || 'instructor'} grade breakdown`);
  detail.hidden = expanded;
});

document.addEventListener('click', event => {
  const button = event.target.closest('.professor-course-expand');
  if (!button) return;
  const detail = document.getElementById(button.getAttribute('aria-controls'));
  if (!detail) return;
  const expanded = button.getAttribute('aria-expanded') === 'true';
  const expansionKey = button.dataset.professorExpansionKey;
  if (expanded) state.expandedProfessorCourseRecords.delete(expansionKey);
  else state.expandedProfessorCourseRecords.add(expansionKey);
  button.setAttribute('aria-expanded', String(!expanded));
  button.setAttribute('aria-label', `${expanded ? 'Show' : 'Hide'} ${button.closest('.professor-mobile-record')?.querySelector('.professor-course-mobile-code')?.textContent || 'course'} teaching record details`);
  detail.hidden = expanded;
});

document.getElementById('reviewInstructor').addEventListener('change', () => {
  updateReviewTermOptions();
  updateReviewContext();
});
document.getElementById('closeModal').addEventListener('click', closeReviewDialog);
document.getElementById('cancelModal').addEventListener('click', closeReviewDialog);
reviewModal.addEventListener('click', event => {
  if (event.target === reviewModal) closeReviewDialog();
});
experienceForm.addEventListener('submit', submitReview);
experienceForm.addEventListener('reset', () => {
  if (state.reviewEditingId) return;
  MotionSystem.nextFrame(() => {
    resetReviewRatingControls();
    resetReviewCategorySelector();
    updateReviewContext();
  });
});
document.getElementById('reviewText').addEventListener('input', event => {
  if (event.target.value.trim()) {
    event.target.removeAttribute('aria-invalid');
    reviewFormError.textContent = '';
  }
});
// Written feedback is useful but optional; the structured ratings and
// self-attested enrollment declaration remain required.
const moodOptions = document.getElementById('reviewMoodOptions');
moodOptions.innerHTML = Object.entries(MOOD_CONFIG).map(([key, mood]) =>
  `<button type="button" data-review-mood="${key}" aria-pressed="false"${key === 'angry' ? ' hidden' : ''}><img src="${mood.asset}" alt="">${mood.label}</button>`
).join('');
moodOptions.addEventListener('click', event => {
  const button = event.target.closest('[data-review-mood]');
  if (!button || button.hidden) return;
  const field = document.getElementById('reviewMood');
  field.value = field.value === button.dataset.reviewMood ? '' : button.dataset.reviewMood;
  syncMoodPicker();
});
document.getElementById('reviewText').addEventListener('input', syncMoodPicker);
setupReviewCategorySelector();
setupReviewRatingControls();
setupTemporaryReviewHelpful();
setupDemoReviewControls();

document.addEventListener('keydown', event => {
  const searchShortcut = !event.altKey && (event.ctrlKey || event.metaKey) && event.key.toLocaleLowerCase() === 'k';
  if (searchShortcut && !reviewModal.classList.contains('open')) {
    event.preventDefault();
    focusSearchFromShortcut();
    return;
  }
  if (reviewModal.classList.contains('open')) {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeReviewDialog();
      return;
    }
    if (event.key === 'Tab') {
      const focusable = focusableDialogElements();
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }
  if (event.key === 'Escape') {
    if (navigationUi.openMenu) {
      event.preventDefault();
      closeNavigationPopover();
      return;
    }
    if (navSearchPopover && !navSearchPopover.hidden) {
      event.preventDefault();
      closeSearchPopover();
      return;
    }
    closeSuggestions();
  }
});

document.addEventListener('click', event => {
  const internalLink = event.target.closest('a[href]');
  if (internalLink && !event.defaultPrevented && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    const href = internalLink.getAttribute('href') || '';
    const isLegacyRoute = href.startsWith('#');
    const target = isLegacyRoute ? cleanRoute(href) : new URL(href, window.location.href);
    const isInternal = isLegacyRoute || (target.origin === window.location.origin && target.pathname.startsWith('/'));
    if (isInternal) {
      event.preventDefault();
      navigateToHash(isLegacyRoute ? target : `${target.pathname}${target.search}`);
      return;
    }
  }
  if (!event.target.closest('.topbar')) {
    closeNavigationPopover({ restoreFocus: false });
    closeSearchPopover({ restoreFocus: false });
  }
  searchForms.forEach(form => {
    if (!form.contains(event.target)) {
      closeSuggestions(form);
    }
  });
});

window.addEventListener('popstate', resolveRoute);

function animateAboutCharts({ prepare = false, progress = null } = {}) {
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const normalizedProgress = progress == null ? null : Math.max(0, Math.min(1, Number(progress)));
  document.querySelectorAll('#aboutPage .showcase-grade-fill').forEach(fill => {
    // Preserve the source height separately. A repeated route/render can leave the
    // inline height at 0%, which used to make the About chart permanently invisible.
    const target = fill.dataset.barHeight || fill.style.height || '0%';
    fill.dataset.barHeight = target;
    fill.style.height = target;
    if (reducedMotion) {
      fill.style.transform = 'none';
      return;
    }
    if (prepare) fill.style.transform = 'scaleY(0)';
    if (normalizedProgress != null) fill.style.transform = `scaleY(${normalizedProgress})`;
  });
}

function aboutHeroRouteAnimationAllowed() {
  return aboutHeroRouteVisible && !document.hidden && !aboutPage?.hidden && !aboutInfoModal?.classList.contains('open') && !supportModal?.classList.contains('open') && !MotionSystem.reduced();
}

function setAboutHeroRouteMarker(progress) {
  const path = aboutPage?.querySelector('.about-route-path');
  const marker = document.getElementById('aboutHeroMarker');
  if (!path || !marker || typeof path.getTotalLength !== 'function') return;
  const length = Number(path.dataset.pathLength) || path.getTotalLength();
  path.dataset.pathLength = String(length);
  const point = path.getPointAtLength(length * Math.max(0, Math.min(1, progress)));
  marker.setAttribute('cx', point.x.toFixed(2));
  marker.setAttribute('cy', point.y.toFixed(2));
}

function setAboutHeroRouteMarkerOpacity(opacity) {
  const marker = document.getElementById('aboutHeroMarker');
  if (marker) marker.style.opacity = String(Math.max(0, Math.min(1, opacity)));
}

function setAboutHeroArrivalPulse(active) {
  const pulse = document.getElementById('aboutHeroArrivalPulse');
  if (pulse) pulse.classList.toggle('is-arriving', active);
}

function stopAboutHeroRouteAnimation({ reset = false } = {}) {
  if (aboutHeroRouteFrame) cancelAnimationFrame(aboutHeroRouteFrame);
  aboutHeroRouteFrame = 0;
  aboutHeroRouteLastTime = null;
  if (reset) {
    aboutHeroRouteElapsed = 0;
    setAboutHeroRouteMarker(MotionSystem.reduced() ? 1 : 0);
    setAboutHeroRouteMarkerOpacity(MotionSystem.reduced() ? 1 : 0);
    setAboutHeroArrivalPulse(false);
  }
}

function animateAboutHeroRoute(timestamp) {
  if (!aboutHeroRouteAnimationAllowed()) {
    aboutHeroRouteFrame = 0;
    aboutHeroRouteLastTime = null;
    return;
  }
  if (aboutHeroRouteLastTime == null) aboutHeroRouteLastTime = timestamp;
  aboutHeroRouteElapsed += timestamp - aboutHeroRouteLastTime;
  aboutHeroRouteLastTime = timestamp;
  const journeyDuration = 4800;
  const arrivalPause = 900;
  const fadeDuration = 240;
  const resetGap = 180;
  const cycleDuration = journeyDuration + arrivalPause + fadeDuration + resetGap + fadeDuration;
  const cycleTime = aboutHeroRouteElapsed % cycleDuration;
  let progress = 0;
  let arriving = false;
  let opacity = 1;
  if (cycleTime < journeyDuration) {
    const raw = cycleTime / journeyDuration;
    progress = raw < .5 ? 2 * raw * raw : 1 - ((-2 * raw + 2) ** 2) / 2;
  } else if (cycleTime < journeyDuration + arrivalPause) {
    progress = 1;
    arriving = true;
  } else if (cycleTime < journeyDuration + arrivalPause + fadeDuration) {
    progress = 1;
    opacity = 1 - (cycleTime - journeyDuration - arrivalPause) / fadeDuration;
  } else if (cycleTime < journeyDuration + arrivalPause + fadeDuration + resetGap) {
    progress = 0;
    opacity = 0;
  } else {
    progress = 0;
    opacity = (cycleTime - journeyDuration - arrivalPause - fadeDuration - resetGap) / fadeDuration;
  }
  setAboutHeroRouteMarker(progress);
  setAboutHeroRouteMarkerOpacity(opacity);
  setAboutHeroArrivalPulse(arriving);
  aboutHeroRouteFrame = requestAnimationFrame(animateAboutHeroRoute);
}

function startAboutHeroRouteAnimation() {
  if (!aboutHeroRouteVisible) return;
  if (MotionSystem.reduced()) {
    stopAboutHeroRouteAnimation({ reset: true });
    return;
  }
  const marker = document.getElementById('aboutHeroMarker');
  const journeyDuration = 4800;
  const arrivalPause = 900;
  const fadeDuration = 240;
  const resetGap = 180;
  if (marker?.style.opacity === '0' && aboutHeroRouteElapsed === 0) {
    aboutHeroRouteElapsed = journeyDuration + arrivalPause + fadeDuration + resetGap;
  }
  if (!aboutHeroRouteFrame) aboutHeroRouteFrame = requestAnimationFrame(animateAboutHeroRoute);
}

function setAboutHeroRouteVisibility(visible) {
  aboutHeroRouteVisible = visible;
  if (!visible) {
    stopAboutHeroRouteAnimation({ reset: true });
    return;
  }
  startAboutHeroRouteAnimation();
}

function setAboutPathProgress(path, progress) {
  if (!path || MotionSystem.reduced()) {
    path?.style.removeProperty('stroke-dashoffset');
    return;
  }
  const length = Number(path.dataset.pathLength) || (() => {
    const value = path.getTotalLength?.() || 880;
    path.dataset.pathLength = String(value);
    return value;
  })();
  path.style.strokeDashoffset = `${(1 - Math.max(0, Math.min(1, progress))) * length}`;
}

const ABOUT_PRIORITY_COPY = Object.freeze({
  core: Object.freeze({
    line1: 'You just need to get through this class.',
    line2: "It's outside your major, and you already have a busy semester."
  }),
  major: Object.freeze({
    line1: 'You want to get the most out of this class.',
    line2: "It's related to your major and what you want to do in the future."
  })
});

const REGISTRATION_RESOLUTION_COPY = 'Three different places. One academic decision.';

function updateAboutPriorityExercise() {
  const copy = ABOUT_PRIORITY_COPY[aboutPriorityScenario];
  document.querySelector('[data-priority-copy="line1"]')?.replaceChildren(document.createTextNode(copy.line1));
  document.querySelector('[data-priority-copy="line2"]')?.replaceChildren(document.createTextNode(copy.line2));
  const activeTabId = aboutPriorityScenario === 'major' ? 'priorityMajorTab' : 'priorityCoreTab';
  const panel = document.getElementById('aboutPriorityExercise');
  panel?.setAttribute('aria-labelledby', activeTabId);
  document.querySelectorAll('[data-priority-scenario]').forEach(button => {
    const active = button.dataset.priorityScenario === aboutPriorityScenario;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-selected', String(active));
    button.setAttribute('tabindex', active ? '0' : '-1');
  });
  const currentChoice = aboutPrioritySelections[aboutPriorityScenario];
  document.querySelectorAll('[data-priority-choice]').forEach(card => {
    const selected = card.dataset.priorityChoice === currentChoice;
    card.classList.toggle('is-selected', selected);
    card.setAttribute('aria-checked', String(selected));
  });
  const feedback = document.getElementById('aboutPriorityFeedback');
  const switchAction = document.querySelector('[data-priority-switch-action]');
  const hasAnyChoice = Object.values(aboutPrioritySelections).some(Boolean);
  if (!feedback) return;
  if (!hasAnyChoice) {
    feedback.textContent = '';
    if (switchAction) switchAction.hidden = true;
  } else if (!aboutPrioritySelections.core || !aboutPrioritySelections.major) {
    feedback.textContent = 'Now switch course types. Would your decision change?';
    if (switchAction) {
      switchAction.hidden = false;
      const nextScenario = aboutPriorityScenario === 'core' ? 'major' : 'core';
      switchAction.dataset.prioritySwitchAction = nextScenario;
      switchAction.textContent = nextScenario === 'major' ? 'Try Major Course' : 'Try Core Course';
    }
  } else if (aboutPrioritySelections.core !== aboutPrioritySelections.major) {
    feedback.textContent = 'Did your answer change? Same professors. Different priorities. It all comes down to what matters to you.';
    if (switchAction) switchAction.hidden = true;
  } else {
    feedback.textContent = 'Your choice stayed the same. Your priorities may stay the same, too. It all comes down to what matters to you.';
    if (switchAction) switchAction.hidden = true;
  }
}

function selectAboutPriority(choice) {
  if (!['a', 'b'].includes(choice)) return;
  aboutPrioritySelections[aboutPriorityScenario] = choice;
  updateAboutPriorityExercise();
}

function setAboutPriorityScenario(scenario = 'core') {
  const allowed = ['core', 'major'];
  aboutPriorityScenario = allowed.includes(scenario) ? scenario : 'core';
  updateAboutPriorityExercise();
}

function setAboutProductView(view = 'gpa', { manual = false } = {}) {
  aboutProductView = view === 'experience' ? 'experience' : 'gpa';
  if (manual) aboutProductManual = true;
  const tabs = [...document.querySelectorAll('[data-about-product-view]')];
  tabs.forEach(button => {
    const active = button.dataset.aboutProductView === aboutProductView;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-selected', String(active));
    button.setAttribute('tabindex', active ? '0' : '-1');
  });
  document.querySelectorAll('[data-about-product-panel]').forEach(panel => {
    const active = panel.dataset.aboutProductPanel === aboutProductView;
    panel.classList.toggle('is-active', active);
    panel.setAttribute('aria-hidden', String(!active));
    panel.inert = !active;
  });
  syncAboutProductContainment();
}

function aboutStageProgress(stage, anchor = .72) {
  if (!stage) return 0;
  const range = Math.max(1, stage.offsetHeight - window.innerHeight * .58);
  return Math.max(0, Math.min(1, (window.innerHeight * anchor - stage.getBoundingClientRect().top) / range));
}

function updateAboutScrollStages() {
  aboutScrollFrame = 0;
  if (!aboutPage || aboutPage.hidden) return;
  const reducedMotion = MotionSystem.reduced();
  const opening = aboutPage.querySelector('[data-about-stage="opening"]');
  const openingPath = aboutPage.querySelector('.about-route-path');
  setAboutPathProgress(openingPath, aboutStageProgress(opening, .76));
  const registration = aboutPage.querySelector('[data-about-stage="registration"]');
  const registrationProgress = aboutStageProgress(registration);
  registration?.style.setProperty('--registration-progress', registrationProgress.toFixed(3));
  [...aboutPage.querySelectorAll('[data-registration-point]')].forEach((point, index) => {
    const revealStart = index === 0 ? .025 : .11 + (index - 1) * .11;
    const reveal = reducedMotion ? 1 : Math.max(0, Math.min(1, (registrationProgress - revealStart) / .13));
    point.style.opacity = String(reveal);
    point.style.transform = reducedMotion ? 'none' : `translateY(${((1 - reveal) * 12).toFixed(1)}px)`;
  });
  const compactRegistration = window.innerWidth <= 820;
  const registrationArtifacts = aboutPage.querySelector('.registration-artifacts');
  const registrationCards = [...aboutPage.querySelectorAll('.registration-artifact')];
  const artifactWidth = registrationCards[0]?.offsetWidth || 0;
  const artifactHeights = registrationCards.map(card => card.offsetHeight || 0);
  const artifactContainerWidth = registrationArtifacts?.clientWidth || 0;
  const totalCardWidth = artifactWidth * registrationCards.length;
  const cardGap = Math.max(16, Math.min(28, (artifactContainerWidth - totalCardWidth) / Math.max(1, registrationCards.length - 1)));
  const finalOffsets = compactRegistration
    ? registrationCards.map(() => 0)
    : registrationCards.map((_, index) => {
      const before = index * (artifactWidth + cardGap);
      return before - (totalCardWidth + cardGap * (registrationCards.length - 1)) / 2 + artifactWidth / 2;
    });
  const finalVerticalOffsets = compactRegistration
    ? registrationCards.map((_, index) => artifactHeights.slice(0, index).reduce((sum, height) => sum + height + 16, 0))
    : registrationCards.map(() => 0);
  if (registrationArtifacts && compactRegistration) {
    const stackHeight = artifactHeights.reduce((sum, height) => sum + height, 0) + Math.max(0, registrationCards.length - 1) * 16;
    registrationArtifacts.style.minHeight = `${stackHeight}px`;
  } else if (registrationArtifacts) {
    registrationArtifacts.style.removeProperty('min-height');
  }
  const registrationStates = [
    { start: .03, x: -220, y: -34, rotate: -6, scale: .92, finalX: finalOffsets[0] || 0, finalY: finalVerticalOffsets[0] || 0, finalRotate: 0 },
    { start: .24, x: 240, y: 26, rotate: 5, scale: .95, finalX: finalOffsets[1] || 0, finalY: finalVerticalOffsets[1] || 0, finalRotate: 0 },
    { start: .47, x: -140, y: 66, rotate: 2, scale: .91, finalX: finalOffsets[2] || 0, finalY: finalVerticalOffsets[2] || 0, finalRotate: 0 }
  ];
  aboutPage.querySelectorAll('.registration-artifact').forEach((artifact, index) => {
    const state = registrationStates[index] || registrationStates[0];
    const entered = Math.max(0, Math.min(1, (registrationProgress - state.start) / .18));
    const converge = Math.max(0, Math.min(1, (registrationProgress - .58) / .42));
    if (reducedMotion) {
      artifact.style.opacity = '1';
      artifact.style.transform = 'none';
      return;
    }
    artifact.style.opacity = String(entered);
    const x = state.x * (1 - converge) + state.finalX * converge;
    const y = state.y * (1 - converge) + state.finalY * converge;
    const rotate = state.rotate * (1 - converge) + state.finalRotate * converge;
    const scale = state.scale + (1 - state.scale) * converge;
    artifact.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), ${y.toFixed(1)}px, 0) rotate(${rotate.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
  });
  const resolution = aboutPage.querySelector('.registration-resolution');
  resolution?.setAttribute('aria-label', REGISTRATION_RESOLUTION_COPY);
  if (resolution) resolution.style.opacity = reducedMotion ? '1' : String(Math.max(0, Math.min(1, (registrationProgress - .62) / .34)));
  aboutPage.querySelectorAll('.registration-resolution-step').forEach((step, index) => {
    const reveal = reducedMotion ? 1 : Math.max(0, Math.min(1, (registrationProgress - (.64 + index * .1)) / .16));
    step.style.opacity = String(reveal);
    step.style.transform = reducedMotion ? 'none' : `translateY(${((1 - reveal) * 12).toFixed(1)}px)`;
  });
  const registrationQuestion = aboutPage.querySelector('.registration-resolution strong');
  if (registrationQuestion) {
    const reveal = reducedMotion ? 1 : Math.max(0, Math.min(1, (registrationProgress - .82) / .16));
    registrationQuestion.style.opacity = String(reveal);
    registrationQuestion.style.transform = reducedMotion ? 'none' : `translateY(${((1 - reveal) * 14).toFixed(1)}px)`;
  }

  const turning = aboutPage.querySelector('[data-about-stage="turning"]');
  const turningProgress = aboutStageProgress(turning, .68);
  turning?.style.setProperty('--turn-progress', turningProgress.toFixed(3));
  [['question', 0, .18], ['depends', .12, .28], ['grade', .34, .22], ['experience', .48, .22], ['answer', .68, .24]].forEach(([name, start, duration]) => {
    const copy = aboutPage.querySelector(`[data-turning-copy="${name}"]`);
    if (!copy) return;
    const reveal = reducedMotion ? 1 : Math.max(0, Math.min(1, (turningProgress - start) / duration));
    copy.style.opacity = String(reveal);
    copy.style.transform = reducedMotion ? 'none' : `translateY(${((1 - reveal) * 18).toFixed(1)}px) scale(${(.98 + reveal * .02).toFixed(3)})`;
  });

  const product = aboutPage.querySelector('[data-about-stage="product"]');
  const productProgress = aboutStageProgress(product, .7);
  product?.style.setProperty('--product-progress', productProgress.toFixed(3));
  product?.style.setProperty('--product-reveal', reducedMotion ? '1' : productProgress.toFixed(3));
  [['outcome', .56, .16], ['journey', .68, .16], ['choice', .82, .16]].forEach(([name, start, duration]) => {
    const line = aboutPage.querySelector(`[data-product-conclusion="${name}"]`);
    if (!line) return;
    const reveal = reducedMotion ? 1 : Math.max(0, Math.min(1, (productProgress - start) / duration));
    line.style.opacity = String(reveal);
    line.style.transform = reducedMotion ? 'none' : `translateY(${((1 - reveal) * 16).toFixed(1)}px)`;
  });
  if (reducedMotion) animateAboutCharts();
  else if (productProgress > 0) animateAboutCharts({ progress: Math.max(0, Math.min(1, (productProgress - .08) / .55)) });
  if (reducedMotion) setAboutProductView(aboutProductView);
  else if (!aboutProductManual) setAboutProductView(productProgress > .52 ? 'gpa' : 'experience');
}

function scheduleAboutScrollUpdate() {
  if (aboutScrollFrame) return;
  aboutScrollFrame = requestAnimationFrame(updateAboutScrollStages);
}

function syncAboutProductContainment() {
  const product = aboutPage?.querySelector('[data-about-stage="product"]');
  const sticky = product?.querySelector('.about-product-sticky');
  if (!product || !sticky) return;
  const navigation = document.querySelector('.topbar, [role="banner"]');
  const navigationHeight = navigation?.getBoundingClientRect().height || 76;
  const stickyStyle = getComputedStyle(sticky);
  const stickyTop = Math.max(navigationHeight, parseFloat(stickyStyle.top) || 0);
  const verticalPadding = (parseFloat(stickyStyle.paddingTop) || 0) + (parseFloat(stickyStyle.paddingBottom) || 0);
  const requiredHeight = [...sticky.children].reduce((total, child) => {
    const childStyle = getComputedStyle(child);
    return total + child.getBoundingClientRect().height + (parseFloat(childStyle.marginTop) || 0) + (parseFloat(childStyle.marginBottom) || 0);
  }, verticalPadding);
  const availableHeight = Math.max(0, window.innerHeight - stickyTop - 24);
  product.classList.toggle('about-product-flow', requiredHeight > availableHeight);
}

function setupAboutExperience() {
  if (!aboutPage) return;
  const freeStage = aboutPage.querySelector('.free-support-section');
  if (freeStage) {
    freeStage.classList.add('about-scroll-stage');
    freeStage.dataset.aboutStage = 'free';
  }
  document.querySelectorAll('[data-priority-scenario]').forEach(button => {
    button.addEventListener('click', () => setAboutPriorityScenario(button.dataset.priorityScenario));
    button.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      const tabs = [...document.querySelectorAll('[data-priority-scenario]')];
      const current = tabs.indexOf(button);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (current + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      event.preventDefault();
      setAboutPriorityScenario(tabs[next].dataset.priorityScenario);
      tabs[next].focus();
    });
  });
  document.querySelectorAll('[data-priority-choice]').forEach(card => {
    card.addEventListener('click', () => selectAboutPriority(card.dataset.priorityChoice));
    card.addEventListener('keydown', event => {
      if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
      const cards = [...document.querySelectorAll('[data-priority-choice]')];
      const current = cards.indexOf(card);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? cards.length - 1 : (current + (event.key === 'ArrowDown' ? 1 : -1) + cards.length) % cards.length;
      event.preventDefault();
      selectAboutPriority(cards[next].dataset.priorityChoice);
      cards[next].focus();
    });
  });
  document.querySelector('[data-priority-switch-action]')?.addEventListener('click', event => {
    setAboutPriorityScenario(event.currentTarget.dataset.prioritySwitchAction);
  });
  document.querySelectorAll('[data-about-product-view]').forEach(button => {
    const view = button.dataset.aboutProductView;
    const tab = button.id || `aboutProductView${view}`;
    if (!button.id) button.id = `${tab}Tab`;
    button.addEventListener('click', () => setAboutProductView(view, { manual: true }));
    button.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      const tabs = [...document.querySelectorAll('[data-about-product-view]')];
      const current = tabs.indexOf(button);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (current + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      event.preventDefault();
      setAboutProductView(tabs[next].dataset.aboutProductView, { manual: true });
      tabs[next].focus();
    });
  });
  document.querySelectorAll('[data-future-perspective]').forEach(button => {
    button.addEventListener('click', () => {
      const view = button.dataset.futurePerspective;
      document.querySelectorAll('[data-future-perspective]').forEach(tab => {
        const active = tab.dataset.futurePerspective === view;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
      });
      document.querySelectorAll('[data-future-experience]').forEach(node => { node.hidden = view !== 'experience'; });
      document.querySelectorAll('[data-future-gpa]').forEach(node => { node.hidden = view !== 'gpa'; });
    });
  });
  setAboutPriorityScenario(aboutPriorityScenario);
  setAboutProductView(aboutProductView);
  syncAboutProductContainment();
  const stages = [...aboutPage.querySelectorAll('.about-scroll-stage')];
  if ('IntersectionObserver' in window) {
    aboutStageObserver?.disconnect();
    aboutStageObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        entry.target.classList.toggle('is-active', entry.isIntersecting);
        if (entry.target.dataset.aboutStage === 'opening') setAboutHeroRouteVisibility(entry.isIntersecting);
        if (entry.isIntersecting && entry.target.dataset.aboutStage === 'product') {
          animateAboutCharts({ prepare: true });
          syncAboutProductContainment();
          scheduleAboutScrollUpdate();
        } else if (!entry.isIntersecting && entry.target.dataset.aboutStage === 'product') {
          aboutProductManual = false;
          aboutProductView = 'experience';
          setAboutProductView('experience');
        }
      });
    }, { threshold: .12 });
    stages.forEach(stage => aboutStageObserver.observe(stage));
    const openingStage = aboutPage.querySelector('[data-about-stage="opening"]');
    const openingRect = openingStage?.getBoundingClientRect();
    if (openingRect && openingRect.bottom > 0 && openingRect.top < window.innerHeight) {
      setAboutHeroRouteVisibility(true);
    }
  } else {
    stages.forEach(stage => stage.classList.add('is-active'));
  }
  window.addEventListener('scroll', () => {
    scheduleAboutScrollUpdate();
  }, { passive: true });
  window.addEventListener('resize', () => {
    syncAboutProductContainment();
    scheduleAboutScrollUpdate();
  }, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopAboutHeroRouteAnimation();
    else startAboutHeroRouteAnimation();
  });
  scheduleAboutScrollUpdate();
}

applyProductConfig();
syncNavigatorButtons();
setupHomeShowcase();
setupHelpfulDemo();
setupAboutExperience();
setupAuxiliaryModals();
syncSearchMode('courses');
setPage('home');
resolveRoute();
loadData();

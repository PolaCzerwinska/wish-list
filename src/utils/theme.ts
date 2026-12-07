export type ThemeId =
  | 'pink'
  | 'violet'
  | 'blue'
  | 'teal'
  | 'green'
  | 'orange'
  | 'yellow'
  | 'red'
  | 'black';

export interface ThemeClasses {
  /** Full-page gradient background */
  pageBg: string;
  /** Border under the sticky header */
  headerBorder: string;
  /** Gradient behind the gift icon in the header */
  logoGradient: string;
  /** Glow under the header gift icon */
  logoShadow: string;
  /** Gradient for the list code */
  codeGradient: string;
  /** Dashed underline under the list code */
  codeBorder: string;
  /** Gradient + text color for primary buttons */
  buttonGradient: string;
  /** Glow color for primary buttons */
  buttonShadow: string;
  /** Border of soft panels and cards */
  softBorder: string;
  /** Border of gift cards */
  cardBorder: string;
  /** Focus border of text inputs */
  inputFocus: string;
  /** Accent link color */
  linkText: string;
  /** First bullet accent */
  bulletA: string;
  /** Second bullet accent */
  bulletB: string;
  /** Gradient of the info banner */
  noticeGradient: string;
  /** Text color inside the info banner */
  noticeText: string;
  /** Icon color inside the info banner */
  noticeIcon: string;
  /** Loading spinner colors */
  spinner: string;
  /** Gradient behind the empty-state icon */
  emptyGradient: string;
  /** Color of the empty-state icon */
  emptyIcon: string;
}

export interface ListTheme {
  id: ThemeId;
  label: string;
  /** Small gradient used for the picker swatch */
  swatch: string;
  classes: ThemeClasses;
}

export const THEMES: ListTheme[] = [
  {
    id: 'pink',
    label: 'Różowy',
    swatch: 'bg-gradient-to-br from-purple-400 to-pink-400',
    classes: {
      pageBg: 'bg-gradient-to-br from-purple-50 via-white to-pink-50',
      headerBorder: 'border-pink-100',
      logoGradient: 'bg-gradient-to-br from-purple-400 to-pink-400',
      logoShadow: 'shadow-lg shadow-pink-200/60',
      codeGradient: 'bg-gradient-to-r from-purple-400 to-pink-400',
      codeBorder: 'border-pink-300',
      buttonGradient: 'bg-gradient-to-r from-purple-400 to-pink-400 text-white',
      buttonShadow: 'shadow-pink-200/60',
      softBorder: 'border-purple-100',
      cardBorder: 'border-purple-50',
      inputFocus: 'focus:border-purple-300',
      linkText: 'text-purple-500 hover:text-purple-600',
      bulletA: 'text-purple-400',
      bulletB: 'text-pink-400',
      noticeGradient: 'bg-gradient-to-r from-purple-50 to-pink-50',
      noticeText: 'text-purple-800',
      noticeIcon: 'text-purple-400',
      spinner: 'border-purple-200 border-t-purple-400',
      emptyGradient: 'bg-gradient-to-br from-purple-100 to-pink-100',
      emptyIcon: 'text-purple-300',
    },
  },
  {
    id: 'violet',
    label: 'Fioletowy',
    swatch: 'bg-gradient-to-br from-violet-400 to-fuchsia-400',
    classes: {
      pageBg: 'bg-gradient-to-br from-violet-50 via-white to-fuchsia-50',
      headerBorder: 'border-violet-100',
      logoGradient: 'bg-gradient-to-br from-violet-400 to-fuchsia-400',
      logoShadow: 'shadow-lg shadow-fuchsia-200/60',
      codeGradient: 'bg-gradient-to-r from-violet-400 to-fuchsia-400',
      codeBorder: 'border-fuchsia-300',
      buttonGradient: 'bg-gradient-to-r from-violet-400 to-fuchsia-400 text-white',
      buttonShadow: 'shadow-fuchsia-200/60',
      softBorder: 'border-violet-100',
      cardBorder: 'border-violet-50',
      inputFocus: 'focus:border-violet-300',
      linkText: 'text-violet-500 hover:text-violet-600',
      bulletA: 'text-violet-400',
      bulletB: 'text-fuchsia-400',
      noticeGradient: 'bg-gradient-to-r from-violet-50 to-fuchsia-50',
      noticeText: 'text-violet-800',
      noticeIcon: 'text-violet-400',
      spinner: 'border-violet-200 border-t-violet-400',
      emptyGradient: 'bg-gradient-to-br from-violet-100 to-fuchsia-100',
      emptyIcon: 'text-violet-300',
    },
  },
  {
    id: 'blue',
    label: 'Niebieski',
    swatch: 'bg-gradient-to-br from-sky-400 to-indigo-400',
    classes: {
      pageBg: 'bg-gradient-to-br from-sky-50 via-white to-indigo-50',
      headerBorder: 'border-sky-100',
      logoGradient: 'bg-gradient-to-br from-sky-400 to-indigo-400',
      logoShadow: 'shadow-lg shadow-indigo-200/60',
      codeGradient: 'bg-gradient-to-r from-sky-400 to-indigo-400',
      codeBorder: 'border-indigo-300',
      buttonGradient: 'bg-gradient-to-r from-sky-400 to-indigo-400 text-white',
      buttonShadow: 'shadow-indigo-200/60',
      softBorder: 'border-sky-100',
      cardBorder: 'border-sky-50',
      inputFocus: 'focus:border-sky-300',
      linkText: 'text-sky-600 hover:text-sky-700',
      bulletA: 'text-sky-400',
      bulletB: 'text-indigo-400',
      noticeGradient: 'bg-gradient-to-r from-sky-50 to-indigo-50',
      noticeText: 'text-indigo-800',
      noticeIcon: 'text-sky-400',
      spinner: 'border-sky-200 border-t-sky-400',
      emptyGradient: 'bg-gradient-to-br from-sky-100 to-indigo-100',
      emptyIcon: 'text-sky-300',
    },
  },
  {
    id: 'teal',
    label: 'Morski',
    swatch: 'bg-gradient-to-br from-teal-400 to-cyan-400',
    classes: {
      pageBg: 'bg-gradient-to-br from-teal-50 via-white to-cyan-50',
      headerBorder: 'border-teal-100',
      logoGradient: 'bg-gradient-to-br from-teal-400 to-cyan-400',
      logoShadow: 'shadow-lg shadow-cyan-200/60',
      codeGradient: 'bg-gradient-to-r from-teal-400 to-cyan-400',
      codeBorder: 'border-cyan-300',
      buttonGradient: 'bg-gradient-to-r from-teal-400 to-cyan-400 text-white',
      buttonShadow: 'shadow-cyan-200/60',
      softBorder: 'border-teal-100',
      cardBorder: 'border-teal-50',
      inputFocus: 'focus:border-teal-300',
      linkText: 'text-teal-600 hover:text-teal-700',
      bulletA: 'text-teal-400',
      bulletB: 'text-cyan-400',
      noticeGradient: 'bg-gradient-to-r from-teal-50 to-cyan-50',
      noticeText: 'text-teal-800',
      noticeIcon: 'text-teal-400',
      spinner: 'border-teal-200 border-t-teal-400',
      emptyGradient: 'bg-gradient-to-br from-teal-100 to-cyan-100',
      emptyIcon: 'text-teal-300',
    },
  },
  {
    id: 'green',
    label: 'Zielony',
    swatch: 'bg-gradient-to-br from-emerald-400 to-lime-400',
    classes: {
      pageBg: 'bg-gradient-to-br from-emerald-50 via-white to-lime-50',
      headerBorder: 'border-emerald-100',
      logoGradient: 'bg-gradient-to-br from-emerald-400 to-lime-400',
      logoShadow: 'shadow-lg shadow-lime-200/60',
      codeGradient: 'bg-gradient-to-r from-emerald-400 to-lime-400',
      codeBorder: 'border-lime-300',
      buttonGradient: 'bg-gradient-to-r from-emerald-400 to-lime-400 text-white',
      buttonShadow: 'shadow-lime-200/60',
      softBorder: 'border-emerald-100',
      cardBorder: 'border-emerald-50',
      inputFocus: 'focus:border-emerald-300',
      linkText: 'text-emerald-600 hover:text-emerald-700',
      bulletA: 'text-emerald-400',
      bulletB: 'text-lime-500',
      noticeGradient: 'bg-gradient-to-r from-emerald-50 to-lime-50',
      noticeText: 'text-emerald-800',
      noticeIcon: 'text-emerald-400',
      spinner: 'border-emerald-200 border-t-emerald-400',
      emptyGradient: 'bg-gradient-to-br from-emerald-100 to-lime-100',
      emptyIcon: 'text-emerald-300',
    },
  },
  {
    id: 'orange',
    label: 'Pomarańczowy',
    swatch: 'bg-gradient-to-br from-amber-400 to-orange-400',
    classes: {
      pageBg: 'bg-gradient-to-br from-amber-50 via-white to-orange-50',
      headerBorder: 'border-amber-100',
      logoGradient: 'bg-gradient-to-br from-amber-400 to-orange-400',
      logoShadow: 'shadow-lg shadow-orange-200/60',
      codeGradient: 'bg-gradient-to-r from-amber-400 to-orange-400',
      codeBorder: 'border-orange-300',
      buttonGradient: 'bg-gradient-to-r from-amber-400 to-orange-400 text-white',
      buttonShadow: 'shadow-orange-200/60',
      softBorder: 'border-amber-100',
      cardBorder: 'border-amber-50',
      inputFocus: 'focus:border-amber-300',
      linkText: 'text-orange-600 hover:text-orange-700',
      bulletA: 'text-amber-400',
      bulletB: 'text-orange-400',
      noticeGradient: 'bg-gradient-to-r from-amber-50 to-orange-50',
      noticeText: 'text-orange-800',
      noticeIcon: 'text-orange-400',
      spinner: 'border-amber-200 border-t-amber-400',
      emptyGradient: 'bg-gradient-to-br from-amber-100 to-orange-100',
      emptyIcon: 'text-amber-300',
    },
  },
  {
    id: 'yellow',
    label: 'Żółty',
    swatch: 'bg-gradient-to-br from-yellow-400 to-amber-400',
    classes: {
      pageBg: 'bg-gradient-to-br from-yellow-50 via-white to-amber-50',
      headerBorder: 'border-yellow-100',
      logoGradient: 'bg-gradient-to-br from-yellow-400 to-amber-400',
      logoShadow: 'shadow-lg shadow-amber-200/60',
      codeGradient: 'bg-gradient-to-r from-yellow-400 to-amber-500',
      codeBorder: 'border-amber-300',
      // Yellow is too light for white text, so this theme uses dark text on buttons.
      buttonGradient: 'bg-gradient-to-r from-yellow-400 to-amber-400 text-amber-950',
      buttonShadow: 'shadow-amber-200/60',
      softBorder: 'border-yellow-100',
      cardBorder: 'border-yellow-50',
      inputFocus: 'focus:border-yellow-300',
      linkText: 'text-amber-600 hover:text-amber-700',
      bulletA: 'text-yellow-500',
      bulletB: 'text-amber-500',
      noticeGradient: 'bg-gradient-to-r from-yellow-50 to-amber-50',
      noticeText: 'text-amber-900',
      noticeIcon: 'text-amber-500',
      spinner: 'border-yellow-200 border-t-yellow-400',
      emptyGradient: 'bg-gradient-to-br from-yellow-100 to-amber-100',
      emptyIcon: 'text-yellow-400',
    },
  },
  {
    id: 'red',
    label: 'Czerwony',
    swatch: 'bg-gradient-to-br from-rose-400 to-red-500',
    classes: {
      pageBg: 'bg-gradient-to-br from-rose-50 via-white to-red-50',
      headerBorder: 'border-red-100',
      logoGradient: 'bg-gradient-to-br from-rose-400 to-red-500',
      logoShadow: 'shadow-lg shadow-red-200/60',
      codeGradient: 'bg-gradient-to-r from-rose-400 to-red-500',
      codeBorder: 'border-red-300',
      buttonGradient: 'bg-gradient-to-r from-rose-400 to-red-500 text-white',
      buttonShadow: 'shadow-red-200/60',
      softBorder: 'border-red-100',
      cardBorder: 'border-red-50',
      inputFocus: 'focus:border-red-300',
      linkText: 'text-red-600 hover:text-red-700',
      bulletA: 'text-rose-400',
      bulletB: 'text-red-400',
      noticeGradient: 'bg-gradient-to-r from-rose-50 to-red-50',
      noticeText: 'text-red-800',
      noticeIcon: 'text-rose-400',
      spinner: 'border-red-200 border-t-red-400',
      emptyGradient: 'bg-gradient-to-br from-rose-100 to-red-100',
      emptyIcon: 'text-red-300',
    },
  },
  {
    id: 'black',
    label: 'Czarny',
    swatch: 'bg-gradient-to-br from-zinc-700 to-zinc-900',
    classes: {
      pageBg: 'bg-gradient-to-br from-zinc-50 via-white to-neutral-100',
      headerBorder: 'border-zinc-200',
      logoGradient: 'bg-gradient-to-br from-zinc-700 to-zinc-900',
      logoShadow: 'shadow-lg shadow-zinc-300/60',
      codeGradient: 'bg-gradient-to-r from-zinc-700 to-zinc-900',
      codeBorder: 'border-zinc-400',
      buttonGradient: 'bg-gradient-to-r from-zinc-700 to-zinc-900 text-white',
      buttonShadow: 'shadow-zinc-300/60',
      softBorder: 'border-zinc-200',
      cardBorder: 'border-zinc-100',
      inputFocus: 'focus:border-zinc-400',
      linkText: 'text-zinc-600 hover:text-zinc-900',
      bulletA: 'text-zinc-500',
      bulletB: 'text-zinc-400',
      noticeGradient: 'bg-gradient-to-r from-zinc-50 to-neutral-100',
      noticeText: 'text-zinc-800',
      noticeIcon: 'text-zinc-500',
      spinner: 'border-zinc-200 border-t-zinc-600',
      emptyGradient: 'bg-gradient-to-br from-zinc-100 to-neutral-200',
      emptyIcon: 'text-zinc-400',
    },
  },
];

export const DEFAULT_THEME_ID: ThemeId = 'pink';

export const isThemeId = (value: unknown): value is ThemeId =>
  typeof value === 'string' && THEMES.some((theme) => theme.id === value);

export const getTheme = (id: unknown): ListTheme =>
  THEMES.find((theme) => theme.id === id) ??
  THEMES.find((theme) => theme.id === DEFAULT_THEME_ID)!;

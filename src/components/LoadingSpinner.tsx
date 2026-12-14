interface LoadingSpinnerProps {
  /** Page background classes, e.g. from the list theme. Defaults to the pink theme. */
  pageBgClassName?: string;
  /** Ring + segment colors, e.g. from the list theme. Defaults to the pink theme. */
  spinnerClassName?: string;
}

const DEFAULT_PAGE_BG = 'bg-gradient-to-br from-purple-50 via-white to-pink-50';
const DEFAULT_SPINNER = 'border-purple-200 border-t-purple-400';

export function LoadingSpinner({
  pageBgClassName = DEFAULT_PAGE_BG,
  spinnerClassName = DEFAULT_SPINNER,
}: LoadingSpinnerProps) {
  return (
    <div className={`min-h-screen flex items-center justify-center ${pageBgClassName}`}>
      <div className="text-center">
        <div className={`animate-spin rounded-full h-16 w-16 border-4 ${spinnerClassName} mx-auto`}></div>
        <p className="mt-6 text-gray-600">Ładowanie...</p>
      </div>
    </div>
  );
}

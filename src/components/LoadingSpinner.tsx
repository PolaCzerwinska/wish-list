// Fixed colors on purpose: the loader must look identical before the list
// theme is known (App) and while gifts load (list views), so it never
// changes color or background mid-load when a list uses a non-default theme.
export function LoadingSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-white to-pink-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-purple-200 border-t-purple-400 mx-auto"></div>
        <p className="mt-6 text-gray-600">Ładowanie...</p>
      </div>
    </div>
  );
}

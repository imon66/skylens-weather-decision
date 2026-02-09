'use client';

export default function LoadingSkeleton() {
  return (
    <div className="w-full max-w-md mx-auto animate-pulse">
      {/* Main weather card skeleton */}
      <div className="neu-card rounded-3xl p-8">
        {/* Location skeleton */}
        <div className="text-center mb-6">
          <div className="h-8 neu-pressed rounded-xl w-40 mx-auto mb-3" />
          <div className="h-4 neu-pressed rounded-lg w-20 mx-auto mb-2" />
          <div className="h-3 neu-pressed rounded-lg w-32 mx-auto" />
        </div>

        {/* Main weather display skeleton */}
        <div className="flex items-center justify-center gap-6 my-8">
          <div className="neu-icon p-6 rounded-full w-24 h-24" />
          <div className="text-center">
            <div className="h-16 neu-pressed rounded-xl w-32 mb-3" />
            <div className="h-5 neu-pressed rounded-lg w-24" />
          </div>
        </div>

        {/* Weather details grid skeleton */}
        <div className="grid grid-cols-2 gap-4 mt-8">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="neu-concave rounded-2xl p-4 flex items-center gap-3">
              <div className="neu-icon p-2 rounded-xl w-9 h-9" />
              <div>
                <div className="h-3 neu-pressed rounded w-12 mb-2" />
                <div className="h-4 neu-pressed rounded w-16" />
              </div>
            </div>
          ))}
        </div>

        {/* Sunrise/Sunset skeleton */}
        <div className="flex justify-center gap-8 mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="neu-icon p-2 rounded-xl w-9 h-9" />
            <div>
              <div className="h-3 neu-pressed rounded w-12 mb-2" />
              <div className="h-4 neu-pressed rounded w-16" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="neu-icon p-2 rounded-xl w-9 h-9" />
            <div>
              <div className="h-3 neu-pressed rounded w-12 mb-2" />
              <div className="h-4 neu-pressed rounded w-16" />
            </div>
          </div>
        </div>
      </div>

      {/* Forecast skeleton */}
      <div className="mt-8">
        <div className="h-6 neu-pressed rounded-xl w-36 mb-6 ml-2" />
        <div className="neu-card rounded-3xl p-6">
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="neu-concave rounded-2xl p-4 flex items-center justify-between"
              >
                <div className="h-4 neu-pressed rounded w-16" />
                <div className="flex items-center gap-3">
                  <div className="neu-icon p-2 rounded-xl w-12 h-12" />
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-4 neu-pressed rounded w-10" />
                  <div className="h-4 neu-pressed rounded w-10" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

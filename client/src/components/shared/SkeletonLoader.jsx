const SkeletonLoader = () => {
  return (
    <div className="space-y-4">
      {[...Array(3)].map((_, i) => (
        <div
          key={i}
          className="flex items-center space-x-4 p-4 bg-base-200 rounded-lg animate-pulse"
        >
          <div className="flex-1 space-y-2 py-1">
            <div className="h-4 bg-base-300 rounded w-3/4"></div>
            <div className="h-3 bg-base-300 rounded w-1/2"></div>
          </div>
          <div className="h-8 bg-base-300 rounded w-24"></div>
        </div>
      ))}
    </div>
  );
};

export default SkeletonLoader;

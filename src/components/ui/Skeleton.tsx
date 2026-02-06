interface SkeletonProps {
  className?: string;
}

function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      className={`animate-pulse rounded-md bg-[rgba(15,23,42,0.8)] ${className}`}
    />
  );
}

export default Skeleton;

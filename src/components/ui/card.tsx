import Link from "next/link";

export function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`bg-white rounded-xl border border-gray-200 p-5 ${className}`}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  href,
  action,
}: {
  title: string;
  href?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between mb-3">
      <h2 className="font-semibold text-gray-900">{title}</h2>
      {href && (
        <Link
          href={href}
          className="text-sm text-cottage-green hover:text-cottage-green-dark transition-colors"
        >
          View all
        </Link>
      )}
      {action}
    </div>
  );
}

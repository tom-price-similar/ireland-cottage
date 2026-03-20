const variants: Record<string, string> = {
  default: "bg-gray-100 text-gray-700",
  green: "bg-green-100 text-green-700",
  yellow: "bg-yellow-100 text-yellow-700",
  red: "bg-red-100 text-red-700",
  blue: "bg-blue-100 text-blue-700",
  purple: "bg-purple-100 text-purple-700",
  orange: "bg-orange-100 text-orange-700",
};

export function Badge({
  children,
  variant = "default",
}: {
  children: React.ReactNode;
  variant?: keyof typeof variants;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${variants[variant]}`}
    >
      {children}
    </span>
  );
}

export const categoryColors: Record<string, keyof typeof variants> = {
  materials: "blue",
  trades: "purple",
  furnishing: "orange",
  maintenance: "yellow",
  utilities: "green",
  other: "default",
  purchase: "blue",
  diy: "orange",
  cosmetic: "purple",
  structural: "red",
  admin: "default",
};

export const priorityColors: Record<string, keyof typeof variants> = {
  low: "default",
  medium: "yellow",
  high: "red",
};

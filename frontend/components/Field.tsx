import type { FC } from "react";

const Field: FC<{
  label: string;
  required?: boolean;
  children: React.ReactNode;
}> = ({ label, required, children }) => (
  <label className="block">
    <div className="mb-1 text-xs font-medium text-neutral-600">
      {label} {required && <span className="text-red-500">*</span>}
    </div>
    {children}
  </label>
);

export default Field;

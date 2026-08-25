'use client';

import { useFormStatus } from "react-dom";

type AdminSubmitButtonProps = {
  children: string;
  pendingText: string;
  className: string;
  formAction?: (formData: FormData) => void | Promise<void>;
};

function Spinner() {
  return (
    <span
      aria-hidden="true"
      className="inline-block size-3 animate-spin rounded-full border-2 border-current border-r-transparent"
    />
  );
}

export default function AdminSubmitButton({
  children,
  pendingText,
  className,
  formAction,
}: AdminSubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      formAction={formAction}
      disabled={pending}
      aria-disabled={pending}
      className={`${className} inline-flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-70`}
    >
      {pending ? <Spinner /> : null}
      <span>{pending ? pendingText : children}</span>
    </button>
  );
}

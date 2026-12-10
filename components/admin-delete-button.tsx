"use client";

import { useState } from "react";

type DeleteAction = (formData: FormData) => void | Promise<void>;

export function AdminDeleteButton({
  action,
  recordId,
  projectId,
  kind,
  label = "حذف",
  confirmMessage = "هل أنت متأكد من حذف هذا السجل نهائيًا؟ لا يمكن التراجع عن الحذف."
}: {
  action: DeleteAction;
  recordId: string;
  projectId?: string;
  kind?: string;
  label?: string;
  confirmMessage?: string;
}) {
  const [pending, setPending] = useState(false);
  return (
    <form action={action} onSubmit={(event) => {
      if (!window.confirm(confirmMessage)) {
        event.preventDefault();
        return;
      }
      setPending(true);
    }}>
      <input type="hidden" name="record_id" value={recordId} />
      {projectId && <input type="hidden" name="project_id" value={projectId} />}
      {kind && <input type="hidden" name="kind" value={kind} />}
      <button type="submit" className="admin-text-button" disabled={pending} style={{ color: "#dc2626" }}>
        {pending ? "جارٍ الحذف..." : label}
      </button>
    </form>
  );
}

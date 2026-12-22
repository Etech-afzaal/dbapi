"use client";

import { useEffect, useRef } from "react";

const MAX_ROWS = 30;

// Textarea that resizes to fit its content each time `actionCode` changes:
// never smaller than the height set in CSS, never taller than MAX_ROWS.
// Typing does not resize it, so a height the user dragged is kept.
export default function PayloadTextArea({ actionCode, ...props }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    el.style.overflow = "hidden"; // keep the scrollbar out of the measurement
    el.style.height = "auto"; // height of MAX_ROWS rows
    const maxHeight = el.offsetHeight;
    el.style.height = ""; // height set in CSS
    const minHeight = el.offsetHeight;
    const contentHeight = el.scrollHeight + el.offsetHeight - el.clientHeight;
    if (contentHeight > minHeight) {
      el.style.height = `${Math.min(contentHeight, maxHeight)}px`;
    }
    el.style.overflow = "";
  }, [actionCode]);

  return <textarea ref={ref} rows={MAX_ROWS} {...props} />;
}

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";

/** Asks once more before it deletes something. */
export function ConfirmButton({ children, sure, onConfirm, ...rest }) {
  const [asked, setAsked] = useState(false);
  return (
    <Button
      variant={asked ? "danger" : "secondary"}
      onBlur={() => setAsked(false)}
      onClick={() => {
        setAsked(!asked);
        if (asked) onConfirm();
      }}
      {...rest}
    >
      {asked ? sure : children}
    </Button>
  );
}

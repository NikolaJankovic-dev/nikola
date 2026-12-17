import { Button } from "@ui-sdk/react/button";
import type { ComponentProps } from "react";

const colors = {
  primary: "bg-action hover:bg-action-hover",
  confirm: "bg-confirm hover:bg-confirm-hover",
  cancel: "bg-cancel hover:bg-cancel-hover",
};

type Tone = { tone?: keyof typeof colors };

export function ActionButton({
  tone = "primary",
  ...props
}: Tone & Omit<ComponentProps<typeof Button>, "className">) {
  return <Button {...props} className={`action ${colors[tone]}`} />;
}
export function ActionLink({
  tone = "primary",
  ...props
}: Tone & Omit<ComponentProps<"a">, "className">) {
  return <a {...props} className={`action ${colors[tone]}`} />;
}

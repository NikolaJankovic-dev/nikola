import { Field, FieldLabel } from "@ui-sdk/react/field";
import { Input } from "@ui-sdk/react/input";
import { Textarea } from "@ui-sdk/react/textarea";
import style from "./TextField.module.css";

type Props = {
  name: string;
  label: string;
  type?: "text" | "email" | "textarea";
  required?: boolean;
};

export default function TextField({ name, label, type = "text", required }: Props) {
  const props = { name, required, placeholder: " ", className: style.control };
  return (
    <Field className="relative block pt-4 text-foreground">
      {type === "textarea" ? (
        <Textarea {...props} autoResize rows={2} />
      ) : (
        <Input {...props} type={type} />
      )}
      <FieldLabel className={style.label}>
        {label}
        {required && " *"}
      </FieldLabel>
    </Field>
  );
}

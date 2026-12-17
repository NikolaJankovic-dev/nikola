import { Field, FieldLabel } from "@ui-sdk/react/field";
import { Input } from "@ui-sdk/react/input";
import { Textarea } from "@ui-sdk/react/textarea";
import { cn } from "../../lib/cn";

type Props = {
  name: string;
  label: string;
  type?: "text" | "email" | "textarea";
  required?: boolean;
};

export default function TextField({ name, label, type = "text", required }: Props) {
  const props = {
    name,
    required,
    placeholder: " ",
    className: cn(
      "peer block box-border w-full resize-none border-0 border-b border-solid border-foreground bg-transparent px-0 py-1 font-control text-[16px] leading-[23px] text-inherit focus:shadow-[0_2px_var(--color-action)] focus:outline-none",
      type === "textarea" && "min-h-[55px] max-h-[101px]",
    ),
  };
  return (
    <Field className="relative block pt-4 text-foreground">
      {type === "textarea" ? (
        <Textarea {...props} autoResize rows={2} />
      ) : (
        <Input {...props} type={type} />
      )}
      <FieldLabel className="absolute top-control left-0 origin-top-left font-control text-[16px] leading-[23px] transition-transform duration-200 ease-section peer-focus:-translate-y-control peer-focus:scale-75 peer-[:not(:placeholder-shown)]:-translate-y-control peer-[:not(:placeholder-shown)]:scale-75">
        {label}
        {required && " *"}
      </FieldLabel>
    </Field>
  );
}

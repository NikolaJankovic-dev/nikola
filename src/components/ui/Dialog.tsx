import type { ReactNode } from "react";
import {
  Dialog as Root,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@ui-sdk/react/dialog";
import styles from "./Dialog.module.css";

type Props = {
  title: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
};

export default function Dialog({ title, open, onOpenChange, children }: Props) {
  return (
    <Root open={open} onOpenChange={onOpenChange} container={document.body}>
      <DialogBackdrop className={styles.backdrop} />
      <DialogContent data-portfolio-dialog="" className={styles.content}>
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <DialogClose
          aria-label="Close"
          className="absolute top-control right-control cursor-pointer border-0 bg-transparent hover:text-neutral-400"
        >
          X
        </DialogClose>
        {children}
      </DialogContent>
    </Root>
  );
}

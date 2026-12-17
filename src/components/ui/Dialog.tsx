import type { ReactNode } from "react";
import {
  Dialog as Root,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@ui-sdk/react/dialog";

type Props = {
  title: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
};

export default function Dialog({ title, open, onOpenChange, children }: Props) {
  return (
    <Root open={open} onOpenChange={onOpenChange} container={document.body}>
      <DialogBackdrop className="fixed inset-0 bg-scrim backdrop-blur-[1px]" />
      <DialogContent
        data-portfolio-dialog=""
        className="fixed inset-auto top-1/2 left-1/2 m-0 max-h-[calc(100dvh-2rem)] w-max max-w-[calc(100vw-2rem)] -translate-1/2 overflow-auto rounded-panel border border-solid border-white/18 bg-panel p-0 text-black shadow-panel"
      >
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

import { ActionButton, ActionLink } from "../../../components/ui/Action";
import Dialog from "../../../components/ui/Dialog";
type Props = { open: boolean; onOpenChange: (open: boolean) => void };
export default function JobBookDialog({ open, onOpenChange }: Props) {
  return (
    <Dialog title="Job-Book setup" open={open} onOpenChange={onOpenChange}>
      <div className="box-border w-[460px] max-w-full p-panel">
        <div>
          To get access you will need to download and start the database (npm start).
          Login parameters: <br />
          username - dev@dev.com <br /> password - developer.
        </div>

        <div className="mt-panel flex flex-wrap justify-between gap-2">
          <ActionLink
            tone="confirm"
            href="https://www.dropbox.com/s/ikerwc6edzu5aa3/interviews-reports-api-mock.zip?dl=0"
            target="_blank"
            rel="noopener noreferrer"
          >
            Download
          </ActionLink>
          <ActionLink
            href="https://job-book.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Visit
          </ActionLink>
          <ActionButton tone="cancel" onClick={() => onOpenChange(false)}>
            Cancel
          </ActionButton>
        </div>
      </div>
    </Dialog>
  );
}

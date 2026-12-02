import { ChevronDown, FileText } from "lucide-react";
import { FragmentScroll } from "@/components/fragment-scroll";
import styles from "./delivery-sample.module.css";

const examples = {
  brief: {
    label: "Sample product brief",
    rows: [
      ["Goal", "Let customers request an appointment from their phone."],
      ["First release", "Service selection, preferred time, contact details and a staff review inbox."],
      ["Review with the client", "Can a first-time visitor complete the flow and tell what happens next?"],
    ],
  },
  prototype: {
    label: "Sample prototype review",
    rows: [
      ["Flow to review", "Choose a service, pick a time and review the request."],
      ["States to test", "No slots, missing information and a submitted request."],
      ["Decision to make", "Which details should the customer enter before staff confirm the booking?"],
    ],
  },
  update: {
    label: "Sample weekly update",
    rows: [
      ["Ready for review", "The booking form and staff inbox are running on the staging site."],
      ["Checked this week", "Mobile layout, form validation and duplicate submissions."],
      ["Next decision", "Confirm which team inbox receives new requests before launch."],
    ],
  },
  handover: {
    label: "Sample handover checklist",
    rows: [
      ["Access and ownership", "Confirm access to the code repository, hosting, domain and staff inbox."],
      ["Operate and recover", "Walk through deployment, backups, monitoring and rollback."],
      ["After launch", "Agree on support contacts and prioritise what to review for the next release."],
    ],
  },
} as const;

export function DeliverySample({ kind, id, dark = false }: { kind: keyof typeof examples; id?: string; dark?: boolean }) {
  const sample = examples[kind];
  return (
    <details id={id} className={styles.sample} data-tone={dark ? "dark" : "light"}>
      <summary>
        <FileText size={16} aria-hidden="true" />
        <span>{sample.label}</span>
        <ChevronDown size={17} aria-hidden="true" />
      </summary>
      {id && <FragmentScroll id={id} />}
      <div className={styles.content}>
        <p>Illustrative example for an appointment-booking project.</p>
        <dl>{sample.rows.map(([label, text]) => <div key={label}><dt>{label}</dt><dd>{text}</dd></div>)}</dl>
      </div>
    </details>
  );
}

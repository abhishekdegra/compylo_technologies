import styles from "./faq-section.module.css";

const defaultFaqs = [
  {
    question: "How quickly can Compylo start on a new product or website?",
    answer:
      "Once scope and goals are aligned on a discovery call, we usually begin architecture and UX discovery within a few working days and share early staging builds regularly.",
  },
  {
    question: "Do we keep full ownership of the source code and accounts?",
    answer:
      "Yes. You retain ownership of the repository, design assets, domain, database, and cloud accounts, with a documented handover at completion.",
  },
  {
    question: "Can we start with a smaller scope or audit before committing long term?",
    answer:
      "Yes. Many projects begin with a focused website build, technical audit, or prototype sprint before expanding into ongoing product work.",
  },
  {
    question: "How does your Jaipur team collaborate with clients in other cities or time zones?",
    answer:
      "We run Monday through Friday with structured milestone reviews, shared issue tracking, and overlapping call hours across India and international time zones.",
  },
  {
    question: "Do you support ongoing updates and improvements after launch?",
    answer:
      "Yes. Teams can either take over internally using our documentation or continue working with us on post-launch releases, performance tuning, and SEO improvements.",
  },
];

export function FaqSection({
  heading = "Common questions.",
  intro = "Straight answers on how we scope projects, share milestones, and hand over ownership.",
}: {
  heading?: string;
  intro?: string;
}) {
  return (
    <section className={`section ${styles.faqSection}`} id="faq" aria-labelledby="services-faq-title">
      <div className={`shell ${styles.faqLayout}`}>
        <div className={styles.faqIntro}>
          <p className="eyebrow">Questions</p>
          <h2 id="services-faq-title">{heading}</h2>
          <p>{intro}</p>
        </div>
        <div className={styles.faqList}>
          {defaultFaqs.map((item) => (
            <details key={item.question} className={styles.faqItem}>
              <summary>{item.question}</summary>
              <div className={styles.faqBody}>
                <p>{item.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

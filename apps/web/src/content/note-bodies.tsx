/* Note bodies, keyed by slug. Hand-written JSX for now; these become MDX in the
   admin-managed database later. Only the design's sample post has a body, so
   the other notes show a "not written yet" line. */
import Image from "next/image";
import type { ReactNode } from "react";

export type NoteBody = {
  content: ReactNode;
  /* the line above the "Let's build yours" button under the post */
  cta: string;
};

export const noteBodies: Partial<Record<string, NoteBody>> = {
  "what-i-ask-founders": {
    cta: "Building something and want these questions asked properly?",
    content: (
      <>
        <p>
          Most projects that go wrong were wrong before anyone opened an editor.
          The fix is cheap: a few honest questions in the first call.
        </p>
        <h2>Who uses it on day one?</h2>
        <p>
          Not &quot;users&quot;. A name, a role, a Tuesday morning. If we
          can&apos;t picture the first ten people, we&apos;re building for
          nobody.
        </p>
        <h2>What happens today instead?</h2>
        <p>
          There is always a current solution, usually a spreadsheet and a
          WhatsApp group. Your product competes with that, not with other
          startups.
        </p>
        <blockquote>
          The best scope document I ever got was a photo of a whiteboard and the
          sentence &quot;make this stop happening&quot;.
        </blockquote>
        <h2>What can we leave out?</h2>
        <p>
          I write a cut list next to the feature list. Things on it aren&apos;t
          rejected, just not first. Here&apos;s how a cut list looks in the
          repo:
        </p>
        <pre tabIndex={0} aria-label="Code sample: scope.ts">
          <code>{`// scope.ts: the first version ships with exactly these
export const v1 = ['signup', 'create-booking', 'whatsapp-reminder'];
export const later = ['payments', 'reports', 'multi-clinic'];`}</code>
        </pre>
        <p>
          The <code>later</code> list is a promise, not a graveyard.
        </p>
        <figure>
          <div className="ph taped">
            <Image
              src="/img/shot-project-one.webp"
              alt="A scope board with v1 and later columns (placeholder)"
              width={640}
              height={400}
            />
          </div>
          <figcaption className="mono">
            The scope board for OpsDesk after the first call.
          </figcaption>
        </figure>
        <h2>How will we know it worked?</h2>
        <p>
          One number, agreed before building. Hours saved, bookings made, fees
          collected. It keeps every later decision honest.
        </p>
      </>
    ),
  },
};

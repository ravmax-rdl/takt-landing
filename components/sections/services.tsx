/** The call services takt recognises in an event, from the README. */
const SERVICES = [
  "Google Meet",
  "Zoom",
  "Teams",
  "Webex",
  "Whereby",
  "Jitsi",
  "Discord",
  "Slack huddles",
];

export function Services() {
  return (
    <section className="frame px-6 pt-16 md:px-[30px] md:pt-20">
      <h2 className="mono-label text-faint">Finds the call in the event and joins it</h2>
      <ul className="mt-7 flex flex-wrap gap-x-10 gap-y-4 pb-16 text-[17px] font-[590] tracking-[-0.015em] text-soft lg:justify-between lg:text-[19px]">
        {SERVICES.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </section>
  );
}

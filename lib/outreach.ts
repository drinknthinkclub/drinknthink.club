export type Professor = {
  name: string;
  email: string;
  domain: string;
  issue: string;
  research?: string;
  proposedTopic?: string;
};
export const emailPattern = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/;
export const defaultSubject =
  "Professor {{last_name}}, an invitation to bring {{topic}} beyond the classroom";
export const defaultTemplate = `Dear Professor {{last_name}},

I’m {{sender_name}}, {{role}} at DrinknThink. Your work on {{specific_research_or_lecture}} caught our attention, and we’d love to invite you to speak about {{proposed_topic}}.

DrinknThink brings expert-led talks to pubs and bars, creating an informal setting where curious people can explore ideas and ask questions. We’re planning a session in {{city}} for {{audience_description}}.

We’re proposing a 40-minute talk followed by 20 minutes of audience questions, with the topic and date agreed around your interests and availability. This is a paid speaking engagement, and we’d be happy to discuss the honorarium with you.

Would you be open to receiving a short event brief?

Warm regards,
{{sender_name}}
{{role}}, DrinknThink
+91 86601 28339
connect@drinknthink.club`;

export const defaultDetails = {
  sender_name: "Anil",
  role: "Organizer",
  city: "Bengaluru",
  audience_description: "curious adults from diverse backgrounds",
};

export function personalize(template: string, professor: Professor, details = defaultDetails) {
  const name = professor.name
    .replace(/^(?:(?:professor|prof\.?|dr\.?|mrs\.?|mr\.?)\s+)+/i, "")
    .trim();
  const values: Record<string, string> = {
    ...details,
    specific_research_or_lecture: professor.research || "",
    proposed_topic: professor.proposedTopic || professor.domain.toLowerCase(),
    name,
    last_name: name.split(/\s+/).at(-1) || name,
    domain: professor.domain.toLowerCase() || "your field",
    topic: professor.domain.toLowerCase() || "your field",
  };
  return template.replace(/\{\{(\w+)\}\}/g, (placeholder, key: string) => values[key]?.trim() || placeholder);
}

// RFC 4180 fields: quoted commas, escaped quotes, CRLF, and embedded newlines.
export function parseProfessors(source: string): Professor[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const input = source.replace(/^\uFEFF/, "");
  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    if (c === '"') {
      if (quoted && input[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (quoted) quoted = false;
      else if (cell === "") quoted = true;
      else throw new Error("Invalid quotation marks in CSV.");
    } else if (!quoted && (c === "," || c === "\n" || c === "\r")) {
      row.push(cell.trim());
      cell = "";
      if (c !== ",") {
        if (row.some(Boolean)) rows.push(row);
        row = [];
        if (c === "\r" && input[i + 1] === "\n") i++;
      }
    } else cell += c;
  }
  if (quoted) throw new Error("The CSV has an unclosed quoted field.");
  row.push(cell.trim());
  if (row.some(Boolean)) rows.push(row);
  const headers =
    rows.shift()?.map((h) =>
      h
        .toLowerCase()
        .replace(/[_\s]+/g, " ")
        .trim(),
    ) || [];
  const nameIndex = headers.findIndex((h) =>
    ["professor name", "name", "full name"].includes(h),
  );
  const emailIndex = headers.findIndex((h) =>
    ["email", "email address"].includes(h),
  );
  const domainIndex = headers.findIndex((h) =>
    ["domain", "field", "subject"].includes(h),
  );
  const researchIndex = headers.findIndex(h => ["specific research or lecture", "research", "lecture"].includes(h));
  const proposedTopicIndex = headers.findIndex(h => ["proposed topic"].includes(h));
  if (nameIndex < 0 || emailIndex < 0)
    throw new Error("CSV needs Professor Name (or Name) and email columns.");
  if (rows.length > 500)
    throw new Error("Upload up to 500 professors at a time.");
  const seen = new Set<string>();
  return rows.map((values) => {
    const name = values[nameIndex] || "";
    const email = (values[emailIndex] || "")
      .split(/[,;]/)[0]
      .trim()
      .toLowerCase();
    const domain = values[domainIndex] || "";
    const issue = !name
      ? "Missing name"
      : !email
        ? "Missing email"
        : !emailPattern.test(email)
          ? "Invalid email"
          : seen.has(email)
            ? "Duplicate email"
            : "";
    if (!issue) seen.add(email);
    return { name, email, domain, issue, research: values[researchIndex] || "", proposedTopic: values[proposedTopicIndex] || "" };
  });
}

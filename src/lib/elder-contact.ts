type ContactPerson = { id: string; name: string };

export function contactTouchpoint(person: ContactPerson) {
  return {
    pco_person_id: person.id,
    person_name: person.name,
    kind: "other" as const,
    note: "Contact logged",
  };
}

/** Reset the visible clock only after the contact has actually been saved. */
export async function recordContact(
  person: ContactPerson,
  save: (input: ReturnType<typeof contactTouchpoint>) => Promise<unknown>,
  onSaved: () => void,
) {
  await save(contactTouchpoint(person));
  onSaved();
}
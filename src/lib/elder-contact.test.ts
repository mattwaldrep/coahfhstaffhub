import { describe, expect, it, vi } from "vitest";
import { contactTouchpoint, recordContact } from "./elder-contact";

const person = { id: "synthetic-person", name: "Sample Person" };

describe("one-tap contact logging", () => {
  it("records contact without a phone number, type selection, or typed note", () => {
    expect(contactTouchpoint(person)).toEqual({
      pco_person_id: "synthetic-person", person_name: "Sample Person",
      kind: "other", note: "Contact logged",
    });
  });

  it("resets the clock only after saving succeeds", async () => {
    let finish!: () => void;
    const saved = vi.fn();
    const save = vi.fn(() => new Promise<void>((resolve) => { finish = resolve; }));
    const pending = recordContact(person, save, saved);
    expect(saved).not.toHaveBeenCalled();
    finish();
    await pending;
    expect(save).toHaveBeenCalledWith(contactTouchpoint(person));
    expect(saved).toHaveBeenCalledOnce();
  });

  it("does not reset the clock when saving fails", async () => {
    const saved = vi.fn();
    await expect(recordContact(person, async () => { throw new Error("Save failed"); }, saved))
      .rejects.toThrow("Save failed");
    expect(saved).not.toHaveBeenCalled();
  });
});
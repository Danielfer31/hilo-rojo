/** Who is done with a prompt, and whether answers may be shown (only when both are). */
export function revealState(done, mySlot) {
  const other = mySlot === "a" ? "b" : "a";
  const myDone = Boolean(done?.[mySlot]);
  const partnerDone = Boolean(done?.[other]);
  return { myDone, partnerDone, revealed: myDone && partnerDone };
}

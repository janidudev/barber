/** A mobile number, an email address or a TikTok handle starting with @. */
export const isContact = (s: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) ||
  /^\+?\d{8,15}$/.test(s.replace(/[\s()-]/g, "")) ||
  /^@[\w.]{2,24}$/.test(s);
export const contactHelp =
  "Enter a mobile number, an email address or a TikTok handle starting with @.";

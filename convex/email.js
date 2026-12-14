import { v } from "convex/values";
import { action } from "./_generated/server";
import { Resend } from "resend";
import { requireJobSecret } from "./jobSecret";

// Action to send email using Resend
export const sendEmail = action({
  args: {
    secret: v.string(),
    to: v.string(),
    subject: v.string(),
    html: v.string(),
    text: v.optional(v.string()),
    apiKey: v.string(),
  },
  handler: async (ctx, args) => {
    requireJobSecret(args.secret);
    const resend = new Resend(args.apiKey);

    try {
      const { data, error } = await resend.emails.send({
        from: "Splitr <onboarding@resend.dev>",
        to: args.to,
        subject: args.subject,
        html: args.html,
        text: args.text,
      });

     
      if (error) {
        console.error("Failed to send email:", error);
        return { success: false, error: error.message };
      }

      return { success: true, id: data.id };
    } catch (error) {
      console.error("Failed to send email:", error);
      return { success: false, error: error.message };
    }
  },
});
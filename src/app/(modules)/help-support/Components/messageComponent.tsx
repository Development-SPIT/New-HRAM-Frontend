"use client";

import { CancelActionButton } from "@/app/(common)/(components)/(models)/buttons";
import React, { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/app/(common)/(components)/(models)/sheet";
import { Input } from "@/app/(common)/(components)/(models)/input";
import { Textarea } from "@/app/(common)/(components)/(models)/textarea";
import { Label } from "@/app/(common)/(components)/(models)/label";
import { Button } from "@/app/(common)/(components)/(models)/button";
import { Send } from "lucide-react";
import { submitSupportMessage } from "../Api/supportApi";
import { toast } from "sonner";
import { RequiredMark } from "@/app/(common)/(components)/(models)/inputs";

interface MessageFormProps {
  show: boolean;
  setShow: (open: boolean) => void;
}

type MessageField = "name" | "email" | "subject" | "message";
type MessageErrors = Partial<Record<MessageField, string>>;

export const MessagePanel: React.FC<MessageFormProps> = ({ show, setShow }) => {
  const [messageForm, setMessageForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [errors, setErrors] = useState<MessageErrors>({});

  const updateField = (field: MessageField, value: string) => {
    setMessageForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const name = messageForm.name.trim();
    const email = messageForm.email.trim();
    const subject = messageForm.subject.trim();
    const message = messageForm.message.trim();
    const nextErrors: MessageErrors = {};

    if (!name) {
      nextErrors.name = "Name is required";
    } else if (name.length < 2 || name.length > 100) {
      nextErrors.name = "Name must be between 2 and 100 characters";
    } else if (
      !/^[\p{L}\p{M} .'\u2019-]+$/u.test(name) ||
      !/\p{L}/u.test(name)
    ) {
      nextErrors.name =
        "Name can contain letters, spaces, apostrophes, periods, and hyphens only";
    }

    if (!email) {
      nextErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Please enter a valid email address";
    }

    if (!subject) {
      nextErrors.subject = "Subject is required";
    } else if (subject.length < 3 || subject.length > 255) {
      nextErrors.subject = "Subject must be between 3 and 255 characters";
    } else if (!/\p{L}/u.test(subject)) {
      nextErrors.subject = "Subject must include at least one letter";
    }

    if (!message) {
      nextErrors.message = "Message is required";
    } else if (message.length < 10 || message.length > 2000) {
      nextErrors.message = "Message must be between 10 and 2000 characters";
    } else if (!/\p{L}/u.test(message)) {
      nextErrors.message = "Message must include at least one letter";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    try {
      await submitSupportMessage({ name, email, subject, message });
      toast.success("Your message has been sent successfully!");
      setMessageForm({ name: "", email: "", subject: "", message: "" });
      setErrors({});
      setShow(false);
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Failed to send message. Please try again.");
    }
  };
  return (
    
    <Sheet open={show} onOpenChange={setShow}>
      <SheetContent className="w-full sm:w-[540px] sm:max-w-[540px] overflow-y-auto">
        <SheetHeader className="px-6 pt-6">
          <SheetTitle className="flex items-center gap-2">
            <Send className="h-5 w-5" />
            Send us a Message
          </SheetTitle>
          <SheetDescription>
            We&apos;ll get back to you as soon as possible
          </SheetDescription>
        </SheetHeader>

        <div className="px-6 pb-6">
          <form onSubmit={handleSubmit} className="space-y-6 mt-6">
            <div className="space-y-2">
              <Label htmlFor="message-name">Name <RequiredMark /></Label>
              <Input
                id="message-name"
                placeholder="Your name"
                value={messageForm.name}
                maxLength={100}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "message-name-error" : undefined}
                onChange={(e) => updateField("name", e.target.value)}
                className="h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
              />
              {errors.name && (
                <p id="message-name-error" className="text-xs text-red-500" role="alert">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="message-email">Email <RequiredMark /></Label>
              <Input
                id="message-email"
                type="email"
                placeholder="your.email@company.com"
                value={messageForm.email}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "message-email-error" : undefined}
                onChange={(e) => updateField("email", e.target.value)}
               className="h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
              />
              {errors.email && (
                <p id="message-email-error" className="text-xs text-red-500" role="alert">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="message-subject">Subject <RequiredMark /></Label>
              <Input
                id="message-subject"
                placeholder="How can we help?"
                value={messageForm.subject}
                maxLength={255}
                aria-invalid={Boolean(errors.subject)}
                aria-describedby={errors.subject ? "message-subject-error" : undefined}
                onChange={(e) => updateField("subject", e.target.value)}
               className="h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
              />
              {errors.subject && (
                <p id="message-subject-error" className="text-xs text-red-500" role="alert">
                  {errors.subject}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="message-text">Message <RequiredMark /></Label>
              <Textarea
                id="message-text"
                placeholder="Tell us more about your inquiry..."
                value={messageForm.message}
                maxLength={2000}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? "message-text-error" : undefined}
                onChange={(e) => updateField("message", e.target.value)}
                rows={6}
                className="h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
              />
              {errors.message && (
                <p id="message-text-error" className="text-xs text-red-500" role="alert">
                  {errors.message}
                </p>
              )}
            </div>

            <div className="max-xl:flex-wrap flex gap-3">
              <CancelActionButton
                type="button"
                variant="outline"
                  className="flex-1 gap-2 bg-background hover:bg-muted"

                onClick={() => setShow(false)}
              >
                  {null}

                Cancel
              </CancelActionButton>

              <Button
                type="submit"
                className="flex-1 bg-brand-primary text-white hover:bg-brand-primary-hover"
              >
                <Send className="h-4 w-4 mr-2" />
                Send Message
              </Button>
            </div>
          </form>
        </div>
      </SheetContent>
    </Sheet>

    
  );
};

import { Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ContactButtonsProps {
  phone?: string;
  email?: string;
}

/** Starts a call or an email in the app the user has for it */
export function ContactButtons({ phone, email }: ContactButtonsProps) {
  return (
    <>
      {phone && (
        <Button asChild variant="outline">
          <a href={`tel:${phone.replace(/[^+\d]/g, "")}`}>
            <Phone />
            Call
          </a>
        </Button>
      )}
      {email && (
        <Button asChild variant="outline">
          <a href={`mailto:${email}`}>
            <Mail />
            Email
          </a>
        </Button>
      )}
    </>
  );
}

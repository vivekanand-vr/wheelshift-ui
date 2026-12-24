import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/format";

interface PersonAvatarProps {
  person: { name?: string; profileImageUrl?: string };
  className?: string;
}

/** Photo of a client or an employee, or their initials */
export function PersonAvatar({ person, className }: PersonAvatarProps) {
  return (
    <Avatar className={className}>
      <AvatarImage src={person.profileImageUrl} alt="" />
      <AvatarFallback>{getInitials(person.name)}</AvatarFallback>
    </Avatar>
  );
}

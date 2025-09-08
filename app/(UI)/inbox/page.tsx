'use client'
import {useAuth} from "@/lib/contexts/auth-context";
import Link from "next/link";
import {format, isThisYear, isToday} from "date-fns";
import {useSearchParams} from "next/navigation";

export default function InboxPage() {
    const { emails, user } = useAuth()
    const companyDomain = '@mailworker.online'
    console.log(emails)

    const searchParams = useSearchParams();
    const type = searchParams.get("type");
    const from = searchParams.get("from");

    const filteredEmails = emails?.filter((mail) => {
        if(!user) return false;
        const isCorrectDirection =
            type === "received"
                ? mail.to === user.email
                : mail.from.email === user.email;

        const isCorrectDomain =
            from === "company"
                ? (type === "received"
                    ? mail.from.email.endsWith(companyDomain)
                    : mail.to.endsWith(companyDomain))
                : (type === "received"
                    ? !mail.from.email.endsWith(companyDomain)
                    : !mail.to.endsWith(companyDomain));

        return isCorrectDirection && isCorrectDomain;
    });
  return (

    <div className="flex flex-1 relative flex-col gap-4 p-4">
        {filteredEmails?.length == 0 && (
            <p className="text-center absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2">No {type === "sent" ? "sent" : "received"} emails from {from === "company" ? "company" : "outside"}.</p>
        )}
        {(filteredEmails != null) && filteredEmails.slice()
            .sort((a, b) => new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime())
            .map((mail, i) => (
            <Link
                href={`/inbox/${mail._id}`}
                key={i}
                className="rounded-md flex flex-col items-start gap-2 whitespace-nowrap border-b p-4 text-sm leading-tight last:border-b-0 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
                <div className="flex w-full items-center gap-2">
                    <span>{type === "received"? mail.from.email : mail.to}</span>{" "}
                    <span className="ml-auto text-xs">{isToday(new Date(mail.receivedAt))
                        ? format(new Date(mail.receivedAt), "HH:mm")
                        : isThisYear(new Date(mail.receivedAt))
                            ? format(new Date(mail.receivedAt), "d MMM")
                            : format(new Date(mail.receivedAt), "d MMM yyyy")
                    }</span>
                </div>
                <span className="font-medium">{mail.subject}</span>
                <span className="line-clamp-2 w-[260px] whitespace-break-spaces text-xs">
                    {mail.subject}
                  </span>
            </Link>
        ))}
    </div>

  )
}
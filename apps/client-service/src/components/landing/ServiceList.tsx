import Link from "next/link";
import { services } from "@/config/services";

export function ServiceList() {
  return (
    <ul className="w-full max-w-md space-y-3">
      {services.map((service) => (
        <li key={service.slug}>
          {service.status === "live" ? (
            <Link
              href={`/${service.slug}`}
              className="group flex items-center gap-3 transition-colors hover:text-primary"
            >
              <span className="text-[14px]">{service.name}</span>
              <span className="h-px flex-1 bg-border transition-colors group-hover:bg-primary/40" />
              <span className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
                Live
                <span className="inline-block h-2 w-2 rounded-full bg-status-live" />
              </span>
            </Link>
          ) : (
            <div className="flex items-center gap-3 text-muted-foreground/50">
              <span className="text-[14px]">{service.name}</span>
              <span className="h-px flex-1 bg-border/50" />
              <span className="flex items-center gap-1.5 text-[12px]">
                Coming Soon
                <span className="inline-block h-2 w-2 rounded-full bg-status-coming" />
              </span>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

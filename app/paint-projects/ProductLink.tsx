"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { trackEvent } from "@/lib/analytics";

type Props = {
  href: string;
  name: string;
  category: string;
  className?: string;
  children: ReactNode;
};

/** Records a product-detail interaction without sending any user data. */
export default function ProductLink({ href, name, category, className, children }: Props) {
  return (
    <Link
      href={href}
      className={className}
      onClick={() =>
        trackEvent("view_item", {
          item_name: name,
          item_category: category,
          item_list_name: "paint-projects",
        })
      }
    >
      {children}
    </Link>
  );
}

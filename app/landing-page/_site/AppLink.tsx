"use client";

import type { AnchorHTMLAttributes, MouseEvent } from "react";
import { withChannel } from "../_config/site";

/** A link into the app that carries the visitor's affiliate channel, read when it is used. */
export function AppLink({ href, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const go = (e: MouseEvent<HTMLAnchorElement>) => {
    e.currentTarget.href = withChannel(href);
    onClick?.(e);
  };
  return <a href={href} onClick={go} {...rest} />;
}

import "react";

/*
 * StringTune reads plain attributes: string="progress", string-id="…", string-key="--name".
 * Hyphenated ones pass through JSX as they are; the bare `string` attribute needs a type.
 */
/* eslint-disable @typescript-eslint/no-unused-vars */
declare module "react" {
  interface HTMLAttributes<T> {
    string?: string;
  }
  interface SVGAttributes<T> {
    string?: string;
  }
}

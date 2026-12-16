"use client";

import RouteError from "@/components/feedback/RouteError/RouteError";

// Is layout ke andar koi bhi page toote → header/footer bane rahein, beech mein retry wali screen
export default function Error({ error, reset }) {
  return <RouteError error={error} reset={reset} />;
}

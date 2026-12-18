'use client';

import * as React from 'react';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="shell max-w-2xl pt-16">
      <h1 className="display text-4xl">This page failed to load</h1>
      <p className="mt-3 text-lg text-muted-foreground">
        Something broke while building the page. Loading it again usually
        fixes it.
      </p>
      <button type="button" className="btn btn-star mt-6" onClick={reset}>
        Load the page again
      </button>
      {error.digest ? (
        <p className="mt-4 text-sm text-muted-foreground">Error reference: {error.digest}</p>
      ) : null}
    </div>
  );
}

import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="shell max-w-2xl pt-16">
      <h1 className="display text-4xl">This page wandered off</h1>
      <p className="mt-3 text-lg text-muted-foreground">
        There is nothing at this address. It may have moved when Mokidex was
        reorganised.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-star">
          Go to the home page
        </Link>
        <Link href="/market" className="btn">
          Open the market
        </Link>
      </div>
    </div>
  );
}

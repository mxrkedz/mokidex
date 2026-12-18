export default function PortfolioLoading() {
  return (
    <div className="shell pt-8" role="status">
      <p className="display text-3xl">Counting Mokis, cards and boxes</p>
      <p className="mt-2 text-muted-foreground">Big wallets can take a few seconds.</p>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {Array.from({ length: 10 }, (_, index) => (
          <div key={index} className="panel overflow-hidden">
            <div className="aspect-square w-full animate-pulse bg-muted" />
            <div className="space-y-2 p-3">
              <div className="h-4 w-3/4 animate-pulse rounded-full bg-muted" />
              <div className="h-4 w-1/2 animate-pulse rounded-full bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

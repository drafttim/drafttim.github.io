export const AnalogOverlay = () => (
  <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[40] overflow-hidden">
    <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.009)_50%)] bg-[length:100%_4px]" />
    <div className="absolute inset-0 bg-[radial-gradient(circle,transparent_65%,rgba(0,0,0,0.025)_100%)]" />
  </div>
);

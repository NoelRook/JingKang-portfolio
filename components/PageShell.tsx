/** The centred reading column used by every page except the room. */
export function PageShell({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto max-w-2xl px-5 py-10">{children}</main>;
}

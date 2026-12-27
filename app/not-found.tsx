import { LinkButton } from "@/components/link-button";

export default function NotFound() {
  return (
    <main className="page flex min-h-svh flex-col items-start justify-center">
      <h1 className="display">Nothing here.</h1>
      <p className="mt-6 text-xl text-muted">This page doesn’t exist, or it moved.</p>
      <LinkButton href="/" className="mt-8">Go to the home page</LinkButton>
    </main>
  );
}

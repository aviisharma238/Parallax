"use client";

import { useEffect } from "react";
import { Plug } from "parallax-ui/react";
import { Footer, Topbar } from "@/components/chrome";

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <>
      <Topbar />
      <main className="col ">
        <div className="empty-demo">
          <Plug style={{ width: 200 }} label="An unplugged isometric connector" />
          <h1 className="empty-demo-title">Something went wrong</h1>
          <p className="doc-note">An unexpected error interrupted this page. Try rendering it again.</p>
          <div className="mt-1 flex flex-wrap justify-center gap-2">
            <button type="button" className="btn btn-primary press" onClick={() => reset()}>
              Try again
            </button>
            <a className="btn press" href="/">
              Back to home
            </a>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

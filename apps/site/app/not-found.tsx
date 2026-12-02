import { Loupe } from "parallax-ui/react";
import { Footer, Topbar } from "@/components/chrome";

export default function NotFound() {
  return (
    <>
      <Topbar />
      <main className="col">
        <div className="empty-demo">
          <Loupe style={{ width: 200 }} label="An isometric magnifying glass scanning an empty surface" />
          <h1 className="empty-demo-title">Page not found</h1>
          <p className="doc-note">
            The page you requested does not exist. Explore the figures catalogue or read the documentation.
          </p>
          <div className="mt-1 flex flex-wrap justify-center gap-2">
            <a className="btn btn-primary press" href="/">
              Back to home
            </a>
            <a className="btn press" href="/figures">
              Browse figures
            </a>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { EmptyState, PageShell } from "../components/ui/Primitives";

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <PageShell>
      <Navbar />
      <main className="flex-1 pt-32 pb-20 px-5 flex items-center justify-center">
        <EmptyState
          title="Off the mapped trail"
          description="We couldn't find the page you're looking for. Let's bring you back to Safarnama's curated atlas."
          actionLabel="Return Home"
          onAction={() => navigate("/")}
        />
      </main>
      <Footer />
    </PageShell>
  );
}

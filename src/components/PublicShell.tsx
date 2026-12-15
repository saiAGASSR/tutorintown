import { MotionPage } from "./MotionPage";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { FloatingWhatsApp } from "./FloatingWhatsApp";
import { ConversationProvider } from "./CharacterDialogue";

export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <ConversationProvider>
      <Navbar />
      <MotionPage className="flex flex-col flex-1 bg-white">
        <main className="public-main flex-1">{children}</main>
        <Footer />
      </MotionPage>
      <FloatingWhatsApp />
    </ConversationProvider>
  );
}

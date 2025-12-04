import { WalletProvider } from "@/context/WalletContext";
import { Header } from "@/components/Header";
import { Dashboard } from "@/components/Dashboard";

const Index = () => {
  return (
    <WalletProvider>
      <div className="min-h-screen bg-background">
        <Header />
        <main>
          <Dashboard />
        </main>
      </div>
    </WalletProvider>
  );
};

export default Index;

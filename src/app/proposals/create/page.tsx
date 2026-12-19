import CreateProposalClient from "@/components/CreateProposalClient";
import Providers from "@/context/coinbase-provider";
import { QueryProvider } from "@/context/query-provider";

export default function CreateProposalPage() {
  return (
    <Providers>
      <QueryProvider>
        <CreateProposalClient />
      </QueryProvider>
    </Providers>
  );
}

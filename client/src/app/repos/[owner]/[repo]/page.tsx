import { Suspense } from "react";
import { ChatView } from "@/components/chat/ChatView";
import { ChatSkeleton } from "@/components/chat/ChatStates";

type Params = PageProps<"/repos/[owner]/[repo]">["params"];

async function RepoChat({ params }: { params: Params }) {
  const { owner, repo } = await params;
  const repoName = `${owner}/${repo}`;
  // key: reinicia el chat al cambiar de repositorio
  return <ChatView key={repoName} owner={owner} repo={repo} />;
}

export default function RepoPage({ params }: PageProps<"/repos/[owner]/[repo]">) {
  return (
    <Suspense fallback={<ChatSkeleton />}>
      <RepoChat params={params} />
    </Suspense>
  );
}

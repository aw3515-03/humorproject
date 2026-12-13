import { createClient } from "@/lib/supabase/server";
import NavBar from "@/components/NavBar";
import VoteButtons from "@/components/VoteButtons";
import SaveButton from "@/components/SaveButton";

export default async function SavedPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-black">
        <NavBar />
        <main className="mx-auto max-w-5xl px-8 py-12">
          <p className="text-zinc-500">Please log in to view saved posts.</p>
        </main>
      </div>
    );
  }

  const { data: saves } = await supabase
    .from("caption_saves")
    .select("caption_id")
    .eq("user_id", user.id);

  const captionIds = (saves ?? []).map((save) => save.caption_id);
  const { data: captions } = captionIds.length
    ? await supabase
        .from("captions")
        .select(`
          id,
          caption_text,
          is_published,
          image_id,
          images (
            image_url
          ),
          votes (
            vote_type,
            user_id
          )
        `)
        .in("id", captionIds)
        .eq("is_published", true)
    : { data: [] };

  const posts = captions ?? [];

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <NavBar />
      <main className="mx-auto max-w-5xl px-8 py-12">
        <h1 className="mb-8 text-3xl font-bold text-zinc-900 dark:text-white">Saved Posts</h1>
        {posts.length === 0 ? (
          <p className="text-zinc-500">No saved posts yet.</p>
        ) : (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3">
            {posts.map((post) => {
              const votes = post.votes ?? [];
              const upvotes = votes.filter((vote) => vote.vote_type === "up").length;
              const downvotes = votes.filter((vote) => vote.vote_type === "down").length;
              const ownVote = votes.find((vote) => vote.user_id === user.id)?.vote_type as "up" | "down" | undefined;

              return (
                <div key={post.id} className="flex flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
                  <img src={post.images?.[0]?.image_url} alt="Saved content" className="h-56 w-full object-cover" />
                  <div className="flex flex-1 flex-col gap-3 p-4">
                    <p className="text-sm text-black dark:text-white">{post.caption_text}</p>
                    <div className="mt-auto flex items-center justify-end gap-2">
                      <VoteButtons
                        captionId={post.id}
                        isLoggedIn
                        initialUpvotes={upvotes}
                        initialDownvotes={downvotes}
                        initialVote={ownVote}
                      />
                      <SaveButton captionId={post.id} isLoggedIn initiallySaved />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

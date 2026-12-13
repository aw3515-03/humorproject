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
          votes (
            vote_type,
            user_id
          )
        `)
        .in("id", captionIds)
        .eq("is_published", true)
    : { data: [] };

  const posts = captions ?? [];
  const imageIds = Array.from(new Set(posts.map((post) => post.image_id).filter(Boolean)));
  const { data: imageRows } = imageIds.length
    ? await supabase
        .from("images")
        .select("id,image_url")
        .in("id", imageIds)
    : { data: [] };
  const imageUrlById = new Map(
    (imageRows ?? []).map((image) => [image.id, image.image_url])
  );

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
                  {imageUrlById.get(post.image_id) ? (
                    <img
                      src={imageUrlById.get(post.image_id)}
                      alt="Saved content"
                      className="h-56 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-56 w-full items-center justify-center bg-zinc-100 text-sm text-zinc-500 dark:bg-zinc-900">
                      Image unavailable
                    </div>
                  )}
                  <div className="flex flex-1 flex-col gap-3 p-4">
                    <p className="text-sm text-black dark:text-white">{post.caption_text}</p>
                    <div className="mt-auto flex items-center justify-between gap-2">
                      <SaveButton captionId={post.id} isLoggedIn initiallySaved />
                      <VoteButtons
                        captionId={post.id}
                        isLoggedIn
                        initialUpvotes={upvotes}
                        initialDownvotes={downvotes}
                        initialVote={ownVote}
                      />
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

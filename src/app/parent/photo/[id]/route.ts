import { parentId, sharedMatch, verifiedPhoto } from "@/lib/parent";
import { prisma } from "@/lib/prisma";
import { readPrivateDocument } from "@/lib/adapters/storage";

export async function GET(_: Request, { params }: { params: Promise<{id: string}> }) {
  const owner = await parentId();
  const missing = () => new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  if (!owner) return missing();
  const match = await prisma.match.findFirst({
    where: { ...sharedMatch, id: (await params).id, requirement: { parentId: owner }, sharePhoto: true },
    select: { tutor: { select: { documents: { where: verifiedPhoto, orderBy: { createdAt: "desc" },
      take: 1, select: { storageKey: true, mimeType: true } } } } },
  });
  const photo = match?.tutor.documents[0];
  if (!photo) return missing();
  try {
    return new Response(new Uint8Array(await readPrivateDocument(photo.storageKey)), {
      headers: { "Content-Type": photo.mimeType, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" },
    });
  } catch { return missing(); }
}

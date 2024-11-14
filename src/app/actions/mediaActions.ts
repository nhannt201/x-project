import { getUserBasics } from "@/services/userServices";
import { MyMediaType } from "@/types/media";

export async function geMyMedia(): Promise<MyMediaType> {
  const user = await getUserBasics();
  if (!user)
    return {
      media: [],
      total_media_sizes: 0,
    };

  const { total_media_sizes, uploaded_media = [] } = user || {};
  if (uploaded_media === null) {
    return {
      media: [],
      total_media_sizes,
    };
  }
  const sortLatest = uploaded_media.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );
  const media = sortLatest.map((m) => {
    return {
      id: m.id,
      alternativeText: m.alternativeText,
      caption: m.caption,
      url: m.url,
      thumbnail: m.formats?.thumbnail?.url,
      name: m.name,
      type: m.mime,
    };
  });
  return {
    media,
    total_media_sizes,
  };
}

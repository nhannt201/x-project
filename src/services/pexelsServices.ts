import "server-only";
import { cookies } from "next/headers";
import axios from "axios";
import { PexelsImagesResponse } from "@/types/media";

/**
 * Fetch images from Pexels based on search query.
 *
 * @param {Object} params - The parameters for fetching images.
 * @param {string} params.query - The search query.
 * @param {number} params.perPage - Number of images per page.
 * @param {number} params.page - The page number.
 * @returns {Promise<PexelsImagesResponse | null>} The response data or null on failure.
 */
export const getPexelsImages = async ({
  query,
  perPage,
  page,
}: {
  query: string;
  perPage: number;
  page: number;
}): Promise<PexelsImagesResponse | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    console.warn("No token found in cookies.");
    return null;
  }

  try {
    const response = await axios.get<PexelsImagesResponse>(
      `https://api.pexels.com/v1/search?query=${encodeURIComponent(
        query,
      )}&per_page=${perPage}&page=${page}`,
      {
        headers: {
          Authorization: process.env.PEXELS_KEY, // Ensure PEXELS_KEY is set in your environment variables
        },
      },
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching images from Pexels:", error);
    return null;
  }
};

/**
 * Fetch curated (popular) images from Pexels.
 *
 * @param {Object} params - The parameters for fetching curated images.
 * @param {number} params.perPage - Number of images per page.
 * @param {number} params.page - The page number.
 * @returns {Promise<PexelsImagesResponse | null>} The response data or null on failure.
 */
export const getPexelsCurated = async ({
  perPage,
  page,
}: {
  perPage: number;
  page: number;
}): Promise<PexelsImagesResponse | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    console.warn("No token found in cookies.");
    return null;
  }

  try {
    const response = await axios.get<PexelsImagesResponse>(
      `https://api.pexels.com/v1/curated?per_page=${perPage}&page=${page}`,
      {
        headers: {
          Authorization: process.env.PEXELS_KEY, // Ensure PEXELS_KEY is set in your environment variables
        },
      },
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching curated images from Pexels:", error);
    return null;
  }
};

// /**
//  * Fetch videos from Pexels based on search query.
//  *
//  * @param {Object} params - The parameters for fetching videos.
//  * @param {string} params.query - The search query.
//  * @param {number} params.perPage - Number of videos per page.
//  * @param {number} params.page - The page number.
//  * @returns {Promise<PexelsVideosResponse | null>} The response data or null on failure.
//  */
// export const getPexelsVideos = async ({
//   query,
//   perPage,
//   page,
// }: {
//   query: string;
//   perPage: number;
//   page: number;
// }): Promise<PexelsVideosResponse | null> => {
//   const cookieStore = await cookies();
//   const token = cookieStore.get("token")?.value;
//
//   if (!token) {
//     console.warn("No token found in cookies.");
//     return null;
//   }
//
//   try {
//     const response = await axios.get<PexelsVideosResponse>(
//       `https://api.pexels.com/videos/search?query=${encodeURIComponent(
//         query,
//       )}&per_page=${perPage}&page=${page}`,
//       {
//         headers: {
//           Authorization: process.env.PEXELS_KEY, // Ensure PEXELS_KEY is set in your environment variables
//         },
//       },
//     );
//
//     const {
//       videos = [],
//       page: currentPage,
//       per_page,
//       total_results,
//       url,
//     } = response.data;
//
//     // Map the raw video data to PexelsVideoFile
//     const mappedVideos: PexelsVideoFile[] = videos.map((video: any) => ({
//       id: video.id,
//       preview: video.image,
//       full:
//         video.video_files.find((file: any) => file.quality === "sd")?.link ||
//         (video.video_files[0]?.link as string),
//       width: video.width,
//       height: video.height,
//       duration: video.duration,
//       photographer: video.user.name,
//       url: video.url,
//     }));
//
//     return {
//       page: currentPage,
//       per_page,
//       total_results,
//       url,
//       videos: mappedVideos,
//     };
//   } catch (error) {
//     console.error("Error fetching videos from Pexels:", error);
//     return null;
//   }
// };
//
// /**
//  * Fetch curated (popular) videos from Pexels.
//  *
//  * @param {Object} params - The parameters for fetching curated videos.
//  * @param {number} params.perPage - Number of videos per page.
//  * @param {number} params.page - The page number.
//  * @returns {Promise<PexelsVideosResponse | null>} The response data or null on failure.
//  */
// export const getPexelsCuratedVideos = async ({
//   perPage,
//   page,
// }: {
//   perPage: number;
//   page: number;
// }): Promise<PexelsVideosResponse | null> => {
//   const cookieStore = await cookies();
//   const token = cookieStore.get("token")?.value;
//
//   if (!token) {
//     console.warn("No token found in cookies.");
//     return null;
//   }
//
//   try {
//     const response = await axios.get<PexelsVideosResponse>(
//       `https://api.pexels.com/videos/popular?per_page=${perPage}&page=${page}`,
//       {
//         headers: {
//           Authorization: process.env.PEXELS_KEY, // Ensure PEXELS_KEY is set in your environment variables
//         },
//       },
//     );
//
//     const {
//       videos = [],
//       page: currentPage,
//       per_page,
//       total_results,
//       url,
//     } = response.data;
//
//     // Map the raw video data to PexelsVideoFile
//     const mappedVideos: PexelsVideoFile[] = videos.map((video: any) => ({
//       id: video.id,
//       preview: video.image,
//       full:
//         video.video_files.find((file: any) => file.quality === "sd")?.link ||
//         (video.video_files[0]?.link as string),
//       width: video.width,
//       height: video.height,
//       duration: video.duration,
//       photographer: video.user.name,
//       url: video.url,
//     }));
//
//     return {
//       page: currentPage,
//       per_page,
//       total_results,
//       url,
//       videos: mappedVideos,
//     };
//   } catch (error) {
//     console.error("Error fetching curated videos from Pexels:", error);
//     return null;
//   }
// };

import axios from "axios";
import { UploadRefs } from "@/types/upload";

export async function uploadMediaFiles(
  files: File[],
  options?: { references?: UploadRefs },
) {
  const formData = new FormData();
  files.forEach((file) => formData.append("files", file));
  if (options?.references) {
    formData.append("references", JSON.stringify(options.references));
  }

  const response = await axios.post("/api/upload/media", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
}

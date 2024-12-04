import LayoutPublishWrapper from "@/ui/Publish/LayoutPublishWrapper";
import { encryptHook } from "@/utils/clientEncryption";
import { getTemplateByPath } from "@/actions/templateActions";
import NotFound from "@/ui/NotFoundUI";

const TemplatePreview = async ({
  params,
}: {
  params: Promise<{ path: string }>;
}) => {
  const { path } = await params;

  if (!path) {
    return <NotFound />;
  }

  const currentTemplate = await getTemplateByPath(path);
  if (!currentTemplate) {
    return <NotFound />;
  }

  const baseCDNUrl = process.env.CDN_URL! + "/" + process.env.S3_BUCKET_NAME!;
  const config = currentTemplate.config;
  const value = {
    components: currentTemplate.data,
    config,
    pageOptions: [],
    baseCDNUrl,
    isNoAds: true,
    projectId: "",
  };

  const dataEncoded = encryptHook(JSON.stringify(value), "public_domain");

  return <LayoutPublishWrapper value={dataEncoded} />;
};

export default TemplatePreview;

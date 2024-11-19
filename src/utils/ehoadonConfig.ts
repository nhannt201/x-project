import "server-only";
import { Config } from "ehoadon-bkav/dist/types";

const ehoadonConfig: Config = {
  partnerGUID: process.env.BkavPartnerGUID!,
  partnerToken: process.env.BkavPartnerToken!,
  mode: process.env.NODE_ENV === "production" ? "prod" : "dev",
};

export default ehoadonConfig;

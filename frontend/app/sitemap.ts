import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://shimantosarkar.dev/",
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}

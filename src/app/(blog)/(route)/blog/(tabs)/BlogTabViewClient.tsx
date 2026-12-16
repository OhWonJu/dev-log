"use client";

import dynamic from "next/dynamic";

import LoadingPage from "./loading";

// Next 15부터 Server Component에서는 `ssr: false`를 쓸 수 없어 Client Component로 분리
const BlogTabViewClient = dynamic(
  () => import("../../../_components/BlogTabViewWrapper"),
  {
    ssr: false,
    loading: () => <LoadingPage />,
  }
);

export default BlogTabViewClient;

"use client";

import {
  BlockNoteEditor,
  FileBlockConfig,
  imageBlockConfig,
  imageParse,
  insertOrUpdateBlock,
} from "@blocknote/core";
import {
  FigureWithCaption,
  LinkWithCaption,
  ReactCustomBlockRenderProps,
  ResizableFileBlockWrapper,
  createReactBlockSpec,
  useResolveUrl,
} from "@blocknote/react";
import { ImageIcon } from "lucide-react";
import Image from "next/image";
import { RiImage2Fill } from "react-icons/ri";

const BLUR_DATA_URL =
  "data:image/gif;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

// 기본 image 블록과 동일한 props 스키마를 쓰고 type 만 nextImage 로 분리
const NextImageBlockConfig = {
  ...imageBlockConfig,
  type: "nextImage" as const,
} satisfies FileBlockConfig;

type NextImageRenderProps = Omit<
  ReactCustomBlockRenderProps<typeof NextImageBlockConfig, any, any>,
  "contentRef"
>;

export const ImagePreview = (props: NextImageRenderProps) => {
  const resolved = useResolveUrl(props.block.props.url!);

  // previewWidth 가 없으면(예전 데이터의 0 포함) 에디터 너비에 맞춤
  const width = props.block.props.previewWidth
    ? "100%"
    : props.editor.domElement?.firstElementChild?.clientWidth ?? "100%";

  return (
    <Image
      className="bn-visual-media"
      src={
        resolved.loadingState === "loading"
          ? props.block.props.url
          : resolved.downloadUrl!
      }
      alt={props.block.props.caption || "BlockNote Next Image"}
      priority
      placeholder="blur"
      blurDataURL={BLUR_DATA_URL}
      contentEditable={false}
      draggable={false}
      width={0}
      height={0}
      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
      style={{ width, height: "auto" }}
    />
  );
};

export const ImageToExternalHTML = (props: NextImageRenderProps) => {
  if (!props.block.props.url) {
    return <p>Add image</p>;
  }

  const image = props.block.props.showPreview ? (
    <Image
      className="bn-visual-media"
      src={props.block.props.url}
      alt={
        props.block.props.name ||
        props.block.props.caption ||
        "BlockNote Next Image"
      }
      priority
      placeholder="blur"
      blurDataURL={BLUR_DATA_URL}
      contentEditable={false}
      draggable={false}
      width={0}
      height={0}
      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
      style={{ width: props.block.props.previewWidth, height: "auto" }}
    />
  ) : (
    <a href={props.block.props.url}>
      {props.block.props.name || props.block.props.url}
    </a>
  );

  if (props.block.props.caption) {
    return props.block.props.showPreview ? (
      <FigureWithCaption caption={props.block.props.caption}>
        {image}
      </FigureWithCaption>
    ) : (
      <LinkWithCaption caption={props.block.props.caption}>
        {image}
      </LinkWithCaption>
    );
  }

  return image;
};

export const NextImageBlock = createReactBlockSpec(NextImageBlockConfig, {
  render: (props) => (
    <ResizableFileBlockWrapper
      {...(props as any)}
      buttonIcon={<RiImage2Fill size={24} />}
    >
      <ImagePreview {...props} />
    </ResizableFileBlockWrapper>
  ),
  parse: imageParse,
  toExternalHTML: (props) => <ImageToExternalHTML {...props} />,
});

export const insertNextImage = (editor: BlockNoteEditor) => ({
  title: "Next Image",
  subtext: "웹 성능 최적화에 도움이 되는 Next Image",
  onItemClick: () => {
    insertOrUpdateBlock(editor, {
      //@ts-ignore
      type: "nextImage",
    });
  },
  aliases: ["Next Image"],
  group: "Custom blocks",
  icon: <ImageIcon />,
});

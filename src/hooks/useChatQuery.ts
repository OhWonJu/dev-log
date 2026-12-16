import qs from "query-string";
import { InfiniteData, useInfiniteQuery } from "@tanstack/react-query";
import { Message } from "@prisma/client";

import { useSocket } from "@/components/providers/SocketProvider";

export interface ChatMessagesPage {
  items: Message[];
  nextCursor: string | null;
}

interface ChatQueryProps {
  queryKey: string;
  apiUrl: string;
  paramKey: "chatId";
  paramValue: string;
  initPageParam?: string;
}

const useChatQuery = ({
  queryKey,
  apiUrl,
  paramKey,
  paramValue,
  initPageParam,
}: ChatQueryProps) => {
  const { isConnected } = useSocket();

  const fetchMessages = async ({
    pageParam,
  }: {
    pageParam: string | undefined;
  }): Promise<ChatMessagesPage> => {
    const url = qs.stringifyUrl(
      {
        url: apiUrl,
        query: {
          cursor: pageParam,
          [paramKey]: paramValue,
        },
      },
      { skipNull: true }
    );

    const res = await fetch(url);
    return res.json();
  };

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    status,
    isLoading,
  } = useInfiniteQuery<
    ChatMessagesPage,
    Error,
    InfiniteData<ChatMessagesPage, string | undefined>,
    string[],
    string | undefined
  >({
    queryKey: [queryKey],
    queryFn: fetchMessages,
    getNextPageParam: (lastPage) => lastPage?.nextCursor ?? undefined,
    initialPageParam: initPageParam as string | undefined,
    refetchInterval: isConnected ? false : 1000, // web socket 연결 여부에 따라 polling 정책 사용
  });

  return {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    status,
    isLoading,
  };
};

export default useChatQuery;

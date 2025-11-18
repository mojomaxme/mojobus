import { useQuery } from '@tanstack/react-query';
import { useNostr } from '@nostrify/react';
import { AUTHORS } from '@/config/authors';
import type { NostrEvent } from '@nostrify/nostrify';

export interface BlogPost extends NostrEvent {
  author: {
    npub: string;
    name: string;
    role: string;
    bio?: string;
  };
  excerpt: string;
  readingTime: number;
}

export function useBlogPosts(limit = 20) {
  const { nostr } = useNostr();

  return useQuery({
    queryKey: ['blog-posts', limit],
    queryFn: async (context) => {
      const signal = AbortSignal.any([
        context.signal,
        AbortSignal.timeout(5000)
      ]);

      // Convert npub to hex pubkey for authors
      const { decode } = await import('nostr-tools');
      const authorHexPubkeys = AUTHORS.map(author => {
        const { type, data } = decode(author.npub);
        return data as string;
      });

      // Query for blog posts from our authors
      const events = await nostr.query([
        {
          kinds: [1, 30023], // Short notes and long-form articles
          authors: authorHexPubkeys,
          limit: limit * 2, // Get more to filter quality
          since: Math.floor(Date.now() / 1000) - (30 * 24 * 60 * 60), // Last 30 days
        }
      ], { signal });

      // Filter and enhance events with author info
      const blogPosts = events
        .filter(event => {
          const content = event.content.trim();
          return content.length > 50 && // Minimum length
                 !content.startsWith('#') && // Skip simple tags
                 !event.tags.some(tag => tag[0] === 'e' && tag[3] === 'reply'); // Skip replies
        })
        .slice(0, limit)
        .map(event => {
          const author = AUTHORS.find(a => {
            try {
              const { data } = decode(a.npub);
              return data === event.pubkey;
            } catch {
              return false;
            }
          }) || { npub: '', name: 'Unknown', role: 'Author' };

          // Create excerpt (first 150 characters)
          const content = event.content.replace(/\n+/g, ' ').trim();
          const excerpt = content.length > 150 ? content.substring(0, 150) + '...' : content;

          // Calculate reading time (average 200 words per minute)
          const wordCount = content.split(/\s+/).length;
          const readingTime = Math.max(1, Math.ceil(wordCount / 200));

          return {
            ...event,
            author,
            excerpt,
            readingTime
          } as BlogPost;
        });

      return blogPosts;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 10 * 60 * 1000, // Refetch every 10 minutes
  });
}
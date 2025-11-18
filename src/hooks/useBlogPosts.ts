import { useQuery } from '@tanstack/react-query';
import { useNostr } from '@nostrify/react';
import { AUTHORS } from '@/config/authors';
import type { NostrEvent } from '@nostrify/nostrify';
import { nip19 } from 'nostr-tools';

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
        AbortSignal.timeout(10000) // Increase timeout
      ]);

      try {
        // Convert npub to hex pubkey for authors
        const authorHexPubkeys = AUTHORS.map(author => {
          try {
            const { type, data } = nip19.decode(author.npub);
            if (type === 'npub') {
              return data as string;
            }
          } catch (error) {
            console.warn(`Failed to decode npub ${author.npub}:`, error);
            return null;
          }
        }).filter(Boolean); // Remove any null values

        if (authorHexPubkeys.length === 0) {
          console.warn('No valid author pubkeys found');
          return [];
        }

        console.log('Querying for authors:', authorHexPubkeys);

        // Query for blog posts from our authors
        const events = await nostr.query([
          {
            kinds: [1, 30023], // Short notes and long-form articles
            authors: authorHexPubkeys,
            limit: limit * 2, // Get more to filter quality
            since: Math.floor(Date.now() / 1000) - (90 * 24 * 60 * 60), // Last 90 days (increased from 30)
          }
        ], { signal });

        console.log('Raw events from nostr:', events.length);

        // Filter and enhance events with author info
        const blogPosts = events
          .filter(event => {
            const content = event.content.trim();
            const isValid = content.length > 20 && // Reduced minimum length
                          !content.startsWith('#') && // Skip simple tags
                          !content.match(/^@\w+:\w+$/) && // Skip simple mentions
                          !event.tags.some(tag => tag[0] === 'e' && tag[3] === 'reply'); // Skip replies
            return isValid;
          })
          .slice(0, limit)
          .map(event => {
            const author = AUTHORS.find(a => {
              try {
                const { data } = nip19.decode(a.npub);
                return data === event.pubkey;
              } catch {
                return false;
              }
            }) || { npub: '', name: 'Unknown', role: 'Author' };

            // Create excerpt (first 150 characters)
            const content = event.content.replace(/\n+/g, ' ').trim();
            const excerpt = content.length > 150 ? content.substring(0, 150) + '...' : content;

            // Calculate reading time (average 200 words per minute)
            const wordCount = content.split(/\s+/).filter(word => word.length > 0).length;
            const readingTime = Math.max(1, Math.ceil(wordCount / 200));

            return {
              ...event,
              author,
              excerpt,
              readingTime
            } as BlogPost;
          });

        console.log('Processed blog posts:', blogPosts.length);
        return blogPosts;
      } catch (error) {
        console.error('Error fetching blog posts:', error);
        // Return empty array on error to prevent app crash
        return [];
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 10 * 60 * 1000, // Refetch every 10 minutes
    retry: 3, // Retry up to 3 times
  });
}
import { useMemo } from 'react';
import { type NostrEvent } from '@nostrify/nostrify';
import { Link } from 'react-router-dom';
import { nip19 } from 'nostr-tools';
import { useAuthor } from '@/hooks/useAuthor';
import { genUserName } from '@/lib/genUserName';
import { cn } from '@/lib/utils';

interface NoteContentProps {
  event: NostrEvent;
  className?: string;
}

/** Parses content of text note events so that URLs and hashtags are linkified. */
export function NoteContent({
  event,
  className,
}: NoteContentProps) {
  // Process the content to render mentions, links, etc.
  const content = useMemo(() => {
    const text = event.content;

    // First, extract and render all images and videos
    const mediaRegex = /(https?:\/\/[^\s]+\.(jpg|jpeg|png|gif|webp|svg|avif|mp4|webm|ogg|mov|avi)[^\s]*)/gi;
    const mediaMatches = Array.from(text.matchAll(mediaRegex));
    const mediaElements: React.ReactNode[] = [];
    let processedText = text;

    // Create a map to track which URLs we've processed to avoid duplicates
    const processedUrls = new Set<string>();

    mediaMatches.forEach((match, index) => {
      const url = match[0];
      const ext = url.toLowerCase().split('.').pop();
      const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'avif'];
      const videoExtensions = ['mp4', 'webm', 'ogg', 'mov', 'avi'];

      if (!processedUrls.has(url) && ext) {
        processedUrls.add(url);

        if (imageExtensions.includes(ext)) {
          mediaElements.push(
            <div key={`media-${index}`} className="my-4">
              <img
                src={url}
                alt="Bild aus dem Beitrag"
                className="max-w-full h-auto rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300"
                loading="lazy"
              />
            </div>
          );
        } else if (videoExtensions.includes(ext)) {
          mediaElements.push(
            <div key={`media-${index}`} className="my-4">
              <video
                src={url}
                controls
                className="max-w-full h-auto rounded-lg shadow-md"
                loading="lazy"
              >
                Ihr Browser unterstützt dieses Videoformat nicht.
              </video>
            </div>
          );
        }

        // Remove the URL from the processed text
        processedText = processedText.replace(url, '');
      }
    });

    // Also remove all Nostr URLs from the text to prevent them from being displayed as text
    const nostrUrlRegex = /(https?:\/\/[^\s]*(?:npub1|note1|nprofile1|nevent1|naddr1)[023456789acdefghjklmnpqrstuvwxyz]+)/gi;
    processedText = processedText.replace(nostrUrlRegex, '');

    // Clean up multiple spaces and newlines
    processedText = processedText.replace(/\n\s*\n/g, '\n\n').trim();

    // Process remaining text for URLs, Nostr references, and hashtags
    const remainingRegex = /(https?:\/\/[^\s]+)|nostr:(npub1|note1|nprofile1|nevent1)([023456789acdefghjklmnpqrstuvwxyz]+)|(#\w+)/g;
    const textParts: React.ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    let keyCounter = 0;

    while ((match = remainingRegex.exec(processedText)) !== null) {
      const [fullMatch, url, nostrPrefix, nostrData, hashtag] = match;
      const index = match.index;

      // Add text before this match
      if (index > lastIndex) {
        textParts.push(processedText.substring(lastIndex, index));
      }

      if (url && !processedUrls.has(url)) {
        // Handle regular URLs (non-media)
        textParts.push(
          <a
            key={`url-${keyCounter++}`}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-500 hover:underline"
          >
            {url}
          </a>
        );
      } else if (nostrPrefix && nostrData) {
        // Handle Nostr references
        try {
          const nostrId = `${nostrPrefix}${nostrData}`;
          const decoded = nip19.decode(nostrId);

          if (decoded.type === 'npub') {
            const pubkey = decoded.data;
            textParts.push(
              <NostrMention key={`mention-${keyCounter++}`} pubkey={pubkey} />
            );
          } else {
            // For other types, just show as a link
            textParts.push(
              <Link
                key={`nostr-${keyCounter++}`}
                to={`/${nostrId}`}
                className="text-blue-500 hover:underline"
              >
                {fullMatch}
              </Link>
            );
          }
        } catch {
          // If decoding fails, just render as text
          textParts.push(fullMatch);
        }
      } else if (hashtag) {
        // Handle hashtags
        const tag = hashtag.slice(1); // Remove the #
        textParts.push(
          <Link
            key={`hashtag-${keyCounter++}`}
            to={`/t/${tag}`}
            className="text-blue-500 hover:underline"
          >
            {hashtag}
          </Link>
        );
      }

      lastIndex = index + fullMatch.length;
    }

    // Add any remaining text
    if (lastIndex < processedText.length) {
      textParts.push(processedText.substring(lastIndex));
    }

    // Combine media elements and processed text
    const finalParts: React.ReactNode[] = [];
    let mediaIndex = 0;

    // Interleave media and text based on original positions
    if (mediaElements.length > 0) {
      // If we have media, add text and media in the order they appeared
      if (processedText) {
        finalParts.push(...textParts);
      }
      finalParts.push(...mediaElements);
    } else if (textParts.length > 0) {
      finalParts.push(...textParts);
    } else if (processedText) {
      finalParts.push(processedText);
    }

    return finalParts;
  }, [event]);

  return (
    <div className={cn("whitespace-pre-wrap break-words", className)}>
      {content.length > 0 ? content : event.content}
    </div>
  );
}

// Helper component to display user mentions
function NostrMention({ pubkey }: { pubkey: string }) {
  const author = useAuthor(pubkey);
  const npub = nip19.npubEncode(pubkey);
  const hasRealName = !!author.data?.metadata?.name;
  const displayName = author.data?.metadata?.name ?? genUserName(pubkey);

  return (
    <Link
      to={`/${npub}`}
      className={cn(
        "font-medium hover:underline",
        hasRealName
          ? "text-blue-500"
          : "text-gray-500 hover:text-gray-700"
      )}
    >
      @{displayName}
    </Link>
  );
}
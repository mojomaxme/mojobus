import { BlogPost } from '@/hooks/useBlogPosts';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';
import { NoteContent } from '@/components/NoteContent';
import { useAuthor } from '@/hooks/useAuthor';
import { Skeleton } from '@/components/ui/skeleton';
import { useNavigate } from 'react-router-dom';
import { nip19 } from 'nostr-tools';

interface BlogCardProps {
  post: BlogPost;
  variant?: 'default' | 'featured';
}

export function BlogCard({ post, variant = 'default' }: BlogCardProps) {
  const { data: authorData } = useAuthor(post.pubkey);
  const metadata = authorData?.metadata;
  const navigate = useNavigate();

  const isFeatured = variant === 'featured';

  // Function to clean Nostr URLs from text
  const cleanText = (text: string) => {
    if (!text) return text;
    const nostrUrlRegex = /(https?:\/\/[^\s]*(?:npub1|note1|nprofile1|nevent1|naddr1)[023456789acdefghjklmnpqrstuvwxyz]+)/gi;
    let cleaned = text.replace(nostrUrlRegex, '');
    const nostrLinkRegex = /nostr:(npub1|note1|nprofile1|nevent1|naddr1)[023456789acdefghjklmnpqrstuvwxyz]+/gi;
    cleaned = cleaned.replace(nostrLinkRegex, '');
    return cleaned.replace(/\s+/g, ' ').trim();
  };

  const handleCardClick = () => {
    // Create appropriate NIP-19 identifier for the event
    try {
      // For kind:1 text notes and regular events, use nevent1
      // For addressable events (kind:30000+), use naddr1
      if (post.kind >= 30000 && post.kind < 40000) {
        const naddr = nip19.naddrEncode({
          kind: post.kind,
          pubkey: post.pubkey,
          identifier: post.tags.find(tag => tag[0] === 'd')?.[1] || post.id.slice(0, 8),
          relays: ['wss://relay.nostr.band', 'wss://relay.damus.io']
        });
        navigate(`/${naddr}`);
      } else {
        // For regular events like kind:1, use nevent1
        const nevent = nip19.neventEncode({
          id: post.id,
          relays: ['wss://relay.nostr.band', 'wss://relay.damus.io']
        });
        navigate(`/${nevent}`);
      }
    } catch (error) {
      console.error('Failed to create NIP-19 identifier:', error);
      // Ultimate fallback: navigate with raw event ID
      navigate(`/note1${nip19.npubEncode(post.id).slice(5)}`);
    }
  };

  return (
    <Card
      onClick={handleCardClick}
      className={`vanlife-card vanlife-card-hover overflow-hidden group cursor-pointer ${
        isFeatured ? 'md:col-span-2 lg:col-span-2' : ''
      }`}
    >
      {/* Hero Image Section for Featured Posts */}
      {isFeatured && (
        <div className="h-48 md:h-64 bg-gradient-to-br from-ocean-blue to-sunset-gradient relative overflow-hidden">
          <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors duration-300" />
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="secondary" className="bg-sunset-orange text-white border-none">
                Featured
              </Badge>
              <Badge variant="outline" className="border-white text-white">
                {post.readingTime} Min. Lesezeit
              </Badge>
            </div>
          </div>
        </div>
      )}

      <CardHeader className={isFeatured ? 'pb-2' : ''}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3 flex-1">
            <Avatar className="h-10 w-10">
              <AvatarImage src={metadata?.picture} alt={metadata?.name} />
              <AvatarFallback className="bg-sand-beige text-ocean-blue font-semibold">
                {post.author.name?.charAt(0) || '?'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-foreground truncate">
                  {post.author.name}
                </h3>
                <Badge variant="outline" className="text-xs">
                  {post.author.role}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {formatDistanceToNow(new Date(post.created_at * 1000), {
                  addSuffix: true,
                  locale: de
                })}
              </p>
            </div>
          </div>
        </div>

        {/* Content Preview */}
        <div className={`mt-3 ${isFeatured ? 'space-y-3' : ''}`}>
          {isFeatured && (
            <h2 className="heading-sans text-2xl md:text-3xl text-ocean-blue dark:text-wave-foam leading-tight">
              {cleanText(post.content.split('\n')[0]?.replace(/^#\s*/, '') || 'Vanlife Abenteuer')}
            </h2>
          )}

          <div className={`whitespace-pre-wrap break-words ${
            isFeatured ? 'body-text text-muted-foreground' : 'text-sm text-muted-foreground line-clamp-3'
          }`}>
            <NoteContent
              event={post}
              className={isFeatured ? '' : 'text-sm'}
            />
          </div>
        </div>
      </CardHeader>

      <CardFooter className="flex items-center justify-between pt-0">
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="bg-sand-beige text-ocean-blue border-none text-xs">
            {post.readingTime} Min. Lesezeit
          </Badge>
        </div>

        <div className="flex items-center gap-2 text-muted-foreground">
          <span className="text-xs">Weiterlesen</span>
          <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </CardFooter>
    </Card>
  );
}

export function BlogCardSkeleton({ variant = 'default' }: { variant?: 'default' | 'featured' }) {
  const isFeatured = variant === 'featured';

  return (
    <Card className={`${isFeatured ? 'md:col-span-2 lg:col-span-2' : ''}`}>
      {isFeatured && (
        <Skeleton className="h-48 md:h-64" />
      )}
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3 flex-1">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-16" />
            </div>
          </div>
        </div>
        <div className="space-y-2">
          {isFeatured && <Skeleton className="h-8 w-3/4" />}
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      </CardHeader>
      <CardFooter className="flex items-center justify-between">
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-4 w-16" />
      </CardFooter>
    </Card>
  );
}
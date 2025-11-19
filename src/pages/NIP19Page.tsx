import { nip19 } from "nostr-tools";
import { useParams } from "react-router-dom";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { NoteContent } from "@/components/NoteContent";
import { useAuthor } from "@/hooks/useAuthor";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useNostr } from "@nostrify/react";
import { formatDistanceToNow } from "date-fns";
import { de } from "date-fns/locale";

import { CommentsSection } from "@/components/comments/CommentsSection";
import { VanlifeNavigation } from '@/components/VanlifeNavigation';
import { VanlifeFooter } from '@/components/VanlifeFooter';
import NotFound from "./NotFound";
import { AUTHORS } from "@/config/authors";

// Function to clean Nostr URLs from text
function cleanText(text: string): string {
  if (!text) return text;

  // Remove all Nostr URLs
  const nostrUrlRegex = /(https?:\/\/[^\s]*(?:npub1|note1|nprofile1|nevent1|naddr1)[023456789acdefghjklmnpqrstuvwxyz]+)/gi;
  let cleaned = text.replace(nostrUrlRegex, '');

  // Remove standalone nostr: links
  const nostrLinkRegex = /nostr:(npub1|note1|nprofile1|nevent1|naddr1)[023456789acdefghjklmnpqrstuvwxyz]+/gi;
  cleaned = cleaned.replace(nostrLinkRegex, '');

  // Clean up extra whitespace
  cleaned = cleaned.replace(/\s+/g, ' ').trim();

  return cleaned;
}

// Shared component for displaying full event content
function FullEventView({ eventData, eventIdentifier }: { eventData: any; eventIdentifier: string }) {
  const { data: authorData } = useAuthor(eventData.pubkey);
  const author = AUTHORS.find(a => {
    try {
      const { data } = nip19.decode(a.npub);
      return data === eventData.pubkey;
    } catch {
      return false;
    }
  });

  const rawTitle = eventData.tags.find((tag: string[]) => tag[0] === 'title')?.[1] ||
    eventData.content.split('\n')[0]?.replace(/^#\s*/, '') ||
    'Vanlife Abenteuer';

  const title = cleanText(rawTitle);
  const summary = cleanText(eventData.tags.find((tag: string[]) => tag[0] === 'summary')?.[1] || '');
  const image = eventData.tags.find((tag: string[]) => tag[0] === 'image')?.[1];
  const publishedAt = eventData.tags.find((tag: string[]) => tag[0] === 'published_at')?.[1] || eventData.created_at;
  const wordCount = eventData.content.split(/\s+/).length;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  // Extract images from content if no image tag exists
  const hasContentImages = !image && (
    eventData.content.includes('http') &&
    (eventData.content.includes('.jpg') ||
      eventData.content.includes('.png') ||
      eventData.content.includes('.gif') ||
      eventData.content.includes('.webp'))
  );

  return (
    <div className="min-h-screen bg-background">
      <VanlifeNavigation />
      <main className="section-padding">
        <div className="content-max-width">
          <div className="mb-6">
            <Link to="/" className="inline-flex items-center gap-2 text-ocean-blue hover:text-sunset-orange transition-colors">
              <ArrowLeft className="w-4 h-4" />
              Zurück zum Blog
            </Link>
          </div>

          <Card>
            <CardContent className="p-0">
              {/* Header Image */}
              {(image || hasContentImages) && (
                <div className="w-full h-64 md:h-96 bg-gradient-to-br from-ocean-blue to-sunset-gradient relative overflow-hidden">
                  {image ? (
                    <img
                      src={image}
                      alt={title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center text-white p-8">
                        <h2 className="text-3xl md:text-4xl font-bold mb-4">{title}</h2>
                        <p className="text-lg opacity-90">Vanlife Abenteuer am Meer</p>
                      </div>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                </div>
              )}

              <div className="p-8">
                {/* Article Header */}
                <div className="mb-8">
                  <h1 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900 dark:text-gray-100 leading-tight">
                    {title}
                  </h1>

                  {/* Author & Metadata */}
                  <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={authorData?.metadata?.picture} alt={authorData?.metadata?.name} />
                        <AvatarFallback className="bg-sand-beige text-ocean-blue font-semibold">
                          {author?.name?.charAt(0) || authorData?.metadata?.name?.charAt(0) || '?'}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">
                            {authorData?.metadata?.name || author?.name || 'Mojobus'}
                          </h3>
                          {author && (
                            <Badge variant="outline" className="text-xs">
                              {author.role}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {formatDistanceToNow(new Date(publishedAt * 1000), {
                            addSuffix: true,
                            locale: de
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {readingTime} Min. Lesezeit
                      </div>
                      <Badge variant="secondary" className="bg-sand-beige text-ocean-blue border-none">
                        {eventData.kind === 1 ? 'Note' : `Kind ${eventData.kind}`}
                      </Badge>
                    </div>
                  </div>

                  {/* Summary */}
                  {summary && (
                    <div className="mb-8 p-6 bg-sand-beige/20 dark:bg-sand-beige/10 rounded-lg">
                      <p className="text-lg text-muted-foreground italic">
                        {summary}
                      </p>
                    </div>
                  )}
                </div>

                {/* Article Content */}
                <div className="prose prose-slate dark:prose-invert max-w-none mb-8">
                  <NoteContent
                    event={eventData}
                    className="text-base leading-relaxed"
                  />
                </div>

                {/* Tags */}
                {eventData.tags.filter((tag: string[]) => tag[0] === 't').length > 0 && (
                  <div className="mb-8">
                    <h3 className="text-lg font-semibold mb-3">Tags</h3>
                    <div className="flex flex-wrap gap-2">
                      {eventData.tags
                        .filter((tag: string[]) => tag[0] === 't')
                        .map((tag: string[], index: number) => (
                          <Badge key={index} variant="secondary">
                            #{tag[1]}
                          </Badge>
                        ))}
                    </div>
                  </div>
                )}

                {/* Event ID for reference */}
                <div className="mt-8 pt-8 border-t border-border">
                  <p className="text-xs text-muted-foreground">
                    Event ID: {eventIdentifier}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Comments Section */}
          <div className="mt-8">
            <CommentsSection
              root={eventData}
              title="Kommentare"
              emptyStateMessage="Noch keine Kommentare"
              emptyStateSubtitle="Sei der Erste, der einen Kommentar hinterlässt!"
            />
          </div>
        </div>
      </main>
      <VanlifeFooter />
    </div>
  );
}

export function NIP19Page() {
  const { nip19: identifier } = useParams<{ nip19: string }>();

  if (!identifier) {
    return <NotFound />;
  }

  let decoded;
  try {
    decoded = nip19.decode(identifier);
  } catch {
    return <NotFound />;
  }

  const { type, data } = decoded;

  switch (type) {
    case "npub":
      return <ProfileView pubkey={data as string} />;
    case "nprofile":
      return <ProfileView pubkey={data.pubkey} />;
    case "note":
      return <NoteView noteId={data as string} />;
    case "nevent":
      return <EventView eventData={data} />;
    case "naddr":
      return <AddressableView addrData={data} />;
    default:
      return <NotFound />;
  }
}

function ProfileView({ pubkey }: { pubkey: string }) {
  const { data: authorData } = useAuthor(pubkey);
  const metadata = authorData?.metadata;
  const author = AUTHORS.find(a => {
    try {
      const { data: authorPubkey } = nip19.decode(a.npub);
      return authorPubkey === pubkey;
    } catch {
      return false;
    }
  });

  return (
    <div className="min-h-screen bg-background">
      <VanlifeNavigation />
      <main className="section-padding">
        <div className="content-max-width">
          <div className="mb-6">
            <Link to="/" className="inline-flex items-center gap-2 text-ocean-blue hover:text-sunset-orange transition-colors">
              <ArrowLeft className="w-4 h-4" />
              Zurück zum Blog
            </Link>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={metadata?.picture} alt={metadata?.name} />
                  <AvatarFallback className="text-2xl">
                    {metadata?.name?.charAt(0) || "?"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h1 className="text-2xl font-bold">{metadata?.name || "Unknown"}</h1>
                  {author && (
                    <Badge variant="outline" className="mt-1">
                      {author.role}
                    </Badge>
                  )}
                  <p className="text-muted-foreground mt-2">{metadata?.about}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {author?.bio && (
                <div className="prose prose-slate dark:prose-invert max-w-none">
                  <p>{author.bio}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
      <VanlifeFooter />
    </div>
  );
}

function NoteView({ noteId }: { noteId: string }) {
  const { nostr } = useNostr();

  const { data: eventData, isLoading, error } = useQuery({
    queryKey: ['note', noteId],
    queryFn: async (context) => {
      const signal = AbortSignal.any([
        context.signal,
        AbortSignal.timeout(10000)
      ]);

      try {
        const events = await nostr.query([
          {
            ids: [noteId],
            limit: 1
          }
        ], { signal });

        return events[0] || null;
      } catch (error) {
        console.error('Error fetching note:', error);
        return null;
      }
    },
    staleTime: 5 * 60 * 1000,
    retry: 2
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <VanlifeNavigation />
        <main className="section-padding">
          <div className="content-max-width">
            <div className="mb-6">
              <Link to="/" className="inline-flex items-center gap-2 text-ocean-blue hover:text-sunset-orange transition-colors">
                <ArrowLeft className="w-4 h-4" />
                Zurück zum Blog
              </Link>
            </div>

            <Card>
              <CardContent className="p-8">
                <div className="space-y-4">
                  <Skeleton className="h-8 w-3/4" />
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  </div>
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
        <VanlifeFooter />
      </div>
    );
  }

  if (error || !eventData) {
    return (
      <div className="min-h-screen bg-background">
        <VanlifeNavigation />
        <main className="section-padding">
          <div className="content-max-width">
            <div className="mb-6">
              <Link to="/" className="inline-flex items-center gap-2 text-ocean-blue hover:text-sunset-orange transition-colors">
                <ArrowLeft className="w-4 h-4" />
                Zurück zum Blog
              </Link>
            </div>

            <Card>
              <CardContent className="p-8 text-center">
                <div className="space-y-4">
                  <h2 className="text-2xl font-bold text-ocean-blue">Note nicht gefunden</h2>
                  <p className="text-muted-foreground">
                    Der gesuchte Note konnte nicht gefunden werden.
                  </p>
                  <Button variant="outline" onClick={() => window.location.href = '/'}>
                    Zurück zum Blog
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
        <VanlifeFooter />
      </div>
    );
  }

  return <FullEventView eventData={eventData} eventIdentifier={noteId} />;
}

function EventView({ eventData }: { eventData: any }) {
  const { nostr } = useNostr();

  const { data: fullEventData, isLoading, error } = useQuery({
    queryKey: ['event', eventData.id],
    queryFn: async (context) => {
      const signal = AbortSignal.any([
        context.signal,
        AbortSignal.timeout(10000)
      ]);

      try {
        const events = await nostr.query([
          {
            ids: [eventData.id],
            limit: 1
          }
        ], { signal });

        return events[0] || null;
      } catch (error) {
        console.error('Error fetching event:', error);
        return null;
      }
    },
    staleTime: 5 * 60 * 1000,
    retry: 2
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <VanlifeNavigation />
        <main className="section-padding">
          <div className="content-max-width">
            <div className="mb-6">
              <Link to="/" className="inline-flex items-center gap-2 text-ocean-blue hover:text-sunset-orange transition-colors">
                <ArrowLeft className="w-4 h-4" />
                Zurück zum Blog
              </Link>
            </div>

            <Card>
              <CardContent className="p-8">
                <div className="space-y-4">
                  <Skeleton className="h-8 w-3/4" />
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  </div>
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
        <VanlifeFooter />
      </div>
    );
  }

  if (error || !fullEventData) {
    return (
      <div className="min-h-screen bg-background">
        <VanlifeNavigation />
        <main className="section-padding">
          <div className="content-max-width">
            <div className="mb-6">
              <Link to="/" className="inline-flex items-center gap-2 text-ocean-blue hover:text-sunset-orange transition-colors">
                <ArrowLeft className="w-4 h-4" />
                Zurück zum Blog
              </Link>
            </div>

            <Card>
              <CardContent className="p-8 text-center">
                <div className="space-y-4">
                  <h2 className="text-2xl font-bold text-ocean-blue">Event nicht gefunden</h2>
                  <p className="text-muted-foreground">
                    Der gesuchte Event konnte nicht gefunden werden.
                  </p>
                  <Button variant="outline" onClick={() => window.location.href = '/'}>
                    Zurück zum Blog
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
        <VanlifeFooter />
      </div>
    );
  }

  return <FullEventView eventData={fullEventData} eventIdentifier={eventData.id} />;
}

function AddressableView({ addrData }: { addrData: any }) {
  const { nostr } = useNostr();

  // Create naddr identifier for reference
  const naddrId = nip19.naddrEncode({
    kind: addrData.kind,
    pubkey: addrData.pubkey,
    identifier: addrData.identifier,
    relays: ['wss://relay.nostr.band', 'wss://relay.damus.io']
  });

  const { data: eventData, isLoading, error } = useQuery({
    queryKey: ['article', addrData.kind, addrData.pubkey, addrData.identifier],
    queryFn: async (context) => {
      const signal = AbortSignal.any([
        context.signal,
        AbortSignal.timeout(10000)
      ]);

      try {
        const events = await nostr.query([
          {
            kinds: [addrData.kind],
            authors: [addrData.pubkey],
            '#d': [addrData.identifier],
            limit: 1
          }
        ], { signal });

        return events[0] || null;
      } catch (error) {
        console.error('Error fetching article:', error);
        return null;
      }
    },
    staleTime: 5 * 60 * 1000,
    retry: 2
  });

  const { data: authorData } = useAuthor(eventData?.pubkey || '');
  const author = AUTHORS.find(a => {
    try {
      const { data } = nip19.decode(a.npub);
      return data === eventData?.pubkey;
    } catch {
      return false;
    }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <VanlifeNavigation />
        <main className="section-padding">
          <div className="content-max-width">
            <div className="mb-6">
              <Link to="/" className="inline-flex items-center gap-2 text-ocean-blue hover:text-sunset-orange transition-colors">
                <ArrowLeft className="w-4 h-4" />
                Zurück zum Blog
              </Link>
            </div>

            <Card>
              <CardContent className="p-8">
                <div className="space-y-4">
                  <Skeleton className="h-12 w-3/4" />
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  </div>
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-5/6" />
                  <Skeleton className="h-32 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-5/6" />
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
        <VanlifeFooter />
      </div>
    );
  }

  if (error || !eventData) {
    return (
      <div className="min-h-screen bg-background">
        <VanlifeNavigation />
        <main className="section-padding">
          <div className="content-max-width">
            <div className="mb-6">
              <Link to="/" className="inline-flex items-center gap-2 text-ocean-blue hover:text-sunset-orange transition-colors">
                <ArrowLeft className="w-4 h-4" />
                Zurück zum Blog
              </Link>
            </div>

            <Card>
              <CardContent className="p-8 text-center">
                <div className="space-y-4">
                  <h2 className="text-2xl font-bold text-ocean-blue">Artikel nicht gefunden</h2>
                  <p className="text-muted-foreground">
                    Der gesuchte Artikel konnte nicht gefunden werden.
                  </p>
                  <Button variant="outline" onClick={() => window.location.href = '/'}>
                    Zurück zum Blog
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
        <VanlifeFooter />
      </div>
    );
  }

  const rawTitle = eventData.tags.find((tag: string[]) => tag[0] === 'title')?.[1] || 'Unbenannter Artikel';
  const title = cleanText(rawTitle);
  const summary = cleanText(eventData.tags.find((tag: string[]) => tag[0] === 'summary')?.[1] || '');
  const image = eventData.tags.find((tag: string[]) => tag[0] === 'image')?.[1];
  const publishedAt = eventData.tags.find((tag: string[]) => tag[0] === 'published_at')?.[1] || eventData.created_at;
  const wordCount = eventData.content.split(/\s+/).length;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  // Extract images from content if no image tag exists
  const hasContentImages = !image && (
    eventData.content.includes('http') &&
    (eventData.content.includes('.jpg') ||
      eventData.content.includes('.png') ||
      eventData.content.includes('.gif') ||
      eventData.content.includes('.webp'))
  );

  return (
    <div className="min-h-screen bg-background">
      <VanlifeNavigation />
      <main className="section-padding">
        <div className="content-max-width">
          <div className="mb-6">
            <Link to="/" className="inline-flex items-center gap-2 text-ocean-blue hover:text-sunset-orange transition-colors">
              <ArrowLeft className="w-4 h-4" />
              Zurück zum Blog
            </Link>
          </div>

          <Card>
            <CardContent className="p-0">
              {/* Header Image */}
              {(image || hasContentImages) && (
                <div className="w-full h-64 md:h-96 bg-gradient-to-br from-ocean-blue to-sunset-gradient relative overflow-hidden">
                  {image ? (
                    <img
                      src={image}
                      alt={title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center text-white p-8">
                        <h2 className="text-3xl md:text-4xl font-bold mb-4">{title}</h2>
                        <p className="text-lg opacity-90">Vanlife Abenteuer am Meer</p>
                      </div>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                </div>
              )}

              <div className="p-8">
                {/* Article Header */}
                <div className="mb-8">
                  <h1 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900 dark:text-gray-100 leading-tight">
                    {title}
                  </h1>

                  {/* Author & Metadata */}
                  <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={authorData?.metadata?.picture} alt={authorData?.metadata?.name} />
                        <AvatarFallback className="bg-sand-beige text-ocean-blue font-semibold">
                          {author?.name?.charAt(0) || authorData?.metadata?.name?.charAt(0) || '?'}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">
                            {authorData?.metadata?.name || author?.name || 'Mojobus'}
                          </h3>
                          {author && (
                            <Badge variant="outline" className="text-xs">
                              {author.role}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {formatDistanceToNow(new Date(publishedAt * 1000), {
                            addSuffix: true,
                            locale: de
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {readingTime} Min. Lesezeit
                      </div>
                      <Badge variant="secondary" className="bg-sand-beige text-ocean-blue border-none">
                        {eventData.kind === 1 ? 'Note' : `Kind ${eventData.kind}`}
                      </Badge>
                    </div>
                  </div>

                  {/* Summary */}
                  {summary && (
                    <div className="mb-8 p-6 bg-sand-beige/20 dark:bg-sand-beige/10 rounded-lg">
                      <p className="text-lg text-muted-foreground italic">
                        {summary}
                      </p>
                    </div>
                  )}
                </div>

                {/* Article Content */}
                <div className="prose prose-slate dark:prose-invert max-w-none mb-8">
                  <NoteContent event={eventData} />
                </div>

                {/* Tags */}
                {eventData.tags.filter((tag: string[]) => tag[0] === 't').length > 0 && (
                  <div className="mb-8">
                    <h3 className="text-lg font-semibold mb-3">Tags</h3>
                    <div className="flex flex-wrap gap-2">
                      {eventData.tags
                        .filter((tag: string[]) => tag[0] === 't')
                        .map((tag: string[], index: number) => (
                          <Badge key={index} variant="secondary">
                            #{tag[1]}
                          </Badge>
                        ))}
                    </div>
                  </div>
                )}

                {/* Event ID for reference */}
                <div className="mt-8 pt-8 border-t border-border">
                  <p className="text-xs text-muted-foreground">
                    Event ID: {naddrId}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Comments Section */}
          <div className="mt-8">
            <CommentsSection
              root={eventData}
              title="Kommentare"
              emptyStateMessage="Noch keine Kommentare"
              emptyStateSubtitle="Sei der Erste, der einen Kommentar hinterlässt!"
            />
          </div>
        </div>
      </main>
      <VanlifeFooter />
    </div>
  );
}
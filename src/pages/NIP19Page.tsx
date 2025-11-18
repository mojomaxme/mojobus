import { nip19 } from 'nostr-tools';
import { useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';
import { NoteContent } from '@/components/NoteContent';
import { useAuthor } from '@/hooks/useAuthor';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Calendar, Zap, MessageSquare, Clock, Tag, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useNostr } from '@nostrify/react';

import { CommentsSection } from '@/components/comments/CommentsSection';
import NotFound from './NotFound';
import { AUTHORS } from '@/config/authors';
import type { NostrEvent } from '@nostrify/nostrify';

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
    case 'npub':
      return <ProfileView pubkey={data as string} />;

    case 'nprofile':
      return <ProfileView pubkey={data.pubkey} />;

    case 'note':
      return <NoteView noteId={data as string} />;

    case 'nevent':
      return <EventView eventData={data} />;

    case 'naddr':
      return <AddressableView addrData={data} />;

    default:
      return <NotFound />;
  }
}

// Profile View Component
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
    <div className="container mx-auto py-8 max-w-4xl">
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
                {metadata?.name?.charAt(0) || '?'}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-2xl font-bold">{metadata?.name || 'Unknown'}</h1>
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
  );
}

// Note View Component
function NoteView({ noteId }: { noteId: string }) {
  const { nostr } = useNostr();

  const ZapButton = () => {
    return (
      <Button variant="outline" className="w-full gap-2">
        <Zap className="w-4 h-4" />
        Zap diesen Artikel
      </Button>
    );
  };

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
            kinds: [1],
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
      <div className="container mx-auto py-8 max-w-4xl">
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
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !eventData) {
    return (
      <div className="container mx-auto py-8 max-w-4xl">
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
    );
  }

  const wordCount = eventData.content.split(/\s+/).length;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  return (
    <div className="container mx-auto py-8 max-w-4xl">
      <div className="mb-6">
        <Link to="/" className="inline-flex items-center gap-2 text-ocean-blue hover:text-sunset-orange transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Zurück zum Blog
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                {/* Author & Metadata */}
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={authorData?.metadata?.picture} alt={authorData?.metadata?.name} />
                      <AvatarFallback className="bg-sand-beige text-ocean-blue font-semibold">
                        {author?.name?.charAt(0) || '?'}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">
                          {authorData?.metadata?.name || author?.name || 'Unknown'}
                        </h3>
                        {author && (
                          <Badge variant="outline" className="text-xs">
                            {author.role}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {formatDistanceToNow(new Date(eventData.created_at * 1000), {
                        addSuffix: true,
                        locale: de
                      })}
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {readingTime} Min. Lesezeit
                    </div>
                  </div>
                </div>

                {/* Note Content */}
                <div className="prose prose-slate dark:prose-invert max-w-none">
                  <NoteContent event={eventData} />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Comments */}
          <div className="mt-8">
            <CommentsSection
              root={eventData}
              title="Kommentare"
              emptyStateMessage="Noch keine Kommentare"
              emptyStateSubtitle="Sei der Erste, der einen Kommentar hinterlässt!"
            />
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Author Card */}
          <Card>
            <CardHeader>
              <h3 className="heading-sans text-lg flex items-center gap-2">
                <User className="w-5 h-5 text-sunset-orange" />
                Autor
              </h3>
            </CardHeader>
            <CardContent className="p-4">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-16 w-16">
                    <AvatarImage src={authorData?.metadata?.picture} alt={authorData?.metadata?.name} />
                    <AvatarFallback className="bg-sand-beige text-ocean-blue font-bold text-lg">
                      {author?.name?.charAt(0) || '?'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h4 className="font-semibold">
                      {authorData?.metadata?.name || author?.name || 'Unknown'}
                    </h4>
                    {author && (
                      <Badge variant="outline" className="mt-1">
                        {author.role}
                      </Badge>
                    )}
                  </div>
                </div>

                {author?.bio && (
                  <p className="text-sm text-muted-foreground">
                    {author.bio}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardHeader>
              <h3 className="heading-sans text-lg">Aktionen</h3>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              <ZapButton>
                <Button variant="outline" className="w-full gap-2">
                  <Zap className="w-4 h-4" />
                  Zap diesen Artikel
                </Button>
              </ZapButton>

              <Button variant="outline" className="w-full gap-2">
                <MessageSquare className="w-4 h-4" />
                Kommentar schreiben
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

// Event View Component
function EventView({ eventData }: { eventData: any }) {
  // TODO: Implement event view
  return (
    <div className="container mx-auto py-8 max-w-4xl">
      <div className="mb-6">
        <Link to="/" className="inline-flex items-center gap-2 text-ocean-blue hover:text-sunset-orange transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Zurück zum Blog
        </Link>
      </div>

      <Card>
        <CardContent className="p-8 text-center">
          <h2 className="text-xl font-semibold mb-4">Event View</h2>
          <p className="text-muted-foreground">
            Die Anzeige von Events wird in Kürze implementiert.
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Event ID: {eventData.id}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

// Addressable Event View Component
function AddressableView({ addrData }: { addrData: any }) {
  const { nostr } = useNostr();
  const ZapButton = useZapDialog();
  const { data: authorData } = useAuthor(addrData.pubkey);
  const author = AUTHORS.find(a => {
    try {
      const { data } = nip19.decode(a.npub);
      return data === addrData.pubkey;
    } catch {
      return false;
    }
  });

  // Fetch the actual long-form content
  const { data: eventData, isLoading, error } = useQuery({
    queryKey: ['long-form', addrData.kind, addrData.pubkey, addrData.identifier],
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
        console.error('Error fetching long-form content:', error);
        return null;
      }
    },
    staleTime: 5 * 60 * 1000,
    retry: 2
  });

  if (isLoading) {
    return (
      <div className="container mx-auto py-8 max-w-4xl">
        <div className="mb-6">
          <Link to="/" className="inline-flex items-center gap-2 text-ocean-blue hover:text-sunset-orange transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Zurück zum Blog
          </Link>
        </div>

        <Card>
          <CardContent className="p-8">
            <div className="space-y-6">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !eventData) {
    return (
      <div className="container mx-auto py-8 max-w-4xl">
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
              <div className="text-sm text-muted-foreground">
                <p>Kind: {addrData.kind}</p>
                <p>Author: {addrData.pubkey?.slice(0, 8)}...</p>
                <p>Identifier: {addrData.identifier}</p>
              </div>
              <Button variant="outline" onClick={() => window.location.href = '/'}>
                Zurück zum Blog
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Extract metadata from tags
  const title = eventData.tags.find(tag => tag[0] === 'title')?.[1] || 'Unbekannter Titel';
  const summary = eventData.tags.find(tag => tag[0] === 'summary')?.[1] || '';
  const image = eventData.tags.find(tag => tag[0] === 'image')?.[1];
  const publishedAt = eventData.tags.find(tag => tag[0] === 'published_at')?.[1] ?
    parseInt(eventData.tags.find(tag => tag[0] === 'published_at')?.[1]!) * 1000 :
    eventData.created_at * 1000;

  // Calculate reading time
  const wordCount = eventData.content.split(/\s+/).length;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  // Extract tags for display
  const tags = eventData.tags
    .filter(tag => tag[0] === 't')
    .map(tag => tag[1])
    .slice(0, 5);

  return (
    <div className="container mx-auto py-8 max-w-4xl">
      <div className="mb-6">
        <Link to="/" className="inline-flex items-center gap-2 text-ocean-blue hover:text-sunset-orange transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Zurück zum Blog
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Article Header */}
          <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                {/* Title */}
                <h1 className="heading-serif text-3xl md:text-4xl text-ocean-blue dark:text-wave-foam leading-tight">
                  {title}
                </h1>

                {/* Author & Metadata */}
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={authorData?.metadata?.picture} alt={authorData?.metadata?.name} />
                      <AvatarFallback className="bg-sand-beige text-ocean-blue font-semibold">
                        {author?.name?.charAt(0) || '?'}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-lg">
                          {authorData?.metadata?.name || author?.name || 'Unknown'}
                        </h3>
                        {author && (
                          <Badge variant="outline" className="text-xs">
                            {author.role}
                          </Badge>
                        )}
                      </div>
                      {author?.bio && (
                        <p className="text-sm text-muted-foreground">
                          {author.bio}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {formatDistanceToNow(new Date(publishedAt), {
                        addSuffix: true,
                        locale: de
                      })}
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {readingTime} Min. Lesezeit
                    </div>
                  </div>
                </div>

                {/* Featured Image */}
                {image && (
                  <div className="rounded-xl overflow-hidden">
                    <img
                      src={image}
                      alt={title}
                      className="w-full h-64 md:h-96 object-cover"
                    />
                  </div>
                )}

                {/* Summary */}
                {summary && (
                  <div className="bg-sand-beige/50 dark:bg-ocean-blue/10 p-4 rounded-lg">
                    <p className="text-sm italic text-muted-foreground">
                      {summary}
                    </p>
                  </div>
                )}

                {/* Tags */}
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {tags.map(tag => (
                      <Badge key={tag} variant="secondary" className="bg-sand-beige text-ocean-blue border-none">
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Article Content */}
          <Card>
            <CardContent className="p-6">
              <div className="prose prose-slate dark:prose-invert max-w-none">
                <NoteContent event={eventData} />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Author Card */}
          <Card>
            <CardHeader>
              <h3 className="heading-sans text-lg flex items-center gap-2">
                <User className="w-5 h-5 text-sunset-orange" />
                Autor
              </h3>
            </CardHeader>
            <CardContent className="p-4">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-16 w-16">
                    <AvatarImage src={authorData?.metadata?.picture} alt={authorData?.metadata?.name} />
                    <AvatarFallback className="bg-sand-beige text-ocean-blue font-bold text-lg">
                      {author?.name?.charAt(0) || '?'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h4 className="font-semibold">
                      {authorData?.metadata?.name || author?.name || 'Unknown'}
                    </h4>
                    {author && (
                      <Badge variant="outline" className="mt-1">
                        {author.role}
                      </Badge>
                    )}
                  </div>
                </div>

                {author?.bio && (
                  <p className="text-sm text-muted-foreground">
                    {author.bio}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardHeader>
              <h3 className="heading-sans text-lg">Aktionen</h3>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              <ZapButton>
                <Button variant="outline" className="w-full gap-2">
                  <Zap className="w-4 h-4" />
                  Zap diese Note
                </Button>
              </ZapButton>

              <Button variant="outline" className="w-full gap-2">
                <MessageSquare className="w-4 h-4" />
                Kommentar schreiben
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Comments Section */}
      <div className="mt-12">
        <CommentsSection
          root={eventData}
          title="Kommentare"
          emptyStateMessage="Noch keine Kommentare"
          emptyStateSubtitle="Sei der Erste, der einen Kommentar hinterlässt!"
        />
      </div>
    </div>
  );
}
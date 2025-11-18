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
import { ArrowLeft, Calendar, Zap, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';
import NotFound from './NotFound';
import { AUTHORS } from '@/config/authors';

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
  // TODO: Implement note view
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
          <h2 className="text-xl font-semibold mb-4">Note View</h2>
          <p className="text-muted-foreground">
            Die Anzeige von einzelnen Notes wird in Kürze implementiert.
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Note ID: {noteId}
          </p>
        </CardContent>
      </Card>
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
  // TODO: Implement addressable event view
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
          <h2 className="text-xl font-semibold mb-4">Artikel / Long-form Content</h2>
          <p className="text-muted-foreground">
            Die Anzeige von Artikeln wird in Kürze implementiert.
          </p>
          <div className="mt-4 space-y-2 text-sm text-muted-foreground">
            <p>Kind: {addrData.kind}</p>
            <p>Author: {addrData.pubkey?.slice(0, 8)}...</p>
            <p>Identifier: {addrData.identifier}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
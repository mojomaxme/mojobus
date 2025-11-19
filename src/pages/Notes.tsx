import { useSeoMeta } from '@unhead/react';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNostr } from '@nostrify/react';
import { AUTHORS } from '@/config/authors';
import { nip19 } from 'nostr-tools';
import { VanlifeNavigation } from '@/components/VanlifeNavigation';
import { VanlifeFooter } from '@/components/VanlifeFooter';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';
import { Link } from 'react-router-dom';
import { Search, FileText, Clock, ArrowLeft, MessageSquare, Heart } from 'lucide-react';
import { NoteContent } from '@/components/NoteContent';

interface Note {
  id: string;
  kind: number;
  pubkey: string;
  created_at: number;
  content: string;
  tags: string[][];
  author: {
    npub: string;
    name: string;
    role: string;
    bio?: string;
  };
  excerpt: string;
  readingTime: number;
  wordCount: number;
}

export default function Notes() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAuthor, setSelectedAuthor] = useState<string | null>(null);
  const { nostr } = useNostr();

  const { data: notes, isLoading, error } = useQuery({
    queryKey: ['notes', searchTerm, selectedAuthor],
    queryFn: async (context) => {
      const signal = AbortSignal.any([
        context.signal,
        AbortSignal.timeout(15000)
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
        }).filter(Boolean);

        if (authorHexPubkeys.length === 0) {
          return [];
        }

        // Query for short notes (kind 1) from our authors
        const events = await nostr.query([
          {
            kinds: [1], // Short text notes
            authors: authorHexPubkeys,
            limit: 100,
            since: Math.floor(Date.now() / 1000) - (30 * 24 * 60 * 60), // Last 30 days
          }
        ], { signal });

        // Process events into notes
        const processedNotes = events
          .filter(event => {
            const content = event.content.trim();
            const isValid = content.length > 10 && // Minimum 10 characters
                          !event.tags.some(tag => tag[0] === 'e' && tag[3] === 'reply'); // Skip replies
            return isValid;
          })
          .map(event => {
            const author = AUTHORS.find(a => {
              try {
                const { data } = nip19.decode(a.npub);
                return data === event.pubkey;
              } catch {
                return false;
              }
            }) || { npub: '', name: 'Unknown', role: 'Author' };

            // Function to clean Nostr URLs from text
            const cleanText = (text: string) => {
              if (!text) return text;
              const nostrUrlRegex = /(https?:\/\/[^\s]*(?:npub1|note1|nprofile1|nevent1|naddr1)[023456789acdefghjklmnpqrstuvwxyz]+)/gi;
              let cleaned = text.replace(nostrUrlRegex, '');
              const nostrLinkRegex = /nostr:(npub1|note1|nprofile1|nevent1|naddr1)[023456789acdefghjklmnpqrstuvwxyz]+/gi;
              cleaned = cleaned.replace(nostrLinkRegex, '');
              return cleaned.replace(/\s+/g, ' ').trim();
            };

            // Create excerpt (first 200 characters)
            const content = cleanText(event.content.replace(/\n+/g, ' ').trim());
            const excerpt = content.length > 200 ? content.substring(0, 200) + '...' : content;

            const wordCount = content.split(/\s+/).filter(word => word.length > 0).length;
            const readingTime = Math.max(1, Math.ceil(wordCount / 200));

            return {
              ...event,
              author,
              excerpt,
              readingTime,
              wordCount
            } as Note;
          })
          .sort((a, b) => b.created_at - a.created_at);

        return processedNotes;
      } catch (error) {
        console.error('Error fetching notes:', error);
        return [];
      }
    },
    staleTime: 2 * 60 * 1000,
    refetchInterval: 2 * 60 * 1000,
    retry: 3,
  });

  // Filter notes based on search and author
  const filteredNotes = notes?.filter(note => {
    const matchesSearch = searchTerm === '' ||
      note.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.author.name.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesAuthor = !selectedAuthor || note.author.npub === selectedAuthor;

    return matchesSearch && matchesAuthor;
  }) || [];

  useSeoMeta({
    title: 'Notes - Mojobus',
    description: 'Kurze Notizen und schnelle Updates von Mojo und Leon über ihr Vanlife Abenteuer.',
  });

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <VanlifeNavigation />
        <main className="section-padding">
          <div className="content-max-width">
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-ocean-blue mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-semibold mb-2">Verbindungsprobleme</h3>
              <p className="text-muted-foreground mb-4">
                Die Notes konnten nicht von den Nostr-Relays geladen werden.
              </p>
              <Button onClick={() => window.location.reload()}>Seite neu laden</Button>
            </div>
          </div>
        </main>
        <VanlifeFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <VanlifeNavigation />
      <main className="section-padding">
        <div className="content-max-width space-y-8">
          {/* Header */}
          <section>
            <div className="flex items-center justify-between">
              <div>
                <h1 className="heading-serif text-3xl md:text-4xl mb-2">Notes</h1>
                <p className="body-text text-muted-foreground">
                  Schnelle Updates und Gedanken von unterwegs
                </p>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <FileText className="w-5 h-5" />
                <span>{filteredNotes.length} Notes</span>
              </div>
            </div>
          </section>

          {/* Search and Filter */}
          <section className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Suche nach Notes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 rounded-full"
              />
            </div>

            <div className="flex gap-2">
              <Button
                variant={selectedAuthor === null ? "default" : "outline"}
                onClick={() => setSelectedAuthor(null)}
                className="rounded-full"
              >
                Alle Autoren
              </Button>

              {AUTHORS.map((author) => (
                <Button
                  key={author.npub}
                  variant={selectedAuthor === author.npub ? "default" : "outline"}
                  onClick={() => setSelectedAuthor(author.npub)}
                  className="rounded-full"
                >
                  {author.name}
                </Button>
              ))}
            </div>
          </section>

          {/* Notes Grid */}
          <section>
            {isLoading ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[...Array(9)].map((_, i) => (
                  <Card key={i}>
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <Skeleton className="h-10 w-10 rounded-full" />
                        <div className="flex-1">
                          <Skeleton className="h-4 w-24 mb-2" />
                          <Skeleton className="h-3 w-16" />
                        </div>
                      </div>
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-5/6" />
                    </CardHeader>
                  </Card>
                ))}
              </div>
            ) : filteredNotes.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-16 h-16 text-sunset-orange mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">
                  {searchTerm || selectedAuthor ? "Keine Notes gefunden" : "Noch keine Notes"}
                </h3>
                <p className="text-muted-foreground">
                  {searchTerm || selectedAuthor
                    ? "Versuche es mit einer anderen Suche oder wähle einen anderen Autor aus."
                    : "Noch keine Notes veröffentlicht. Schaue später wieder vorbei!"}
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredNotes.map((note) => (
                  <NoteCard key={note.id} note={note} />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
      <VanlifeFooter />
    </div>
  );
}

function NoteCard({ note }: { note: Note }) {
  return (
    <Card className="vanlife-card vanlife-card-hover overflow-hidden group cursor-pointer">
      <Link to={`/${nip19.neventEncode({
        id: note.id,
        relays: ['wss://relay.nostr.band', 'wss://relay.damus.io']
      })}`}>
        <CardHeader>
          <div className="flex items-center gap-3 mb-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-sand-beige text-ocean-blue font-semibold">
                {note.author.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold truncate">{note.author.name}</h3>
                <Badge variant="outline" className="text-xs">{note.author.role}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {formatDistanceToNow(new Date(note.created_at * 1000), {
                  addSuffix: true,
                  locale: de
                })}
              </p>
            </div>
          </div>

          <div className="text-sm text-muted-foreground line-clamp-4 mb-3">
            <NoteContent
              event={note}
              className="text-sm leading-relaxed"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="bg-sand-beige text-ocean-blue border-none text-xs">
                {note.readingTime} Min.
              </Badge>
              <Badge variant="secondary" className="bg-sand-beige text-ocean-blue border-none text-xs">
                {note.wordCount} Wörter
              </Badge>
            </div>

            <div className="flex items-center gap-3 text-muted-foreground">
              <div className="flex items-center gap-1">
                <MessageSquare className="w-3 h-3" />
                <span className="text-xs">0</span>
              </div>
              <div className="flex items-center gap-1">
                <Heart className="w-3 h-3" />
                <span className="text-xs">0</span>
              </div>
            </div>
          </div>
        </CardHeader>
      </Link>
    </Card>
  );
}
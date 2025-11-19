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
import { Search, PenTool, Clock, ArrowLeft, Calendar } from 'lucide-react';
import { NoteContent } from '@/components/NoteContent';

interface Article {
  id: string;
  kind: number;
  pubkey: string;
  created_at: number;
  content: string;
  tags: string[][];
  title: string;
  summary: string;
  image: string;
  published_at: number;
  author: {
    npub: string;
    name: string;
    role: string;
    bio?: string;
  };
  readingTime: number;
  wordCount: number;
}

export default function Artikel() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAuthor, setSelectedAuthor] = useState<string | null>(null);
  const { nostr } = useNostr();

  const { data: articles, isLoading, error } = useQuery({
    queryKey: ['artikel', searchTerm, selectedAuthor],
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

        // Query for long-form articles (kind 30023) from our authors
        const events = await nostr.query([
          {
            kinds: [30023], // Long-form articles
            authors: authorHexPubkeys,
            limit: 50,
            since: Math.floor(Date.now() / 1000) - (365 * 24 * 60 * 60), // Last year
          }
        ], { signal });

        // Process events into articles
        const processedArticles = events
          .filter(event => {
            const title = event.tags.find(tag => tag[0] === 'title')?.[1];
            return title && title.trim().length > 0;
          })
          .map(event => {
            // Function to clean Nostr URLs from text
            const cleanText = (text: string) => {
              if (!text) return text;
              const nostrUrlRegex = /(https?:\/\/[^\s]*(?:npub1|note1|nprofile1|nevent1|naddr1)[023456789acdefghjklmnpqrstuvwxyz]+)/gi;
              let cleaned = text.replace(nostrUrlRegex, '');
              const nostrLinkRegex = /nostr:(npub1|note1|nprofile1|nevent1|naddr1)[023456789acdefghjklmnpqrstuvwxyz]+/gi;
              cleaned = cleaned.replace(nostrLinkRegex, '');
              return cleaned.replace(/\s+/g, ' ').trim();
            };

            const rawTitle = event.tags.find(tag => tag[0] === 'title')?.[1] || 'Unbenannter Artikel';
            const title = cleanText(rawTitle);
            const summary = cleanText(event.tags.find(tag => tag[0] === 'summary')?.[1] || '');
            const image = event.tags.find(tag => tag[0] === 'image')?.[1];
            const publishedAt = parseInt(event.tags.find(tag => tag[0] === 'published_at')?.[1] || event.created_at);

            const author = AUTHORS.find(a => {
              try {
                const { data } = nip19.decode(a.npub);
                return data === event.pubkey;
              } catch {
                return false;
              }
            }) || { npub: '', name: 'Unknown', role: 'Author' };

            const wordCount = event.content.split(/\s+/).filter(word => word.length > 0).length;
            const readingTime = Math.max(1, Math.ceil(wordCount / 200));

            return {
              ...event,
              title,
              summary,
              image,
              published_at: publishedAt,
              author,
              readingTime,
              wordCount
            } as Article;
          })
          .sort((a, b) => b.published_at - a.published_at);

        return processedArticles;
      } catch (error) {
        console.error('Error fetching articles:', error);
        return [];
      }
    },
    staleTime: 5 * 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
    retry: 3,
  });

  // Filter articles based on search and author
  const filteredArticles = articles?.filter(article => {
    const matchesSearch = searchTerm === '' ||
      article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.author.name.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesAuthor = !selectedAuthor || article.author.npub === selectedAuthor;

    return matchesSearch && matchesAuthor;
  }) || [];

  const featuredArticle = filteredArticles[0];
  const regularArticles = filteredArticles.slice(1);

  useSeoMeta({
    title: 'Artikel - Mojobus',
    description: 'Lange Artikel und Geschichten von Mojo und Leon über ihr Vanlife Abenteuer in Europa.',
  });

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <VanlifeNavigation />
        <main className="section-padding">
          <div className="content-max-width">
            <div className="text-center py-12">
              <PenTool className="w-16 h-16 text-ocean-blue mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-semibold mb-2">Verbindungsprobleme</h3>
              <p className="text-muted-foreground mb-4">
                Die Artikel konnten nicht von den Nostr-Relays geladen werden.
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
                <h1 className="heading-serif text-3xl md:text-4xl mb-2">Artikel</h1>
                <p className="body-text text-muted-foreground">
                  Lange Geschichten und ausführliche Berichte von unseren Abenteuern
                </p>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <PenTool className="w-5 h-5" />
                <span>{filteredArticles.length} Artikel</span>
              </div>
            </div>
          </section>

          {/* Search and Filter */}
          <section className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Suche nach Artikeln..."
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

          {/* Articles Grid */}
          <section>
            {isLoading ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[...Array(6)].map((_, i) => (
                  <Card key={i}>
                    <Skeleton className="h-48 w-full rounded-t-lg" />
                    <CardHeader>
                      <Skeleton className="h-6 w-3/4" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-5/6" />
                    </CardHeader>
                  </Card>
                ))}
              </div>
            ) : filteredArticles.length === 0 ? (
              <div className="text-center py-12">
                <PenTool className="w-16 h-16 text-sunset-orange mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">
                  {searchTerm || selectedAuthor ? "Keine Artikel gefunden" : "Noch keine Artikel"}
                </h3>
                <p className="text-muted-foreground">
                  {searchTerm || selectedAuthor
                    ? "Versuche es mit einer anderen Suche oder wähle einen anderen Autor aus."
                    : "Noch keine Artikel veröffentlicht. Schaue später wieder vorbei!"}
                </p>
              </div>
            ) : (
              <div className="space-y-8">
                {/* Featured Article */}
                {featuredArticle && (
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <Badge className="bg-sunset-orange text-white border-none">
                        Featured Article
                      </Badge>
                      <span className="text-sm text-muted-foreground">Unser neuester Artikel</span>
                    </div>
                    <ArticleCard article={featuredArticle} featured />
                  </div>
                )}

                {/* Regular Articles */}
                {regularArticles.length > 0 && (
                  <div>
                    <h2 className="heading-sans text-2xl mb-6">Weitere Artikel</h2>
                    <div className="grid gap-6 md:grid-cols-2">
                      {regularArticles.map((article) => (
                        <ArticleCard key={article.id} article={article} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </main>
      <VanlifeFooter />
    </div>
  );
}

function ArticleCard({ article, featured = false }: { article: Article; featured?: boolean }) {
  return (
    <Card className={`vanlife-card vanlife-card-hover overflow-hidden group cursor-pointer ${
      featured ? 'md:col-span-2 lg:col-span-2' : ''
    }`}>
      <Link to={`/${nip19.naddrEncode({
        kind: article.kind,
        pubkey: article.pubkey,
        identifier: article.tags.find(tag => tag[0] === 'd')?.[1] || article.id.slice(0, 8),
        relays: ['wss://relay.nostr.band', 'wss://relay.damus.io']
      })}`}>
        {/* Image */}
        {article.image && (
          <div className={`relative overflow-hidden ${featured ? 'h-64 md:h-80' : 'h-48'}`}>
            <img
              src={article.image}
              alt={article.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 text-white">
              <Badge variant="secondary" className="bg-sunset-orange text-white border-none mb-2">
                {article.readingTime} Min. Lesezeit
              </Badge>
            </div>
          </div>
        )}

        <CardHeader>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarFallback className="bg-sand-beige text-ocean-blue font-semibold">
                  {article.author.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold">{article.author.name}</h3>
                  <Badge variant="outline" className="text-xs">{article.author.role}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {formatDistanceToNow(new Date(article.published_at * 1000), {
                    addSuffix: true,
                    locale: de
                  })}
                </p>
              </div>
            </div>

            <h2 className={`font-bold leading-tight ${
              featured ? 'text-2xl md:text-3xl' : 'text-xl'
            }`}>
              {article.title}
            </h2>

            {article.summary && (
              <p className="text-muted-foreground line-clamp-3">
                {article.summary}
              </p>
            )}

            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="bg-sand-beige text-ocean-blue border-none text-xs">
                  {article.wordCount} Wörter
                </Badge>
              </div>

              <div className="flex items-center gap-2 text-muted-foreground">
                <span className="text-sm">Weiterlesen</span>
                <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </div>
        </CardHeader>
      </Link>
    </Card>
  );
}
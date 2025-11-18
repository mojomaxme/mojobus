import { useState } from 'react';
import { useBlogPosts } from '@/hooks/useBlogPosts';
import { BlogCard, BlogCardSkeleton } from '@/components/BlogCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Sun, Waves, MapPin, Calendar } from 'lucide-react';
import { AUTHORS } from '@/config/authors';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

export function BlogFeed() {
  const { data: posts, isLoading, error } = useBlogPosts(20);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAuthor, setSelectedAuthor] = useState<string | null>(null);

  // Filter posts based on search and author selection
  const filteredPosts = posts?.filter(post => {
    const matchesSearch = searchTerm === '' ||
      post.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.author.name.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesAuthor = !selectedAuthor || post.author.npub === selectedAuthor;

    return matchesSearch && matchesAuthor;
  }) || [];

  const featuredPost = filteredPosts[0];
  const regularPosts = filteredPosts.slice(1);

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="max-w-md mx-auto space-y-4">
          <Waves className="w-16 h-16 text-ocean-blue mx-auto mb-4 opacity-50" />
          <h3 className="text-xl font-semibold mb-2">Verbindungsprobleme</h3>
          <p className="text-muted-foreground mb-4">
            Die Blog-Beiträge konnten nicht von den Nostr-Relays geladen werden.
            Bitte überprüfe deine Internetverbindung oder versuche es später erneut.
          </p>
          <div className="space-y-2">
            <Button onClick={() => window.location.reload()}>
              Seite neu laden
            </Button>
            <Button variant="outline" onClick={() => {
              // Clear any potential cache issues
              localStorage.clear();
              window.location.reload();
            }}>
              Cache leeren
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="hero-gradient text-white rounded-3xl p-8 md:p-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 md:w-48 md:h-48 bg-sunset-orange/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-40 h-40 md:w-56 md:h-56 bg-wave-foam/20 rounded-full blur-3xl" />

        <div className="relative z-10 max-w-4xl">
          <h1 className="heading-serif text-white mb-4">
            Unser Leben am Meer
          </h1>
          <p className="body-text text-white/90 mb-6 max-w-2xl">
            Perpetual Traveler – Abenteuer, Freiheit und die Rhythmen des Ozeans.
            Begleite Mojo und Leon auf ihrer Reise durch Europa im Wohnmobil.
          </p>

          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-3 py-2 rounded-full">
              <MapPin className="w-4 h-4" />
              <span className="text-sm">Unterwegs in Europa</span>
            </div>
            <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-3 py-2 rounded-full">
              <Calendar className="w-4 h-4" />
              <span className="text-sm">Seit 2020</span>
            </div>
            <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-3 py-2 rounded-full">
              <Waves className="w-4 h-4" />
              <span className="text-sm">{filteredPosts.length} Geschichten</span>
            </div>
          </div>
        </div>
      </section>

      {/* Authors Filter */}
      <section>
        <div className="flex items-center gap-4 mb-6">
          <h2 className="heading-sans text-2xl">Autoren</h2>
          <Sun className="w-6 h-6 text-sunset-orange" />
        </div>

        <div className="flex flex-wrap gap-4 mb-8">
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
              className="rounded-full items-center gap-2"
            >
              <Avatar className="h-6 w-6">
                <AvatarFallback className="bg-sand-beige text-ocean-blue text-xs">
                  {author.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              {author.name}
            </Button>
          ))}
        </div>
      </section>

      {/* Search Bar */}
      <section>
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Suche nach Geschichten..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 rounded-full"
          />
        </div>
      </section>

      {/* Blog Posts Grid */}
      <section>
        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <BlogCardSkeleton key={i} variant={i === 0 ? 'featured' : 'default'} />
            ))}
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="text-center py-12">
            <div className="max-w-md mx-auto">
              <Sun className="w-16 h-16 text-sunset-orange mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">
                {isLoading ? "Lade Geschichten..." : "Keine Geschichten gefunden"}
              </h3>
              <p className="text-muted-foreground">
                {searchTerm || selectedAuthor
                  ? "Versuche es mit einer anderen Suche oder wähle einen anderen Autor aus."
                  : isLoading
                    ? "Wir laden die neuesten Abenteuer vom Meer..."
                    : "Noch keine Geschichten von diesen Autoren gefunden. Stelle sicher, dass die Autoren aktiv auf Nostr posten!"
                }
              </p>
              {!isLoading && (
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => window.location.reload()}
                >
                  Erneut laden
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Featured Post */}
            {featuredPost && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Badge className="bg-sunset-orange text-white border-none">
                    Featured Story
                  </Badge>
                  <h2 className="text-sm text-muted-foreground">Unser neuestes Abenteuer</h2>
                </div>
                <BlogCard post={featuredPost} variant="featured" />
              </div>
            )}

            {/* Regular Posts */}
            {regularPosts.length > 0 && (
              <div>
                <h2 className="heading-sans text-2xl mb-6 flex items-center gap-2">
                  <Waves className="w-8 h-8 text-ocean-blue" />
                  Weitere Geschichten
                </h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {regularPosts.map((post) => (
                    <BlogCard key={post.id} post={post} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
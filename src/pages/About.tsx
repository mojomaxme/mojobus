import { useSeoMeta } from '@unhead/react';
import { AUTHORS } from '@/config/authors';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin, Globe, Heart, Coffee, Waves, Sun, Camera, Zap, Bitcoin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LoginArea } from '@/components/auth/LoginArea';
import { VanlifeNavigation } from '@/components/VanlifeNavigation';
import { VanlifeFooter } from '@/components/VanlifeFooter';

export function About() {
  useSeoMeta({
    title: 'About - Mojobus',
    description: 'Lerne Mojo und Leon kennen - zwei Perpetual Traveler auf Vanlife Abenteuer durch Europa.',
  });

  return (
    <div className="min-h-screen bg-background">
      <VanlifeNavigation />
      <main className="section-padding">
        <div className="content-max-width space-y-16">
      {/* Hero Section */}
      <section className="hero-gradient text-white rounded-3xl p-8 md:p-16 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-sunset-orange/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-56 h-56 bg-wave-foam/20 rounded-full blur-3xl" />

        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <h1 className="heading-serif text-4xl md:text-6xl mb-6">
            Über Mojobus
          </h1>
          <p className="body-text text-white/90 mb-8 max-w-3xl mx-auto">
            Wir sind Mojo und Leon – zwei Perpetual Traveler, die sich entschieden haben,
            das Leben jenseits des Hamsterrads zu entdecken. Unser Zuhaus ist ein Wohnmobil,
            unser Bürosicht ist der Ozean, und unsere tägliche Routine wird vom Rauschen der Wellen bestimmt.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
              <MapPin className="w-4 h-4" />
              <span>Europa unterwegs</span>
            </div>
            <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
              <Heart className="w-4 h-4" />
              <span>Ocean Lovers</span>
            </div>
            <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
              <Zap className="w-4 h-4" />
              <span>Bitcoin powered</span>
            </div>
          </div>
        </div>
      </section>

      {/* Mission Statement */}
      <section className="max-w-4xl mx-auto text-center space-y-6">
        <div className="flex items-center justify-center gap-3 mb-6">
          <Sun className="w-8 h-8 text-sunset-orange" />
          <h2 className="heading-sans text-3xl">Unsere Mission</h2>
          <Waves className="w-8 h-8 text-ocean-blue" />
        </div>

        <p className="body-text text-muted-foreground leading-relaxed">
          Wir teilen unsere Geschichten, um anderen zu zeigen, dass ein Leben jenseits der Konventionen möglich ist.
          Minimalismus, Selbstbestimmung und die Verbindung zur Natur sind die Werte, die uns antreiben.
          Jeder Tag ist ein neues Abenteuer, jeder Sonnenuntergang eine Erinnerung daran, wie schön die Einfachheit sein kann.
        </p>

        <div className="ocean-divider" />
      </section>

      {/* Authors Section */}
      <section className="space-y-12">
        <h2 className="heading-sans text-3xl text-center mb-12">Die Mojobus Crew</h2>

        <div className="grid gap-8 md:grid-cols-2">
          {AUTHORS.map((author, index) => (
            <Card key={author.npub} className="vanlife-card overflow-hidden">
              <div className={`h-32 bg-gradient-to-br ${
                index === 0
                  ? 'from-sunset-orange to-horizon-pink'
                  : 'from-ocean-blue to-wave-foam'
              } relative`}>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-white text-6xl font-serif opacity-20">
                    {author.name.charAt(0)}
                  </div>
                </div>
              </div>

              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16">
                    <AvatarFallback className="bg-sand-beige text-ocean-blue font-bold text-xl">
                      {author.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-xl font-semibold">{author.name}</h3>
                    <Badge variant="outline">{author.role}</Badge>
                  </div>
                </div>

                <p className="text-muted-foreground body-text leading-relaxed">
                  {author.bio}
                </p>

                <div className="flex flex-wrap gap-2">
                  {index === 0 ? (
                    <>
                      <Badge variant="secondary" className="bg-sand-beige text-ocean-blue border-none">
                        <Coffee className="w-3 h-3 mr-1" />
                        Coffee Lover
                      </Badge>
                      <Badge variant="secondary" className="bg-sand-beige text-ocean-blue border-none">
                        <Camera className="w-3 h-3 mr-1" />
                        Photographer
                      </Badge>
                    </>
                  ) : (
                    <>
                      <Badge variant="secondary" className="bg-sand-beige text-ocean-blue border-none">
                        <Globe className="w-3 h-3 mr-1" />
                        Digital Nomad
                      </Badge>
                      <Badge variant="secondary" className="bg-sand-beige text-ocean-blue border-none">
                        <Bitcoin className="w-3 h-3 mr-1" />
                        Bitcoin Enthusiast
                      </Badge>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Lifestyle Section */}
      <section className="space-y-8">
        <h2 className="heading-sans text-3xl text-center mb-12">Unser Vanlife Stil</h2>

        <div className="grid gap-6 md:grid-cols-3">
          <Card className="vanlife-card text-center p-6">
            <div className="text-4xl mb-4">🌊</div>
            <h3 className="font-semibold text-xl mb-2">Ocean View</h3>
            <p className="text-muted-foreground">
              Der beste Bürosicht ist ein Meerblick. Wir suchen immer die schönsten Plätze direkt am Wasser.
            </p>
          </Card>

          <Card className="vanlife-card text-center p-6">
            <div className="text-4xl mb-4">☀️</div>
            <h3 className="font-semibold text-xl mb-2">Solar Power</h3>
            <p className="text-muted-foreground">
              Mit Sonnenenergie autark unterwegs. Unser Solar-System versorgt uns mit allem, was wir brauchen.
            </p>
          </Card>

          <Card className="vanlife-card text-center p-6">
            <div className="text-4xl mb-4">🚐</div>
            <h3 className="font-semibold text-xl mb-2">Minimalismus</h3>
            <p className="text-muted-foreground">
              Weniger Besitz, mehr Freiheit. Alles, was wir wirklich brauchen, passt in unseren Van.
            </p>
          </Card>
        </div>
      </section>

      {/* Call to Action */}
      <section className="text-center space-y-6 max-w-2xl mx-auto">
        <h2 className="heading-sans text-2xl">Lass dich inspirieren</h2>
        <p className="body-text text-muted-foreground">
          Folge unseren Abenteuern auf Nostr, zapp uns für neue Inhalte oder werde selbst Teil der Community.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <LoginArea className="w-full sm:w-auto flex" />
          <Button
            variant="outline"
            className="rounded-full w-full sm:w-auto"
            onClick={() => window.location.href = '/'}
          >
            Unsere Geschichten lesen
          </Button>
        </div>
      </section>

      {/* Footer Stats */}
      <section className="text-center space-y-8">
        <div className="grid gap-8 md:grid-cols-4 max-w-4xl mx-auto">
          <div className="space-y-2">
            <div className="text-3xl font-bold text-ocean-blue">50+</div>
            <div className="text-sm text-muted-foreground">Besuchte Länder</div>
          </div>
          <div className="space-y-2">
            <div className="text-3xl font-bold text-sunset-orange">1000+</div>
            <div className="text-sm text-muted-foreground">Sonnenuntergänge</div>
          </div>
          <div className="space-y-2">
            <div className="text-3xl font-bold text-forest-green">365</div>
            <div className="text-sm text-muted-foreground">Tage im Jahr</div>
          </div>
          <div className="space-y-2">
            <div className="text-3xl font-bold text-bitcoin-orange">∞</div>
            <div className="text-sm text-muted-foreground">Freiheit</div>
          </div>
        </div>

        <div className="ocean-divider" />

        <p className="text-sm text-muted-foreground">
          Vibed with{' '}
          <a
            href="https://soapbox.pub/mkstack"
            target="_blank"
            rel="noopener noreferrer"
            className="text-ocean-blue hover:text-sunset-orange transition-colors"
          >
            MKStack
          </a>
        </p>
      </section>
        </div>
      </main>
      <VanlifeFooter />
    </div>
  );
}
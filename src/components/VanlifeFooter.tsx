import { Link } from 'react-router-dom';
import { 
  Waves, 
  Mail, 
  MapPin, 
  Sun, 
  Heart,
  Globe,
  Zap
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export function VanlifeFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gradient-to-b from-background to-sand-beige/30 dark:to-ocean-blue/10 border-t border-border">
      <div className="section-padding">
        <div className="content-max-width space-y-12">
          {/* Main Footer Content */}
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {/* Brand Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-2xl font-serif text-ocean-blue dark:text-wave-foam">
                <Waves className="w-8 h-8" />
                <span>Mojobus</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
                Perpetual Traveler auf der Suche nach Freiheit, Abenteuer und den perfekten Sonnenuntergängen am Meer.
              </p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary" className="bg-sand-beige text-ocean-blue border-none text-xs">
                  Vanlife
                </Badge>
                <Badge variant="secondary" className="bg-sand-beige text-ocean-blue border-none text-xs">
                  Ocean Lovers
                </Badge>
                <Badge variant="secondary" className="bg-sand-beige text-ocean-blue border-none text-xs">
                  Minimalismus
                </Badge>
              </div>
            </div>

            {/* Navigation */}
            <div className="space-y-4">
              <h3 className="font-semibold text-foreground flex items-center gap-2">
                <MapPin className="w-4 h-4 text-sunset-orange" />
                Entdecken
              </h3>
              <ul className="space-y-2">
                <li>
                  <Link 
                    to="/" 
                    className="text-sm text-muted-foreground hover:text-ocean-blue transition-colors"
                  >
                    Unsere Geschichten
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/about" 
                    className="text-sm text-muted-foreground hover:text-ocean-blue transition-colors"
                  >
                    Über uns
                  </Link>
                </li>
                <li>
                  <button className="text-sm text-muted-foreground hover:text-ocean-blue transition-colors">
                    Vanlife Tipps
                  </button>
                </li>
                <li>
                  <button className="text-sm text-muted-foreground hover:text-ocean-blue transition-colors">
                    Equipment Guide
                  </button>
                </li>
              </ul>
            </div>

            {/* Community */}
            <div className="space-y-4">
              <h3 className="font-semibold text-foreground flex items-center gap-2">
                <Heart className="w-4 h-4 text-sunset-orange" />
                Community
              </h3>
              <ul className="space-y-2">
                <li>
                  <button className="text-sm text-muted-foreground hover:text-ocean-blue transition-colors">
                    Auf Nostr folgen
                  </button>
                </li>
                <li>
                  <button className="text-sm text-muted-foreground hover:text-ocean-blue transition-colors">
                    Lightning Zaps
                  </button>
                </li>
                <li>
                  <button className="text-sm text-muted-foreground hover:text-ocean-blue transition-colors">
                    Vanlife Map
                  </button>
                </li>
                <li>
                  <button className="text-sm text-muted-foreground hover:text-ocean-blue transition-colors">
                    Discord Server
                  </button>
                </li>
              </ul>
            </div>

            {/* Contact & Tech */}
            <div className="space-y-4">
              <h3 className="font-semibold text-foreground flex items-center gap-2">
                <Zap className="w-4 h-4 text-sunset-orange" />
                Kontakt & Tech
              </h3>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Globe className="w-4 h-4" />
                  <span>Bitcoin Powered</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Sun className="w-4 h-4" />
                  <span>Solarbetrieben</span>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="rounded-full text-xs"
                  onClick={() => window.open('https://mojobus.org', '_blank')}
                >
                  mojobus.org
                </Button>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="ocean-divider" />

          {/* Bottom Footer */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-sm text-muted-foreground text-center md:text-left">
              © {currentYear} Mojobus. Built with{' '}
              <Heart className="w-3 h-3 inline text-sunset-orange mx-1" />
              {' '}and Vanlife Spirit.
            </div>

            <div className="flex items-center gap-4">
              <span className="text-xs text-muted-foreground">Powered by</span>
              <a 
                href="https://soapbox.pub/mkstack" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-xs text-ocean-blue hover:text-sunset-orange transition-colors font-medium"
              >
                MKStack
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
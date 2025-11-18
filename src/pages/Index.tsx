import { useSeoMeta } from '@unhead/react';
import { BlogFeed } from '@/components/BlogFeed';
import { VanlifeNavigation } from '@/components/VanlifeNavigation';
import { VanlifeFooter } from '@/components/VanlifeFooter';

const Index = () => {
  useSeoMeta({
    title: 'Mojobus - Unser Leben am Meer',
    description: 'Perpetual Traveler – Vanlife, Oceanview und die Freiheit des Lebens auf vier Rädern. Begleite Mojo und Leon auf ihren Abenteuern durch Europa.',
  });

  return (
    <div className="min-h-screen bg-background">
      <VanlifeNavigation />
      <main className="section-padding">
        <div className="content-max-width">
          <BlogFeed />
        </div>
      </main>
      <VanlifeFooter />
    </div>
  );
};

export default Index;

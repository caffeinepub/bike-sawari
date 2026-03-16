import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Bike as BikeIcon, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { Bike } from "../backend.d";
import { BikeCard } from "../components/BikeCard";
import { BookingModal } from "../components/BookingModal";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useAvailableBikes } from "../hooks/useQueries";

const SKELETON_KEYS = ["sk1", "sk2", "sk3", "sk4", "sk5", "sk6"];

export function HomePage() {
  const { data: bikes, isLoading } = useAvailableBikes();
  const { identity, login } = useInternetIdentity();
  const [selectedBike, setSelectedBike] = useState<Bike | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const handleBook = (bike: Bike) => {
    if (!identity) {
      login();
      return;
    }
    setSelectedBike(bike);
    setModalOpen(true);
  };

  return (
    <main>
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="relative h-[340px] md:h-[400px]">
          <img
            src="/assets/generated/bike-hero.dim_1200x400.jpg"
            alt="Bike Sawari Hero"
            className="w-full h-full object-cover"
            loading="eager"
          />
          <div className="absolute inset-0 hero-pattern bg-foreground/40" />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 bg-primary/90 text-primary-foreground px-4 py-1.5 rounded-full text-sm font-semibold mb-4">
                <Sparkles className="w-4 h-4" />
                किफायती · मज़ेदार · तेज़
              </div>
              <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-white drop-shadow-lg leading-tight">
                🚴 Bike Sawari
              </h1>
              <p className="mt-3 text-lg md:text-xl text-white/90 drop-shadow font-medium max-w-2xl">
                अपनी मनपसंद बाइक चुनें और सवारी करें!
              </p>
              <p className="text-white/75 text-sm mt-1">
                Choose your favorite bike and ride!
              </p>
            </motion.div>

            {!identity && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="mt-6"
              >
                <Button
                  size="lg"
                  onClick={login}
                  data-ocid="hero.primary_button"
                  className="bg-primary hover:bg-primary/90 shadow-warm font-semibold px-8 gap-2 text-base"
                >
                  <BikeIcon className="w-5 h-5" />
                  शुरू करें / Get Started
                </Button>
              </motion.div>
            )}
          </div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg
            viewBox="0 0 1440 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full"
            aria-hidden="true"
            role="presentation"
          >
            <path
              d="M0 40L60 33C120 27 240 13 360 10C480 7 600 13 720 17C840 20 960 20 1080 17C1200 13 1320 7 1380 3L1440 0V40H1380C1320 40 1200 40 1080 40C960 40 840 40 720 40C600 40 480 40 360 40C240 40 120 40 60 40H0Z"
              fill="oklch(0.97 0.015 85)"
            />
          </svg>
        </div>
      </section>

      {/* Stats bar */}
      <section className="container mx-auto px-4 -mt-2 mb-10">
        <div className="grid grid-cols-3 gap-4 max-w-xl mx-auto">
          {[
            { label: "बाइक्स / Bikes", value: "50+" },
            { label: "शहर / Cities", value: "12" },
            { label: "सवारियाँ / Rides", value: "10K+" },
          ].map((stat) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center p-3 rounded-xl bg-card border border-border shadow-card"
            >
              <div className="font-display text-2xl font-bold text-primary">
                {stat.value}
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Bikes Grid */}
      <section
        className="container mx-auto px-4 pb-16"
        data-ocid="bikes.section"
      >
        <div className="mb-6">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground">
            उपलब्ध बाइक्स
          </h2>
          <p className="text-muted-foreground mt-1">
            Available Bikes — Choose your ride
          </p>
        </div>

        {isLoading ? (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
            data-ocid="bikes.loading_state"
          >
            {SKELETON_KEYS.map((k) => (
              <div key={k} className="space-y-3">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-20" />
                <Skeleton className="h-10" />
              </div>
            ))}
          </div>
        ) : !bikes || bikes.length === 0 ? (
          <div
            data-ocid="bikes.empty_state"
            className="text-center py-16 rounded-2xl bg-muted/50 border border-dashed border-border"
          >
            <div className="text-5xl mb-4">🚲</div>
            <h3 className="font-display text-xl font-semibold">
              कोई बाइक उपलब्ध नहीं
            </h3>
            <p className="text-muted-foreground mt-1">
              No bikes available right now
            </p>
          </div>
        ) : (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
            data-ocid="bikes.list"
          >
            {bikes.map((bike, i) => (
              <div key={String(bike.id)} data-ocid={`bikes.item.${i + 1}`}>
                <BikeCard bike={bike} index={i} onBook={handleBook} />
              </div>
            ))}
          </div>
        )}
      </section>

      <BookingModal
        bike={selectedBike}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </main>
  );
}

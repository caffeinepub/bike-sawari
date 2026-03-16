import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Building2, IndianRupee, Mountain, Zap } from "lucide-react";
import { motion } from "motion/react";
import type { Bike } from "../backend.d";

interface BikeCardProps {
  bike: Bike;
  index: number;
  onBook: (bike: Bike) => void;
}

const typeIcon = {
  City: <Building2 className="w-3.5 h-3.5" />,
  Mountain: <Mountain className="w-3.5 h-3.5" />,
  Electric: <Zap className="w-3.5 h-3.5" />,
};

const typeColor: Record<string, string> = {
  City: "bg-blue-100 text-blue-700 border-blue-200",
  Mountain: "bg-green-100 text-green-700 border-green-200",
  Electric: "bg-yellow-100 text-yellow-700 border-yellow-200",
};

export function BikeCard({ bike, index, onBook }: BikeCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4, ease: "easeOut" }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
    >
      <Card className="bike-card-accent h-full flex flex-col shadow-card hover:shadow-warm transition-shadow border-border overflow-hidden">
        {/* Colorful type stripe at top */}
        <div
          className={`h-1.5 w-full ${
            bike.bikeType === "Electric"
              ? "bg-gradient-to-r from-yellow-400 to-orange-400"
              : bike.bikeType === "Mountain"
                ? "bg-gradient-to-r from-green-500 to-emerald-400"
                : "bg-gradient-to-r from-primary to-accent"
          }`}
        />

        <CardContent className="flex-1 p-5">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div>
              <h3 className="font-display text-lg font-bold text-foreground leading-tight">
                {bike.name}
              </h3>
              <div
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border mt-1.5 ${
                  typeColor[bike.bikeType] ??
                  "bg-muted text-muted-foreground border-border"
                }`}
              >
                {typeIcon[bike.bikeType as keyof typeof typeIcon]}
                {bike.bikeType}
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-0.5 text-primary font-display font-bold text-xl">
                <IndianRupee className="w-4 h-4" />
                {Number(bike.pricePerHour).toLocaleString("en-IN")}
              </div>
              <div className="text-xs text-muted-foreground">प्रति घंटा / hr</div>
            </div>
          </div>

          <p className="text-sm text-muted-foreground line-clamp-3">
            {bike.description}
          </p>
        </CardContent>

        <CardFooter className="px-5 pb-5 pt-0">
          {bike.available ? (
            <Button
              className="w-full bg-primary hover:bg-primary/90 font-semibold gap-2"
              onClick={() => onBook(bike)}
              data-ocid="bike.primary_button"
            >
              🚴 अभी बुक करें / Book Now
            </Button>
          ) : (
            <Button
              className="w-full"
              variant="outline"
              disabled
              data-ocid="bike.secondary_button"
            >
              उपलब्ध नहीं / Not Available
            </Button>
          )}
        </CardFooter>
      </Card>
    </motion.div>
  );
}

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, PlusCircle } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { BookingStatus } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAddBike,
  useAllBookings,
  useAvailableBikes,
  useIsAdmin,
  useUpdateBikeAvailability,
} from "../hooks/useQueries";

const statusLabels: Record<string, string> = {
  [BookingStatus.pending]: "Pending",
  [BookingStatus.active]: "Active",
  [BookingStatus.completed]: "Completed",
  [BookingStatus.cancelled]: "Cancelled",
};

const statusClass: Record<string, string> = {
  [BookingStatus.pending]: "status-pending",
  [BookingStatus.active]: "status-active",
  [BookingStatus.completed]: "status-completed",
  [BookingStatus.cancelled]: "status-cancelled",
};

export function AdminPage() {
  const { identity, login } = useInternetIdentity();
  const { data: isAdmin, isLoading: adminLoading } = useIsAdmin();
  const { data: bikes, isLoading: bikesLoading } = useAvailableBikes();
  const { data: allBookings, isLoading: bookingsLoading } = useAllBookings();
  const addBike = useAddBike();
  const updateAvailability = useUpdateBikeAvailability();

  const [name, setName] = useState("");
  const [bikeType, setBikeType] = useState("City");
  const [pricePerHour, setPricePerHour] = useState("");
  const [description, setDescription] = useState("");

  if (!identity) {
    return (
      <main className="container mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4">🔐</div>
        <h2 className="font-display text-2xl font-bold mb-2">Login Required</h2>
        <Button
          onClick={login}
          data-ocid="admin.primary_button"
          className="bg-primary hover:bg-primary/90"
        >
          लॉगिन करें / Login
        </Button>
      </main>
    );
  }

  if (adminLoading) {
    return (
      <main
        className="container mx-auto px-4 py-16"
        data-ocid="admin.loading_state"
      >
        <Skeleton className="h-12 w-64 mb-8" />
        <Skeleton className="h-64 rounded-xl" />
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="container mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4">🚫</div>
        <h2 className="font-display text-2xl font-bold mb-2">Access Denied</h2>
        <p className="text-muted-foreground">
          आपके पास admin अधिकार नहीं हैं / You do not have admin privileges
        </p>
      </main>
    );
  }

  const handleAddBike = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !pricePerHour) return;
    await addBike.mutateAsync({
      name,
      bikeType,
      pricePerHour: BigInt(Number.parseInt(pricePerHour, 10)),
      description,
    });
    setName("");
    setPricePerHour("");
    setDescription("");
  };

  return (
    <main className="container mx-auto px-4 py-8 space-y-10">
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="font-display text-3xl font-bold mb-1">Admin Panel</h1>
        <p className="text-muted-foreground">
          प्रशासन पैनल — Manage bikes and bookings
        </p>
      </motion.div>

      {/* Add Bike Form */}
      <Card className="shadow-card" data-ocid="admin.panel">
        <CardHeader>
          <CardTitle className="font-display text-xl flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-primary" />
            नई बाइक जोड़ें / Add New Bike
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleAddBike}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div className="space-y-1.5">
              <Label htmlFor="bikeName">नाम / Name</Label>
              <Input
                id="bikeName"
                data-ocid="admin.input"
                placeholder="e.g. Royal Enfield Meteor"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label>प्रकार / Type</Label>
              <Select value={bikeType} onValueChange={setBikeType}>
                <SelectTrigger data-ocid="admin.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="City">City</SelectItem>
                  <SelectItem value="Mountain">Mountain</SelectItem>
                  <SelectItem value="Electric">Electric</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="price">किराया / Price per Hour (₹)</Label>
              <Input
                id="price"
                data-ocid="admin.input"
                type="number"
                placeholder="e.g. 150"
                value={pricePerHour}
                onChange={(e) => setPricePerHour(e.target.value)}
                min="1"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="desc">विवरण / Description</Label>
              <Textarea
                id="desc"
                data-ocid="admin.textarea"
                placeholder="Bike description..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
              />
            </div>

            <div className="md:col-span-2">
              <Button
                type="submit"
                disabled={addBike.isPending}
                data-ocid="admin.submit_button"
                className="bg-primary hover:bg-primary/90"
              >
                {addBike.isPending && (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                )}
                बाइक जोड़ें / Add Bike
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Bikes Availability Table */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="font-display text-xl">
            बाइक उपलब्धता / Bike Availability
          </CardTitle>
        </CardHeader>
        <CardContent>
          {bikesLoading ? (
            <Skeleton
              className="h-40 rounded-lg"
              data-ocid="admin.loading_state"
            />
          ) : (
            <div
              className="rounded-xl border border-border overflow-hidden"
              data-ocid="admin.table"
            >
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead>नाम / Name</TableHead>
                    <TableHead>प्रकार / Type</TableHead>
                    <TableHead>किराया / Price</TableHead>
                    <TableHead>उपलब्ध / Available</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bikes && bikes.length > 0 ? (
                    bikes.map((bike, i) => (
                      <TableRow
                        key={String(bike.id)}
                        data-ocid={`admin.row.${i + 1}`}
                      >
                        <TableCell className="font-medium">
                          {bike.name}
                        </TableCell>
                        <TableCell>{bike.bikeType}</TableCell>
                        <TableCell>
                          ₹{Number(bike.pricePerHour).toLocaleString("en-IN")}
                          /hr
                        </TableCell>
                        <TableCell>
                          <Switch
                            data-ocid={`admin.switch.${i + 1}`}
                            checked={bike.available}
                            onCheckedChange={(checked) =>
                              updateAvailability.mutate({
                                bikeId: bike.id,
                                available: checked,
                              })
                            }
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="text-center text-muted-foreground py-8"
                        data-ocid="admin.empty_state"
                      >
                        कोई बाइक नहीं / No bikes added yet
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* All Bookings Table */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="font-display text-xl">
            सभी बुकिंग / All Bookings
          </CardTitle>
        </CardHeader>
        <CardContent>
          {bookingsLoading ? (
            <Skeleton
              className="h-40 rounded-lg"
              data-ocid="admin.loading_state"
            />
          ) : (
            <div
              className="rounded-xl border border-border overflow-hidden"
              data-ocid="admin.table"
            >
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead>ID</TableHead>
                    <TableHead>स्थान / Location</TableHead>
                    <TableHead>तारीख / Date</TableHead>
                    <TableHead>अवधि / Duration</TableHead>
                    <TableHead>लागत / Cost</TableHead>
                    <TableHead>स्थिति / Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allBookings && allBookings.length > 0 ? (
                    allBookings.map((booking, i) => (
                      <TableRow
                        key={String(booking.id)}
                        data-ocid={`admin.row.${i + 1}`}
                      >
                        <TableCell className="font-mono text-sm">
                          #{String(booking.id)}
                        </TableCell>
                        <TableCell className="max-w-[140px] truncate">
                          {booking.pickupLocation}
                        </TableCell>
                        <TableCell>{booking.bookingDate}</TableCell>
                        <TableCell>{String(booking.durationHours)}h</TableCell>
                        <TableCell>
                          ₹{Number(booking.totalCost).toLocaleString("en-IN")}
                        </TableCell>
                        <TableCell>
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${
                              statusClass[booking.status] ?? "status-completed"
                            }`}
                          >
                            {statusLabels[booking.status] ?? booking.status}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="text-center text-muted-foreground py-8"
                        data-ocid="admin.empty_state"
                      >
                        कोई बुकिंग नहीं / No bookings yet
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}

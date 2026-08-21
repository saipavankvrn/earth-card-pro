import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { User, Mail, Phone, MapPin, Sprout, Loader2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PageHeader } from "@/components/soil/PageHeader";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { farmerApi } from "@/lib/api";

export const Route = createFileRoute("/farmer/profile")({
  component: FarmerProfile,
});

const profileSchema = z.object({
  full_name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  phone: z.string().min(10, { message: "Phone number must be at least 10 characters." }),
  village: z.string().min(2, { message: "Village name is required." }),
  district: z.string().min(2, { message: "District name is required." }),
  state: z.string().min(2, { message: "State name is required." }),
  total_land_acres: z.number().positive({ message: "Land area must be a positive number." }),
  primary_crops: z.string().min(2, { message: "Primary crop name is required." }),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

function getInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

function FarmerProfile() {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileData, setProfileData] = useState<{
    phone: string;
    farmer_profile: { village: string; district: string; state: string; total_land_acres: number; primary_crops: string[] };
  } | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
  });

  useEffect(() => {
    farmerApi
      .profile()
      .then((data) => {
        setProfileData({ phone: data.phone ?? "", farmer_profile: data.farmer_profile });
        reset({
          full_name: data.full_name,
          phone: data.phone ?? "",
          village: data.farmer_profile?.village ?? "",
          district: data.farmer_profile?.district ?? "",
          state: data.farmer_profile?.state ?? "",
          total_land_acres: data.farmer_profile?.total_land_acres ?? 0,
          primary_crops: data.farmer_profile?.primary_crops?.join(", ") ?? "",
        });
      })
      .catch((e) => toast.error(e.message))
      .finally(() => setProfileLoading(false));
  }, [reset]);

  const onSubmit = async (data: ProfileFormValues) => {
    setIsLoading(true);
    try {
      await farmerApi.updateProfile({
        full_name: data.full_name,
        phone: data.phone,
        village: data.village,
        district: data.district,
        state: data.state,
        total_land_acres: data.total_land_acres,
        primary_crops: data.primary_crops.split(",").map((s) => s.trim()),
      });
      toast.success("Profile saved successfully.");
      setIsEditing(false);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to save profile.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    reset();
    setIsEditing(false);
  };

  if (profileLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  const fp = profileData?.farmer_profile;

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Profile"
        description="View and update your farmer details and holding configurations."
      />

      <div className="grid gap-6 md:grid-cols-12">
        {/* Left Column: Quick Summary */}
        <div className="md:col-span-4">
          <Card className="text-center p-6">
            <CardHeader className="pt-2">
              <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-accent text-accent-foreground text-3xl font-extrabold text-primary">
                {user ? getInitials(user.full_name) : "??"}
              </div>
              <CardTitle className="mt-4 text-xl">{user?.full_name}</CardTitle>
              <CardDescription className="capitalize">{user?.role} Account</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3.5 text-sm">
              {fp && (
                <>
                  <div className="flex items-center justify-center gap-2 text-muted-foreground">
                    <MapPin className="size-4 shrink-0" />
                    <span>
                      {fp.village}, {fp.district}
                    </span>
                  </div>
                  <div className="flex items-center justify-center gap-2 text-muted-foreground">
                    <Sprout className="size-4 shrink-0" />
                    <span>Primary crop: {fp.primary_crops?.join(", ")}</span>
                  </div>
                </>
              )}
              {profileData?.phone && (
                <div className="flex items-center justify-center gap-2 text-muted-foreground">
                  <Phone className="size-4 shrink-0" />
                  <span>{profileData.phone}</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Editable details Form */}
        <div className="md:col-span-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg">Account Details</CardTitle>
                <CardDescription>Configure your primary farming profile settings.</CardDescription>
              </div>
              {!isEditing && (
                <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                  Edit Profile
                </Button>
              )}
            </CardHeader>
            <form onSubmit={handleSubmit(onSubmit)}>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="full_name">Full Name</Label>
                    <Input
                      id="full_name"
                      disabled={!isEditing}
                      {...register("full_name")}
                      className={errors.full_name ? "border-destructive" : ""}
                    />
                    {errors.full_name && (
                      <p className="text-xs font-semibold text-destructive">{errors.full_name.message}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      disabled={!isEditing}
                      {...register("phone")}
                      className={errors.phone ? "border-destructive" : ""}
                    />
                    {errors.phone && (
                      <p className="text-xs font-semibold text-destructive">{errors.phone.message}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="total_land_acres">Land Area (Acres)</Label>
                    <Input
                      id="total_land_acres"
                      type="number"
                      step="0.1"
                      disabled={!isEditing}
                      {...register("total_land_acres", { valueAsNumber: true })}
                      className={errors.total_land_acres ? "border-destructive" : ""}
                    />
                    {errors.total_land_acres && (
                      <p className="text-xs font-semibold text-destructive">{errors.total_land_acres.message}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="primary_crops">Primary Crops (comma-separated)</Label>
                    <Input
                      id="primary_crops"
                      disabled={!isEditing}
                      {...register("primary_crops")}
                      className={errors.primary_crops ? "border-destructive" : ""}
                    />
                    {errors.primary_crops && (
                      <p className="text-xs font-semibold text-destructive">{errors.primary_crops.message}</p>
                    )}
                  </div>
                </div>

                <div className="border-t border-border/60 my-4 pt-4">
                  <h3 className="font-semibold text-sm mb-3">Farm Location</h3>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="village">Village</Label>
                      <Input id="village" disabled={!isEditing} {...register("village")} />
                      {errors.village && (
                        <p className="text-xs font-semibold text-destructive">{errors.village.message}</p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="district">District</Label>
                      <Input id="district" disabled={!isEditing} {...register("district")} />
                      {errors.district && (
                        <p className="text-xs font-semibold text-destructive">{errors.district.message}</p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="state">State</Label>
                      <Input id="state" disabled={!isEditing} {...register("state")} />
                      {errors.state && (
                        <p className="text-xs font-semibold text-destructive">{errors.state.message}</p>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
              {isEditing && (
                <CardFooter className="flex justify-end gap-2 border-t border-border/40 pt-4">
                  <Button type="button" variant="ghost" onClick={handleCancel}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? (
                      <Loader2 className="mr-1.5 size-4 animate-spin" />
                    ) : (
                      <Check className="mr-1.5 size-4" />
                    )}
                    Save Changes
                  </Button>
                </CardFooter>
              )}
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { User, Mail, Phone, MapPin, Sprout, ShieldAlert, Check } from "lucide-react";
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
import { farmer } from "@/lib/mock-data";
import { useState } from "react";

export const Route = createFileRoute("/farmer/profile")({
  component: FarmerProfile,
});

const profileSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  phone: z.string().min(10, { message: "Phone number must be at least 10 characters." }),
  village: z.string().min(2, { message: "Village name is required." }),
  district: z.string().min(2, { message: "District name is required." }),
  state: z.string().min(2, { message: "State name is required." }),
  landArea: z.number().positive({ message: "Land area must be a positive number." }),
  primaryCrop: z.string().min(2, { message: "Primary crop name is required." }),
  soilType: z.string().min(2, { message: "Soil type description is required." }),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

function FarmerProfile() {
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: farmer.name,
      email: farmer.email,
      phone: farmer.phone,
      village: farmer.village,
      district: farmer.district,
      state: farmer.state,
      landArea: farmer.landArea,
      primaryCrop: farmer.primaryCrop,
      soilType: farmer.soilType,
    },
  });

  const onSubmit = (data: ProfileFormValues) => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setIsEditing(false);
      // Simulate saving changes by updating the local mock object values
      farmer.name = data.name;
      farmer.email = data.email;
      farmer.phone = data.phone;
      farmer.village = data.village;
      farmer.district = data.district;
      farmer.state = data.state;
      farmer.landArea = data.landArea;
      farmer.primaryCrop = data.primaryCrop;
      farmer.soilType = data.soilType;

      toast.success("Profile saved successfully.");
    }, 800);
  };

  const handleCancel = () => {
    reset();
    setIsEditing(false);
  };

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
                {farmer.avatarInitials || "RK"}
              </div>
              <CardTitle className="mt-4 text-xl">{farmer.name}</CardTitle>
              <CardDescription>Member since {farmer.memberSince}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3.5 text-sm">
              <div className="flex items-center justify-center gap-2 text-muted-foreground">
                <MapPin className="size-4 shrink-0" />
                <span>
                  {farmer.village}, {farmer.district}
                </span>
              </div>
              <div className="flex items-center justify-center gap-2 text-muted-foreground">
                <Sprout className="size-4 shrink-0" />
                <span>Primary crop: {farmer.primaryCrop}</span>
              </div>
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
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      disabled={!isEditing}
                      {...register("name")}
                      className={
                        errors.name ? "border-destructive focus-visible:ring-destructive" : ""
                      }
                    />
                    {errors.name && (
                      <p className="text-xs font-semibold text-destructive">
                        {errors.name.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      disabled={!isEditing}
                      {...register("email")}
                      className={
                        errors.email ? "border-destructive focus-visible:ring-destructive" : ""
                      }
                    />
                    {errors.email && (
                      <p className="text-xs font-semibold text-destructive">
                        {errors.email.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      disabled={!isEditing}
                      {...register("phone")}
                      className={
                        errors.phone ? "border-destructive focus-visible:ring-destructive" : ""
                      }
                    />
                    {errors.phone && (
                      <p className="text-xs font-semibold text-destructive">
                        {errors.phone.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="landArea">Land Area (Acres)</Label>
                    <Input
                      id="landArea"
                      type="number"
                      step="0.1"
                      disabled={!isEditing}
                      {...register("landArea", { valueAsNumber: true })}
                      className={
                        errors.landArea ? "border-destructive focus-visible:ring-destructive" : ""
                      }
                    />
                    {errors.landArea && (
                      <p className="text-xs font-semibold text-destructive">
                        {errors.landArea.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="border-t border-border/60 my-4 pt-4">
                  <h3 className="font-semibold text-sm mb-3">Farm Location</h3>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="village">Village</Label>
                      <Input
                        id="village"
                        disabled={!isEditing}
                        {...register("village")}
                        className={
                          errors.village ? "border-destructive focus-visible:ring-destructive" : ""
                        }
                      />
                      {errors.village && (
                        <p className="text-xs font-semibold text-destructive">
                          {errors.village.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="district">District</Label>
                      <Input
                        id="district"
                        disabled={!isEditing}
                        {...register("district")}
                        className={
                          errors.district ? "border-destructive focus-visible:ring-destructive" : ""
                        }
                      />
                      {errors.district && (
                        <p className="text-xs font-semibold text-destructive">
                          {errors.district.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="state">State</Label>
                      <Input
                        id="state"
                        disabled={!isEditing}
                        {...register("state")}
                        className={
                          errors.state ? "border-destructive focus-visible:ring-destructive" : ""
                        }
                      />
                      {errors.state && (
                        <p className="text-xs font-semibold text-destructive">
                          {errors.state.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="border-t border-border/60 my-4 pt-4">
                  <h3 className="font-semibold text-sm mb-3">Agricultural Configuration</h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="primaryCrop">Primary Crop</Label>
                      <Input
                        id="primaryCrop"
                        disabled={!isEditing}
                        {...register("primaryCrop")}
                        className={
                          errors.primaryCrop
                            ? "border-destructive focus-visible:ring-destructive"
                            : ""
                        }
                      />
                      {errors.primaryCrop && (
                        <p className="text-xs font-semibold text-destructive">
                          {errors.primaryCrop.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="soilType">Primary Soil Type</Label>
                      <Input
                        id="soilType"
                        disabled={!isEditing}
                        {...register("soilType")}
                        className={
                          errors.soilType ? "border-destructive focus-visible:ring-destructive" : ""
                        }
                      />
                      {errors.soilType && (
                        <p className="text-xs font-semibold text-destructive">
                          {errors.soilType.message}
                        </p>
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
                    {isLoading ? "Saving..." : "Save Changes"}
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

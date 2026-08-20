import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Sprout, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import { useState } from "react";

export const Route = createFileRoute("/login")({
  component: Login,
});

const loginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
  role: z.enum(["farmer", "lab", "admin"], {
    required_error: "Please select a user role.",
  }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function Login() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      role: "farmer",
    },
  });

  const onSubmit = (data: LoginFormValues) => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      toast.success(`Logged in as ${data.role}`);
      if (data.role === "farmer") {
        navigate({ to: "/farmer/dashboard" });
      } else if (data.role === "lab") {
        navigate({ to: "/lab/dashboard" });
      } else if (data.role === "admin") {
        navigate({ to: "/admin/dashboard" });
      }
    }, 1000);
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center bg-background px-4 py-12 sm:px-6"
      style={{ backgroundColor: "#fcfbf8" }}
    >
      <Card className="w-full max-w-md shadow-md border-border">
        <CardHeader className="space-y-2 text-center">
          <div className="flex justify-center">
            <Link to="/" className="flex items-center gap-2">
              <span className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Sprout className="size-5.5" />
              </span>
              <span className="text-xl font-bold tracking-tight">SoilSmart</span>
            </Link>
          </div>
          <CardTitle className="text-2xl font-bold">Sign In</CardTitle>
          <CardDescription>Choose your role and sign in to access your workspace.</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                placeholder="ravi.kumar@example.com"
                {...register("email")}
                className={errors.email ? "border-destructive focus-visible:ring-destructive" : ""}
              />
              {errors.email && (
                <p className="text-xs font-semibold text-destructive">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <a href="#" className="text-xs font-medium text-primary hover:underline">
                  Forgot password?
                </a>
              </div>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                {...register("password")}
                className={
                  errors.password ? "border-destructive focus-visible:ring-destructive" : ""
                }
              />
              {errors.password && (
                <p className="text-xs font-semibold text-destructive">{errors.password.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="role">Workspace Role</Label>
              <Select
                defaultValue="farmer"
                onValueChange={(val: "farmer" | "lab" | "admin") =>
                  setValue("role", val, { shouldValidate: true })
                }
              >
                <SelectTrigger id="role">
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="farmer">Farmer Workspace</SelectItem>
                  <SelectItem value="lab">Laboratory Workspace</SelectItem>
                  <SelectItem value="admin">Administrator Panel</SelectItem>
                </SelectContent>
              </Select>
              {errors.role && (
                <p className="text-xs font-semibold text-destructive">{errors.role.message}</p>
              )}
            </div>

            <div className="flex items-center space-x-2 pt-1">
              <input
                type="checkbox"
                id="remember"
                className="size-4 rounded-sm border-input text-primary focus:ring-primary"
              />
              <Label
                htmlFor="remember"
                className="text-sm font-normal text-muted-foreground select-none cursor-pointer"
              >
                Remember my workspace selection
              </Label>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Accessing Workspace...
                </>
              ) : (
                "Sign In"
              )}
            </Button>
            <div className="text-center text-sm text-muted-foreground">
              Don't have an account?{" "}
              <Link to="/register" className="font-semibold text-primary hover:underline">
                Register here
              </Link>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

import { ConvexClientProvider } from "@/app/ConvexClientProvider";
import { AcceptInviteDialog } from "@/app/t/AcceptInviteDialog";
import { HelpButton } from "@/app/t/HelpButton";
import { Notifications } from "@/app/t/Notifications";
import { TeamMenu } from "@/app/t/TeamMenu";
import { ProfileButton } from "@/app/t/[teamSlug]/ProfileButton";
import { BrandedHeader } from "@/app/t/[teamSlug]/BrandedHeader";
import { TeamSwitcher } from "@/app/t/TeamSwitcher";
import { Toaster } from "@/components/ui/toaster";
import { Suspense } from "react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense>
      <ConvexClientProvider>
        <BrandedHeader>
          <div className="flex justify-between items-center">
            <TeamSwitcher />
            <div className="flex items-center gap-4">
              <HelpButton />
              <Notifications />
              <ProfileButton />
            </div>
          </div>
          <TeamMenu />
        </BrandedHeader>
        {children}
        <AcceptInviteDialog />
        <Toaster />
      </ConvexClientProvider>
    </Suspense>
  );
}

"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { QuestionMarkCircledIcon } from "@radix-ui/react-icons";

export function HelpButton() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Help">
          <QuestionMarkCircledIcon className="h-5 w-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Help</DialogTitle>
          <DialogDescription>
            A quick guide to what you can do here.
          </DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="members" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="members">For members</TabsTrigger>
            <TabsTrigger value="admins">For admins</TabsTrigger>
          </TabsList>
          <TabsContent value="members">
            <div className="max-h-[60vh] overflow-y-auto pr-1">
              <Accordion type="single" collapsible defaultValue="templates">
                <AccordionItem value="templates">
                  <AccordionTrigger>Templates</AccordionTrigger>
                  <AccordionContent>
                    Browse the artwork templates your organisation has
                    approved. Each one shows its Shopify product/variant and
                    price, and a PDF link if layered artwork is available.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="order">
                  <AccordionTrigger>Placing an order</AccordionTrigger>
                  <AccordionContent>
                    On the Order page, pick a quantity, a shipping location
                    (a cost centre, or your billing address), and a contact
                    phone number, then submit. An admin can see every order
                    under Settings → Orders, and it&apos;s synced to Shopify
                    once a product is linked.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="assets">
                  <AccordionTrigger>Brand Assets</AccordionTrigger>
                  <AccordionContent>
                    The Assets tab shows the physical inventory your
                    organisation owns (e.g. flags, banners), grouped by
                    product and by tag. Use the search box and tags to filter,
                    then click <span className="font-medium">Book</span> on an
                    asset to allocate some of it to a project.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="booking">
                  <AccordionTrigger>Booking to a project</AccordionTrigger>
                  <AccordionContent>
                    Choose the assets and quantities you need, then either
                    pick an existing project or create a new one with a name,
                    date range, location, and contact details. If the
                    quantity you want isn&apos;t available for those dates
                    (because someone else already booked it), you&apos;ll get
                    an error instead of double-booking it.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="projects">
                  <AccordionTrigger>Projects</AccordionTrigger>
                  <AccordionContent>
                    The Projects tab (your team&apos;s home page) lists every
                    event/job with its dates, location, and the assets booked
                    to it. You can remove a booking you no longer need from
                    there.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </TabsContent>
          <TabsContent value="admins">
            <div className="max-h-[60vh] overflow-y-auto pr-1">
              <Accordion type="single" collapsible defaultValue="approvals">
                <AccordionItem value="approvals">
                  <AccordionTrigger>Approving brand assets</AccordionTrigger>
                  <AccordionContent>
                    Every order placed through the portal automatically
                    creates a pending Brand Asset request. Go to Settings →
                    Brand Assets to approve or reject it — approving merges
                    the quantity into existing inventory for that product, or
                    creates a new asset if there isn&apos;t one yet.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="manage-assets">
                  <AccordionTrigger>Managing brand assets</AccordionTrigger>
                  <AccordionContent>
                    From the Assets page you can also add inventory manually
                    (with a photo, an optional linked template, and tags),
                    create new tags to group assets by event type (e.g.
                    &quot;School Sports&quot;, &quot;Conference&quot;), and
                    delete assets that aren&apos;t currently booked.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="templates">
                  <AccordionTrigger>Templates</AccordionTrigger>
                  <AccordionContent>
                    Upload new templates with a thumbnail, optional layered
                    PDF, and a linked Shopify product/variant. Organise them
                    into folders by dragging a template card onto a folder
                    chip, and control which members can order each template.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="orders">
                  <AccordionTrigger>Orders</AccordionTrigger>
                  <AccordionContent>
                    Settings → Orders lists every order placed by the team,
                    including its Shopify sync status.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="team-settings">
                  <AccordionTrigger>Team settings</AccordionTrigger>
                  <AccordionContent>
                    Under Settings you can also manage members and roles,
                    the billing address, shipping cost centres, and the logo
                    and brand colour shown in the header.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

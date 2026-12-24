import { Container } from "@/shared/layout/container";
import { ActionLink } from "@/shared/ui/action-link";
import { SectionHeading } from "@/shared/ui/section-heading";

export default function LocaleNotFound() {
  return (
    <Container as="main" className="flex min-h-screen flex-col justify-center py-20">
      <SectionHeading
        as="h1"
        eyebrow="404"
        title="Page not found"
        description="The requested route or locale does not exist."
      />
      <div className="mt-8">
        <ActionLink href="/en" variant="inline">
          Back to English home
        </ActionLink>
      </div>
    </Container>
  );
}

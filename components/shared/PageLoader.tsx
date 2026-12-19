import { Container } from "@/components/shared/Container";

// পেজ লোড হওয়ার সময় দেখানোর স্পিনার
export function PageLoader() {
  return (
    <Container className="flex min-h-[40vh] items-center justify-center py-16">
      <div className="flex items-center gap-3 text-muted-foreground">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        <span className="text-sm font-medium">Loading...</span>
      </div>
    </Container>
  );
}

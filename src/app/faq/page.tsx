import { getPublicFaqs } from "@/features/faq/queries/public-faq.queries";
import { FaqSetting } from "@/features/faq/models/faq.model";
import { FaqPageView } from "@/features/faq/components/faq-page-view";
import { connectToDatabase } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export default async function FAQPage() {
  await connectToDatabase();

  const [faqs, setting] = await Promise.all([
    getPublicFaqs(),
    FaqSetting.findOne({ key: "default" }).lean(),
  ]);

  return (
    <FaqPageView
      faqs={faqs}
      itemsPerPage={setting?.itemsPerPage ?? 5}
    />
  );
}
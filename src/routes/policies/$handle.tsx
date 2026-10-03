import { createFileRoute, notFound } from '@tanstack/react-router';
import { shopPoliciesQueryOptions } from '@/hooks/use-shopify-policies';
import { site } from '@/config/site';
import { seo } from '@/lib/seo';

export const Route = createFileRoute('/policies/$handle')({
  loader: async ({ params: { handle }, context: { queryClient } }) => {
    // There is no lookup-by-handle field, so fetch them all and match.
    const policies = await queryClient.ensureQueryData(
      shopPoliciesQueryOptions()
    );
    const policy = policies.find((p) => p.handle === handle);

    if (!policy) throw notFound();
    return { policy };
  },
  head: ({ loaderData }) => {
    const policy = loaderData?.policy;
    if (!policy) return seo({ title: 'Policy' });

    return seo({
      title: policy.title,
      description: `Read the ${policy.title.toLowerCase()} for ${site.storeName}.`,
      path: `/policies/${policy.handle}`,
    });
  },
  component: PolicyPage,
});

function PolicyPage() {
  const { policy } = Route.useLoaderData();

  return (
    <main className="max-w-screen-2xl mx-auto w-full px-5 lg:px-10 py-16">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-normal text-foreground">
          {policy.title}
        </h1>

        <div
          className="policy-body mt-8 text-[15px] leading-7 text-foreground"
          dangerouslySetInnerHTML={{ __html: policy.body }}
        />
      </div>
    </main>
  );
}

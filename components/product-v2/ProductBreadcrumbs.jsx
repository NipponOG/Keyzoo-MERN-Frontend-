import { useRouter } from "next/router";
import DynamicBreadcrumb from "@/components/DynamicBreadcrumb";
import { getProductBreadcrumbs } from "@/lib/breadcrumbs";

export default function ProductBreadcrumbs({ product }) {
  const { pathname } = useRouter();
  return <DynamicBreadcrumb items={getProductBreadcrumbs({ pathname, product })} />;
}

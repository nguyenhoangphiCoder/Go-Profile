"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";

export function PagesHeaderClient({ canEdit = true }: { canEdit?: boolean }) {
  return (
    <PageHeader
      title="Quản lý trang"
      description="Tạo, chỉnh sửa nội dung và xuất bản các trang Profile & Landing Page."
      action={
        canEdit ? (
          <Link
            href="/admin/pages/new"
            className="inline-flex items-center justify-center gap-1.5 h-8 px-3.5 text-xs font-semibold text-primary-foreground bg-primary rounded-lg hover:bg-blue-800 transition-colors shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tạo trang mới</span>
          </Link>
        ) : undefined
      }
    />
  );
}

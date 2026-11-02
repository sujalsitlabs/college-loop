"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { deleteCategoryAction, upsertCategoryAction } from "@/lib/actions/admin";
import type { Category } from "@/lib/types";

export function CategoryManager({ categories }: { categories: Category[] }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="space-y-6">
      <form
        className="grid gap-2 rounded-xl border p-4 sm:grid-cols-4"
        onSubmit={(event) => {
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          startTransition(async () => {
            const result = await upsertCategoryAction(formData);
            if (result.error) toast.error(result.error);
            else {
              toast.success("Category saved");
              event.currentTarget.reset();
            }
          });
        }}
      >
        <Input name="name" placeholder="Name" required />
        <Input name="slug" placeholder="slug" required />
        <Input name="icon" placeholder="Icon name" />
        <Button disabled={pending}>Add category</Button>
      </form>

      <div className="space-y-2">
        {categories.map((category) => (
          <form
            key={category.id}
            className="grid gap-2 rounded-lg border p-3 sm:grid-cols-4"
            onSubmit={(event) => {
              event.preventDefault();
              const formData = new FormData(event.currentTarget);
              startTransition(async () => {
                const result = await upsertCategoryAction(formData);
                if (result.error) toast.error(result.error);
                else toast.success("Updated");
              });
            }}
          >
            <input type="hidden" name="id" value={category.id} />
            <Input name="name" defaultValue={category.name} />
            <Input name="slug" defaultValue={category.slug} />
            <Input name="icon" defaultValue={category.icon ?? ""} />
            <div className="flex gap-2">
              <Button size="sm" disabled={pending}>
                Save
              </Button>
              <Button
                size="sm"
                type="button"
                variant="destructive"
                disabled={pending}
                onClick={() => {
                  startTransition(async () => {
                    const result = await deleteCategoryAction(category.id);
                    if (result.error) toast.error(result.error);
                    else toast.success("Deleted");
                  });
                }}
              >
                Delete
              </Button>
            </div>
          </form>
        ))}
      </div>
    </div>
  );
}

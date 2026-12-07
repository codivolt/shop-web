"use client";

import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { useAddToCart } from "@/hooks/use-cart";
import { apiErrorMessage } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import type { CartLineProduct } from "@/lib/types";

const ADDED_MESSAGE = "محصول به سبد خرید اضافه شد";

function CartIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0">
      <path
        d="M3 4h2.2l1.9 10.4a2 2 0 0 0 2 1.6h7.4a2 2 0 0 0 2-1.6L20 8H6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="9.5" cy="19.5" r="1.2" fill="currentColor" />
      <circle cx="17" cy="19.5" r="1.2" fill="currentColor" />
    </svg>
  );
}

export function QuickAdd({ product }: { product: CartLineProduct }) {
  const [step, setStep] = useState<"idle" | "leaving" | "quantity">("idle");
  const [quantity, setQuantity] = useState(1);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mutation = useAddToCart();

  const outOfStock = product.stock <= 0;
  const maxQuantity = Math.max(1, Math.min(product.stock, 20));

  useEffect(
    () => () => {
      if (leaveTimer.current) clearTimeout(leaveTimer.current);
    },
    [],
  );

  const revealQuantity = () => {
    if (outOfStock) return;
    setStep("leaving");
    leaveTimer.current = setTimeout(() => setStep("quantity"), 220);
  };

  const add = () => {
    mutation.mutate(
      { product, quantity },
      {
        onSuccess: () => toast.success(ADDED_MESSAGE),
        onError: (error) => toast.error(apiErrorMessage(error)),
      },
    );
  };

  if (step === "quantity") {
    return (
      <div className="quick-add-enter flex items-center gap-1.5">
        <QuantityStepper
          value={quantity}
          onChange={setQuantity}
          min={1}
          max={maxQuantity}
          size="sm"
        />
        <button
          type="button"
          onClick={add}
          disabled={mutation.isPending}
          aria-label={`ثبت ${product.name} در سبد خرید`}
          className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-l from-brand-500 via-brand-400 to-splash-orange px-2 text-[11px] font-black text-ink-950 shadow-lg shadow-brand-500/25 transition hover:brightness-110 active:scale-95 disabled:opacity-60"
        >
          <CartIcon />
          {mutation.isPending ? "..." : "ثبت در سبد"}
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={revealQuantity}
      disabled={outOfStock}
      aria-label={`افزودن ${product.name} به سبد خرید`}
      className={cn(
        "flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/5 text-[11px] font-black text-white transition hover:border-brand-400/60 hover:bg-brand-500/15 hover:text-brand-300 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50",
        step === "leaving" && "quick-add-leave",
      )}
    >
      <CartIcon />
      {outOfStock ? "ناموجود" : "افزودن به سبد خرید"}
    </button>
  );
}

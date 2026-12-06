"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useState } from "react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { useCreateAddress, useUpdateAddress } from "@/hooks/use-addresses";
import { apiErrorMessage } from "@/lib/api/client";
import { fetchNominatim, NominatimTimeoutError } from "@/lib/nominatim";
import { addressSchema, type AddressFormValues } from "@/lib/validation";
import type { Address } from "@/lib/types";
import { MapPicker, type PickedLocation } from "./map-picker";

interface NominatimSearchResult {
  lat?: string;
  lon?: string;
}

export function AddressForm({
  onCreated,
  onCancel,
  address,
}: {
  onCreated?: (address: Address) => void;
  onCancel?: () => void;
  address?: Address | null;
}) {
  const isEdit = Boolean(address);
  const createAddress = useCreateAddress();
  const updateAddress = useUpdateAddress();
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    address?.latitude != null && address?.longitude != null
      ? { lat: Number(address.latitude), lng: Number(address.longitude) }
      : null,
  );

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      title: address?.title ?? "",
      recipientName: address?.recipientName ?? "",
      phone: address?.phone ?? "",
      province: address?.province ?? "",
      city: address?.city ?? "",
      addressLine: address?.addressLine ?? "",
      postalCode: address?.postalCode ?? "",
    },
  });

  const onMapPick = (loc: PickedLocation) => {
    setCoords({ lat: loc.lat, lng: loc.lng });
    if (loc.province) setValue("province", loc.province, { shouldValidate: true });
    if (loc.city) setValue("city", loc.city, { shouldValidate: true });
    if (loc.addressLine)
      setValue("addressLine", loc.addressLine, { shouldValidate: true });
  };

  const onSubmit = handleSubmit(async (values) => {
    try {
      let picked = coords;
      let geocodeFailed = false;
      if (!picked) {
        const q = [values.province, values.city, values.addressLine]
          .filter(Boolean)
          .join(" ");
        try {
          const data = await fetchNominatim<NominatimSearchResult[]>("search", {
            limit: 1,
            q,
          });
          if (data && data[0]) {
            picked = { lat: Number(data[0].lat), lng: Number(data[0].lon) };
          }
        } catch (error) {
          geocodeFailed = true;
          toast.error(
            error instanceof NominatimTimeoutError
              ? "زمان جست‌وجوی آدرس به پایان رسید؛ لطفاً محل را روی نقشه انتخاب کنید."
              : "جست‌وجوی آدرس انجام نشد؛ لطفاً محل را روی نقشه انتخاب کنید.",
          );
        }
      }
      if (!picked) {
        if (!geocodeFailed) {
          toast.error("لطفاً محل آدرس را روی نقشه انتخاب کنید");
        }
        return;
      }
      const payload = {
        title: values.title || undefined,
        recipientName: values.recipientName,
        phone: values.phone,
        province: values.province,
        city: values.city,
        addressLine: values.addressLine,
        postalCode: values.postalCode || undefined,
        latitude: picked.lat,
        longitude: picked.lng,
      } as any;
      const saved = isEdit
        ? await updateAddress.mutateAsync({ id: address!.id, input: payload })
        : await createAddress.mutateAsync(payload);
      toast.success(isEdit ? "آدرس به‌روزرسانی شد" : "آدرس با موفقیت ثبت شد");
      reset();
      setCoords(null);
      onCreated?.(saved);
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          id="address-title"
          label="عنوان آدرس"
          placeholder="مثلاً خانه یا محل کار"
          error={errors.title?.message}
          {...register("title")}
        />
        <Input
          id="address-recipient"
          label="نام گیرنده"
          placeholder="نام و نام خانوادگی"
          required
          error={errors.recipientName?.message}
          {...register("recipientName")}
        />
        <Input
          id="address-phone"
          label="شماره تماس"
          placeholder="09xxxxxxxxx"
          inputMode="tel"
          dir="ltr"
          required
          error={errors.phone?.message}
          {...register("phone")}
        />
        <Input
          id="address-postal"
          label="کد پستی"
          placeholder="۱۰ رقم"
          inputMode="numeric"
          dir="ltr"
          error={errors.postalCode?.message}
          {...register("postalCode")}
        />
        <Input
          id="address-province"
          label="استان"
          placeholder="مثلاً تهران"
          required
          error={errors.province?.message}
          {...register("province")}
        />
        <Input
          id="address-city"
          label="شهر"
          placeholder="مثلاً تهران"
          required
          error={errors.city?.message}
          {...register("city")}
        />
      </div>

      <Input
        id="address-line"
        label="آدرس کامل"
        placeholder="خیابان، کوچه، پلاک و واحد"
        required
        error={errors.addressLine?.message}
        {...register("addressLine")}
      />

      <div className="space-y-1">
        <p className="text-sm font-medium text-foreground">انتخاب روی نقشه</p>
        <MapPicker onPick={onMapPick} />
      </div>

      <div className="flex flex-wrap gap-3 pt-1">
        <Button
          type="submit"
          loading={isSubmitting || createAddress.isPending || updateAddress.isPending}
        >
          {isEdit ? "ذخیره تغییرات" : "ثبت آدرس"}
        </Button>
        {onCancel ? (
          <Button type="button" variant="ghost" onClick={onCancel}>
            انصراف
          </Button>
        ) : null}
      </div>
    </form>
  );
}
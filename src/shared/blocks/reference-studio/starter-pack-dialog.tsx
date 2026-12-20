'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@/shared/components/ui/drawer';
import { useAppContext } from '@/shared/contexts/app';
import { useMediaQuery } from '@/shared/hooks/use-media-query';
import { getCookie } from '@/shared/lib/cookie';
import { applyPlanOverrides, getPackDiscount } from '@/shared/lib/pricing-plans';
import type { PricingItem } from '@/shared/types/blocks/pricing';


type PackId = 'popular' | 'starter';

const PACK_PRODUCT_IDS: Record<PackId, string> = {
  popular: 'credits-once-popular',
  starter: 'credits-once-starter',
};

export function StarterPackDialog({
  open,
  onOpenChange,
  costCredits,
  balance,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  costCredits: number;
  balance: number;
}) {
  const locale = useLocale();
  const t = useTranslations('studio');
  const { user, configs, setIsShowSignModal } = useAppContext();
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<PackId>('popular');
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const pricing = useTranslations('pages.pricing');
  const planCopy = useTranslations('memeCatalog.pricing');
  const items = pricing.raw('page.sections.pricing.items') as PricingItem[];
  function getPack(id: PackId) {
    const item = applyPlanOverrides(items.find((plan) => plan.product_id === PACK_PRODUCT_IDS[id])!, configs);
    const discount = getPackDiscount(item);
    return {
      name: item.title ?? id,
      price: item.price ?? '',
      original: item.original_price ?? '',
      badge: discount ? pricing('messages.discount', { percent: discount }) : '',
      credits: item.credits ?? 0,
      note: planCopy(id === 'starter' ? 'standard' : 'hd'),
    };
  }
  const packs = { popular: getPack('popular'), starter: getPack('starter') };

  async function buy() {
    if (!user) {
      setIsShowSignModal(true);
      return;
    }
    setLoading(true);
    try {
      const metadata: Record<string, string> = {};
      if (configs.affonso_enabled === 'true') {
        metadata.affonso_referral = getCookie('affonso_referral') || '';
      }
      if (configs.promotekit_enabled === 'true') {
        metadata.promotekit_referral = getCookie('promotekit_referral') || '';
      }
      const returnUrl =
        typeof window !== 'undefined'
          ? `${window.location.pathname}${window.location.search}`
          : '/';
      const response = await fetch('/api/payment/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: PACK_PRODUCT_IDS[selected],
          currency: 'USD',
          locale,
          payment_provider: configs.default_payment_provider || 'stripe',
          return_url: returnUrl,
          metadata,
        }),
      });
      const payload = await response.json();
      if (!response.ok || payload.code !== 0 || !payload.data?.checkoutUrl) {
        throw new Error(payload.message || t('checkoutFailed'));
      }
      window.location.assign(payload.data.checkoutUrl);
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : t('checkoutFailed')
      );
      setLoading(false);
    }
  }

  const title = t('notEnoughCredits');
  const description = t('thisVideoNeedsCostCreditsCreditsYour', { costCredits, balance });
  const choices = (
    <PackChoices
      packs={packs}
      selected={selected}
      loading={loading}
      compact={!isDesktop}
      onSelect={setSelected}
      t={t}
    />
  );
  const actions = (
    <>
      <Button
        className="h-11"
        translate="no"
        data-product-id={PACK_PRODUCT_IDS[selected]}
        disabled={loading}
        onClick={() => void buy()}
      >
        {loading
          ? t('redirectingToCheckout')
          : t('buyNamePrice', { name: packs[selected].name, price: packs[selected].price })}
      </Button>
      <Button variant="outline" onClick={() => onOpenChange(false)}>
        {t('notNow')}
      </Button>
    </>
  );

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
          {choices}
          <div className="flex flex-col gap-2">{actions}</div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader className="text-left">
          <DrawerTitle>{title}</DrawerTitle>
          <DrawerDescription>{description}</DrawerDescription>
        </DrawerHeader>
        {choices}
        <DrawerFooter className="pt-4">
          {actions}
          <DrawerClose asChild>
            <span className="sr-only">{t('close')}</span>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

function PackChoices({
  packs,
  selected,
  loading,
  compact,
  onSelect,
  t,
}: {
  packs: Record<
    PackId,
    { name: string; price: string; original: string; badge: string; credits: number; note: string }
  >;
  selected: PackId;
  loading: boolean;
  compact: boolean;
  onSelect: (id: PackId) => void;
  t: ReturnType<typeof useTranslations<'studio'>>;
}) {
  return (
    <div className="space-y-2 px-4 md:px-0" role="radiogroup" aria-label={t('creditPacks')}>
      {(Object.keys(packs) as PackId[]).map((id) => {
        const pack = packs[id];
        const isSelected = selected === id;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={loading}
            onClick={() => onSelect(id)}
            className={`flex w-full items-center justify-between gap-3 rounded-xl border p-4 text-start transition-colors ${
              isSelected
                ? 'border-orange-500 bg-orange-50'
                : 'border-zinc-200 bg-white hover:border-zinc-300'
            }`}
          >
            <span className="min-w-0">
              <span className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-zinc-900">{pack.name}</span>
                {pack.badge ? (
                  <span className="rounded-full border border-orange-200 bg-orange-50 px-2 py-0.5 text-xs font-medium text-orange-700">
                    {pack.badge}
                  </span>
                ) : null}
                {id === 'popular' && !pack.badge ? (
                  <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-700">
                    {t('hd')}
                  </span>
                ) : null}
              </span>
              {compact ? null : (
                <span className="mt-0.5 block text-2xl font-semibold tracking-tight text-zinc-900">
                  {pack.price}
                  {pack.original ? (
                    <s className="ml-2 text-base font-medium text-zinc-500">{pack.original}</s>
                  ) : null}
                  <span className="ml-1 text-sm font-normal text-zinc-500">
                    {t('once')}
                  </span>
                </span>
              )}
              <span className="mt-1 block text-sm text-zinc-600">
                {t('creditsCreditsNeverExpire', { credits: pack.credits })}
              </span>
              <span className="mt-0.5 block text-sm text-zinc-600">{pack.note}</span>
            </span>
            <span className="flex shrink-0 items-center gap-3">
              {compact ? (
                <span className="text-right">
                  <span className="block text-xl font-semibold text-zinc-900">{pack.price}</span>
                  {pack.original ? (
                    <s className="block text-sm font-medium text-zinc-500">{pack.original}</s>
                  ) : (
                    <span className="block text-xs text-zinc-500">{t('once')}</span>
                  )}
                </span>
              ) : null}
              <span
                aria-hidden="true"
                className={`flex size-5 items-center justify-center rounded-full border-2 ${
                  isSelected ? 'border-orange-500' : 'border-zinc-300'
                }`}
              >
                <span
                  className={`size-2.5 rounded-full ${
                    isSelected ? 'bg-orange-500' : 'bg-transparent'
                  }`}
                />
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

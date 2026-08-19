import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import {
  ChevronDown,
  Layers,
  Loader2,
  Minus,
  PackagePlus,
  PauseCircle,
  Pencil,
  Plus,
  RotateCcw,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Form } from "@/components/ui/form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { PosModal } from "@/components/shared/pos/PosModal";
import { ReceiptItemLines } from "@/components/receipt/ReceiptItemLines";
import { ReceiptPrintStyle } from "@/components/receipt/ReceiptPrintStyle";
import { useReceiptPrintSettings } from "@/hooks/useReceiptPrintSettings";
import { CustomerCombobox } from "@/components/shared/pos/CustomerCombobox";
import { SaleProductCard } from "@/components/shared/pos/SaleProductCard";
import { RestockModal } from "@/components/shared/pos/RestockModal";
import { OrderStatusBadge } from "@/components/shared/pos/OrderStatusBadge";
import { ApiErrorAlert } from "@/components/forms/ApiErrorAlert";
import { FormSelect } from "@/components/forms/FormSelect";
import { FormTextField } from "@/components/forms/FormTextField";
import { FormTextareaField } from "@/components/forms/FormTextareaField";
import { WholesaleTiersInput } from "@/components/forms/WholesaleTiersInput";
import { CardGridSkeleton } from "@/components/shared/pos/TableSkeleton";
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from "@/components/shared/PageStates";
import { PosPageShell } from "@/components/shared/pos/PosPageShell";
import { PosFilterTabs } from "@/components/shared/pos/PosFilterTabs";
import { PosSearchBar } from "@/components/shared/pos/PosSearchBar";
import { PosToaster, usePosToast } from "@/components/shared/pos/PosToast";
import { useAppliedSearch } from "@/hooks/useAppliedSearch";
import { useAuth } from "@/hooks/useAuth";
import {
  useUrlEnumParam,
  useUrlLimit,
  useUrlPage,
  useUrlStringParam,
  useUrlQueryUpdater,
} from "@/hooks/useUrlQuery";
import { useCategories, useUpdateProduct } from "@/hooks/useAdmin";
import { getCustomer } from "@/apis/customer.api";
import { useOrderReceipt } from "@/hooks/useOrders";
import { useSaleLayoutResize } from "@/hooks/usePointerResize";
import { useCheckout, usePosProducts } from "@/hooks/usePos";
import {
  calcCartSubtotal,
  calcNetTotal,
  getActiveTierMinQuantity,
  getLineDiscount,
  getLineFinalPrice,
  getUnitPrice,
  normalizeCartLine,
  normalizeCartLines,
  type CartLine,
} from "@/lib/cart";
import { formatDateTime, formatMoney, toMoney } from "@/lib/format";
import { resolveUnitPrice } from "@/lib/wholesalePrice";
import { getTotalCount, getTotalPages } from "@/lib/pagination";
import { getOrderNetTotal } from "@/lib/order";
import {
  STOCK_STATUS_FILTERS,
  stockStatusToApi,
  type StockStatusFilter,
} from "@/lib/listFilters";
import { PAGE_SIZE, PAGE_SIZE_OPTIONS } from "@/lib/queryConfig";
import { resetUrlPage, writeUrlString } from "@/lib/urlQuery";
import {
  clearPersistedCart,
  createDraftId,
  loadDrafts,
  loadPersistedCart,
  persistCart,
  saveDrafts,
  SALE_CLEAR_CART_EVENT,
  tryAddToCart,
  type SaleDraft,
} from "@/lib/sale";
import type { OrderDetail, PosProduct, WholesaleTier } from "@/types/api";
import {
  getCheckoutSchema,
  validatePaidAmount,
  type CheckoutFormValues,
} from "@/validation/checkout.validation";
import {
  wholesaleTiersSchema,
  type WholesaleTierFormValues,
} from "@/validation/wholesale.validation";
import { cn } from "@/lib/utils";

const PAYMENT_OPTIONS = [
  { value: "CASH", label: "CASH" },
  { value: "KBZPAY", label: "KBZPAY" },
  { value: "WAVEPAY", label: "WAVEPAY" },
  { value: "CARD", label: "CARD" },
  { value: "BANKING", label: "BANKING" },
];

export function SalePage() {
  const { t } = useTranslation();
  const { isAdmin } = useAuth();
  const { toasts, showToast, dismiss } = usePosToast();
  const {
    searchInput,
    setSearchInput,
    appliedSearch,
    submitSearch,
    resetSearch,
  } = useAppliedSearch();
  const updateUrl = useUrlQueryUpdater();
  const [topCategoryId] = useUrlStringParam("top");
  const [subCategoryId, setSubCategoryId] = useUrlStringParam("sub");
  const [cart, setCart] = useState<CartLine[]>(() =>
    normalizeCartLines(loadPersistedCart()),
  );
  const cartRef = useRef(cart);
  cartRef.current = cart;
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<SaleDraft[]>(() => loadDrafts());
  const [draftsOpen, setDraftsOpen] = useState(false);
  const [restockOpen, setRestockOpen] = useState(false);
  const [mobileView, setMobileView] = useState<"products" | "cart">("products");
  const [productPage, setProductPage] = useUrlPage();
  const [productLimit, setProductLimit] = useUrlLimit(
    PAGE_SIZE.saleProducts,
    PAGE_SIZE_OPTIONS.saleProducts,
  );
  const [stockFilter, setStockFilter] = useUrlEnumParam<StockStatusFilter>(
    "stock",
    "ALL",
    STOCK_STATUS_FILTERS,
  );
  const [allProducts, setAllProducts] = useState<PosProduct[]>([]);
  const [completedOrder, setCompletedOrder] = useState<OrderDetail | null>(
    null,
  );
  const [customerLabel, setCustomerLabel] = useState("");
  const {
    cartPanelRef,
    cartListRef,
    cartColumnRef,
    startWidthResize,
    startHeightResize,
    reapplyLayout,
  } = useSaleLayoutResize();

  const topCategoriesQuery = useCategories("TOP");
  const subCategoriesQuery = useCategories("SUB");

  useEffect(() => {
    setCustomerLabel((current) => current || t("pos.sale.walkIn"));
  }, [t]);

  const topCategoryOptions = useMemo(
    () =>
      (topCategoriesQuery.data?.items ?? []).filter(
        (category) => category.name !== "Labor Services",
      ),
    [topCategoriesQuery.data?.items],
  );

  const subCategoryOptions = useMemo(() => {
    const items = subCategoriesQuery.data?.items ?? [];
    if (!topCategoryId) return items;
    return items.filter((category) => category.parentId === topCategoryId);
  }, [subCategoriesQuery.data?.items, topCategoryId]);

  useEffect(() => {
    if (
      subCategoryId &&
      !subCategoryOptions.some((category) => category.id === subCategoryId)
    ) {
      updateUrl(
        (params) => {
        params.delete("sub");
        },
        { resetPage: false },
      );
    }
  }, [subCategoryId, subCategoryOptions, updateUrl]);

  useEffect(() => {
    persistCart(cart);
  }, [cart]);

  useEffect(() => {
    saveDrafts(drafts);
  }, [drafts]);

  useEffect(() => {
    function handleClearCartEvent() {
      cartRef.current = [];
      setCart([]);
      clearPersistedCart();
      showToast("info", t("pos.sale.cartCleared"));
    }
    window.addEventListener(SALE_CLEAR_CART_EVENT, handleClearCartEvent);
    return () => {
      window.removeEventListener(SALE_CLEAR_CART_EVENT, handleClearCartEvent);
    };
  }, [t, showToast]);

  const hasCategoryFilters = Boolean(topCategoryId || subCategoryId);

  function resetCategoryFilters() {
    updateUrl((params) => {
      params.delete("top");
      params.delete("sub");
      resetUrlPage(params);
    });
    setAllProducts([]);
  }

  const productQueryParams = useMemo(
    () => ({
      search: appliedSearch || undefined,
      topCategoryId: topCategoryId || undefined,
      subCategoryId: subCategoryId || undefined,
      stockStatus: stockStatusToApi(stockFilter),
      page: productPage,
      limit: productLimit,
    }),
    [
      appliedSearch,
      topCategoryId,
      subCategoryId,
      stockFilter,
      productPage,
      productLimit,
    ],
  );

  const productQuery = usePosProducts(productQueryParams, {
    keepPrevious: false,
  });

  useEffect(() => {
    setAllProducts([]);
  }, [appliedSearch, topCategoryId, subCategoryId, stockFilter, productLimit]);

  useEffect(() => {
    if (!productQuery.data || productQuery.isFetching) return;
    const incomingItems = Array.isArray(productQuery.data.items)
      ? productQuery.data.items
      : [];
    setAllProducts((prev) => {
      if (productPage === 1) return incomingItems;
      const existingIds = new Set(prev.map((p) => p.productId));
      const next = incomingItems.filter(
        (p) => !existingIds.has(p.productId),
      );
      return [...prev, ...next];
    });
  }, [productQuery.data, productQuery.isFetching, productPage]);

  const checkoutMutation = useCheckout();
  const updateProductMutation = useUpdateProduct();

  const subtotal = useMemo(() => calcCartSubtotal(cart), [cart]);

  const checkoutSchema = useMemo(() => getCheckoutSchema(t), [t]);

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerId: "",
      status: "COMPLETED",
      paymentType: "CASH",
      paidAmount: 0,
      orderDiscount: 0,
      notes: "",
    },
  });

  const orderDiscount = form.watch("orderDiscount");
  const paymentType = form.watch("paymentType");
  const paidAmount = form.watch("paidAmount");
  const selectedCustomerId = form.watch("customerId");

  const netTotal = useMemo(
    () => calcNetTotal(cart, Number(orderDiscount) || 0),
    [cart, orderDiscount],
  );

  const effectivePaid = paidAmount > 0 ? paidAmount : netTotal;
  const changeAmount = Math.max(effectivePaid - netTotal, 0);
  const paidAmountValue = Math.max(Number(paidAmount) || 0, 0);
  const creditBalanceDue = Math.max(netTotal - paidAmountValue, 0);
  const isCreditSale =
    cart.length > 0 && netTotal > 0 && paidAmountValue < netTotal;
  const checkoutButtonLabel = isCreditSale
    ? `${t("pos.sale.saveCreditSale")} · ${formatMoney(creditBalanceDue)}`
    : `${t("pos.sale.checkout")} · ${formatMoney(netTotal)}`;

  useEffect(() => {
    if (paymentType === "CASH" && netTotal > 0) {
      form.setValue("paidAmount", netTotal, { shouldValidate: true });
    }
  }, [netTotal, paymentType, form]);

  const addProductToCart = useCallback(
    (product: PosProduct) => {
      const { lines, result } = tryAddToCart(cartRef.current, product);
      cartRef.current = lines;
      setCart(lines);

      if (result === "max_stock") {
        showToast(
          "warning",
          t("pos.sale.maxStockReached", { name: product.name }),
        );
      } else if (result === "added") {
        showToast("success", t("pos.sale.addedToCart", { name: product.name }));
      }
    },
    [t, showToast],
  );

  function setLineQuantity(
    productId: string,
    nextQty: number,
    options?: { allowRemove?: boolean },
  ) {
    let maxStockProductName: string | null = null;
    const nextCart = cartRef.current
      .map((line) => {
        if (line.product.productId !== productId) return line;
        const qty = Math.floor(nextQty);
        if (qty <= 0) {
          if (options?.allowRemove) return null;
          return normalizeCartLine({ ...line, quantity: 1 });
        }
        if (qty > line.product.stockQty) {
          maxStockProductName = line.product.name;
          return line;
        }
        return normalizeCartLine({ ...line, quantity: qty });
      })
      .filter(Boolean) as CartLine[];

    cartRef.current = nextCart;
    setCart(nextCart);

    if (maxStockProductName) {
      showToast(
        "warning",
        t("pos.sale.maxStockReached", { name: maxStockProductName }),
      );
    }
  }

  function updateQty(productId: string, delta: number) {
    const line = cartRef.current.find(
      (item) => item.product.productId === productId,
    );
    if (!line) return;
    setLineQuantity(productId, line.quantity + delta, { allowRemove: true });
  }

  function removeLine(productId: string) {
    const nextCart = cartRef.current.filter(
      (line) => line.product.productId !== productId,
    );
    cartRef.current = nextCart;
    setCart(nextCart);
  }

  function handleClearCart() {
    cartRef.current = [];
    setCart([]);
    clearPersistedCart();
    showToast("info", t("pos.sale.cartCleared"));
  }

  async function handleSaveLineEdit(
    productId: string,
    patch: {
      quantity: number;
      unitPrice: number;
      discount: number;
      sellingPrice: number;
      wholesaleTiers: WholesaleTier[];
      productPricingChanged: boolean;
      priceOverridden: boolean;
    },
  ) {
    try {
      const canEditPricing = isAdmin;
      if (canEditPricing && patch.productPricingChanged) {
        await updateProductMutation.mutateAsync({
          id: productId,
          input: {
            sellingPrice: patch.sellingPrice,
            wholesaleTiers: patch.wholesaleTiers,
          },
        });
      }

      const applyPricing = (product: PosProduct): PosProduct =>
        canEditPricing
          ? {
              ...product,
              sellingPrice: patch.sellingPrice,
              wholesaleTiers: patch.wholesaleTiers,
              finalPrice: Math.max(patch.sellingPrice - product.discount, 0),
            }
          : product;

      const nextCart = cartRef.current.map((line) => {
        if (line.product.productId !== productId) return line;
        const updatedProduct = applyPricing(line.product);
        return normalizeCartLine({
          ...line,
          product: updatedProduct,
          quantity: patch.quantity,
          discount: patch.discount,
          unitPrice:
            canEditPricing && patch.priceOverridden
              ? patch.unitPrice
              : undefined,
          priceOverridden: canEditPricing && patch.priceOverridden,
        });
      });

      cartRef.current = nextCart;
      setCart(nextCart);
      if (canEditPricing) {
        setAllProducts((prev) =>
          prev.map((product) =>
            product.productId === productId ? applyPricing(product) : product,
          ),
        );
      }
      setEditingProductId(null);

      if (canEditPricing && patch.productPricingChanged) {
        showToast("success", t("pos.sale.productPricingUpdated"));
      }
    } catch {
      showToast("error", t("pos.sale.productPricingUpdateFailed"));
    }
  }

  const editingLine = useMemo(
    () =>
      cart.find((line) => line.product.productId === editingProductId) ?? null,
    [cart, editingProductId],
  );

  function buildDraftFromCurrent(): SaleDraft | null {
    if (cartRef.current.length === 0) return null;
    const values = form.getValues();
    const label =
      customerLabel.trim() && values.customerId
      ? customerLabel.trim()
        : t("pos.sale.draftLabel", {
            time: formatDateTime(new Date().toISOString()),
          });
    return {
      id: createDraftId(),
      label,
      createdAt: Date.now(),
      lines: cartRef.current,
      checkout: {
        customerId: values.customerId || "",
        status: values.status,
        paymentType: values.paymentType,
        paidAmount: values.paidAmount || 0,
        orderDiscount: values.orderDiscount || 0,
        notes: values.notes?.trim() || "",
      },
    };
  }

  function resetCartAndForm() {
    cartRef.current = [];
    setCart([]);
    clearPersistedCart();
    setCustomerLabel(t("pos.sale.walkIn"));
    form.reset({
      customerId: "",
      status: "COMPLETED",
      paymentType: "CASH",
      paidAmount: 0,
      orderDiscount: 0,
      notes: "",
    });
  }

  function handleHoldOrder() {
    const draft = buildDraftFromCurrent();
    if (!draft) return;
    setDrafts((prev) => [draft, ...prev]);
    resetCartAndForm();
    showToast("success", t("pos.sale.held"));
  }

  function handleResumeDraft(id: string) {
    const draft = drafts.find((d) => d.id === id);
    if (!draft) return;

    const currentDraft = buildDraftFromCurrent();
    setDrafts((prev) => {
      const withoutResumed = prev.filter((d) => d.id !== id);
      return currentDraft ? [currentDraft, ...withoutResumed] : withoutResumed;
    });

    cartRef.current = draft.lines;
    setCart(normalizeCartLines(draft.lines));
    form.reset({
      customerId: draft.checkout.customerId,
      status: draft.checkout.status ?? "COMPLETED",
      paymentType: draft.checkout.paymentType,
      paidAmount: draft.checkout.paidAmount,
      orderDiscount: draft.checkout.orderDiscount,
      notes: draft.checkout.notes,
    });
    if (!draft.checkout.customerId) {
      setCustomerLabel(t("pos.sale.walkIn"));
    } else {
      void getCustomer(draft.checkout.customerId)
        .then((customer) => setCustomerLabel(customer.name))
        .catch(() => setCustomerLabel(draft.label));
    }
    setDraftsOpen(false);
    showToast("info", t("pos.sale.draftResumed"));
  }

  function handleDeleteDraft(id: string) {
    setDrafts((prev) => prev.filter((d) => d.id !== id));
    showToast("info", t("pos.sale.draftDeleted"));
  }

  const cartItemCount = useMemo(
    () => cart.reduce((sum, line) => sum + line.quantity, 0),
    [cart],
  );

  function onCheckout(values: CheckoutFormValues) {
    if (cart.length === 0) return;

    const paidError = validatePaidAmount(
      values.paidAmount,
      netTotal,
      values.customerId,
      t,
    );
    if (paidError) {
      form.setError(values.customerId ? "paidAmount" : "customerId", {
        type: "manual",
        message: paidError,
      });
      return;
    }

    const paid = values.paidAmount;
    checkoutMutation.mutate(
      {
        customerId: values.customerId || null,
        items: cart.map((line) => ({
          productId: line.product.productId,
          quantity: line.quantity,
          unitPrice: toMoney(getUnitPrice(line)) || getLineFinalPrice(line),
          discount: toMoney(getLineDiscount(line)),
        })),
        status: values.status,
        paymentType: values.paymentType,
        paidAmount: paid,
        orderDiscount: values.orderDiscount || 0,
        notes: values.notes?.trim() || null,
      },
      {
        onSuccess: (order) => {
          setCompletedOrder(order);
          cartRef.current = [];
          setCart([]);
          clearPersistedCart();
          form.reset({
            customerId: "",
            status: "COMPLETED",
            paymentType: "CASH",
            paidAmount: 0,
            orderDiscount: 0,
            notes: "",
          });
        },
      },
    );
  }

  useLayoutEffect(() => {
    if (!completedOrder) {
      reapplyLayout();
    }
  }, [completedOrder, reapplyLayout]);

  function startNewSale() {
    setCompletedOrder(null);
    setMobileView("products");
  }

  if (completedOrder) {
    return (
      <SaleSuccessScreen order={completedOrder} onNewSale={startNewSale} />
    );
  }

  const statusOptions = [
    { value: "COMPLETED", label: t("pos.sale.statusCompleted") },
    { value: "PROCESSING", label: t("pos.sale.statusProcessing") },
  ];

  const totalProductPages = getTotalPages(productQuery.data);
  const hasMoreProducts = productPage < totalProductPages;
  const totalProducts = getTotalCount(productQuery.data) ?? 0;

  return (
    <>
    <PosPageShell
      fullHeight
      className="flex h-full min-h-0 flex-col overflow-hidden lg:flex-row"
    >
      <div className="flex shrink-0 gap-1 border-b border-border bg-card p-2 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileView("products")}
          className={cn(
            "flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
            mobileView === "products"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:bg-muted",
          )}
        >
          {t("pos.sale.tabProducts")}
        </button>
        <button
          type="button"
          onClick={() => setMobileView("cart")}
          className={cn(
            "flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
            mobileView === "cart"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:bg-muted",
          )}
        >
          {t("pos.sale.cart")}
          {cartItemCount > 0 && (
            <span
              className={cn(
                "inline-flex min-w-4 items-center justify-center rounded-full px-1 text-[11px] font-semibold leading-none",
                mobileView === "cart"
                  ? "bg-primary-foreground/20 text-primary-foreground"
                  : "bg-primary text-primary-foreground",
              )}
            >
              {cartItemCount}
            </span>
          )}
        </button>
      </div>

      <div
        ref={cartPanelRef}
        className={cn(
          "min-h-0 w-full flex-col overflow-hidden border-b border-border bg-card lg:h-full lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r",
          mobileView === "cart" ? "flex max-lg:flex-1" : "hidden lg:flex",
        )}
      >
        <div
          data-sale-cart-header
          className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 px-4 py-2.5 sm:px-5"
        >
          <p className="min-w-0 truncate text-sm">
              <span className="font-medium text-foreground">
                {t("pos.sale.cart")}
              </span>
            <span className="text-muted-foreground">
              {" "}
              · {t("pos.sale.cartItems", { count: cartItemCount })}
            </span>
          </p>

          <div className="flex shrink-0 items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 gap-1.5"
              onClick={() => setDraftsOpen(true)}
            >
              <Layers className="size-3.5" />
              {t("pos.sale.drafts")}
              {drafts.length > 0 && (
                <span className="ml-0.5 inline-flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-semibold leading-none text-primary-foreground">
                  {drafts.length}
                </span>
              )}
            </Button>

            {cart.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 gap-1.5"
                onClick={handleHoldOrder}
              >
                <PauseCircle className="size-3.5" />
                {t("pos.sale.hold")}
              </Button>
            )}

            {cart.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 gap-1.5 border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={handleClearCart}
              >
                <Trash2 className="size-3.5" />
                {t("pos.sale.clearCart")}
              </Button>
            )}
          </div>
        </div>

        <div
          ref={cartColumnRef}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          <div
            ref={cartListRef}
            className="flex min-h-0 flex-col overflow-hidden px-4 pt-3 sm:px-5 lg:px-4 lg:pt-3"
          >
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-border/70 bg-card">
              {cart.length === 0 ? (
                <SaleCartEmpty />
              ) : (
                <>
                  <div
                    className="grid shrink-0 grid-cols-[minmax(0,1fr)_104px_72px_32px] items-center gap-2 border-b border-border/70 bg-muted/50 px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground sm:grid-cols-[minmax(0,1fr)_112px_80px_36px] sm:px-3.5"
                    role="row"
                  >
                    <span>{t("pos.stock.product")}</span>
                    <span className="text-center">{t("pos.stock.qty")}</span>
                    <span className="text-right">{t("pos.sale.total")}</span>
                    <span className="sr-only">{t("pos.common.delete")}</span>
                  </div>

                  <div className="min-h-0 flex-1 overflow-y-auto">
                    {cart.map((line) => (
                      <div
                        key={line.product.productId}
                        className="grid grid-cols-[minmax(0,1fr)_104px_72px_32px] items-center gap-2 border-b border-border/50 px-3 py-3 last:border-b-0 sm:grid-cols-[minmax(0,1fr)_112px_80px_36px] sm:px-3.5"
                      >
                        <button
                          type="button"
                            onClick={() =>
                              setEditingProductId(line.product.productId)
                            }
                          className="group flex min-w-0 items-center gap-1.5 rounded-md py-0.5 pr-1 text-left transition-colors hover:text-primary"
                          title={t("pos.sale.editItem")}
                        >
                          <span className="min-w-0">
                            <span className="flex items-center gap-1">
                              <span className="truncate text-sm font-medium text-foreground group-hover:text-primary">
                                {line.product.name}
                              </span>
                              <Pencil className="size-3 shrink-0 text-muted-foreground/60 group-hover:text-primary" />
                            </span>
                            <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs tabular-nums text-muted-foreground">
                              {formatMoney(getLineFinalPrice(line))}
                              {getLineDiscount(line) > 0 && (
                                <span className="text-[11px] text-muted-foreground/70 line-through">
                                  {formatMoney(getUnitPrice(line))}
                                </span>
                              )}
                              {getActiveTierMinQuantity(line) !== null && (
                                <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                                  {t("pos.sale.wholesaleTier", {
                                    qty: getActiveTierMinQuantity(line),
                                  })}
                                </span>
                              )}
                            </span>
                          </span>
                        </button>

                        <CartLineQtyInput
                          quantity={line.quantity}
                          maxQty={line.product.stockQty}
                          onCommit={(qty) =>
                            setLineQuantity(line.product.productId, qty)
                          }
                          onDecrement={() =>
                            updateQty(line.product.productId, -1)
                          }
                          onIncrement={() =>
                            updateQty(line.product.productId, 1)
                          }
                        />

                        <p className="text-right text-sm font-semibold tabular-nums">
                            {formatMoney(
                              getLineFinalPrice(line) * line.quantity,
                            )}
                        </p>

                        <div className="flex justify-end">
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="size-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => removeLine(line.product.productId)}
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          <div
            role="separator"
            aria-orientation="horizontal"
            aria-label={t("pos.sale.resizeCartList")}
            onPointerDown={startHeightResize}
            className="group hidden shrink-0 items-center justify-center py-1.5 lg:flex"
          >
            <div className="h-1.5 w-16 rounded-full bg-border transition-colors group-hover:bg-primary/40 group-active:bg-primary/60" />
          </div>

          <div className="flex min-h-0 flex-1 flex-col overflow-hidden border-t border-border bg-card px-4 py-3 sm:px-5 lg:border-t-0 lg:pb-3 lg:pt-0">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onCheckout)}
                className="flex min-h-0 flex-1 flex-col overflow-hidden"
              >
                <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-0.5 lg:space-y-1.5 xl:space-y-2">
                  <div className="grid gap-2 sm:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="customerId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[10px] font-semibold text-muted-foreground xl:text-xs">
                            {t("pos.sale.member")}
                          </FormLabel>
                          <FormControl>
                            <CustomerCombobox
                              value={field.value ?? ""}
                              selectedLabel={customerLabel}
                              size="sm"
                              onChange={(customerId, customer) => {
                                field.onChange(customerId);
                                setCustomerLabel(
                                  customer?.name ?? t("pos.sale.walkIn"),
                                );
                              }}
                            />
                          </FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />
                    <FormSelect
                      control={form.control}
                      name="paymentType"
                      label={t("pos.sale.paymentType")}
                      options={PAYMENT_OPTIONS}
                      size="sm"
                      labelClassName="text-[10px] xl:text-xs"
                    />
                  </div>

                  <FormSelect
                    control={form.control}
                    name="status"
                    label={t("pos.sale.orderStatus")}
                    options={statusOptions}
                    size="sm"
                    labelClassName="text-[10px] xl:text-xs"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <FormTextField
                      control={form.control}
                      name="paidAmount"
                      label={t("pos.sale.paidAmount")}
                      type="number"
                      min={0}
                      size="sm"
                      labelClassName="text-[10px] xl:text-xs"
                      inputClassName="xl:h-10 xl:text-sm"
                    />
                    <FormTextField
                      control={form.control}
                      name="orderDiscount"
                      label={t("pos.sale.orderDiscount")}
                      type="number"
                      min={0}
                      size="sm"
                      labelClassName="text-[10px] xl:text-xs"
                      inputClassName="xl:h-10 xl:text-sm"
                    />
                  </div>

                  <FormTextareaField
                    control={form.control}
                    name="notes"
                    label={t("pos.sale.orderNotes")}
                    placeholder={t("pos.sale.orderNotesPlaceholder")}
                    rows={2}
                    labelClassName="text-[10px] xl:text-xs"
                    textareaClassName="min-h-[4.5rem] text-xs xl:min-h-[5.5rem] xl:text-sm"
                  />
                </div>

                <div className="mt-2 shrink-0 space-y-2 border-t border-border/60 pt-3 lg:mt-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg border border-border/60 bg-muted/30 px-3 py-2 text-xs xl:text-sm">
                    <div className="flex items-center gap-3">
                      <span className="text-muted-foreground">
                        {t("pos.sale.subtotal")}{" "}
                        <span className="font-medium text-foreground">
                          {formatMoney(subtotal)}
                        </span>
                      </span>
                      {Number(orderDiscount) > 0 && (
                        <span className="text-muted-foreground">
                          −{formatMoney(Number(orderDiscount) || 0)}
                        </span>
                      )}
                    </div>
                    {paymentType === "CASH" && changeAmount > 0 && (
                      <span className="font-medium text-success-foreground">
                        {t("pos.sale.change")}: {formatMoney(changeAmount)}
                      </span>
                    )}
                  </div>

                  {isCreditSale && (
                    <div className="rounded-lg border border-amber-300/70 bg-amber-50 px-3 py-2 text-xs text-amber-950 shadow-sm dark:border-amber-400/30 dark:bg-amber-950/30 dark:text-amber-100 xl:text-sm">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-semibold">
                          {t("pos.sale.creditSale")}
                        </span>
                        <span className="font-bold tabular-nums">
                          {formatMoney(creditBalanceDue)}
                        </span>
                      </div>
                      <p className="mt-1 leading-relaxed">
                        {selectedCustomerId
                          ? t("pos.sale.creditSaleHint", {
                              amount: formatMoney(creditBalanceDue),
                            })
                          : t("pos.sale.creditCustomerRequired")}
                      </p>
                    </div>
                  )}

                  <ApiErrorAlert
                    error={checkoutMutation.error}
                    fallback={t("pos.sale.checkoutError")}
                  />

                  <Button
                    type="submit"
                    className="h-10 w-full text-sm font-semibold xl:h-11"
                    disabled={cart.length === 0 || checkoutMutation.isPending}
                  >
                    {checkoutMutation.isPending
                      ? t("pos.sale.processing")
                      : checkoutButtonLabel}
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        </div>
      </div>

      <div
        role="separator"
        aria-orientation="vertical"
        aria-label={t("pos.sale.resizeCartPanel")}
        onPointerDown={startWidthResize}
        className="group hidden w-1.5 shrink-0 cursor-col-resize items-stretch justify-center lg:flex"
      >
        <div className="my-4 w-1 rounded-full bg-border transition-colors group-hover:bg-primary/40 group-active:bg-primary/60" />
      </div>

      <div
        className={cn(
          "min-h-0 min-w-0 flex-1 flex-col",
          mobileView === "products" ? "flex" : "hidden lg:flex",
        )}
      >
        <div className="shrink-0 border-b border-border/80 bg-card px-3 py-2 sm:px-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <PosSearchBar
                value={searchInput}
                onChange={setSearchInput}
                onSubmit={() => {
                  submitSearch();
                  setAllProducts([]);
                }}
                onClear={() => {
                  resetSearch();
                  setAllProducts([]);
                }}
                placeholder={t("pos.sale.searchProducts")}
                className="w-full max-w-none flex-1"
              />
              {isAdmin && (
                <Button
                  type="button"
                  variant="outline"
                  className="h-9 shrink-0 gap-1.5 px-3"
                  onClick={() => setRestockOpen(true)}
                  title={t("pos.stock.restock")}
                >
                  <PackagePlus className="size-4 shrink-0" />
                    <span className="hidden sm:inline">
                      {t("pos.stock.restock")}
                    </span>
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
              <Select
                id="sale-top-category"
                aria-label={t("pos.settings.topCategory")}
                value={topCategoryId}
                className="h-9 text-sm"
                onChange={(e) => {
                  updateUrl((params) => {
                    writeUrlString(params, "top", e.target.value);
                    params.delete("sub");
                    resetUrlPage(params);
                  });
                  setAllProducts([]);
                }}
              >
                <option value="">{t("pos.sale.allCategories")}</option>
                {topCategoryOptions.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </Select>

              <Select
                id="sale-sub-category"
                aria-label={t("pos.settings.subCategory")}
                value={subCategoryId}
                className="h-9 text-sm"
                onChange={(e) => {
                  setSubCategoryId(e.target.value);
                  setAllProducts([]);
                }}
                disabled={subCategoryOptions.length === 0}
              >
                <option value="">{t("pos.sale.allSubCategories")}</option>
                {subCategoryOptions.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </Select>

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-9 w-full gap-1.5 px-2.5 sm:col-span-2 xl:col-span-1 xl:w-auto"
                disabled={!hasCategoryFilters}
                onClick={resetCategoryFilters}
                title={t("pos.sale.resetCategories")}
              >
                <RotateCcw className="size-3.5 shrink-0" />
                {t("pos.sale.resetCategories")}
              </Button>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <PosFilterTabs
                value={stockFilter}
                options={STOCK_STATUS_FILTERS}
                onChange={setStockFilter}
                getLabel={(value) => t(`pos.filters.stock.${value}`)}
                align="start"
                className="min-w-0 w-full sm:flex-1"
              />
              <div className="flex shrink-0 items-center gap-2 self-stretch sm:self-auto">
                <span className="whitespace-nowrap text-xs font-medium text-muted-foreground">
                  {t("pos.common.batchSize")}
                </span>
                <Select
                  aria-label={t("pos.common.batchSize")}
                  value={String(productLimit)}
                    onChange={(event) =>
                      setProductLimit(Number(event.target.value))
                    }
                  className="h-9 w-[4.75rem] shrink-0 text-sm"
                >
                  {PAGE_SIZE_OPTIONS.saleProducts.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-4">
            {productQuery.isFetching &&
              productPage === 1 &&
              allProducts.length === 0 && <CardGridSkeleton />}
          {productQuery.isError && <ErrorState />}
          {!productQuery.isFetching && allProducts.length === 0 && (
            <EmptyState message={t("pos.sale.noProducts")} />
          )}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-[repeat(auto-fill,minmax(168px,1fr))]">
            {allProducts.map((product) => (
              <SaleProductCard
                key={product.productId}
                product={product}
                onAdd={() => addProductToCart(product)}
              />
            ))}
          </div>

          {hasMoreProducts && (
            <div className="mt-6 flex flex-col items-center gap-2.5 pb-1">
              {totalProducts > 0 && !productQuery.isFetching && (
                <p className="text-xs font-medium text-muted-foreground/80">
                  {t("pos.sale.productsShown", {
                    shown: allProducts.length,
                    total: totalProducts,
                  })}
                </p>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={productQuery.isFetching}
                onClick={() => setProductPage(productPage + 1)}
                className="h-9 min-w-[9.5rem] rounded-full border-border/70 bg-card px-5 text-sm font-medium shadow-sm hover:bg-muted/40"
              >
                {productQuery.isFetching ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    {t("pos.common.loading")}
                  </>
                ) : (
                  <>
                    <ChevronDown className="size-3.5 text-muted-foreground" />
                    {t("pos.sale.loadMore")}
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      </div>

      {mobileView === "products" && cart.length > 0 && (
        <div className="shrink-0 border-t border-border bg-card p-3 lg:hidden">
          <Button
            type="button"
            className="h-11 w-full justify-between text-sm font-semibold"
            onClick={() => setMobileView("cart")}
          >
            <span className="flex items-center gap-1.5">
              <ShoppingCart className="size-4" />
              {t("pos.sale.cartItems", { count: cartItemCount })}
            </span>
            <span className="flex items-center gap-1.5">
              {formatMoney(netTotal)}
              <span className="opacity-80">· {t("pos.sale.viewCart")}</span>
            </span>
          </Button>
        </div>
      )}
    </PosPageShell>
    {editingLine && (
      <CartItemEditModal
        line={editingLine}
        saving={updateProductMutation.isPending}
        canEditPricing={isAdmin}
        onClose={() => setEditingProductId(null)}
        onSave={(patch) =>
          handleSaveLineEdit(editingLine.product.productId, patch)
        }
      />
    )}
    {draftsOpen && (
      <DraftsModal
        drafts={drafts}
        onClose={() => setDraftsOpen(false)}
        onResume={handleResumeDraft}
        onDelete={handleDeleteDraft}
      />
    )}
    {isAdmin && restockOpen && (
      <RestockModal
        onClose={() => setRestockOpen(false)}
        onSuccess={() => showToast("success", t("pos.stock.restockSuccess"))}
      />
    )}
    <PosToaster toasts={toasts} onDismiss={dismiss} />
    </>
  );
}

function CartLineQtyInput({
  quantity,
  maxQty,
  onCommit,
  onDecrement,
  onIncrement,
}: {
  quantity: number;
  maxQty: number;
  onCommit: (qty: number) => void;
  onDecrement: () => void;
  onIncrement: () => void;
}) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState(String(quantity));
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!focused) {
      setDraft(String(quantity));
    }
  }, [quantity, focused]);

  function commitDraft() {
    const qtyNum = Math.floor(Number(draft));
    if (!Number.isFinite(qtyNum) || qtyNum < 1) {
      setDraft(String(quantity));
      return;
    }
    if (qtyNum > maxQty) {
      onCommit(qtyNum);
      setDraft(String(quantity));
      return;
    }
    if (qtyNum !== quantity) {
      onCommit(qtyNum);
    }
    setDraft(String(qtyNum));
  }

  return (
    <div className="flex items-center justify-center gap-0.5">
      <Button
        type="button"
        size="icon"
        variant="outline"
        className="size-7 shrink-0 rounded-md"
        onClick={onDecrement}
      >
        <Minus className="size-3" />
      </Button>
      <Input
        ref={inputRef}
        type="number"
        inputMode="numeric"
        min={1}
        max={maxQty}
        value={draft}
        aria-label={t("pos.sale.quantity")}
        className="h-7 w-12 shrink-0 px-1 text-center text-sm tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        onChange={(event) => setDraft(event.target.value)}
        onFocus={(event) => {
          setFocused(true);
          event.target.select();
        }}
        onBlur={() => {
          setFocused(false);
          commitDraft();
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            inputRef.current?.blur();
          }
        }}
      />
      <Button
        type="button"
        size="icon"
        variant="outline"
        className="size-7 shrink-0 rounded-md"
        onClick={onIncrement}
      >
        <Plus className="size-3" />
      </Button>
    </div>
  );
}

function CartItemEditModal({
  line,
  saving,
  canEditPricing,
  onClose,
  onSave,
}: {
  line: CartLine;
  saving: boolean;
  canEditPricing: boolean;
  onClose: () => void;
  onSave: (patch: {
    quantity: number;
    unitPrice: number;
    discount: number;
    sellingPrice: number;
    wholesaleTiers: WholesaleTier[];
    productPricingChanged: boolean;
    priceOverridden: boolean;
  }) => void | Promise<void>;
}) {
  const { t } = useTranslation();
  const maxQty = line.product.stockQty;
  const initialTiers = line.product.wholesaleTiers ?? [];
  const [quantity, setQuantity] = useState(String(line.quantity));
  const [unitPrice, setUnitPrice] = useState(String(getUnitPrice(line)));
  const [discount, setDiscount] = useState(String(getLineDiscount(line)));
  const [retailPrice, setRetailPrice] = useState(
    String(line.product.sellingPrice),
  );
  const [wholesaleTiers, setWholesaleTiers] = useState<
    WholesaleTierFormValues[]
  >(
    initialTiers.map((tier) => ({
      minQuantity: tier.minQuantity,
      unitPrice: tier.unitPrice,
    })),
  );
  const [unitPriceTouched, setUnitPriceTouched] = useState(
    line.priceOverridden ?? false,
  );

  const qtyNum = Math.floor(Number(quantity));
  const priceNum = Number(unitPrice);
  const discountNum = Number(discount);
  const retailPriceNum = Number(retailPrice);

  const tierValidation = wholesaleTiersSchema.safeParse(wholesaleTiers);
  const tierErrors = useMemo(() => {
    if (tierValidation.success) return {};
    const next: Record<number, { minQuantity?: string; unitPrice?: string }> =
      {};
    for (const issue of tierValidation.error.issues) {
      const index = issue.path[0];
      const field = issue.path[1];
      if (typeof index !== "number" || typeof field !== "string") continue;
      next[index] = {
        ...next[index],
        [field]: issue.message,
      };
    }
    return next;
  }, [tierValidation]);

  const autoUnitPrice = resolveUnitPrice(
    Number.isFinite(retailPriceNum)
      ? retailPriceNum
      : line.product.sellingPrice,
    tierValidation.success ? tierValidation.data : [],
    qtyNum > 0 ? qtyNum : line.quantity,
  ).unitPrice;

  useEffect(() => {
    if (!unitPriceTouched) {
      setUnitPrice(String(autoUnitPrice));
    }
  }, [autoUnitPrice, unitPriceTouched]);

  const tierMinQty = unitPriceTouched
    ? null
    : resolveUnitPrice(
        Number.isFinite(retailPriceNum)
          ? retailPriceNum
          : line.product.sellingPrice,
        tierValidation.success ? tierValidation.data : [],
        qtyNum > 0 ? qtyNum : line.quantity,
      ).tierMinQuantity;

  const productPricingChanged =
    canEditPricing &&
    (retailPriceNum !== line.product.sellingPrice ||
      JSON.stringify(
        tierValidation.success ? tierValidation.data : wholesaleTiers,
      ) !== JSON.stringify(initialTiers));

  const qtyError =
    !Number.isFinite(qtyNum) || qtyNum < 1
      ? t("pos.sale.editQtyMin")
      : qtyNum > maxQty
        ? t("pos.sale.maxStockReached", { name: line.product.name })
        : null;
  const priceError =
    canEditPricing && (!Number.isFinite(priceNum) || priceNum < 0)
      ? t("pos.validation.minZero")
      : null;
  const retailPriceError =
    canEditPricing && (!Number.isFinite(retailPriceNum) || retailPriceNum < 0)
      ? t("pos.validation.minZero")
      : null;
  const discountError =
    !Number.isFinite(discountNum) || discountNum < 0
      ? t("pos.validation.minZero")
      : discountNum > (canEditPricing ? priceNum : autoUnitPrice)
        ? t("pos.sale.editDiscountTooHigh")
        : null;

  const hasError = Boolean(
    qtyError ||
      priceError ||
      retailPriceError ||
      discountError ||
      (canEditPricing && !tierValidation.success),
  );
  const effectiveUnitPrice = canEditPricing ? priceNum : autoUnitPrice;
  const lineTotal =
    Math.max(effectiveUnitPrice - discountNum, 0) * (qtyNum > 0 ? qtyNum : 0);

  function handleSubmit() {
    if (hasError || (canEditPricing && !tierValidation.success)) return;
    const priceOverridden =
      canEditPricing &&
      (unitPriceTouched || Math.abs(priceNum - autoUnitPrice) > 0.001);
    void onSave({
      quantity: qtyNum,
      unitPrice: effectiveUnitPrice,
      discount: discountNum,
      sellingPrice: canEditPricing ? retailPriceNum : line.product.sellingPrice,
      wholesaleTiers: canEditPricing
        ? tierValidation.success
          ? tierValidation.data
          : initialTiers
        : initialTiers,
      productPricingChanged,
      priceOverridden,
    });
  }

  return (
    <PosModal
      title={t("pos.sale.editItem")}
      description={line.product.name}
      onClose={onClose}
      closeLabel={t("pos.sale.cancel")}
    >
      <div className="mt-4 max-h-[min(70vh,640px)] space-y-4 overflow-y-auto pr-1">
        {!unitPriceTouched && tierMinQty !== null && (
          <p className="rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-xs text-primary">
            {t("pos.sale.wholesaleTierApplied", { qty: tierMinQty })}
          </p>
        )}

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground">
            {t("pos.sale.quantity")}
          </label>
          <Input
            type="number"
            min={1}
            max={maxQty}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            autoFocus
          />
          {qtyError && (
            <p className="text-xs font-medium text-destructive">{qtyError}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground">
            {t("pos.sale.unitPrice")}
          </label>
          <Input
            type="number"
            min={0}
            value={unitPrice}
            disabled={!canEditPricing}
            onChange={(e) => {
              setUnitPriceTouched(true);
              setUnitPrice(e.target.value);
            }}
          />
          {priceError && (
            <p className="text-xs font-medium text-destructive">{priceError}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground">
            {t("pos.sale.itemDiscount")}
          </label>
          <Input
            type="number"
            min={0}
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
          />
          {discountError && (
            <p className="text-xs font-medium text-destructive">
              {discountError}
            </p>
          )}
        </div>

        {canEditPricing && (
        <div className="rounded-lg border border-border/60 bg-muted/20 p-3 space-y-3">
          <div>
            <p className="text-sm font-semibold text-foreground">
              {t("pos.sale.productPricing")}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {t("pos.sale.productPricingHint")}
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">
              {t("pos.products.retailPrice")}
            </label>
            <Input
              type="number"
              min={0}
              value={retailPrice}
              onChange={(e) => setRetailPrice(e.target.value)}
            />
            {retailPriceError && (
              <p className="text-xs font-medium text-destructive">
                {retailPriceError}
              </p>
            )}
          </div>

          <WholesaleTiersInput
            tiers={wholesaleTiers}
            onChange={setWholesaleTiers}
            tierErrors={tierErrors}
          />
        </div>
        )}

        <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/30 px-3 py-2 text-sm">
          <span className="text-muted-foreground">
            {t("pos.sale.lineTotal")}
          </span>
          <span className="font-semibold tabular-nums">
            {formatMoney(lineTotal)}
          </span>
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={saving}
          >
            {t("pos.sale.cancel")}
          </Button>
          <Button
            type="button"
            disabled={hasError || saving}
            onClick={handleSubmit}
          >
            {saving && <Loader2 className="mr-2 size-4 animate-spin" />}
            {t("pos.sale.save")}
          </Button>
        </div>
      </div>
    </PosModal>
  );
}

function DraftsModal({
  drafts,
  onClose,
  onResume,
  onDelete,
}: {
  drafts: SaleDraft[];
  onClose: () => void;
  onResume: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const { t } = useTranslation();

  return (
    <PosModal
      title={t("pos.sale.drafts")}
      onClose={onClose}
      closeLabel={t("pos.sale.cancel")}
    >
      <div className="mt-4">
        {drafts.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border/70 px-4 py-10 text-center text-sm text-muted-foreground">
            {t("pos.sale.noDrafts")}
          </p>
        ) : (
          <ul className="space-y-2">
            {drafts.map((draft) => {
              const itemCount = draft.lines.reduce(
                (sum, line) => sum + line.quantity,
                0,
              );
              const total = calcNetTotal(
                draft.lines,
                draft.checkout.orderDiscount,
              );
              return (
                <li
                  key={draft.id}
                  className="flex items-center gap-3 rounded-lg border border-border/70 bg-card px-3 py-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">
                      {draft.label}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {t("pos.sale.cartItems", { count: itemCount })} ·{" "}
                      {formatMoney(total)} ·{" "}
                      {formatDateTime(new Date(draft.createdAt).toISOString())}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    className="h-8 shrink-0"
                    onClick={() => onResume(draft.id)}
                  >
                    {t("pos.sale.resume")}
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="size-8 shrink-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => onDelete(draft.id)}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </PosModal>
  );
}

function SaleCartEmpty() {
  const { t } = useTranslation();

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-14 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl border border-border/70 bg-muted/40">
        <ShoppingCart
          className="size-6 text-muted-foreground"
          strokeWidth={1.75}
        />
      </div>
      <p className="mt-4 text-sm font-medium text-foreground">
        {t("pos.sale.emptyCart")}
      </p>
      <p className="mt-1.5 max-w-[220px] text-xs leading-relaxed text-muted-foreground">
        {t("pos.sale.emptyCartHint")}
      </p>
    </div>
  );
}

function SaleSuccessScreen({
  order,
  onNewSale,
}: {
  order: OrderDetail;
  onNewSale: () => void;
}) {
  const { t } = useTranslation();
  const receiptQuery = useOrderReceipt(order.id);
  const { paperWidthMm, isA4 } = useReceiptPrintSettings();
  const netTotal = getOrderNetTotal(order);
  const changeAmount = toMoney(order.payment?.changeAmount);
  const balanceDue = toMoney(order.balanceDue);

  return (
    <PosPageShell>
      <div className="mx-auto max-w-2xl">
        <PageHeader
          title={t("pos.sale.successTitle")}
          description={order.invoiceNumber}
        />
        <div className="rounded-xl border border-border/70 bg-card p-6 shadow-card">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                {t("pos.orders.invoice")}
              </span>
              <span className="font-medium">{order.invoiceNumber}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">
                {t("pos.orders.status")}
              </span>
              <OrderStatusBadge status={order.status} />
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                {t("pos.sale.total")}
              </span>
              <span className="text-lg font-bold text-primary">
                {formatMoney(netTotal)}
              </span>
            </div>
            {changeAmount > 0 && (
              <div className="flex justify-between text-success-foreground">
                <span>{t("pos.sale.change")}</span>
                <span className="font-bold">{formatMoney(changeAmount)}</span>
              </div>
            )}
            {balanceDue > 0 && (
              <div className="flex justify-between text-warning-foreground">
                <span>{t("pos.orders.balanceDue")}</span>
                <span className="font-bold">{formatMoney(balanceDue)}</span>
              </div>
            )}
            {order.notes?.trim() && (
              <div className="rounded-lg border border-border/60 bg-muted/30 px-3 py-2">
                <p className="text-xs font-semibold text-muted-foreground">
                  {t("pos.sale.orderNotes")}
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-foreground">
                  {order.notes}
                </p>
              </div>
            )}
          </div>

          {receiptQuery.isLoading && (
            <div className="mt-4">
              <LoadingState label={t("pos.common.loading")} />
            </div>
          )}

          {receiptQuery.data && (
            <>
              <ReceiptPrintStyle paperWidthMm={paperWidthMm} isA4={isA4} />
            <div
              id="receipt-print"
                className="mx-auto mt-4 space-y-2 rounded-lg border border-border bg-muted p-4 text-sm"
                style={
                  {
                    "--receipt-paper-width": `${paperWidthMm}mm`,
                    maxWidth: `${paperWidthMm}mm`,
                  } as CSSProperties
                }
            >
                <div className="mx-auto mb-2 h-10 w-10 overflow-hidden rounded-full">
                  <img
                    src="/receipt-logo.png"
                    alt="Receipt logo"
                    className="h-full w-full scale-150 object-cover object-center"
                  />
                </div>
              <p className="font-bold">
                {receiptQuery.data.shopInfo.name || t("pos.header.storeName")}
              </p>
              <p className="text-muted-foreground">
                {formatDateTime(receiptQuery.data.date)}
              </p>
              <p>{receiptQuery.data.customer.name}</p>
                <ReceiptItemLines items={receiptQuery.data.items} />
              {receiptQuery.data.notes?.trim() && (
                <div className="rounded-md border border-border/60 bg-muted/40 px-3 py-2">
                  <p className="text-xs font-semibold text-muted-foreground">
                    {t("pos.sale.orderNotes")}
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-sm">
                    {receiptQuery.data.notes}
                  </p>
                </div>
              )}
              <div className="flex justify-between border-t pt-2 font-bold">
                <span>{t("pos.orders.total")}</span>
                  <span>
                    {formatMoney(getOrderNetTotal(receiptQuery.data))}
                  </span>
              </div>
            </div>
            </>
          )}

          <div className="mt-6 grid gap-2 sm:grid-cols-2">
            <Button
              variant="outline"
              onClick={() => window.print()}
              disabled={!receiptQuery.data}
            >
              {t("pos.orders.print")}
            </Button>
            <Button onClick={onNewSale}>{t("pos.sale.newSale")}</Button>
          </div>
        </div>
      </div>
    </PosPageShell>
  );
}

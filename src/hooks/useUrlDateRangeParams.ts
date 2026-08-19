import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useUrlStringParam } from "@/hooks/useUrlQuery";
import {
  getDateRangeFilterError,
  isDateRangeFilterValid,
} from "@/validation/filter.validation";

type UrlDateRangeOptions = {
  fromDefault?: string;
  toDefault?: string;
  resetPage?: boolean;
};

export function useUrlDateRangeParams(options: UrlDateRangeOptions = {}) {
  const { t } = useTranslation();
  const fromDefault = options.fromDefault ?? "";
  const toDefault = options.toDefault ?? "";
  const resetPage = options.resetPage ?? true;

  const [fromDate, setFromRaw] = useUrlStringParam("from", fromDefault);
  const [toDate, setToRaw] = useUrlStringParam("to", toDefault);
  const [blockedError, setBlockedError] = useState<string | null>(null);

  const dateRangeValid = useMemo(
    () => isDateRangeFilterValid(t, fromDate, toDate),
    [t, fromDate, toDate],
  );

  const dateRangeError = useMemo(() => {
    if (blockedError) {
      return blockedError;
    }
    return getDateRangeFilterError(t, fromDate, toDate);
  }, [blockedError, fromDate, t, toDate]);

  const setFromDate = useCallback(
    (nextValue: string) => {
      if (!isDateRangeFilterValid(t, nextValue, toDate)) {
        setBlockedError(getDateRangeFilterError(t, nextValue, toDate));
        return;
      }
      setBlockedError(null);
      setFromRaw(nextValue, { resetPage });
    },
    [resetPage, setFromRaw, t, toDate],
  );

  const setToDate = useCallback(
    (nextValue: string) => {
      if (!isDateRangeFilterValid(t, fromDate, nextValue)) {
        setBlockedError(getDateRangeFilterError(t, fromDate, nextValue));
        return;
      }
      setBlockedError(null);
      setToRaw(nextValue, { resetPage });
    },
    [fromDate, resetPage, setToRaw, t],
  );

  const clearFromDate = useCallback(() => {
    setBlockedError(null);
    setFromRaw("", { resetPage });
  }, [resetPage, setFromRaw]);

  const clearToDate = useCallback(() => {
    setBlockedError(null);
    setToRaw("", { resetPage });
  }, [resetPage, setToRaw]);

  return {
    fromDate,
    toDate,
    setFromDate,
    setToDate,
    clearFromDate,
    clearToDate,
    dateRangeValid,
    dateRangeError,
  };
}

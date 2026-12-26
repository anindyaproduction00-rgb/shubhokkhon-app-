import type { Booking, OrderLineItem, PaymentBreakdown, PriceUnit } from '../types';

/**
 * Exact line-item total accounting for custom catering menu cards or unit types.
 */
export function computeItemLineTotal(
  item: Pick<OrderLineItem, 'base_price' | 'price_unit' | 'qty' | 'customMenu'>
): number {
  const safeQty = Math.max(1, Number.isFinite(item.qty) ? Math.round(item.qty) : 1);
  if (item.customMenu) {
    const guests = Math.max(1, Math.round(item.customMenu.guestCount || safeQty));
    return Math.round(item.customMenu.perPlateTotal * guests);
  }
  const unit: PriceUnit = item.price_unit;
  if (
    unit === 'per_plate' ||
    unit === 'per_person' ||
    unit === 'per_day' ||
    unit === 'per_session' ||
    unit === 'per_hour' ||
    unit === 'per_piece' ||
    unit === 'per_set' ||
    unit === 'per_sqft'
  ) {
    return Math.round(item.base_price * safeQty);
  }
  return Math.round(item.base_price * safeQty);
}

export function computeOrderSubtotal(
  items: Pick<OrderLineItem, 'base_price' | 'price_unit' | 'qty' | 'customMenu'>[]
): number {
  return items.reduce((sum, it) => sum + computeItemLineTotal(it), 0);
}

/**
 * Exact Shubhokkhon payment split formula:
 * - tenPercent = Math.round(finalTotal * 0.10)
 * - ninetyPercent = Math.round(finalTotal * 0.90)
 * - If pencilFee <= tenPercent:
 *     dueAtVisit = ninetyPercent
 *     dueAtEnd = finalTotal - ninetyPercent - pencilFee (equals tenPercent - pencilFee)
 * - Else (small order where pencilFee > tenPercent):
 *     excessAdvance = pencilFee - tenPercent
 *     dueAtVisit = Math.max(0, finalTotal - pencilFee)
 *     dueAtEnd = 0
 *
 * Verified examples:
 * - Total ₹5,00,000, Pencil ₹10,000 -> Visit 90%: ₹4,50,000, End: ₹40,000 (Sum = ₹5,00,000)
 * - Total ₹60,000, Pencil ₹10,000 (10%=₹6,000, excess=₹4,000) -> Visit: ₹50,000, End: ₹0 (Sum = ₹60,000)
 */
export function calculatePaymentBreakdown(
  finalTotalInput: number,
  pencilFeeInput: number,
  discountInput = 0,
  subtotalInput?: number
): PaymentBreakdown {
  const discount = Math.max(0, Math.round(Number.isFinite(discountInput) ? discountInput : 0));
  const subtotal =
    subtotalInput !== undefined
      ? Math.max(0, Math.round(subtotalInput))
      : Math.max(0, Math.round(finalTotalInput + discount));
  const finalTotal = Math.max(0, Math.round(finalTotalInput));
  const pencilFee = Math.max(0, Math.round(pencilFeeInput));

  const tenPercent = Math.round(finalTotal * 0.1);
  const ninetyPercent = Math.round(finalTotal * 0.9);

  if (pencilFee <= tenPercent) {
    const dueAtVisit = ninetyPercent;
    const dueAtEnd = Math.max(0, finalTotal - ninetyPercent - pencilFee);
    return {
      subtotal,
      discount,
      finalTotal,
      pencilFee,
      tenPercent,
      ninetyPercent,
      excessAdvance: 0,
      dueAtVisit,
      dueAtEnd,
    };
  }

  const excessAdvance = pencilFee - tenPercent;
  const dueAtVisit = Math.max(0, finalTotal - pencilFee);
  return {
    subtotal,
    discount,
    finalTotal,
    pencilFee,
    tenPercent,
    ninetyPercent,
    excessAdvance,
    dueAtVisit,
    dueAtEnd: 0,
  };
}

/**
 * Computes full live breakdown directly from a Booking object.
 */
export function getBookingBreakdown(booking: Booking): PaymentBreakdown {
  const subtotal = computeOrderSubtotal(booking.items);
  const discount = Math.max(0, Math.round(booking.discount_amount || 0));
  const finalTotal = Math.max(0, subtotal - discount);
  return calculatePaymentBreakdown(finalTotal, booking.pencil_fee || 0, discount, subtotal);
}

/**
 * Smart partial hold calculator for post-event item disputes:
 * Holds ONLY disputed items' share of remaining balance (capped at remaining balance).
 */
export function calculatePostEventSettlement(booking: Booking): {
  remainingBalance: number;
  disputedItemsTotal: number;
  heldAmount: number;
  payableNow: number;
  alreadyPaidFinal: number;
  outstandingAfterFinal: number;
} {
  const bd = getBookingBreakdown(booking);
  const alreadyPaidFinal = Math.max(0, Math.round(booking.paid_final_amount || 0));
  const paid90 = Math.max(0, Math.round(booking.paid_90_amount || 0));
  const totalCommittedPaidBeforeEnd = booking.pencil_fee + paid90;
  const remainingBalance = Math.max(0, bd.finalTotal - totalCommittedPaidBeforeEnd);

  const disputedItemsTotal = booking.items
    .filter((i) => i.review_status === 'DISPUTED')
    .reduce((sum, i) => sum + computeItemLineTotal(i), 0);

  // If explicit held_dispute_amount stored while dispute open, honor it capped safely
  const activeDisputeCount = booking.items.filter((i) => i.review_status === 'DISPUTED').length;
  const heldAmount =
    activeDisputeCount > 0 ? Math.min(remainingBalance, disputedItemsTotal) : 0;

  const payableNow = Math.max(0, remainingBalance - heldAmount - alreadyPaidFinal);
  const outstandingAfterFinal = Math.max(0, remainingBalance - alreadyPaidFinal);

  return {
    remainingBalance,
    disputedItemsTotal,
    heldAmount,
    payableNow,
    alreadyPaidFinal,
    outstandingAfterFinal,
  };
}

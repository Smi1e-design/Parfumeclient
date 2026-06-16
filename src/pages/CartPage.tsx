import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "react-hot-toast";
import { Link } from "react-router-dom";
import { cartApi, ordersApi } from "../api/services";
import { PaymentMethodSelector } from "../components/PaymentMethodSelector";
import { PerfumeImage } from "../components/PerfumeImage";
import { useAppSelector } from "../store";

const paymentMethods = [
  { id: "card", title: "Card", subtitle: "Pay with a selected card", icon: "card" },
  { id: "cash", title: "Cash on delivery", subtitle: "Pay when the courier arrives", icon: "cash" }
] as const;

const cardBrands = [
  { id: "visa", title: "Visa", subtitle: "Classic international card", icon: "visa" },
  { id: "mastercard", title: "Mastercard", subtitle: "Everyday premium payments", icon: "mastercard" },
  { id: "amex", title: "Amex", subtitle: "Travel and concierge benefits", icon: "amex" }
] as const;

type CheckoutForm = {
  recipientName: string;
  recipientPhone: string;
  deliveryAddress: string;
  paymentMethod: string;
  paymentCardLabel: string;
  notes: string;
};

export function CartPage() {
  const queryClient = useQueryClient();
  const user = useAppSelector((state) => state.auth.user);
  const cart = useQuery({ queryKey: ["cart"], queryFn: cartApi.get });
  const [checkout, setCheckout] = useState<CheckoutForm>({
    recipientName: user?.fullName ?? "",
    recipientPhone: "",
    deliveryAddress: "",
    paymentMethod: "Card",
    paymentCardLabel: cardBrands[0].title,
    notes: ""
  });
  const [cardDetails, setCardDetails] = useState({
    cardNumber: "",
    expiry: "",
    cvv: ""
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, perfumeId, quantity }: { id: string; perfumeId: string; quantity: number }) =>
      cartApi.updateItem(id, { perfumeId, quantity }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cart"] })
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => cartApi.removeItem(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cart"] })
  });

  const checkoutMutation = useMutation({
    mutationFn: ordersApi.create,
    onSuccess: () => {
      toast.success("Order placed");
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      setCheckout((current) => ({
        ...current,
        notes: ""
      }));
      setCardDetails({
        cardNumber: "",
        expiry: "",
        cvv: ""
      });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Could not create order");
    }
  });

  const isCheckoutValid = Boolean(
    checkout.recipientName.trim()
      && checkout.recipientPhone.trim()
      && checkout.deliveryAddress.trim()
      && checkout.paymentMethod.trim()
      && (checkout.paymentMethod !== "Card" || (
        checkout.paymentCardLabel.trim()
        && cardDetails.cardNumber.replace(/\s/g, "").length >= 16
        && cardDetails.expiry.length === 5
        && cardDetails.cvv.length >= 3
      ))
  );

  return (
    <section className="container section-block cart-layout">
      <div>
        <div className="section-heading">
          <div>
            <span className="eyebrow">Cart</span>
            <h2>Checkout with confidence</h2>
          </div>
        </div>
        <div className="stack-list">
          {!cart.data?.items.length && (
            <article className="summary-card">
              <h3>Your cart is waiting</h3>
              <p className="muted">Add fragrances to start the checkout flow and choose how you want to pay.</p>
            </article>
          )}
          {cart.data?.items.map((item) => (
            <article className="stack-card" key={item.id}>
              <PerfumeImage
                imageUrl={item.imageUrl}
                thumbnailUrl={item.thumbnailUrl}
                verifiedImageUrl={item.verifiedImageUrl}
                alt={item.perfumeName}
              />
              <div>
                <Link to={`/products/${item.slug}`} className="product-name">{item.perfumeName}</Link>
                <p className="muted">${item.unitPrice.toFixed(2)} each</p>
              </div>
              <input
                type="number"
                min={1}
                value={item.quantity}
                onChange={(event) =>
                  updateMutation.mutate({
                    id: item.id,
                    perfumeId: item.perfumeId,
                    quantity: Number(event.target.value)
                  })
                }
              />
              <strong>${item.totalPrice.toFixed(2)}</strong>
              <button className="ghost-button" onClick={() => removeMutation.mutate(item.id)}>Remove</button>
            </article>
          ))}
        </div>
      </div>

      <aside className="summary-card checkout-panel">
        <h3>Complete your order</h3>

        <div className="checkout-section">
          <h4>Delivery</h4>
          <input
            placeholder="Recipient name"
            value={checkout.recipientName}
            onChange={(event) => setCheckout((current) => ({ ...current, recipientName: event.target.value }))}
          />
          <input
            placeholder="Phone number"
            value={checkout.recipientPhone}
            onChange={(event) => setCheckout((current) => ({ ...current, recipientPhone: event.target.value }))}
          />
          <textarea
            placeholder="Delivery address"
            value={checkout.deliveryAddress}
            onChange={(event) => setCheckout((current) => ({ ...current, deliveryAddress: event.target.value }))}
          />
        </div>

        <div className="checkout-section">
          <h4>Payment</h4>
          <PaymentMethodSelector
            ariaLabel="Payment method"
            options={[...paymentMethods]}
            value={checkout.paymentMethod}
            onChange={(value) => setCheckout((current) => ({ ...current, paymentMethod: value }))}
          />

          {checkout.paymentMethod === "Card" && (
            <>
              <PaymentMethodSelector
                ariaLabel="Card brand"
                options={[...cardBrands]}
                value={checkout.paymentCardLabel}
                onChange={(value) => setCheckout((current) => ({ ...current, paymentCardLabel: value }))}
              />

              <div className="card-fields-grid">
                <input
                  className="card-field-full"
                  placeholder="Card number"
                  inputMode="numeric"
                  maxLength={19}
                  autoComplete="off"
                  value={cardDetails.cardNumber}
                  onChange={(event) => {
                    const digits = event.target.value.replace(/\D/g, "").slice(0, 16);
                    const chunks = digits.match(/.{1,4}/g) ?? [];
                    setCardDetails((current) => ({
                      ...current,
                      cardNumber: chunks.join(" ")
                    }));
                  }}
                />
                <div className="card-meta-grid">
                  <input
                    placeholder="MM/YY"
                    inputMode="numeric"
                    maxLength={5}
                    autoComplete="off"
                    value={cardDetails.expiry}
                    onChange={(event) => {
                      const digits = event.target.value.replace(/\D/g, "").slice(0, 4);
                      const value = digits.length > 2
                        ? `${digits.slice(0, 2)}/${digits.slice(2)}`
                        : digits;

                      setCardDetails((current) => ({
                        ...current,
                        expiry: value
                      }));
                    }}
                  />
                  <input
                    placeholder="CVV"
                    inputMode="numeric"
                    maxLength={4}
                    autoComplete="off"
                    value={cardDetails.cvv}
                    onChange={(event) => {
                      const digits = event.target.value.replace(/\D/g, "").slice(0, 4);
                      setCardDetails((current) => ({
                        ...current,
                        cvv: digits
                      }));
                    }}
                  />
                </div>
              </div>
            </>
          )}
        </div>

        <div className="checkout-section">
          <h4>Notes</h4>
          <textarea
            placeholder="Packaging, delivery call, entrance details..."
            value={checkout.notes}
            onChange={(event) => setCheckout((current) => ({ ...current, notes: event.target.value }))}
          />
        </div>

        <div className="summary-line">
          <span>Subtotal</span>
          <strong>${cart.data?.totalPrice.toFixed(2) ?? "0.00"}</strong>
        </div>
        <div className="summary-line">
          <span>Luxury Packaging</span>
          <strong>Included</strong>
        </div>
        <div className="summary-line">
          <span>Payment</span>
          <strong>{checkout.paymentMethod === "Card" ? checkout.paymentCardLabel : "Cash on delivery"}</strong>
        </div>
        <button
          className="primary-button wide"
          onClick={() => checkoutMutation.mutate(checkout)}
          disabled={!cart.data?.items.length || !isCheckoutValid || checkoutMutation.isPending}
        >
          {checkoutMutation.isPending ? "Processing order..." : "Place Order"}
        </button>
      </aside>
    </section>
  );
}

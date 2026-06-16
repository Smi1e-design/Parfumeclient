import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ordersApi } from "../api/services";

export function OrdersPage() {
  const orders = useQuery({ queryKey: ["orders"], queryFn: ordersApi.history });

  return (
    <section className="container section-block">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Orders</span>
          <h2>Order history and status</h2>
        </div>
      </div>
      <div className="stack-list">
        {orders.data?.map((order) => (
          <article className="order-card" key={order.id}>
            <div className="order-head">
              <div>
                <strong>Order #{order.id.slice(0, 8)}</strong>
                <p className="muted">{new Date(order.createdAt).toLocaleString()}</p>
              </div>
              <span className="status-pill">{order.status}</span>
            </div>
            <div className="order-meta-grid">
              <div className="details-fact-card">
                <span className="eyebrow">Recipient</span>
                <strong>{order.recipientName}</strong>
                <p className="muted">{order.recipientPhone}</p>
              </div>
              <div className="details-fact-card">
                <span className="eyebrow">Payment</span>
                <strong>{order.paymentMethod}</strong>
                <p className="muted">{order.paymentCardLabel || "No card selected"}</p>
              </div>
            </div>
            <div className="details-fact-card">
              <span className="eyebrow">Delivery address</span>
              <strong>{order.deliveryAddress}</strong>
              {order.notes && <p className="muted">Note: {order.notes}</p>}
            </div>
            <div className="order-items">
              {order.items.map((item) => (
                <div key={item.id} className="summary-line">
                  <span><Link to={`/products/${item.slug}`} className="product-name">{item.perfumeName}</Link> x {item.quantity}</span>
                  <strong>${(item.price * item.quantity).toFixed(2)}</strong>
                </div>
              ))}
            </div>
            <div className="summary-line">
              <span>Total</span>
              <strong>${order.totalPrice.toFixed(2)}</strong>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

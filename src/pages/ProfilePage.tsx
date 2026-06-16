import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "react-hot-toast";
import { usersApi } from "../api/services";
import { useAppSelector } from "../store";

export function ProfilePage() {
  const queryClient = useQueryClient();
  const user = useAppSelector((state) => state.auth.user);
  const profile = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: () => usersApi.getById(user!.id),
    enabled: Boolean(user?.id)
  });

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    phoneNumber: "",
    address: ""
  });

  const saveMutation = useMutation({
    mutationFn: usersApi.updateProfile,
    onSuccess: () => {
      toast.success("Profile updated");
      queryClient.invalidateQueries({ queryKey: ["profile", user?.id] });
    }
  });

  const source = profile.data;
  const values = {
    firstName: form.firstName || source?.firstName || "",
    lastName: form.lastName || source?.lastName || "",
    phoneNumber: form.phoneNumber || source?.phoneNumber || "",
    address: form.address || source?.address || ""
  };

  return (
    <section className="container section-block profile-layout">
      <div className="summary-card">
        <span className="eyebrow">Profile</span>
        <h2>{source?.firstName} {source?.lastName}</h2>
        <p>{source?.email}</p>
        <div className="summary-line"><span>Role</span><strong>{source?.role}</strong></div>
        <div className="summary-line"><span>Orders</span><strong>{source?.ordersCount ?? 0}</strong></div>
        <div className="summary-line"><span>Favorites</span><strong>{source?.favoritesCount ?? 0}</strong></div>
      </div>

      <div className="filter-card form-card">
        <h3>Edit Details</h3>
        <input value={values.firstName} onChange={(event) => setForm((current) => ({ ...current, firstName: event.target.value }))} placeholder="First name" />
        <input value={values.lastName} onChange={(event) => setForm((current) => ({ ...current, lastName: event.target.value }))} placeholder="Last name" />
        <input value={values.phoneNumber} onChange={(event) => setForm((current) => ({ ...current, phoneNumber: event.target.value }))} placeholder="Phone number" />
        <textarea value={values.address} onChange={(event) => setForm((current) => ({ ...current, address: event.target.value }))} placeholder="Address" />
        <button className="primary-button" onClick={() => saveMutation.mutate(values)}>Save Profile</button>
      </div>
    </section>
  );
}

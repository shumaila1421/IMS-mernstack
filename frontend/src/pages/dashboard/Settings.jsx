import { useContext, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { UserStore } from "../../context/UserContext";
import { changePassword, updateProfile } from "../../services/user.service";

const labelClass = "mb-2 block text-sm font-medium text-slate-700";

const inputClass =
  "w-full rounded-lg border border-transparent bg-slate-100 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:bg-white";

const emptyPasswords = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

export default function Settings() {
  const { user, updateUser } = useContext(UserStore);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, reset } = useForm({
    defaultValues: { name: user?.name, email: user?.email, ...emptyPasswords },
  });

  function handleCancel() {
    reset({ name: user?.name, email: user?.email, ...emptyPasswords });
  }

  async function onSubmit(data) {
    const wantsPasswordChange =
      data.currentPassword || data.newPassword || data.confirmPassword;

    const profileChanged =
      data.name.trim() !== user?.name ||
      data.email.trim().toLowerCase() !== user?.email;

    if (!wantsPasswordChange && !profileChanged) {
      toast("Nothing to update");
      return;
    }

    if (wantsPasswordChange) {
      if (!data.currentPassword || !data.newPassword || !data.confirmPassword) {
        toast.error("Fill all three password fields to change your password");
        return;
      }

      if (data.newPassword.length < 6) {
        toast.error("New password must be at least 6 characters");
        return;
      }

      if (data.newPassword !== data.confirmPassword) {
        toast.error("New passwords do not match");
        return;
      }
    }

    try {
      setSaving(true);

      if (wantsPasswordChange) {
        await changePassword({
          currentPassword: data.currentPassword,
          newPassword: data.newPassword,
        });
      }

      let latestUser = user;

      if (profileChanged) {
        const res = await updateProfile({
          name: data.name,
          email: data.email,
        });

        latestUser = res.user;
        updateUser(res.user);
      }

      toast.success("Settings updated successfully");

      reset({
        name: latestUser?.name,
        email: latestUser?.email,
        ...emptyPasswords,
      });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update settings");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-6">
      <div className="mb-8 mx-auto max-w-3xl">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Logged in as <span className="capitalize">{user?.role}</span>. Leave
          the password fields empty if you only want to update your profile.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="max-w-3xl mx-auto">
        <div className="grid grid-cols-1 gap-x-10 gap-y-6 md:grid-cols-2">
          <div>
            <label className={labelClass}>Name</label>
            <input
              type="text"
              {...register("name")}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Email</label>
            <input
              type="email"
              {...register("email")}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Current Password</label>
            <input
              type="password"
              {...register("currentPassword")}
              autoComplete="current-password"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>New Password</label>
            <input
              type="password"
              {...register("newPassword")}
              autoComplete="new-password"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Confirm New Password</label>
            <input
              type="password"
              {...register("confirmPassword")}
              autoComplete="new-password"
              className={inputClass}
            />
          </div>
        </div>

        <div className="mt-8 flex justify-center gap-10">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-emerald-800 px-8 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Updating..." : "Update"}
          </button>

          <button
            type="button"
            onClick={handleCancel}
            disabled={saving}
            className="rounded-lg border border-slate-300 px-8 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

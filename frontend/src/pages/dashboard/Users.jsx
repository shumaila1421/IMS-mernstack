import { useContext, useState } from "react";
import toast from "react-hot-toast";
import { UserStore } from "../../context/UserContext";
import { getUsers, updateUserRole } from "../../services/user.service";
import useFetch from "../../hooks/useFetch";
import useListControls from "../../hooks/useListControls";
import SearchFilterBar from "../../components/ui/SearchFilterBar";
import Pagination from "../../components/ui/Pagination";
import EmptyState from "../../components/ui/EmptyState";
import { ROLE_LIST, ROLE_BADGE_STYLES } from "../../lib/constants";
import { formatDate } from "../../lib/formatters";
import ConfirmModal from "../../components/ui/ConfirmModal";
import AddUserModal from "../../components/users/AddUserModal";
import Loading from "../../components/ui/Loading";
import ErrorMessage from "../../components/ui/ErrorMessage";
import PageHeader from "../../components/ui/PageHeader";

export default function Users() {
  const {
    data: users,
    setData: setUsers,
    loading,
    error,
  } = useFetch(getUsers, {
    key: "users",
    errorMessage: "Users couldn't load",
  });

  const list = useListControls(users, {
    searchFields: (user) => [user.name, user.email],
    filterFns: {
      role: (user, value) => user.role === value,
    },
  });

  const [pendingChange, setPendingChange] = useState(null);
  const [showAddUser, setShowAddUser] = useState(false);

  const { user: currentUser } = useContext(UserStore);

  async function handleConfirm() {
    const { target, role } = pendingChange;
    setPendingChange(null);

    try {
      const res = await updateUserRole(target._id, role);

      setUsers((current) =>
        current.map((user) => (user._id === target._id ? res.user : user)),
      );

      toast.success(res.message);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to change role");
    }
  }

  function handleCreated(newUser) {
    setUsers((current) => [newUser, ...current]);
    setShowAddUser(false);
  }

  if (loading) {
    return <Loading text="Loading users..." />;
  }

  if (error) {
    return <ErrorMessage message={error} />;
  }

  return (
    <div className="p-6">
      <PageHeader
        title="Users"
        description="Add users and manage who can do what. Public signups start as Staff."
        actionText="Add User"
        onAction={() => setShowAddUser(true)}
      />

      <SearchFilterBar
        search={list.search}
        onSearchChange={list.setSearch}
        placeholder="Search by name or email"
        showClear={list.hasActiveControls}
        onClear={list.resetControls}
        filters={[
          {
            name: "role",
            value: list.filters.role,
            onChange: (value) => list.setFilter("role", value),
            allLabel: "All Roles",
            options: ROLE_LIST.map((role) => ({ value: role, label: role })),
          },
        ]}
      />

      {users.length > 0 && list.totalItems === 0 ? (
        <EmptyState
          title="No matching users"
          text="Try a different search or role."
          actionText="Clear filters"
          onAction={list.resetControls}
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-100 text-gray-600">
                <tr>
                  <th className="px-6 py-4 font-medium">Name</th>
                  <th className="px-6 py-4 font-medium">Email</th>
                  <th className="px-6 py-4 font-medium">Role</th>
                  <th className="px-6 py-4 font-medium">Joined</th>
                </tr>
              </thead>

              <tbody>
                {list.pageItems.map((user) => {
                  const isYou = user._id === currentUser?._id;

                  return (
                    <tr
                      key={user._id}
                      className="border-t border-gray-200 hover:bg-gray-50"
                    >
                      <td className="px-6 py-4 font-medium text-gray-800">
                        {user.name}
                        {isYou && (
                          <span className="ml-2 text-xs text-gray-500">
                            (You)
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4 text-gray-600">{user.email}</td>

                      <td className="px-6 py-4">
                        {isYou ? (
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${ROLE_BADGE_STYLES[user.role]}`}
                          >
                            {user.role}
                          </span>
                        ) : (
                          <select
                            value={user.role}
                            onChange={(e) =>
                              setPendingChange({
                                target: user,
                                role: e.target.value,
                              })
                            }
                            className="rounded-lg border border-gray-300 px-3 py-1.5 capitalize outline-none focus:border-green-700"
                          >
                            {ROLE_LIST.map((role) => (
                              <option key={role} value={role}>
                                {role}
                              </option>
                            ))}
                          </select>
                        )}
                      </td>

                      <td className="px-6 py-4 text-gray-600">
                        {formatDate(user.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <Pagination
            page={list.page}
            pageSize={list.pageSize}
            totalItems={list.totalItems}
            onPageChange={list.setPage}
          />
        </>
      )}

      {showAddUser && (
        <AddUserModal
          onClose={() => setShowAddUser(false)}
          onCreated={handleCreated}
        />
      )}

      <ConfirmModal
        isOpen={Boolean(pendingChange)}
        title="Change Role"
        message={`Change ${pendingChange?.target.name}'s role from ${pendingChange?.target.role} to ${pendingChange?.role}?`}
        onConfirm={handleConfirm}
        onCancel={() => setPendingChange(null)}
        confirmText="Change Role"
      />
    </div>
  );
}

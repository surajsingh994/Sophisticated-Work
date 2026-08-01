import React from "react";
import { MemberManager } from "../../components/members/MemberManager";

export function UserAdministration() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Member Administration</h1>
        <p className="text-gray-500">Manage all members across your workspace. Suspend, archive, and assign roles.</p>
      </div>
      <MemberManager />
    </div>
  );
}

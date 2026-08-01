import React, { useState } from "react";
import { useOrganization } from "../../contexts/OrganizationContext";
import { Building, Search, Plus, Edit2, Trash2 } from "lucide-react";
import { Button } from "../../components/ui/button";

export function DepartmentManagement() {
  const { departments } = useOrganization();
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = (departments || []).filter(d => 
    d.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50">Departments</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage workspace departments and organizational structure.
          </p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" /> Add Department
        </Button>
      </div>

      <div className="bg-white dark:bg-gray-900 border rounded-xl overflow-hidden shadow-sm">
        <div className="p-4 border-b bg-gray-50 dark:bg-gray-800 flex items-center gap-2">
          <Search className="w-4 h-4 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search departments..." 
            className="bg-transparent border-none focus:ring-0 text-sm flex-1"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="divide-y">
          {filtered.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              <Building className="w-12 h-12 mx-auto text-gray-300 mb-3" />
              <p>No departments found.</p>
            </div>
          ) : (
            filtered.map(dept => (
              <div key={dept.id} className="p-4 flex items-center justify-between hover:bg-gray-50 dark:bg-gray-800">
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-gray-50">{dept.name}</h3>
                  {dept.description && <p className="text-sm text-gray-500 mt-1">{dept.description}</p>}
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm">
                    <Edit2 className="w-4 h-4 text-gray-500" />
                  </Button>
                  <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

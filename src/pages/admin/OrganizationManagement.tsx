import React from "react";
import { useAdmin } from "../../contexts/AdminContext";
import { Building, Globe, MapPin, Clock, Edit2 } from "lucide-react";
import { Button } from "../../components/ui/button";

export function OrganizationManagement() {
  const { organization } = useAdmin();

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Organization Profile
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage corporate identity and global settings.
          </p>
        </div>
        <Button className="bg-[#067400] hover:bg-[#055c00] text-white gap-2">
          <Edit2 className="w-4 h-4" /> Edit Profile
        </Button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-gray-100 to-gray-200"></div>
        <div className="px-8 pb-8 relative">
          <div className="absolute -top-12 left-8 w-24 h-24 bg-white rounded-xl border-4 border-white shadow-sm flex items-center justify-center text-3xl font-bold text-gray-400 bg-gray-50">
            {organization.name.charAt(0)}
          </div>

          <div className="pt-16 max-w-2xl">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {organization.name}
            </h2>
            <p className="text-gray-500 mb-6">
              Enterprise plan active • 500 user licenses
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-1 flex items-center gap-2">
                  <Globe className="w-4 h-4" /> Primary Domain
                </h3>
                <p className="text-gray-900 font-medium">
                  {organization.domain}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-1 flex items-center gap-2">
                  <MapPin className="w-4 h-4" /> Headquarters
                </h3>
                <p className="text-gray-900 font-medium">San Francisco, CA</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-1 flex items-center gap-2">
                  <Clock className="w-4 h-4" /> Timezone
                </h3>
                <p className="text-gray-900 font-medium">
                  {organization.regionalSettings.timezone}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-1">
                  Language
                </h3>
                <p className="text-gray-900 font-medium">
                  {organization.regionalSettings.language}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="font-bold text-gray-900 mb-4">Verified Domains</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 border border-gray-100 rounded-lg bg-gray-50">
              <span className="font-medium text-gray-900">
                {organization.domain}
              </span>
              <span className="text-xs font-medium bg-emerald-100 text-emerald-700 px-2 py-1 rounded">
                Primary
              </span>
            </div>
            <div className="flex items-center justify-between p-3 border border-gray-100 rounded-lg bg-gray-50">
              <span className="font-medium text-gray-900">
                product.{organization.domain}
              </span>
              <span className="text-xs font-medium bg-emerald-100 text-emerald-700 px-2 py-1 rounded">
                Verified
              </span>
            </div>
            <Button variant="outline" className="w-full mt-2 border-dashed">
              Add Domain
            </Button>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="font-bold text-gray-900 mb-4">Branding</h3>
          <p className="text-sm text-gray-500 mb-6">
            Customize the platform appearance for all workspaces.
          </p>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Primary Color
              </label>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded bg-[#067400] border border-gray-200 shadow-sm"></div>
                <span className="text-sm font-mono text-gray-500">#067400</span>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Logo
              </label>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded bg-gray-100 border border-gray-200 flex items-center justify-center">
                  <Building className="w-5 h-5 text-gray-400" />
                </div>
                <Button variant="outline" size="sm">
                  Upload Logo
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import React from "react";
import { useClient } from "../../contexts/ClientContext";
import { Mail, Phone, Linkedin, MoreVertical, Plus } from "lucide-react";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";

export function ClientContacts({ clientId }: { clientId: string }) {
  const { contacts } = useClient();
  const clientContacts = contacts.filter((c) => c.clientId === clientId);

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-900">
          Contacts ({clientContacts.length})
        </h2>
        <Button className="bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 gap-2">
          <Plus className="w-4 h-4" /> Add Contact
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {clientContacts.map((contact) => (
          <div
            key={contact.id}
            className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm group"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-lg font-semibold text-gray-600">
                  {contact.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {contact.name}
                  </h3>
                  <p className="text-sm text-gray-500">{contact.jobTitle}</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <MoreVertical className="w-4 h-4" />
              </Button>
            </div>

            <div className="space-y-2 mb-4">
              {contact.email && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <a
                    href={`mailto:${contact.email}`}
                    className="hover:text-primary-600"
                  >
                    {contact.email}
                  </a>
                </div>
              )}
              {contact.phone && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <a
                    href={`tel:${contact.phone}`}
                    className="hover:text-primary-600"
                  >
                    {contact.phone}
                  </a>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-auto">
              <span
                className={cn(
                  "text-xs font-medium px-2 py-1 rounded-md",
                  contact.designation === "PRIMARY"
                    ? "bg-indigo-50 text-indigo-700"
                    : contact.designation === "DECISION_MAKER"
                      ? "bg-purple-50 text-purple-700"
                      : "bg-gray-100 text-gray-600",
                )}
              >
                {contact.designation.replace("_", " ")}
              </span>

              {contact.linkedIn && (
                <a
                  href={`https://${contact.linkedIn}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-gray-400 hover:text-[#0A66C2]"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

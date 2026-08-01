import React, { useState } from "react";
import { useClient } from "../../contexts/ClientContext";
import { Mail, Phone, Linkedin, MoreVertical, Plus } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../../components/ui/dialog";
import { cn } from "../../lib/utils";

function CreateContactModal({ isOpen, onClose, clientId }: { isOpen: boolean; onClose: () => void; clientId: string }) {
  const { addContact } = useClient();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [jobTitle, setJobTitle] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    addContact({ clientId, name, email, jobTitle });
    setName("");
    setEmail("");
    setJobTitle("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Contact</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="cname">Name *</Label>
            <Input id="cname" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cemail">Email</Label>
            <Input id="cemail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ctitle">Job Title</Label>
            <Input id="ctitle" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={!name}>Add Contact</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ClientContacts({ clientId }: { clientId: string }) {
  const { contacts } = useClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const clientContacts = contacts.filter((c) => c.clientId === clientId);

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-50">
          Contacts ({clientContacts.length})
        </h2>
        <Button onClick={() => setIsModalOpen(true)} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:bg-gray-800 gap-2">
          <Plus className="w-4 h-4" /> Add Contact
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {clientContacts.map((contact) => (
          <div
            key={contact.id}
            className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm group"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-lg font-semibold text-gray-600 dark:text-gray-400">
                  {contact.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-gray-50">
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
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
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
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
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
                      : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400",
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
      <CreateContactModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} clientId={clientId} />
    </div>
  );
}

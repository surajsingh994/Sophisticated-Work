import * as Y from 'yjs';
import * as awarenessProtocol from 'y-protocols/awareness';
import { db } from './firebase';
import { collection, doc, onSnapshot, addDoc, setDoc, getDocs, query, orderBy, deleteDoc } from 'firebase/firestore';

export class FirestoreProvider {
  public ydoc: Y.Doc;
  public awareness: awarenessProtocol.Awareness;
  private noteId: string;
  private unsubscribeUpdates: (() => void) | null = null;
  private unsubscribePresence: (() => void) | null = null;
  public clientId: number;

  constructor(ydoc: Y.Doc, noteId: string, currentUser: any) {
    this.ydoc = ydoc;
    this.noteId = noteId;
    this.awareness = new awarenessProtocol.Awareness(ydoc);
    this.clientId = ydoc.clientID;

    this.awareness.setLocalStateField('user', {
      name: currentUser?.name || 'Anonymous',
      color: this.getRandomColor(currentUser?.id || this.clientId.toString()),
      avatar: currentUser?.avatar || '',
      id: currentUser?.id,
    });

    this.init();
  }

  private getRandomColor(seed: string) {
    const colors = ['#f59e0b', '#84cc16', '#10b981', '#06b6d4', '#3b82f6', '#8b5cf6', '#d946ef', '#f43f5e'];
    let hash = 0;
    for (let i = 0; i < seed.length; i++) hash = seed.charCodeAt(i) + ((hash << 5) - hash);
    return colors[Math.abs(hash) % colors.length];
  }

  private async init() {
    // 1. Fetch initial state if we want to bootstrap (or just rely on onSnapshot to pull all)
    // To keep it simple, we just listen to all updates. Yjs handles duplicate/unordered updates fine.
    
    // Listen to Yjs updates
    this.ydoc.on('update', (update: Uint8Array, origin: any) => {
      if (origin !== this) {
        addDoc(collection(db, 'notes', this.noteId, 'yjs_updates'), {
          update: Array.from(update),
          clientId: this.clientId,
          timestamp: Date.now()
        });
      }
    });

    // Listen to Firestore updates
    const q = query(collection(db, 'notes', this.noteId, 'yjs_updates'), orderBy('timestamp', 'asc'));
    this.unsubscribeUpdates = onSnapshot(q, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added') {
          const data = change.doc.data();
          if (data.clientId !== this.clientId) {
            const update = new Uint8Array(data.update);
            Y.applyUpdate(this.ydoc, update, this);
          }
        }
      });
    });

    // Listen to Awareness updates
    this.awareness.on('update', ({ added, updated, removed }: any, origin: any) => {
      if (origin === this) return;
      const changedClients = added.concat(updated, removed);
      const update = awarenessProtocol.encodeAwarenessUpdate(this.awareness, changedClients);
      
      setDoc(doc(db, 'notes', this.noteId, 'yjs_presence', this.clientId.toString()), {
        update: Array.from(update),
        timestamp: Date.now()
      });
    });

    this.unsubscribePresence = onSnapshot(collection(db, 'notes', this.noteId, 'yjs_presence'), (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added' || change.type === 'modified') {
          const data = change.doc.data();
          if (change.doc.id !== this.clientId.toString()) {
            // Check if it's stale (e.g. > 30 mins old, we might want to ignore it, but keep it simple)
            if (Date.now() - data.timestamp < 1000 * 60 * 5) { // 5 mins
               const update = new Uint8Array(data.update);
               awarenessProtocol.applyAwarenessUpdate(this.awareness, update, this);
            }
          }
        } else if (change.type === 'removed') {
           awarenessProtocol.removeAwarenessStates(this.awareness, [parseInt(change.doc.id)], this);
        }
      });
    });
    
    // Heartbeat to keep presence alive and clean up
    setInterval(() => {
        this.awareness.setLocalStateField('lastActive', Date.now());
    }, 30000);
  }

  public destroy() {
    if (this.unsubscribeUpdates) this.unsubscribeUpdates();
    if (this.unsubscribePresence) this.unsubscribePresence();
    
    // Clean up our presence
    deleteDoc(doc(db, 'notes', this.noteId, 'yjs_presence', this.clientId.toString())).catch(() => {});
    
    this.ydoc.destroy();
    this.awareness.destroy();
  }
}
